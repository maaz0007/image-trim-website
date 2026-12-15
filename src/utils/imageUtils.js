import { saveAs } from 'file-saver';
import confetti from 'canvas-confetti';

export const MIME_TYPES = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  bmp: 'image/bmp',
  tiff: 'image/tiff',
  avif: 'image/avif',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  heic: 'image/heic',
  heif: 'image/heif',
  pdf: 'application/pdf',
};

export const EXT_MAP = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/bmp': 'bmp',
  'image/tiff': 'tiff',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'application/pdf': 'pdf',
};

const SUPPORTED_IMAGE_EXTS = new Set([
  'jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tif', 'tiff', 'svg', 'avif', 'heic', 'heif', 'ico'
]);

const CONFETTI_SESSION_KEY = 'imagetrim_confetti_shown';

/**
 * Trigger a subtle confetti celebration at most once per browser session
 * so repeated downloads never obscure the preview canvas.
 */
export function celebrateOncePerSession() {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      if (window.sessionStorage.getItem(CONFETTI_SESSION_KEY)) return;
      window.sessionStorage.setItem(CONFETTI_SESSION_KEY, '1');
    }
    confetti({ particleCount: 45, spread: 50, origin: { y: 0.85 }, disableForReducedMotion: true });
  } catch {
    // Ignore storage/animation errors safely
  }
}

export function isHeicFile(file) {
  if (!file) return false;
  const type = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  return (
    type === 'image/heic' ||
    type === 'image/heif' ||
    name.endsWith('.heic') ||
    name.endsWith('.heif')
  );
}

/**
 * Validate a dropped/selected image file before processing.
 * Returns { valid: boolean, error?: string, warning?: string }
 */
export function validateImageFile(file, { allowPdf = false, maxBytes = 100 * 1024 * 1024 } = {}) {
  if (!file) {
    return { valid: false, error: 'No file was provided.' };
  }
  if (file.size === 0) {
    return { valid: false, error: `"${file.name || 'Selected file'}" is empty (0 bytes).` };
  }
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `"${file.name}" (${fmtBytes(file.size)}) exceeds the ${fmtBytes(maxBytes)} browser safety limit.`,
    };
  }

  const type = (file.type || '').toLowerCase();
  const ext = (file.name || '').split('.').pop()?.toLowerCase() || '';

  if (allowPdf && (type === 'application/pdf' || ext === 'pdf')) {
    return { valid: true };
  }

  const isImageMime = type.startsWith('image/');
  const isImageExt = SUPPORTED_IMAGE_EXTS.has(ext);
  if (!isImageMime && !isImageExt) {
    return {
      valid: false,
      error: `Unsupported file type for "${file.name || 'file'}". Please upload JPG, PNG, WebP, AVIF, GIF, BMP, SVG, TIFF, or HEIC.`,
    };
  }

  return { valid: true };
}

/**
 * Normalize an uploaded image File.
 * Automatically decodes HEIC/HEIF via native support or browser decoder when available.
 */
export async function prepareImageFile(file) {
  const check = validateImageFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  if (!isHeicFile(file)) {
    const src = await readFile(file);
    const img = await loadImage(src);
    return { file, src, img, convertedFromHeic: false };
  }

  // Try native browser decode first (Safari / iOS / macOS / Chrome with platform HEVC)
  try {
    const nativeSrc = await readFile(file);
    const nativeImg = await loadImage(nativeSrc);
    if (nativeImg.width > 0 && nativeImg.height > 0) {
      return { file, src: nativeSrc, img: nativeImg, convertedFromHeic: false };
    }
  } catch {
    // Fallback to client-side heic2any decoder when present
  }

  try {
    const heicMod = await import('heic2any');
    const heic2any = heicMod.default || heicMod;
    const decoded = await heic2any({
      blob: file,
      toType: 'image/png',
      quality: 0.95,
    });
    const outBlob = Array.isArray(decoded) ? decoded[0] : decoded;
    const pngName = (file.name || 'photo').replace(/\.(heic|heif)$/i, '.png');
    const decodedFile = new File([outBlob], pngName, { type: 'image/png' });
    const src = await readFile(decodedFile);
    const img = await loadImage(src);
    return { file: decodedFile, src, img, convertedFromHeic: true };
  } catch (err) {
    throw new Error(
      `Could not decode HEIC/HEIF image "${file.name}". Your browser does not support native HEIC decoding and the offline decoder failed (${err?.message || 'unsupported codec'}). Please export as JPG/PNG or try Safari.`
    );
  }
}

/**
 * Inspect whether an image contains any non-opaque alpha pixels (transparency).
 */
export function hasTransparentPixels(img) {
  if (!img || !img.width || !img.height) return false;
  try {
    const maxDim = 256;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 250) return true;
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Generate deduplicated output filenames for multi-file ZIP exports so files sharing
 * the same basename (e.g., photo.jpg and photo.png -> photo.webp) never overwrite each other.
 */
export function deduplicateBatchNames(files, targetExt) {
  const used = new Map();
  const baseCounts = new Map();

  files.forEach((f) => {
    const cleanBase = (f?.name || 'image').replace(/\.[^.]+$/, '') || 'image';
    baseCounts.set(cleanBase, (baseCounts.get(cleanBase) || 0) + 1);
  });

  const renamedNotices = [];
  const resolvedNames = files.map((f) => {
    const originalName = f?.name || 'image';
    const rawExt = originalName.includes('.') ? originalName.split('.').pop().toLowerCase() : '';
    const cleanBase = originalName.replace(/\.[^.]+$/, '') || 'image';

    let candidateBase = cleanBase;
    if ((baseCounts.get(cleanBase) || 0) > 1 && rawExt) {
      candidateBase = `${cleanBase}_${rawExt}`;
    }

    let finalName = `${candidateBase}.${targetExt}`;
    let counter = 2;
    while (used.has(finalName.toLowerCase())) {
      finalName = `${candidateBase}-${counter}.${targetExt}`;
      counter++;
    }
    used.set(finalName.toLowerCase(), true);

    if (finalName !== `${cleanBase}.${targetExt}`) {
      renamedNotices.push(`${originalName} → ${finalName}`);
    }
    return finalName;
  });

  return { resolvedNames, renamedNotices };
}

export function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error(`Unable to read "${file?.name || 'file'}".`));
    reader.readAsDataURL(file);
  });
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (src && !src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (img.width > 0 && img.height > 0) {
        resolve(img);
      } else {
        reject(new Error('Image decoded with zero dimensions.'));
      }
    };
    img.onerror = () => reject(new Error('Invalid or corrupted image file.'));
    img.src = src;
  });
}

export function fmtBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return Math.round(bytes) + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(2) + ' MB';
}

export function getExt(mime) {
  return EXT_MAP[mime] || 'jpg';
}

export function mimeLabel(mime) {
  if (!mime) return 'IMAGE';
  const labels = {
    'image/jpeg': 'JPG / JPEG',
    'image/png': 'PNG',
    'image/webp': 'WEBP',
    'image/bmp': 'BMP',
    'image/tiff': 'TIFF',
    'image/avif': 'AVIF',
    'image/gif': 'GIF',
    'image/svg+xml': 'SVG',
    'image/heic': 'HEIC',
    'image/heif': 'HEIF',
    'application/pdf': 'PDF',
  };
  return labels[mime] || (mime.split('/')[1] ? mime.split('/')[1].toUpperCase() : mime.toUpperCase());
}

export function downloadBlob(blob, filename) {
  saveAs(blob, filename);
}

/**
 * Intelligent binary search & dimension stepping compressor
 */
export async function compressImageToTarget(img, fmt, targetBytes) {
  if (!img || !img.width || !img.height) {
    throw new Error('Cannot compress an unloaded or empty image.');
  }

  let scale = 1.0;
  let best = null;

  for (let s = 0; s < 14; s++) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));

    const ctx = canvas.getContext('2d');
    if (fmt === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    if (fmt === 'image/png') {
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
      if (!blob) break;
      if (!best || blob.size <= targetBytes || blob.size < best.blob.size) {
        best = { canvas, blob };
      }
      if (blob.size <= targetBytes) break;
      scale *= 0.85;
      continue;
    }

    // Binary search quality for lossy formats (JPEG/WebP)
    let low = 0.05;
    let high = 1.0;
    let subBest = null;
    for (let i = 0; i < 7; i++) {
      const q = (low + high) / 2;
      const blob = await new Promise((res) => canvas.toBlob(res, fmt, q));
      if (!blob) break;

      if (!subBest || Math.abs(blob.size - targetBytes) < Math.abs(subBest.blob.size - targetBytes)) {
        subBest = { canvas, blob };
      }

      if (blob.size > targetBytes) {
        high = q;
      } else {
        low = q;
        if (targetBytes - blob.size < targetBytes * 0.06) break;
      }
    }

    if (subBest) {
      if (!best || subBest.blob.size <= targetBytes || subBest.blob.size < best.blob.size) {
        best = subBest;
      }
      if (subBest.blob.size <= targetBytes) break;
    }

    scale *= 0.82;
  }

  if (best) {
    best.hitTarget = best.blob.size <= targetBytes;
  }
  return best;
}

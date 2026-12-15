import React, { useState, useEffect, useRef, useCallback } from 'react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { TOOL_CONTENT } from '../seo/toolContent';
import UploadZone from '../components/UploadZone';
import StudioWorkspace from '../components/StudioWorkspace';
import ToolContentSection from '../components/ToolContentSection';
import useClipboardPaste from '../hooks/useClipboardPaste';
import {
  prepareImageFile,
  fmtBytes,
  downloadBlob,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import { useToast } from '../context/ToastContext';
import {
  Download, Eraser, Paintbrush,
  RefreshCw, Eye, Scissors, Loader2,
  Image as ImageIcon
} from 'lucide-react';
import { removeBackground } from '@imgly/background-removal';

function drawCoverImage(ctx, img, targetW, targetH) {
  const srcRatio = img.width / img.height;
  const dstRatio = targetW / targetH;
  let drawW, drawH, offsetX, offsetY;

  if (srcRatio > dstRatio) {
    drawH = targetH;
    drawW = targetH * srcRatio;
    offsetX = (targetW - drawW) / 2;
    offsetY = 0;
  } else {
    drawW = targetW;
    drawH = targetW / srcRatio;
    offsetX = 0;
    offsetY = (targetH - drawH) / 2;
  }
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function boxBlurAlpha(alphaArr, w, h, radius) {
  const total = w * h;
  const horiz = new Float32Array(total);
  const out = new Float32Array(total);

  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    let sum = 0;
    let count = 0;
    for (let x = 0; x <= Math.min(radius, w - 1); x++) {
      sum += alphaArr[rowOff + x];
      count++;
    }
    for (let x = 0; x < w; x++) {
      horiz[rowOff + x] = sum / count;
      const addIdx = x + radius + 1;
      const remIdx = x - radius;
      if (addIdx < w) {
        sum += alphaArr[rowOff + addIdx];
        count++;
      }
      if (remIdx >= 0) {
        sum -= alphaArr[rowOff + remIdx];
        count--;
      }
    }
  }

  for (let x = 0; x < w; x++) {
    let sum = 0;
    let count = 0;
    for (let y = 0; y <= Math.min(radius, h - 1); y++) {
      sum += horiz[y * w + x];
      count++;
    }
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / count;
      const addIdx = y + radius + 1;
      const remIdx = y - radius;
      if (addIdx < h) {
        sum += horiz[addIdx * w + x];
        count++;
      }
      if (remIdx >= 0) {
        sum -= horiz[remIdx * w + x];
        count--;
      }
    }
  }
  return out;
}

/**
 * Refine raw AI cutout RGBA to eliminate semi-transparent foreground bleeding
 * and heal punched-out bright shirt/collar folds over custom background colors.
 */
function buildRefinedCutoutCanvas(rawImg, origImg, edgeFirmness = 75) {
  const w = origImg.width;
  const h = origImg.height;

  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = w;
  rawCanvas.height = h;
  const rawCtx = rawCanvas.getContext('2d', { willReadFrequently: true });
  rawCtx.drawImage(rawImg, 0, 0, w, h);
  const rawImgData = rawCtx.getImageData(0, 0, w, h);
  const rawData = rawImgData.data;

  const origCanvas = document.createElement('canvas');
  origCanvas.width = w;
  origCanvas.height = h;
  const origCtx = origCanvas.getContext('2d', { willReadFrequently: true });
  origCtx.drawImage(origImg, 0, 0, w, h);
  const origData = origCtx.getImageData(0, 0, w, h).data;

  const total = w * h;
  const alpha0 = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    alpha0[i] = rawData[i * 4 + 3];
  }

  const blurNear = boxBlurAlpha(alpha0, w, h, 4);
  const blurWide = boxBlurAlpha(alpha0, w, h, Math.max(10, Math.round(Math.min(w, h) * 0.02)));

  const k = Math.max(0, Math.min(1, edgeFirmness / 100));
  const edgeLowCut = Math.round(14 + k * 20);
  const edgeHighCut = 232;
  const edgeDenom = Math.max(1, edgeHighCut - edgeLowCut);

  const interiorHighCut = Math.round(245 - k * 140);
  const interiorDenom = Math.max(1, interiorHighCut - edgeLowCut);

  const finalAlpha = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    const a0 = alpha0[i];
    if (a0 <= 3) {
      finalAlpha[i] = 0;
      continue;
    }
    const bn = blurNear[i];
    const bw = blurWide[i];
    // Preserve smooth natural anti-aliasing on outer silhouette edges; only solidify interior patches
    const isInterior = bn >= 185 || (a0 >= 24 && bw >= 165);
    let effective = a0;
    if (isInterior) {
      if (a0 >= 32 && bn >= 95) {
        effective = Math.min(255, Math.max(effective, Math.round(a0 * 0.55 + bn * 0.65)));
      }
      if (a0 >= 6 && bw >= 110) {
        effective = Math.min(255, Math.max(effective, Math.round(a0 * 0.45 + bw * 0.95)));
      }
    }

    const activeHigh = isInterior ? interiorHighCut : edgeHighCut;
    const activeDenom = isInterior ? interiorDenom : edgeDenom;
    if (effective <= edgeLowCut) {
      finalAlpha[i] = 0;
    } else if (effective >= activeHigh) {
      finalAlpha[i] = 255;
    } else {
      const t = (effective - edgeLowCut) / activeDenom;
      finalAlpha[i] = Math.round(t * t * (3 - 2 * t) * 255);
    }
  }

  // Estimate exterior background color from confident top-zone background pixels
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let bgSamples = 0;
  const topSampleH = Math.max(1, Math.round(h * 0.25));
  for (let y = 0; y < topSampleH; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const idx = y * w + x;
      if (alpha0[idx] <= 3) {
        const p = idx * 4;
        bgR += origData[p];
        bgG += origData[p + 1];
        bgB += origData[p + 2];
        bgSamples++;
      }
    }
  }
  const hasWallEstimate = bgSamples >= 30;
  if (hasWallEstimate) {
    bgR /= bgSamples;
    bgG /= bgSamples;
    bgB /= bgSamples;
  }

  // Enclosed interior hole fill via 4-connected BFS from outer borders
  if (edgeFirmness >= 25) {
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0;
    let qTail = 0;

    const pushIfOutside = (idx) => {
      if (!visited[idx] && finalAlpha[idx] < 128) {
        visited[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      pushIfOutside(x);
      pushIfOutside((h - 1) * w + x);
    }
    for (let y = 1; y < h - 1; y++) {
      pushIfOutside(y * w);
      pushIfOutside(y * w + (w - 1));
    }

    while (qHead < qTail) {
      const cur = queue[qHead++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      if (cx > 0) pushIfOutside(cur - 1);
      if (cx < w - 1) pushIfOutside(cur + 1);
      if (cy > 0) pushIfOutside(cur - w);
      if (cy < h - 1) pushIfOutside(cur + w);
    }

    for (let i = 0; i < total; i++) {
      if (!visited[i] && finalAlpha[i] < 255) {
        finalAlpha[i] = 255;
      }
    }
  }

  // Collar/fold bay healing (2 passes): fills foreground-bounded V/U notches like bright collars next to the neck
  if (edgeFirmness >= 40) {
    const maxSpan = Math.max(24, Math.round(w * (0.08 + k * 0.08)));
    const narrowBrightSpan = Math.max(18, Math.round(w * 0.065));
    const leftSolid = new Int32Array(total);
    const rightSolid = new Int32Array(total);
    const downSolid = new Int32Array(total);

    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < h; y++) {
        let lastL = -1;
        const rowOff = y * w;
        for (let x = 0; x < w; x++) {
          const i = rowOff + x;
          if (finalAlpha[i] >= 185) lastL = i;
          leftSolid[i] = lastL;
        }
        let lastR = -1;
        for (let x = w - 1; x >= 0; x--) {
          const i = rowOff + x;
          if (finalAlpha[i] >= 185) lastR = i;
          rightSolid[i] = lastR;
        }
      }

      for (let x = 0; x < w; x++) {
        let lastD = -1;
        for (let y = h - 1; y >= 0; y--) {
          const i = y * w + x;
          if (finalAlpha[i] >= 185) lastD = i;
          downSolid[i] = lastD;
        }
      }

      const toHeal = [];
      for (let y = 0; y < h; y++) {
        const rowOff = y * w;
        for (let x = 0; x < w; x++) {
          const i = rowOff + x;
          if (finalAlpha[i] >= 185) continue;

          const lIdx = leftSolid[i];
          const rIdx = rightSolid[i];
          const dIdx = downSolid[i];
          if (lIdx < 0 || rIdx < 0 || dIdx < 0) continue;

          const lx = lIdx - rowOff;
          const rx = rIdx - rowOff;
          const dy = (dIdx - x) / w - y;
          const distL = x - lx;
          const distR = rx - x;
          const span = distL + distR;
          if (distL > maxSpan || distR > maxSpan || dy > maxSpan || span > maxSpan * 1.25) continue;

          const p = i * 4;
          const lp = lIdx * 4;
          const dp = dIdx * 4;
          const dLeft = Math.hypot(origData[p] - origData[lp], origData[p + 1] - origData[lp + 1], origData[p + 2] - origData[lp + 2]);
          const dDown = Math.hypot(origData[p] - origData[dp], origData[p + 1] - origData[dp + 1], origData[p + 2] - origData[dp + 2]);
          const dCloth = Math.min(dLeft, dDown);
          const dWall = hasWallEstimate
            ? Math.hypot(origData[p] - bgR, origData[p + 1] - bgG, origData[p + 2] - bgB)
            : 999;
          const luma = (origData[p] + origData[p + 1] + origData[p + 2]) / 3;

          if (
            alpha0[i] >= 4 ||
            dCloth < dWall * 0.9 ||
            (span <= narrowBrightSpan && luma >= 155)
          ) {
            toHeal.push(i);
          }
        }
      }

      if (toHeal.length === 0) break;
      for (let idx = 0; idx < toHeal.length; idx++) {
        finalAlpha[toHeal[idx]] = 255;
      }
    }
  }

  // Gentle 3x3 boundary anti-aliasing so outer head/cap/collar contour never stair-steps
  const smoothAlpha = new Uint8Array(finalAlpha);
  for (let y = 1; y < h - 1; y++) {
    const rowOff = y * w;
    for (let x = 1; x < w - 1; x++) {
      const i = rowOff + x;
      const a = finalAlpha[i];
      if (a === 0) continue;

      const touchesLow =
        finalAlpha[i - 1] < 90 ||
        finalAlpha[i + 1] < 90 ||
        finalAlpha[i - w] < 90 ||
        finalAlpha[i + w] < 90;

      if (a < 245 || touchesLow) {
        const g =
          finalAlpha[i - w - 1] +
          finalAlpha[i - w] * 2 +
          finalAlpha[i - w + 1] +
          finalAlpha[i - 1] * 2 +
          a * 4 +
          finalAlpha[i + 1] * 2 +
          finalAlpha[i + w - 1] +
          finalAlpha[i + w] * 2 +
          finalAlpha[i + w + 1];
        smoothAlpha[i] = Math.min(a, Math.round(g / 16));
      }
    }
  }

  // Track strictly deep interior pixels (>=2px away from background) for clean color decontamination
  const isDeepInterior = new Uint8Array(total);
  for (let y = 1; y < h - 1; y++) {
    const rowOff = y * w;
    for (let x = 1; x < w - 1; x++) {
      const i = rowOff + x;
      if (
        smoothAlpha[i] >= 245 &&
        smoothAlpha[i - 1] >= 235 &&
        smoothAlpha[i + 1] >= 235 &&
        smoothAlpha[i - w] >= 235 &&
        smoothAlpha[i + w] >= 235
      ) {
        isDeepInterior[i] = 1;
      }
    }
  }

  const outData = rawImgData.data;
  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const i = rowOff + x;
      let fa = smoothAlpha[i];
      const p = i * 4;

      if (fa === 0) {
        outData[p] = 0;
        outData[p + 1] = 0;
        outData[p + 2] = 0;
        outData[p + 3] = 0;
        continue;
      }

      if (isDeepInterior[i]) {
        outData[p] = origData[p];
        outData[p + 1] = origData[p + 1];
        outData[p + 2] = origData[p + 2];
        outData[p + 3] = fa;
        continue;
      }

      // Outer edge or outermost 1px rim: decontaminate background wall fringe using deep-interior foreground RGB
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let hits = 0;
      for (let dy = -3; dy <= 3; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        const nRow = ny * w;
        for (let dx = -3; dx <= 3; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const ni = nRow + nx;
          if (isDeepInterior[ni]) {
            const np = ni * 4;
            rSum += origData[np];
            gSum += origData[np + 1];
            bSum += origData[np + 2];
            hits++;
          }
        }
      }

      if (hits > 0) {
        const inR = rSum / hits;
        const inG = gSum / hits;
        const inB = bSum / hits;

        if (fa < 225) {
          outData[p] = Math.round(inR);
          outData[p + 1] = Math.round(inG);
          outData[p + 2] = Math.round(inB);
        } else {
          // Outermost solid rim pixel: check if it looks mixed with the wall color
          const dWall = hasWallEstimate
            ? Math.hypot(origData[p] - bgR, origData[p + 1] - bgG, origData[p + 2] - bgB)
            : 999;
          const dInWall = hasWallEstimate
            ? Math.hypot(inR - bgR, inG - bgG, inB - bgB)
            : 0;
          const dInOrig = Math.hypot(origData[p] - inR, origData[p + 1] - inG, origData[p + 2] - inB);

          if (hasWallEstimate && dWall < dInWall * 0.92 && dInOrig > 24) {
            outData[p] = Math.round(inR * 0.85 + origData[p] * 0.15);
            outData[p + 1] = Math.round(inG * 0.85 + origData[p + 1] * 0.15);
            outData[p + 2] = Math.round(inB * 0.85 + origData[p + 2] * 0.15);
            fa = Math.round(fa * 0.72);
          } else {
            outData[p] = origData[p];
            outData[p + 1] = origData[p + 1];
            outData[p + 2] = origData[p + 2];
          }
        }
      } else {
        outData[p] = origData[p];
        outData[p + 1] = origData[p + 1];
        outData[p + 2] = origData[p + 2];
      }
      outData[p + 3] = fa;
    }
  }

  rawCtx.putImageData(rawImgData, 0, 0);
  return rawCanvas;
}

export default function RemoveBg({ seoKey = 'removeBg' }) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.removeBg;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.removeBg;
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadedImg, setLoadedImg] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStatus, setProcessStatus] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);

  // Result state
  const [cutoutImg, setCutoutImg] = useState(null);
  const [cutoutBlob, setCutoutBlob] = useState(null);

  // Settings
  // 'transparent' | 'white' | 'black' | 'shadow' | 'blur' | 'image' | 'custom'
  const [bgMode, setBgMode] = useState('transparent');
  const [customBgColor, setCustomBgColor] = useState('#c190ff');
  const [blurStrength, setBlurStrength] = useState(14);
  const [customBgImg, setCustomBgImg] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [splitPos, setSplitPos] = useState(50);

  // Right Side Panel Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);

  // Manual Touch-Up Brushes & Edge Refinement
  const [activeTool, setActiveTool] = useState('view'); // 'view' | 'erase' | 'restore'
  const [brushSize, setBrushSize] = useState(25);
  const [edgeFirmness, setEdgeFirmness] = useState(75); // 0-100: reduces collar/edge background bleed
  const [strokeCount, setStrokeCount] = useState(0);

  // Canvases & Refs
  const previewCanvasRef = useRef(null);
  const previewContainerRef = useRef(null);
  const workingCanvasRef = useRef(null);
  const manualStrokesRef = useRef([]);
  const activeStrokeRef = useRef(null);
  const bgFileInputRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);

  const drawSelectedBackdrop = useCallback(
    (ctx, w, h, cutoutSourceForShadow = null) => {
      if (bgMode === 'white') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      } else if (bgMode === 'black') {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, w, h);
      } else if (bgMode === 'custom') {
        ctx.fillStyle = customBgColor;
        ctx.fillRect(0, 0, w, h);
      } else if (bgMode === 'blur' && loadedImg) {
        ctx.save();
        ctx.filter = `blur(${blurStrength}px)`;
        // Expand draw slightly so blurred edges stay clean inside frame
        const pad = Math.ceil(blurStrength * 1.5);
        ctx.drawImage(loadedImg, -pad, -pad, w + pad * 2, h + pad * 2);
        ctx.restore();
      } else if (bgMode === 'image' && customBgImg) {
        drawCoverImage(ctx, customBgImg, w, h);
      } else if (bgMode === 'shadow') {
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(0, 0, w, h);
        if (cutoutSourceForShadow) {
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
          ctx.shadowBlur = 28;
          ctx.shadowOffsetY = 14;
          ctx.drawImage(cutoutSourceForShadow, 0, 0, w, h);
          ctx.restore();
        }
      }
    },
    [bgMode, customBgColor, blurStrength, loadedImg, customBgImg]
  );

  // Run AI Background Removal
  const processImageWithAI = useCallback(async (file) => {
    setIsProcessing(true);
    setErrorMsg('');
    setProgressPercent(10);
    setProcessStatus('Initializing AI Neural Network...');

    try {
      const config = {
        model: 'isnet_fp16',
        device: 'gpu',
        proxyToWorker: true,
        output: {
          format: 'image/png',
          quality: 0.95,
        },
        progress: (key, current, total) => {
          if (total > 0) {
            const p = Math.round((current / total) * 100);
            setProgressPercent(p);
            if (key.includes('fetch')) {
              setProcessStatus(`Downloading AI model for the first time (~1 min). Future uses will be instant from browser cache. (${p}%)`);
            } else if (key.includes('compute') || key.includes('onnx')) {
              setProcessStatus(`Cutting out subject (${p}%)...`);
            } else {
              setProcessStatus(`Processing (${p}%)...`);
            }
          }
        },
      };

      setProcessStatus('Downloading AI model for the first time (~1 min). Future uses will be instant from browser cache.');
      const resultBlob = await removeBackground(file, config);
      setCutoutBlob(resultBlob);

      const cutoutUrl = URL.createObjectURL(resultBlob);
      const imgObj = new Image();
      await new Promise((res, rej) => {
        imgObj.onload = res;
        imgObj.onerror = rej;
        imgObj.src = cutoutUrl;
      });
      setCutoutImg(imgObj);
      manualStrokesRef.current = [];
      setStrokeCount(0);
      workingCanvasRef.current = loadedImg
        ? buildRefinedCutoutCanvas(imgObj, loadedImg, edgeFirmness)
        : null;

      setIsProcessing(false);
      setProgressPercent(100);
      setProcessStatus('Done!');
      showToast('AI background removed cleanly!', 'success');
      celebrateOncePerSession();
    } catch (err) {
      console.warn('AI Model acceleration error, retrying with CPU configuration:', err);
      try {
        setProcessStatus('Running on CPU WASM engine...');
        const cpuBlob = await removeBackground(file, {
          device: 'cpu',
          model: 'isnet_quint8',
          proxyToWorker: false,
          output: { format: 'image/png' },
          progress: (key, current, total) => {
            if (total > 0) {
              setProgressPercent(Math.round((current / total) * 100));
            }
          }
        });
        setCutoutBlob(cpuBlob);
        const cpuUrl = URL.createObjectURL(cpuBlob);
        const imgObj = new Image();
        await new Promise((res, rej) => {
          imgObj.onload = res;
          imgObj.onerror = rej;
          imgObj.src = cpuUrl;
        });
        setCutoutImg(imgObj);
        manualStrokesRef.current = [];
        setStrokeCount(0);
        workingCanvasRef.current = loadedImg
          ? buildRefinedCutoutCanvas(imgObj, loadedImg, edgeFirmness)
          : null;

        setIsProcessing(false);
        showToast('Background removed successfully!', 'success');
      } catch (cpuErr) {
        console.error('AI Background Removal error:', cpuErr);
        setIsProcessing(false);
        const msg = 'Unable to complete AI background removal. Please verify internet access for initial neural model download or try a smaller image.';
        setErrorMsg(msg);
        showToast(msg, 'error');
      }
    }
  }, [showToast]);

  const handleFilesSelected = useCallback(async (files) => {
    const file = files?.[0];
    if (!file) return;
    setErrorMsg('');

    try {
      const prep = await prepareImageFile(file);
      setSelectedFile(prep.file);
      setLoadedImg(prep.img);
      setCutoutImg(null);
      setCutoutBlob(null);
      workingCanvasRef.current = null;
      manualStrokesRef.current = [];
      setStrokeCount(0);
      setIsDrawerOpen(true);

      await processImageWithAI(prep.file);
    } catch (err) {
      const msg = err?.message || 'Failed to load image file.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  }, [processImageWithAI, showToast]);

  useClipboardPaste(handleFilesSelected, { multiple: false, enabled: true });

  const handleCustomBgImageSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg('');
    try {
      const prep = await prepareImageFile(file);
      setCustomBgImg(prep.img);
      setBgMode('image');
      showToast('Custom background image applied!', 'success');
    } catch (err) {
      const msg = err?.message || 'Unable to load custom background image.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  /**
   * Render composite onto display canvas
   */
  const renderComposite = useCallback(() => {
    if (!loadedImg || !previewCanvasRef.current) return;

    const canvas = previewCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const w = loadedImg.width;
    const h = loadedImg.height;

    const containerWidth = previewContainerRef.current
      ? Math.max(240, previewContainerRef.current.clientWidth - 48)
      : (canvas.parentElement?.clientWidth || 700);
    const maxW = Math.min(containerWidth, w);
    const scale = maxW / w;
    const dw = Math.round(w * scale);
    const dh = Math.round(h * scale);

    canvas.width = dw;
    canvas.height = dh;

    if (!cutoutImg) {
      ctx.drawImage(loadedImg, 0, 0, dw, dh);
      return;
    }

    const cutSource = workingCanvasRef.current || cutoutImg;
    const cutCanvas = document.createElement('canvas');
    cutCanvas.width = dw;
    cutCanvas.height = dh;
    const cCtx = cutCanvas.getContext('2d');
    cCtx.drawImage(cutSource, 0, 0, dw, dh);

    if (compareMode) {
      ctx.drawImage(loadedImg, 0, 0, dw, dh);
      const splitX = Math.round((splitPos / 100) * dw);

      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, dw - splitX, dh);
      ctx.clip();

      if (bgMode === 'transparent') {
        ctx.clearRect(splitX, 0, dw - splitX, dh);
      } else {
        drawSelectedBackdrop(ctx, dw, dh, cutCanvas);
      }

      ctx.drawImage(cutCanvas, 0, 0);
      ctx.restore();

      ctx.strokeStyle = '#c190ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, dh);
      ctx.stroke();

      ctx.fillStyle = '#c190ff';
      ctx.beginPath();
      ctx.arc(splitX, dh / 2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(splitX, dh / 2, 3, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    ctx.clearRect(0, 0, dw, dh);
    if (bgMode !== 'transparent') {
      drawSelectedBackdrop(ctx, dw, dh, cutCanvas);
    }
    ctx.drawImage(cutCanvas, 0, 0);
  }, [loadedImg, cutoutImg, bgMode, compareMode, splitPos, drawSelectedBackdrop]);

  useEffect(() => {
    renderComposite();
  }, [renderComposite, isDrawerOpen]);

  useEffect(() => {
    const handleResize = () => renderComposite();
    window.addEventListener('resize', handleResize);

    let observer;
    if (previewContainerRef.current && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => renderComposite());
      observer.observe(previewContainerRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (observer) observer.disconnect();
    };
  }, [renderComposite]);

  const getImageCoords = (e) => {
    if (!previewCanvasRef.current || !loadedImg) return null;
    const canvas = previewCanvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
    const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);

    const normX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const normY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    return {
      x: Math.round(normX * loadedImg.width),
      y: Math.round(normY * loadedImg.height),
      normX,
      normY,
    };
  };

  const paintStrokeSegmentOnWorkingCanvas = useCallback(
    (tool, radiusSize, x1, y1, x2, y2) => {
      if (!workingCanvasRef.current) return;
      const wCtx = workingCanvasRef.current.getContext('2d');
      wCtx.save();
      wCtx.lineCap = 'round';
      wCtx.lineJoin = 'round';
      wCtx.lineWidth = radiusSize * 2;

      if (tool === 'erase') {
        wCtx.globalCompositeOperation = 'destination-out';
        wCtx.strokeStyle = 'rgba(0,0,0,1)';
        wCtx.beginPath();
        wCtx.moveTo(x1, y1);
        wCtx.lineTo(x2, y2);
        wCtx.stroke();
      } else if (tool === 'restore' && loadedImg) {
        wCtx.globalCompositeOperation = 'source-over';
        const pat = wCtx.createPattern(loadedImg, 'no-repeat');
        if (pat) {
          wCtx.strokeStyle = pat;
          wCtx.beginPath();
          wCtx.moveTo(x1, y1);
          wCtx.lineTo(x2, y2);
          wCtx.stroke();
        }
      }
      wCtx.restore();
    },
    [loadedImg]
  );

  // Rebuild refined cutout whenever raw cutout, original image, or edgeFirmness changes
  useEffect(() => {
    if (!cutoutImg || !loadedImg) {
      workingCanvasRef.current = null;
      return;
    }
    workingCanvasRef.current = buildRefinedCutoutCanvas(cutoutImg, loadedImg, edgeFirmness);
    for (const stroke of manualStrokesRef.current) {
      for (let i = 0; i < stroke.points.length; i++) {
        const prev = i === 0 ? stroke.points[0] : stroke.points[i - 1];
        const curr = stroke.points[i];
        paintStrokeSegmentOnWorkingCanvas(stroke.tool, stroke.size, prev.x, prev.y, curr.x, curr.y);
      }
    }
    renderComposite();
  }, [cutoutImg, loadedImg, edgeFirmness, paintStrokeSegmentOnWorkingCanvas, renderComposite]);

  const handlePointerDown = (e) => {
    const coords = getImageCoords(e);
    if (!coords) return;

    if (compareMode) {
      setSplitPos(Math.round(coords.normX * 100));
      isDrawingRef.current = true;
      return;
    }

    if (activeTool === 'erase' || activeTool === 'restore') {
      isDrawingRef.current = true;
      lastPointRef.current = { x: coords.x, y: coords.y };
      const stroke = { tool: activeTool, size: brushSize, points: [{ x: coords.x, y: coords.y }] };
      activeStrokeRef.current = stroke;
      manualStrokesRef.current.push(stroke);
      setStrokeCount(manualStrokesRef.current.length);
      paintStrokeSegmentOnWorkingCanvas(activeTool, brushSize, coords.x, coords.y, coords.x, coords.y);
      renderComposite();
    }
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return;
    const coords = getImageCoords(e);
    if (!coords) return;

    if (compareMode) {
      setSplitPos(Math.round(coords.normX * 100));
      return;
    }

    if (activeTool === 'erase' || activeTool === 'restore') {
      if (lastPointRef.current) {
        if (activeStrokeRef.current) {
          activeStrokeRef.current.points.push({ x: coords.x, y: coords.y });
        }
        paintStrokeSegmentOnWorkingCanvas(
          activeTool,
          brushSize,
          lastPointRef.current.x,
          lastPointRef.current.y,
          coords.x,
          coords.y
        );
        renderComposite();
      }
      lastPointRef.current = { x: coords.x, y: coords.y };
    }
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
    activeStrokeRef.current = null;
  };

  const handleUndoStroke = () => {
    if (manualStrokesRef.current.length === 0 || !cutoutImg || !loadedImg) return;
    manualStrokesRef.current.pop();
    setStrokeCount(manualStrokesRef.current.length);
    workingCanvasRef.current = buildRefinedCutoutCanvas(cutoutImg, loadedImg, edgeFirmness);
    for (const stroke of manualStrokesRef.current) {
      for (let i = 0; i < stroke.points.length; i++) {
        const prev = i === 0 ? stroke.points[0] : stroke.points[i - 1];
        const curr = stroke.points[i];
        paintStrokeSegmentOnWorkingCanvas(stroke.tool, stroke.size, prev.x, prev.y, curr.x, curr.y);
      }
    }
    renderComposite();
  };

  const handleReRunAI = () => {
    if (selectedFile) {
      processImageWithAI(selectedFile);
    }
  };

  const handleDownload = () => {
    if (!cutoutImg || !loadedImg) return;
    setErrorMsg('');

    const w = loadedImg.width;
    const h = loadedImg.height;
    const cutSource = workingCanvasRef.current || cutoutImg;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    const outCtx = outCanvas.getContext('2d');

    if (bgMode !== 'transparent') {
      drawSelectedBackdrop(outCtx, w, h, cutSource);
    }

    outCtx.drawImage(cutSource, 0, 0, w, h);

    const isTransparent = bgMode === 'transparent';
    const mime = isTransparent ? 'image/png' : 'image/jpeg';
    const ext = isTransparent ? 'png' : 'jpg';

    outCanvas.toBlob((blob) => {
      if (blob) {
        const baseName = selectedFile ? selectedFile.name.replace(/\.[^.]+$/, '') : 'cutout';
        downloadBlob(blob, `${baseName}_removebg.${ext}`);
        celebrateOncePerSession();
        showToast(`AI Cutout downloaded (${ext.toUpperCase()})!`, 'success');
      } else {
        setErrorMsg('Failed to export background-removed output.');
      }
    }, mime, 0.95);
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setLoadedImg(null);
    setCutoutImg(null);
    setCutoutBlob(null);
    setCustomBgImg(null);
    workingCanvasRef.current = null;
    manualStrokesRef.current = [];
    setStrokeCount(0);
    setErrorMsg('');
    showToast('Image cleared', 'info');
  };

  const backdropBtnClass = (isActive) =>
    `px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-all ${
      isActive
        ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] font-bold shadow-xs'
        : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.15)] bg-white dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9]/50 dark:hover:border-[#c190ff]/50'
    }`;

  return (
    <div className="w-full py-4 sm:py-5">
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        canonical={seo.canonical}
        toolName={seo.toolName}
        toolCategory={seo.toolCategory}
        breadcrumbs={seo.breadcrumbs}
        howToSteps={content.howToSteps}
        faqList={content.faqs}
      />

      {/* Full-Width Compact Studio Workspace + Right Background Panel */}
      <StudioWorkspace
        compactHero={{
          badge: 'On-Device Background Cutout',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
          directAnswer: content.directSummary,
        }}
        hasSelection={Boolean(selectedFile)}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        drawerLabel="Edit & Backdrop Drawer"
        errorMessage={errorMsg}
        onDismissError={() => setErrorMsg('')}
        previewTitle={
          !selectedFile
            ? 'Background Remover'
            : compareMode
            ? 'Split View: Drag the line to compare before and after'
            : activeTool === 'erase'
            ? 'Erase Brush: Paint over any leftover spots'
            : activeTool === 'restore'
            ? 'Restore Brush: Paint back parts of the original photo'
            : isProcessing
            ? 'Removing background...'
            : 'Background Removed Preview'
        }
        drawerIcon={<Scissors className="w-4 h-4" />}
        drawerIconBgClass="bg-[#7cb342] text-white"
        drawerTitle={selectedFile ? selectedFile.name : 'BG Removal & Backdrops'}
        drawerSubtitle={
          selectedFile
            ? `${fmtBytes(selectedFile.size)} · ${loadedImg?.width || '-'} × ${loadedImg?.height || '-'}px`
            : 'Transparent, blur & custom BG'
        }
        onRemove={selectedFile ? handleCancel : null}
        removeLabel="Remove"
        drawerHeaderExtra={
          selectedFile ? (
            <button
              type="button"
              onClick={() => setCompareMode(!compareMode)}
              disabled={!cutoutImg}
              className={`w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all border disabled:opacity-50 ${
                compareMode
                  ? 'bg-[#181e15] text-[#ffffff] border-[#181e15] dark:bg-[#ffffff] dark:text-[#181e15]'
                  : 'bg-white dark:bg-[#181c16] border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] text-[#181e15] dark:text-[#ffffff] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{compareMode ? 'Exit Split Comparison' : 'Split Comparison View'}</span>
            </button>
          ) : null
        }
        drawerContent={
          cutoutImg ? (
            <div className="space-y-3">
              {/* Background Replacement */}
              <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] block">
                  Replace Background Backdrop
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" onClick={() => setBgMode('transparent')} className={backdropBtnClass(bgMode === 'transparent')}>
                    Transparent (PNG)
                  </button>
                  <button type="button" onClick={() => setBgMode('white')} className={backdropBtnClass(bgMode === 'white')}>
                    White
                  </button>
                  <button type="button" onClick={() => setBgMode('black')} className={backdropBtnClass(bgMode === 'black')}>
                    Black
                  </button>
                  <button
                    type="button"
                    onClick={() => setBgMode('shadow')}
                    className={backdropBtnClass(bgMode === 'shadow')}
                    title="Adds natural contact drop shadow under subjects"
                  >
                    Studio Shadow
                  </button>
                  <button type="button" onClick={() => setBgMode('blur')} className={backdropBtnClass(bgMode === 'blur')}>
                    Blur BG
                  </button>
                  <button
                    type="button"
                    onClick={() => bgFileInputRef.current?.click()}
                    className={`${backdropBtnClass(bgMode === 'image')} inline-flex items-center gap-1`}
                  >
                    <ImageIcon className="w-3 h-3" /> {customBgImg ? 'Change BG' : 'BG Image'}
                  </button>
                  <input
                    ref={bgFileInputRef}
                    type="file"
                    accept="image/*,.heic,.heif"
                    onChange={handleCustomBgImageSelected}
                    className="hidden"
                  />

                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => setBgMode('custom')} className={backdropBtnClass(bgMode === 'custom')}>
                      Color
                    </button>
                    <input
                      type="color"
                      value={customBgColor}
                      onChange={(e) => {
                        setCustomBgColor(e.target.value);
                        setBgMode('custom');
                      }}
                      className="w-7 h-7 rounded cursor-pointer border border-[rgba(24,30,21,0.15)] bg-transparent p-0.5"
                      title="Choose custom background color"
                    />
                  </div>
                </div>

                {bgMode === 'blur' && (
                  <div className="pt-2 border-t border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.08)] flex items-center justify-between gap-2.5">
                    <span className="text-[10px] font-semibold text-[#333333] dark:text-[#d1d2d5] shrink-0">
                      Blur Strength: {blurStrength}px
                    </span>
                    <input
                      type="range"
                      min="4"
                      max="40"
                      value={blurStrength}
                      onChange={(e) => setBlurStrength(Number(e.target.value))}
                      className="w-full max-w-[140px] h-1.5 accent-[#6d28d9] dark:accent-[#c190ff]"
                    />
                  </div>
                )}
              </div>

              {/* Manual Touch-up Tools */}
              <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] block mb-2">
                  Optional Fine Touch-Up
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTool('view')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-all ${
                      activeTool === 'view'
                        ? 'bg-[#181e15] text-white border-[#181e15] dark:bg-white dark:text-black dark:border-white shadow-xs'
                        : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.15)] bg-white dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff]'
                    }`}
                  >
                    View Only
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTool('erase')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border flex items-center gap-1 transition-all ${
                      activeTool === 'erase'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.15)] bg-white dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff]'
                    }`}
                  >
                    <Eraser className="w-3 h-3" /> Erase
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTool('restore')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border flex items-center gap-1 transition-all ${
                      activeTool === 'restore'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.15)] bg-white dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff]'
                    }`}
                  >
                    <Paintbrush className="w-3 h-3" /> Restore
                  </button>
                </div>

                {(activeTool === 'erase' || activeTool === 'restore') && (
                  <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.08)] justify-between">
                    <span className="text-[10px] font-semibold text-[#333333] dark:text-[#d1d2d5] shrink-0">
                      Brush Size: {brushSize}px
                    </span>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="w-full max-w-[140px] h-1.5 accent-[#6d28d9] dark:accent-[#c190ff]"
                    />
                  </div>
                )}

                {strokeCount > 0 && (
                  <div className="mt-2 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={handleUndoStroke}
                      className="text-[10px] font-semibold text-[#6d28d9] dark:text-[#c190ff] hover:underline"
                    >
                      Undo last brush stroke ({strokeCount})
                    </button>
                  </div>
                )}

                <div className="mt-2.5 pt-2 border-t border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.08)]">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-semibold text-[#333333] dark:text-[#d1d2d5]">
                      Foreground Solidify (Stops BG Bleed)
                    </span>
                    <span className="text-[10px] font-bold text-[#6d28d9] dark:text-[#c190ff]">
                      {edgeFirmness}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={edgeFirmness}
                    onChange={(e) => setEdgeFirmness(Number(e.target.value))}
                    className="w-full h-1.5 accent-[#6d28d9] dark:accent-[#c190ff] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] text-[11px] text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
              <strong className="block text-[#181e15] dark:text-[#ffffff] mb-1">
                {selectedFile ? 'Cutting out subject...' : 'Ready when you are'}
              </strong>
              Background options (Transparent PNG, Studio Shadow, Blur, or a custom photo) and Erase/Restore brushes appear right here once your photo loads.
            </div>
          )
        }
        actions={
          selectedFile ? (
            <>
              <button
                type="button"
                onClick={handleReRunAI}
                disabled={isProcessing}
                className="px-4 py-2.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-xs font-bold text-[#181e15] dark:text-[#ffffff] hover:bg-[rgba(24,30,21,0.04)] dark:hover:bg-[rgba(255,255,255,0.06)] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} /> Re-process AI
              </button>

              <button
                type="button"
                onClick={handleDownload}
                disabled={!cutoutImg || isProcessing}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] active:bg-[#a160ff] text-[#181e15] font-bold text-xs sm:text-sm shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] disabled:opacity-50"
              >
                <Download className="w-4 h-4" /> Download Cutout ({bgMode === 'transparent' ? 'Transparent PNG' : `${bgMode.toUpperCase()} BG`})
              </button>
            </>
          ) : null
        }
        belowContent={<ToolContentSection content={content} />}
      >
        {!selectedFile ? (
          <UploadZone
            compact
            enablePaste={false}
            onFilesSelected={handleFilesSelected}
            title="Drop image to remove background automatically"
            subtitle="Supports JPG, PNG, WEBP, AVIF, and HEIC right in your browser"
          />
        ) : (
          <>
            {isProcessing && (
              <div className="mb-3 p-3 rounded-lg bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800/40">
                <div className="flex items-center justify-between text-xs font-bold text-[#6d28d9] dark:text-[#c190ff] mb-1.5">
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#6d28d9] dark:text-[#c190ff]" />
                    <span>{processStatus || 'Cutting out background...'}</span>
                  </span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-orange-200/60 dark:bg-orange-900/40 overflow-hidden">
                  <div
                    style={{ width: `${Math.max(8, progressPercent)}%` }}
                    className="h-full bg-[#6d28d9] dark:bg-[#c190ff] transition-all duration-300"
                  />
                </div>
                <span className="text-[10px] text-[#333333] dark:text-[#d1d2d5] mt-1 block">
                  Everything runs locally on your own device. Your photo never leaves your browser.
                </span>
              </div>
            )}

            <div
              ref={previewContainerRef}
              className="rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#fafafa] dark:bg-[#0b0d0a] p-2.5 sm:p-3 text-center overflow-hidden relative flex items-center justify-center min-h-[200px] sm:min-h-[260px]"
            >
              <div
                className="inline-block mx-auto rounded-md border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] shadow-sm max-w-full overflow-hidden select-none"
                style={{
                  backgroundImage:
                    bgMode === 'transparent'
                      ? 'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)'
                      : 'none',
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                  backgroundColor: bgMode === 'transparent' ? '#ffffff' : 'transparent',
                }}
              >
                <canvas
                  ref={previewCanvasRef}
                  onMouseDown={handlePointerDown}
                  onMouseMove={handlePointerMove}
                  onMouseUp={handlePointerUp}
                  onMouseLeave={handlePointerUp}
                  onTouchStart={handlePointerDown}
                  onTouchMove={handlePointerMove}
                  onTouchEnd={handlePointerUp}
                  className={`max-h-[260px] sm:max-h-[300px] xl:max-h-[360px] max-w-full mx-auto block ${
                    compareMode
                      ? 'cursor-ew-resize touch-none'
                      : activeTool === 'erase' || activeTool === 'restore'
                      ? 'cursor-pointer touch-none'
                      : 'cursor-default'
                  }`}
                />
              </div>
            </div>
          </>
        )}
      </StudioWorkspace>
    </div>
  );
}

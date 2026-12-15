/**
 * Client-side localStorage persistence helpers for Recently Used Tools
 * and per-tool remembered settings.
 */

const RECENT_TOOLS_KEY = 'imagetrim_recent_tools';
const SETTINGS_PREFIX = 'imagetrim_tool_settings_';
const MAX_RECENT_TOOLS = 4;

export const TRACKABLE_TOOLS = {
  '/compress-image': { label: 'Smart Compress', shortDesc: 'Target KB / MB' },
  '/compress-image-under-100kb': { label: 'Under 100KB', shortDesc: 'Form upload limit' },
  '/compress-image-to-50kb': { label: 'Compress to 50KB', shortDesc: 'Passport & forms' },
  '/compress-image-to-20kb': { label: 'Compress to 20KB', shortDesc: 'Signatures & KYC' },
  '/remove-background': { label: 'Remove Background', shortDesc: 'Transparent PNG' },
  '/resize-image': { label: 'Resize & Crop', shortDesc: 'Pixels & ratio' },
  '/crop-image': { label: 'Crop Image', shortDesc: 'Visual framer' },
  '/passport-size-photo-maker': { label: 'Passport Maker', shortDesc: '35×45mm @ 300 DPI' },
  '/ssc-photo-and-signature-resize': { label: 'SSC Photo & Sign', shortDesc: '20-50KB & 10-20KB' },
  '/upsc-photo-resize': { label: 'UPSC Photo Resize', shortDesc: 'CSE / NDA / CDS' },
  '/pan-card-photo-signature-resize': { label: 'PAN Photo & Sign', shortDesc: '213×213px 300 DPI' },
  '/passport-photo-4x6-print-sheet': { label: '4×6 Print Sheet', shortDesc: 'Printable 300 DPI' },
  '/hindi/photo-ka-size-kam-kare': { label: 'Photo Size Kam Kare', shortDesc: 'Hindi compressor' },
  '/image-converter': { label: 'Image Converter', shortDesc: 'JPG, PNG, WebP' },
  '/jpg-to-webp-converter': { label: 'JPG to WebP', shortDesc: 'Lightweight WebP' },
  '/png-to-jpg-converter': { label: 'PNG to JPG', shortDesc: 'White background' },
  '/image-to-pdf': { label: 'PDF Suite', shortDesc: 'Compress & merge' },
  '/change-image-dpi': { label: 'Change DPI', shortDesc: '200 / 300 / 600' },
  '/watermark-image': { label: 'Watermark', shortDesc: 'Text & brand logo' },
  '/rotate-image': { label: 'Rotate & Flip', shortDesc: 'Straighten & turn' },
  '/image-to-base64': { label: 'Base64 Tool', shortDesc: 'Encode & decode' },
  '/bulk-image-converter': { label: 'Bulk Convert', shortDesc: 'Up to 50 to ZIP' },
};

export function recordRecentTool(pathname) {
  if (typeof window === 'undefined' || !pathname) return;
  const meta = TRACKABLE_TOOLS[pathname];
  if (!meta) return;

  try {
    const raw = window.localStorage.getItem(RECENT_TOOLS_KEY);
    const current = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(current) ? current : [];
    const next = [
      { path: pathname, label: meta.label, shortDesc: meta.shortDesc, usedAt: Date.now() },
      ...list.filter((item) => item && item.path !== pathname),
    ].slice(0, MAX_RECENT_TOOLS);
    window.localStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function getRecentTools() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_TOOLS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && item.path && TRACKABLE_TOOLS[item.path]);
  } catch {
    return [];
  }
}

export function clearRecentTools() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(RECENT_TOOLS_KEY);
  } catch {
    // Ignore
  }
}

export function loadToolSettings(toolKey, fallbackDefaults) {
  if (typeof window === 'undefined' || !toolKey) return fallbackDefaults;
  try {
    const raw = window.localStorage.getItem(`${SETTINGS_PREFIX}${toolKey}`);
    if (!raw) return fallbackDefaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallbackDefaults;
    return { ...fallbackDefaults, ...parsed };
  } catch {
    return fallbackDefaults;
  }
}

export function saveToolSettings(toolKey, settingsObj) {
  if (typeof window === 'undefined' || !toolKey) return;
  try {
    window.localStorage.setItem(`${SETTINGS_PREFIX}${toolKey}`, JSON.stringify(settingsObj));
  } catch {
    // Ignore
  }
}

export function clearToolSettings(toolKey) {
  if (typeof window === 'undefined' || !toolKey) return;
  try {
    window.localStorage.removeItem(`${SETTINGS_PREFIX}${toolKey}`);
  } catch {
    // Ignore
  }
}


import React, { useState, useEffect, useRef, useCallback } from 'react';
import JSZip from 'jszip';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { TOOL_CONTENT } from '../seo/toolContent';
import UploadZone from '../components/UploadZone';
import CropTool from '../components/CropTool';
import StudioWorkspace from '../components/StudioWorkspace';
import ToolContentSection from '../components/ToolContentSection';
import useClipboardPaste from '../hooks/useClipboardPaste';
import { embedDpi } from '../utils/dpiUtils';
import {
  prepareImageFile,
  deduplicateBatchNames,
  fmtBytes,
  getExt,
  downloadBlob,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import { useToast } from '../context/ToastContext';
import { loadToolSettings, saveToolSettings, clearToolSettings } from '../utils/storageUtils';
import {
  Maximize2, Download, Eye, Lock, Unlock, Scissors, Move, ZoomIn, RotateCcw
} from 'lucide-react';

const PRESETS = [
  { id: 'hd-720', label: 'HD 720p', w: 1280, h: 720 },
  { id: 'fhd-1080', label: 'Full HD', w: 1920, h: 1080 },
  { id: '4k-ultra', label: '4K Ultra', w: 3840, h: 2160 },
  { id: 'insta-square', label: 'Insta Square', w: 1080, h: 1080 },
  { id: 'insta-story', label: 'Insta Story', w: 1080, h: 1920 },
  { id: 'fb-cover', label: 'Facebook', w: 1200, h: 630 },
  { id: 'tw-banner', label: 'Twitter Banner', w: 1500, h: 500 },
  { id: 'web-800', label: '800 × 600', w: 800, h: 600 },
];

const PASSPORT_PRESETS = [
  { id: 'india-uk-35x45', label: 'India / UK 35×45mm', w: 413, h: 531, dpi: 300 },
  { id: 'us-passport-2x2', label: 'US Passport 2×2"', w: 600, h: 600, dpi: 300 },
  { id: 'schengen-visa', label: 'Schengen Visa', w: 413, h: 531, dpi: 300 },
  { id: 'ssc-photo', label: 'SSC Photo (3.5×4.5cm)', w: 413, h: 531, maxKB: 50, dpi: 300 },
  { id: 'ssc-sign', label: 'SSC Signature (4×2cm)', w: 472, h: 236, maxKB: 20, dpi: 300 },
  { id: 'upsc-photo', label: 'UPSC Photo (350×350)', w: 500, h: 500, maxKB: 300, dpi: 300 },
  { id: 'pan-nsdl-photo', label: 'PAN NSDL (213×213)', w: 213, h: 213, maxKB: 50, dpi: 300 },
  { id: 'pan-sign', label: 'PAN Signature (4.5×2cm)', w: 354, h: 157, maxKB: 50, dpi: 200 },
  { id: 'stamp-size', label: 'Stamp Size (20×25mm)', w: 236, h: 295, dpi: 300 },
  { id: 'visa-51mm', label: 'Visa Square 51mm', w: 600, h: 600, dpi: 300 },
];

const PERCENT_PRESETS = [25, 50, 75, 150, 200];

function drawFittedImage(ctx, img, targetW, targetH, { fitMode = 'stretch', zoom = 1, panX = 0, panY = 0, format = 'image/jpeg' } = {}) {
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
  } else {
    ctx.clearRect(0, 0, targetW, targetH);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (fitMode === 'cover') {
    const safeZoom = Math.max(1, Math.min(3, zoom || 1));
    const baseScale = Math.max(targetW / img.width, targetH / img.height);
    const drawScale = baseScale * safeZoom;
    const drawW = img.width * drawScale;
    const drawH = img.height * drawScale;
    const maxOffsetX = Math.max(0, (drawW - targetW) / 2);
    const maxOffsetY = Math.max(0, (drawH - targetH) / 2);
    const dx = (targetW - drawW) / 2 + Math.max(-1, Math.min(1, panX)) * maxOffsetX;
    const dy = (targetH - drawH) / 2 + Math.max(-1, Math.min(1, panY)) * maxOffsetY;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    ctx.drawImage(img, 0, 0, targetW, targetH);
  }
}

async function renderResizedBlob(img, w, h, format, options = {}) {
  const { fitMode = 'stretch', zoom = 1, panX = 0, panY = 0, maxKB = null, dpi = null } = options;
  const safeW = Math.max(1, Math.round(w));
  const safeH = Math.max(1, Math.round(h));
  const canvas = document.createElement('canvas');
  canvas.width = safeW;
  canvas.height = safeH;
  const ctx = canvas.getContext('2d');

  drawFittedImage(ctx, img, safeW, safeH, { fitMode, zoom, panX, panY, format });

  const toBlobAsync = (q) =>
    new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error(`Browser could not encode resized ${format} output.`))),
        format,
        q
      );
    });

  let finalBlob = await toBlobAsync(0.95);

  if (maxKB && Number(maxKB) > 0 && (format === 'image/jpeg' || format === 'image/webp')) {
    const limitBytes = Number(maxKB) * 1024;
    if (finalBlob.size > limitBytes) {
      let lo = 0.12;
      let hi = 0.94;
      let best = finalBlob;
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        const candidate = await toBlobAsync(mid);
        if (candidate.size <= limitBytes) {
          best = candidate;
          lo = mid;
        } else {
          hi = mid;
          if (best.size > limitBytes && candidate.size < best.size) {
            best = candidate;
          }
        }
      }
      finalBlob = best;
    }
  }

  if (dpi && (format === 'image/jpeg' || format === 'image/png')) {
    try {
      finalBlob = await embedDpi(finalBlob, dpi, format);
    } catch {
      // Keep encoded blob if DPI header tag fails
    }
  }

  return {
    blob: finalBlob,
    dataUrl: canvas.toDataURL(format, 0.92),
    w: safeW,
    h: safeH,
  };
}

export default function ResizePage({
  seoKey = 'resize',
  initialTab = 'resize',
  isPassportMode = false,
  initialPresetId = null,
}) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.resize;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.resize;

  const defaultPassportPreset =
    PASSPORT_PRESETS.find((p) => p.id === initialPresetId) || PASSPORT_PRESETS[0];

  const savedResize = loadToolSettings(seoKey, {
    format: 'image/jpeg',
    fitMode: isPassportMode ? 'cover' : 'stretch',
    selectedPresetId: isPassportMode ? defaultPassportPreset.id : null,
    targetMaxKB: isPassportMode && defaultPassportPreset.maxKB ? String(defaultPassportPreset.maxKB) : '',
  });

  const [items, setItems] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [width, setWidth] = useState(isPassportMode ? defaultPassportPreset.w : 0);
  const [height, setHeight] = useState(isPassportMode ? defaultPassportPreset.h : 0);
  const [resizeMode, setResizeMode] = useState('pixels');
  const [percent, setPercent] = useState(50);
  const [lockAspect, setLockAspect] = useState(!isPassportMode);
  const [format, setFormat] = useState(savedResize.format);
  const [fitMode, setFitMode] = useState(savedResize.fitMode);
  const [selectedPresetId, setSelectedPresetId] = useState(savedResize.selectedPresetId);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [targetMaxKB, setTargetMaxKB] = useState(savedResize.targetMaxKB);
  const [targetDpi, setTargetDpi] = useState(
    isPassportMode && defaultPassportPreset.dpi ? defaultPassportPreset.dpi : null
  );

  const [previewSrc, setPreviewSrc] = useState(null);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);
  const [cropBoxPixels, setCropBoxPixels] = useState({ width: 0, height: 0, x: 0, y: 0, ratio: 'free' });

  const cropToolRef = useRef(null);
  const liveCanvasRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, startY: 0, startPanX: 0, startPanY: 0 });

  const primaryItem = items[0] || null;
  const isBatch = items.length > 1;

  useEffect(() => {
    saveToolSettings(seoKey, {
      format,
      fitMode,
      selectedPresetId,
      targetMaxKB,
    });
  }, [seoKey, format, fitMode, selectedPresetId, targetMaxKB]);

  useEffect(() => {
    const presetObj = PASSPORT_PRESETS.find((p) => p.id === initialPresetId) || PASSPORT_PRESETS[0];
    setActiveTab(initialTab);
    setLockAspect(!isPassportMode);
    setFitMode(isPassportMode ? 'cover' : 'stretch');
    setZoom(1);
    setPanX(0);
    setPanY(0);
    if (isPassportMode) {
      setSelectedPresetId(presetObj.id);
      setResizeMode('pixels');
      setWidth(presetObj.w);
      setHeight(presetObj.h);
      setTargetMaxKB(presetObj.maxKB ? String(presetObj.maxKB) : '');
      setTargetDpi(presetObj.dpi || 300);
    } else {
      setSelectedPresetId(null);
      setTargetMaxKB('');
      setTargetDpi(null);
      if (primaryItem?.img) {
        setWidth(primaryItem.img.width);
        setHeight(primaryItem.img.height);
      }
    }
  }, [initialTab, isPassportMode, initialPresetId, seoKey]);

  const handleFilesSelected = useCallback(async (files) => {
    if (!files || !files.length) return;
    setErrorMsg('');

    const allowMultiple = activeTab === 'resize';
    const incoming = allowMultiple ? Array.from(files).slice(0, 30) : [files[0]];
    const loaded = [];
    const failed = [];

    for (let i = 0; i < incoming.length; i++) {
      try {
        const prep = await prepareImageFile(incoming[i]);
        loaded.push({
          id: `${Date.now()}-${i}-${prep.file.name}`,
          file: prep.file,
          src: prep.src,
          img: prep.img,
        });
      } catch (err) {
        failed.push(`${incoming[i]?.name || 'File'}: ${err?.message || 'Invalid image'}`);
      }
    }

    if (loaded.length === 0) {
      const msg = failed[0] || 'Failed to load image file.';
      setErrorMsg(msg);
      showToast(msg, 'error');
      return;
    }

    if (failed.length > 0) {
      const warn = `Skipped ${failed.length} invalid file(s): ${failed.join(' | ')}`;
      setErrorMsg(warn);
      showToast(warn, 'error');
    }

    const firstImg = loaded[0].img;
    setItems(loaded);
    setOrigW(firstImg.width);
    setOrigH(firstImg.height);
    setZoom(1);
    setPanX(0);
    setPanY(0);

    if (isPassportMode) {
      const activeP = PASSPORT_PRESETS.find((p) => p.id === (selectedPresetId || initialPresetId)) || PASSPORT_PRESETS[0];
      setResizeMode('pixels');
      setFitMode('cover');
      setSelectedPresetId(activeP.id);
      setWidth(activeP.w);
      setHeight(activeP.h);
      setTargetMaxKB(activeP.maxKB ? String(activeP.maxKB) : '');
      setTargetDpi(activeP.dpi || 300);
    } else {
      setWidth(firstImg.width);
      setHeight(firstImg.height);
      setSelectedPresetId(null);
    }
    setPreviewSrc(null);
    setIsDrawerOpen(true);
    showToast(
      loaded.length > 1
        ? `${loaded.length} images loaded for batch resize!`
        : 'Image loaded! Ready to resize or crop.',
      'success'
    );
  }, [activeTab, isPassportMode, selectedPresetId, initialPresetId, showToast]);

  useClipboardPaste(handleFilesSelected, { multiple: activeTab === 'resize', enabled: true });

  // Render live interactive framing preview canvas when fitMode === 'cover' (including Passport Mode)
  useEffect(() => {
    saveToolSettings(seoKey, {
      format,
      fitMode,
      selectedPresetId,
      targetMaxKB,
    });
  }, [seoKey, format, fitMode, selectedPresetId, targetMaxKB]);

  useEffect(() => {
    if (!primaryItem?.img || isBatch || activeTab !== 'resize' || fitMode !== 'cover' || !liveCanvasRef.current) {
      return;
    }
    const targetW = Math.max(1, width || primaryItem.img.width);
    const targetH = Math.max(1, height || primaryItem.img.height);
    const maxDisplayDim = 320;
    const previewScale = Math.min(1, maxDisplayDim / Math.max(targetW, targetH));
    const cw = Math.max(40, Math.round(targetW * previewScale));
    const ch = Math.max(40, Math.round(targetH * previewScale));

    const canvas = liveCanvasRef.current;
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    drawFittedImage(ctx, primaryItem.img, cw, ch, {
      fitMode: 'cover',
      zoom,
      panX,
      panY,
      format,
    });
  }, [primaryItem, isBatch, activeTab, fitMode, width, height, zoom, panX, panY, format]);

  const getPointerPos = (e) => {
    if (e.touches && e.touches.length > 0) {
      return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    return { x: e.clientX, y: e.clientY };
  };

  const handleFramePointerDown = (e) => {
    if (fitMode !== 'cover') return;
    const pos = getPointerPos(e);
    dragStateRef.current = {
      active: true,
      startX: pos.x,
      startY: pos.y,
      startPanX: panX,
      startPanY: panY,
    };
  };

  const handleFramePointerMove = (e) => {
    if (!dragStateRef.current.active || !liveCanvasRef.current) return;
    const pos = getPointerPos(e);
    const rect = liveCanvasRef.current.getBoundingClientRect();
    const dxNorm = rect.width > 0 ? ((pos.x - dragStateRef.current.startX) / (rect.width * 0.45)) : 0;
    const dyNorm = rect.height > 0 ? ((pos.y - dragStateRef.current.startY) / (rect.height * 0.45)) : 0;
    setPanX(Math.max(-1, Math.min(1, dragStateRef.current.startPanX + dxNorm)));
    setPanY(Math.max(-1, Math.min(1, dragStateRef.current.startPanY + dyNorm)));
  };

  const handleFramePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const handleWidthChange = (val) => {
    const parsed = parseInt(val, 10);
    const w = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
    setSelectedPresetId(null);
    setWidth(w);
    if (lockAspect && origW > 0) {
      setHeight(Math.max(1, Math.round((w * origH) / origW)));
    }
  };

  const handleHeightChange = (val) => {
    const parsed = parseInt(val, 10);
    const h = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
    setSelectedPresetId(null);
    setHeight(h);
    if (lockAspect && origH > 0) {
      setWidth(Math.max(1, Math.round((h * origW) / origH)));
    }
  };

  const handlePercentChange = (pctVal) => {
    const pct = Math.max(5, Math.min(500, parseInt(pctVal, 10) || 50));
    setSelectedPresetId(null);
    setPercent(pct);
    setResizeMode('percent');
    if (origW > 0 && origH > 0) {
      setWidth(Math.max(1, Math.round((origW * pct) / 100)));
      setHeight(Math.max(1, Math.round((origH * pct) / 100)));
    }
  };

  const applyPreset = (preset) => {
    setResizeMode('pixels');
    setSelectedPresetId(preset.id);
    setWidth(preset.w);
    setHeight(preset.h);
    if (isPassportMode || preset.dpi) {
      setFitMode('cover');
      setZoom(1);
      setPanX(0);
      setPanY(0);
    }
    setTargetMaxKB(preset.maxKB ? String(preset.maxKB) : '');
    setTargetDpi(preset.dpi || null);
    showToast(`Set to ${preset.label} (${preset.w}×${preset.h})`, 'info');
  };

  const computeTargetDimsForItem = (itemImg) => {
    if (resizeMode === 'percent') {
      return {
        w: Math.max(1, Math.round((itemImg.width * percent) / 100)),
        h: Math.max(1, Math.round((itemImg.height * percent) / 100)),
      };
    }
    return {
      w: Math.max(1, width || itemImg.width),
      h: Math.max(1, height || itemImg.height),
    };
  };

  const handlePreview = async () => {
    if (!primaryItem?.img || width <= 0 || height <= 0) {
      setErrorMsg('Please enter valid positive pixel dimensions.');
      return;
    }
    setErrorMsg('');
    try {
      const dims = computeTargetDimsForItem(primaryItem.img);
      const res = await renderResizedBlob(primaryItem.img, dims.w, dims.h, format, {
        fitMode,
        zoom,
        panX,
        panY,
        maxKB: targetMaxKB ? Number(targetMaxKB) : null,
        dpi: targetDpi,
      });
      setPreviewSrc(res.dataUrl);
      showToast('Preview updated!', 'info');
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to generate preview.');
      showToast('Preview failed.', 'error');
    }
  };

  const handleResizeDownloadSingle = async (item) => {
    if (!item?.img || width <= 0 || height <= 0) {
      setErrorMsg('Please check width and height dimensions.');
      showToast('Please check dimensions!', 'error');
      return;
    }
    setErrorMsg('');
    try {
      const dims = computeTargetDimsForItem(item.img);
      const res = await renderResizedBlob(item.img, dims.w, dims.h, format, {
        fitMode,
        zoom,
        panX,
        panY,
        maxKB: targetMaxKB ? Number(targetMaxKB) : null,
        dpi: targetDpi,
      });
      const baseName = item.file.name.replace(/\.[^.]+$/, '') || 'resized';
      const ext = getExt(format);
      downloadBlob(res.blob, `${baseName}_${dims.w}x${dims.h}.${ext}`);
      celebrateOncePerSession();
      showToast(`Downloaded ${dims.w}×${dims.h} (${fmtBytes(res.blob.size)})!`, 'success');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to resize image.');
      showToast('Failed to resize image.', 'error');
    }
  };

  const handleBatchResizeZip = async () => {
    if (!items.length) return;
    setErrorMsg('');
    setIsProcessingBatch(true);
    try {
      const zip = new JSZip();
      const ext = getExt(format);
      const { resolvedNames, renamedNotices } = deduplicateBatchNames(
        items.map((it) => it.file),
        ext
      );

      let successCount = 0;
      const failed = [];
      for (let i = 0; i < items.length; i++) {
        try {
          const dims = computeTargetDimsForItem(items[i].img);
          const res = await renderResizedBlob(items[i].img, dims.w, dims.h, format, {
            fitMode,
            zoom: 1,
            panX: 0,
            panY: 0,
            maxKB: targetMaxKB ? Number(targetMaxKB) : null,
            dpi: targetDpi,
          });
          zip.file(resolvedNames[i], res.blob);
          successCount++;
        } catch (err) {
          failed.push(`${items[i].file.name}: ${err?.message || 'Resize error'}`);
        }
      }

      if (successCount === 0) {
        throw new Error(failed.join(' | ') || 'All batch resize items failed.');
      }
      if (failed.length > 0) {
        setErrorMsg(`Skipped ${failed.length} failed item(s): ${failed.join(' | ')}`);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, 'imagetrim_resized_batch.zip');
      celebrateOncePerSession();
      if (renamedNotices.length > 0) {
        showToast(`Downloaded ZIP (${successCount} resized). Duplicate filenames renamed automatically.`, 'info');
      } else {
        showToast(`${successCount} resized images downloaded as ZIP!`, 'success');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Batch resize failed.');
      showToast('Batch resize failed.', 'error');
    } finally {
      setIsProcessingBatch(false);
    }
  };

  const handleCancel = () => {
    setItems([]);
    setPreviewSrc(null);
    setErrorMsg('');
    showToast('Image removed', 'info');
  };

  const activePresets = isPassportMode ? PASSPORT_PRESETS : PRESETS;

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

      <StudioWorkspace
        compactHero={{
          badge: isPassportMode ? '300 DPI Passport Studio' : 'Pixel & Ratio Studio',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
          directAnswer: content.directSummary,
        }}
        hasSelection={items.length > 0}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        drawerLabel="Resize & Crop Panel"
        errorMessage={errorMsg}
        onDismissError={() => setErrorMsg('')}
        previewTitle={
          items.length === 0
            ? ''
            : activeTab === 'crop'
            ? 'Interactive Visual Crop Workspace'
            : isBatch
            ? `Batch Resize Queue (${items.length} images)`
            : 'Dimension Resize Preview'
        }
        drawerIcon={activeTab === 'resize' ? <Maximize2 className="w-4 h-4" /> : <Scissors className="w-4 h-4" />}
        drawerTitle={isBatch ? `${items.length} Images in Queue` : primaryItem?.file.name || ''}
        drawerSubtitle={
          isBatch
            ? resizeMode === 'percent'
              ? `Scaling each image to ${percent}%`
              : `Scaling each image to ${width}×${height}px`
            : primaryItem
            ? `${fmtBytes(primaryItem.file.size)} · ${origW}×${origH}px`
            : ''
        }
        onRemove={handleCancel}
        removeLabel={isBatch ? 'Clear All' : 'Remove'}
        drawerHeaderExtra={
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('resize')}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md text-[11px] font-semibold transition-all border ${
                activeTab === 'resize'
                  ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] font-bold shadow-xs'
                  : 'bg-white dark:bg-[#181c16] border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.2)] text-[#333333] dark:text-[#d1d2d5]'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" /> Dimension Resize
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('crop')}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md text-[11px] font-semibold transition-all border ${
                activeTab === 'crop'
                  ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] font-bold shadow-xs'
                  : 'bg-white dark:bg-[#181c16] border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.2)] text-[#333333] dark:text-[#d1d2d5]'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" /> Visual Crop
            </button>
          </div>
        }
        drawerContent={
          <>
            <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                Output Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
              >
                <option value="image/jpeg">JPG / JPEG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WEBP</option>
              </select>
            </div>

            {activeTab === 'resize' ? (
              <>
                <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                      Resize By
                    </span>
                    <div className="flex items-center gap-1 text-[10px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setResizeMode('pixels')}
                        className={`px-2 py-0.5 rounded-full border transition-all ${
                          resizeMode === 'pixels'
                            ? 'bg-[#181e15] border-[#181e15] text-[#ffffff] dark:bg-[#ffffff] dark:border-[#ffffff] dark:text-[#181e15]'
                            : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] text-[#333333] dark:text-[#d1d2d5]'
                        }`}
                      >
                        Pixels
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePercentChange(percent)}
                        className={`px-2 py-0.5 rounded-full border transition-all ${
                          resizeMode === 'percent'
                            ? 'bg-[#181e15] border-[#181e15] text-[#ffffff] dark:bg-[#ffffff] dark:border-[#ffffff] dark:text-[#181e15]'
                            : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] text-[#333333] dark:text-[#d1d2d5]'
                        }`}
                      >
                        Percentage (%)
                      </button>
                    </div>
                  </div>

                  {resizeMode === 'percent' ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-5 gap-1">
                        {PERCENT_PRESETS.map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => handlePercentChange(pct)}
                            className={`py-1 rounded-md border text-[11px] font-bold transition-all ${
                              percent === pct
                                ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15]'
                                : 'border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff]'
                            }`}
                          >
                            {pct}%
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="10"
                          max="250"
                          value={percent}
                          onChange={(e) => handlePercentChange(e.target.value)}
                          className="flex-1 h-1.5 accent-[#6d28d9] dark:accent-[#c190ff]"
                        />
                        <input
                          type="number"
                          min="5"
                          max="500"
                          value={percent}
                          onChange={(e) => handlePercentChange(e.target.value)}
                          className="w-14 px-1.5 py-1 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-white dark:bg-[#181c16] text-xs font-bold text-center text-[#181e15] dark:text-[#ffffff]"
                        />
                        <span className="text-xs font-bold text-[#333333] dark:text-[#d1d2d5]">%</span>
                      </div>
                      {!isBatch && primaryItem && (
                        <div className="text-[10px] text-[#333333] dark:text-[#d1d2d5]">
                          Result: <strong className="text-[#6d28d9] dark:text-[#c190ff]">{width} × {height} px</strong>
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                            Width (px)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={width}
                            onChange={(e) => handleWidthChange(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                            Height (px)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={height}
                            onChange={(e) => handleHeightChange(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 p-2 rounded-md border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#f8f8fa] dark:bg-[#181c16]">
                        <button
                          type="button"
                          onClick={() => setLockAspect(!lockAspect)}
                          className={`p-1.5 rounded-md transition-colors ${
                            lockAspect
                              ? 'bg-[#181e15] text-[#ffffff] dark:bg-[#ffffff] dark:text-[#181e15]'
                              : 'border border-[rgba(24,30,21,0.2)] text-[#333333] dark:text-[#d1d2d5]'
                          }`}
                        >
                          {lockAspect ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>
                        <div className="text-[11px]">
                          <span className="font-bold text-[#181e15] dark:text-[#ffffff]">Lock Aspect Ratio</span>
                          <span className="text-[#333333] dark:text-[#d1d2d5] block text-[10px]">
                            {lockAspect ? 'Proportional scaling on.' : 'Free dimensions.'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-1 space-y-2 border-t border-[rgba(24,30,21,0.06)] dark:border-[rgba(255,255,255,0.08)]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                            Framing Fit
                          </span>
                          <div className="flex items-center gap-1 text-[10px] font-semibold">
                            <button
                              type="button"
                              onClick={() => setFitMode('cover')}
                              className={`px-2 py-0.5 rounded-full border transition-all ${
                                fitMode === 'cover'
                                  ? 'bg-[#181e15] border-[#181e15] text-[#ffffff] dark:bg-[#ffffff] dark:border-[#ffffff] dark:text-[#181e15]'
                                  : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] text-[#333333] dark:text-[#d1d2d5]'
                              }`}
                            >
                              Cover Crop (No Stretch)
                            </button>
                            <button
                              type="button"
                              onClick={() => setFitMode('stretch')}
                              className={`px-2 py-0.5 rounded-full border transition-all ${
                                fitMode === 'stretch'
                                  ? 'bg-[#181e15] border-[#181e15] text-[#ffffff] dark:bg-[#ffffff] dark:border-[#ffffff] dark:text-[#181e15]'
                                  : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] text-[#333333] dark:text-[#d1d2d5]'
                              }`}
                            >
                              Stretch
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                            Max Output Size (Optional KB Limit)
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="5"
                              placeholder="No limit"
                              value={targetMaxKB}
                              onChange={(e) => setTargetMaxKB(e.target.value)}
                              className="flex-1 px-2.5 py-1 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                            />
                            <span className="text-[11px] font-bold text-[#333333] dark:text-[#d1d2d5]">KB</span>
                            {targetMaxKB && (
                              <button
                                type="button"
                                onClick={() => setTargetMaxKB('')}
                                className="px-2 py-1 rounded text-[10px] font-semibold bg-[#f8f8fa] dark:bg-[#181c16] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)]"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-2">
                    {isPassportMode ? 'Passport & Exam Presets (300 DPI)' : 'Social & Screen Presets'}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {activePresets.map((p) => {
                      const isPresetActive =
                        resizeMode === 'pixels' &&
                        selectedPresetId === p.id &&
                        width === p.w &&
                        height === p.h;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => applyPreset(p)}
                          className={`p-1.5 rounded-md border text-center transition-all flex flex-col items-center justify-center ${
                            isPresetActive
                              ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] shadow-xs'
                              : 'border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#181e15]'
                          }`}
                        >
                          <span className="text-[10px] font-bold leading-tight">{p.label}</span>
                          <span className="text-[9px] opacity-80 font-normal">
                            {p.w}×{p.h}{p.maxKB ? ` · <${p.maxKB}KB` : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearToolSettings(seoKey);
                    const presetObj =
                      PASSPORT_PRESETS.find((p) => p.id === initialPresetId) || PASSPORT_PRESETS[0];
                    setFormat('image/jpeg');
                    setFitMode(isPassportMode ? 'cover' : 'stretch');
                    setZoom(1);
                    setPanX(0);
                    setPanY(0);
                    if (isPassportMode) {
                      setSelectedPresetId(presetObj.id);
                      setWidth(presetObj.w);
                      setHeight(presetObj.h);
                      setTargetMaxKB(presetObj.maxKB ? String(presetObj.maxKB) : '');
                      setTargetDpi(presetObj.dpi || 300);
                    } else {
                      setSelectedPresetId(null);
                      setTargetMaxKB('');
                      setTargetDpi(null);
                      if (primaryItem?.img) {
                        setWidth(primaryItem.img.width);
                        setHeight(primaryItem.img.height);
                      }
                    }
                    showToast('Reset to default settings.', 'info');
                  }}
                  className="w-full py-1.5 rounded-md border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-white dark:bg-[#111310] text-[11px] font-semibold text-[#333333] dark:text-[#d1d2d5] hover:border-[#6d28d9] transition-colors"
                >
                  Reset defaults
                </button>
              </>
            ) : (
              <div className="rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] overflow-hidden">
                <div className="px-3.5 py-2.5 border-b border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] text-sm font-semibold text-center text-[#181e15] dark:text-[#ffffff]">
                  Crop options
                </div>

                {primaryItem ? (
                  <div className="divide-y divide-[rgba(24,30,21,0.08)] dark:divide-[rgba(255,255,255,0.08)]">
                    {[
                      { key: 'width', label: 'Width (px)', min: 1, max: Math.max(1, origW) },
                      { key: 'height', label: 'Height (px)', min: 1, max: Math.max(1, origH) },
                      { key: 'x', label: 'Position X (px)', min: 0, max: Math.max(0, origW - (cropBoxPixels.width || 1)) },
                      { key: 'y', label: 'Position Y (px)', min: 0, max: Math.max(0, origH - (cropBoxPixels.height || 1)) },
                    ].map((fieldItem) => (
                      <div key={fieldItem.key} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                        <label
                          htmlFor={`crop-option-${fieldItem.key}`}
                          className="text-xs font-medium text-[#181e15] dark:text-[#ffffff]"
                        >
                          {fieldItem.label}
                        </label>
                        <input
                          id={`crop-option-${fieldItem.key}`}
                          type="number"
                          min={fieldItem.min}
                          max={fieldItem.max}
                          value={cropBoxPixels[fieldItem.key] ?? 0}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              setCropBoxPixels((prev) => ({ ...prev, [fieldItem.key]: '' }));
                              return;
                            }
                            const num = parseInt(raw, 10);
                            if (!Number.isFinite(num)) return;
                            const next = {
                              ...cropBoxPixels,
                              [fieldItem.key]: num,
                            };
                            setCropBoxPixels(next);
                            cropToolRef.current?.setCropFromPixels({
                              width: next.width === '' ? 1 : next.width,
                              height: next.height === '' ? 1 : next.height,
                              x: next.x === '' ? 0 : next.x,
                              y: next.y === '' ? 0 : next.y,
                              field: fieldItem.key,
                            });
                          }}
                          onBlur={() => {
                            cropToolRef.current?.setCropFromPixels({
                              width: cropBoxPixels.width === '' ? 1 : cropBoxPixels.width,
                              height: cropBoxPixels.height === '' ? 1 : cropBoxPixels.height,
                              x: cropBoxPixels.x === '' ? 0 : cropBoxPixels.x,
                              y: cropBoxPixels.y === '' ? 0 : cropBoxPixels.y,
                              field: fieldItem.key,
                            });
                          }}
                          className="w-24 px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs text-left outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 text-[11px] text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                    Upload an image on the left to adjust exact crop Width, Height, Position X, and Position Y or drag the visual frame handles.
                  </div>
                )}
              </div>
            )}
          </>
        }
        actions={
          items.length > 0 && activeTab === 'resize' ? (
            isBatch ? (
              <button
                type="button"
                onClick={handleBatchResizeZip}
                disabled={isProcessingBatch}
                className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-xs sm:text-sm font-bold shadow-sm transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
              >
                <Download className="w-4 h-4" />{' '}
                {isProcessingBatch
                  ? 'Resizing Batch...'
                  : `Resize All & Download ZIP (${items.length} Images)`}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handlePreview}
                  aria-label="Preview scaled render"
                  title="Preview scaled render"
                  className="inline-flex items-center justify-center px-3.5 py-2.5 rounded-md border border-[rgba(24,30,21,0.2)] dark:border-[rgba(255,255,255,0.2)] bg-transparent hover:bg-[rgba(24,30,21,0.05)] hover:border-[#6d28d9] dark:hover:bg-[rgba(255,255,255,0.06)] dark:hover:border-[#c190ff] text-[#181e15] dark:text-[#ffffff] transition-colors shrink-0 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleResizeDownloadSingle(primaryItem)}
                  className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-xs sm:text-sm font-bold shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                >
                  <Download className="w-4 h-4" /> Resize &amp; Download ({width} × {height})
                </button>
              </>
            )
          ) : null
        }
        belowContent={<ToolContentSection content={content} />}
      >
        {items.length === 0 ? (
          <UploadZone
            compact
            multiple={activeTab === 'resize'}
            enablePaste={false}
            onFilesSelected={handleFilesSelected}
            title={activeTab === 'crop' ? 'Drop image to crop visually' : 'Drop 1 or multiple images to resize or crop'}
            subtitle="Supports JPG, PNG, WebP, AVIF, BMP, TIFF, HEIC to resize single or batch photos cleanly"
          />
        ) : activeTab === 'resize' ? (
          !isBatch ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-1">
              <div className="p-3 rounded-xl border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#fafafa] dark:bg-[#0b0d0a] text-center flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-[#333333] dark:text-[#d1d2d5] uppercase tracking-wider block mb-2">
                    Original ({origW} × {origH} px)
                  </span>
                  <img
                    src={primaryItem.src}
                    alt={`Original image (${origW} by ${origH} pixels)`}
                    loading="lazy"
                    decoding="async"
                    className="max-h-56 xl:max-h-64 mx-auto rounded-md object-contain border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white dark:bg-black"
                  />
                </div>
                <div className="mt-2 flex items-center justify-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#252525] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.15)] text-[#181e15] dark:text-[#ffffff]">
                    {fmtBytes(primaryItem.file.size)}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#fafafa] dark:bg-[#0b0d0a] text-center flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-[#333333] dark:text-[#d1d2d5] uppercase tracking-wider block mb-2">
                    {fitMode === 'cover'
                      ? `Live Cover Crop (${width} × ${height} px)`
                      : `Resized Preview (${width} × ${height} px)`}
                  </span>
                  {fitMode === 'cover' ? (
                    <div className="space-y-2.5">
                      <canvas
                        ref={liveCanvasRef}
                        onMouseDown={handleFramePointerDown}
                        onMouseMove={handleFramePointerMove}
                        onMouseUp={handleFramePointerUp}
                        onMouseLeave={handleFramePointerUp}
                        onTouchStart={handleFramePointerDown}
                        onTouchMove={handleFramePointerMove}
                        onTouchEnd={handleFramePointerUp}
                        className="max-h-52 xl:max-h-60 mx-auto rounded-md border-2 border-[#6d28d9]/60 dark:border-[#c190ff]/70 bg-white dark:bg-black cursor-grab active:cursor-grabbing touch-none shadow-sm"
                      />
                      <div className="flex items-center justify-center gap-2 text-[11px] text-[#333333] dark:text-[#d1d2d5]">
                        <Move className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                        <span>Drag photo to reposition</span>
                      </div>
                      <div className="flex items-center gap-2 max-w-[230px] mx-auto">
                        <ZoomIn className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff] shrink-0" />
                        <input
                          type="range"
                          min="1"
                          max="3"
                          step="0.05"
                          value={zoom}
                          aria-label="Passport framing zoom"
                          onChange={(e) => setZoom(Number(e.target.value))}
                          className="flex-1 h-1.5 accent-[#6d28d9] dark:accent-[#c190ff]"
                        />
                        <span className="text-[10px] font-bold w-8 text-right">{zoom.toFixed(1)}×</span>
                        {(zoom !== 1 || panX !== 0 || panY !== 0) && (
                          <button
                            type="button"
                            onClick={() => {
                              setZoom(1);
                              setPanX(0);
                              setPanY(0);
                            }}
                            title="Reset framing"
                            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ) : previewSrc ? (
                    <img
                      src={previewSrc}
                      alt={`Resized preview (${width} by ${height} pixels)`}
                      loading="lazy"
                      decoding="async"
                      className="max-h-56 xl:max-h-64 mx-auto rounded-md object-contain border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white dark:bg-black"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={handlePreview}
                      aria-label="Generate resized preview"
                      className="w-full h-44 sm:h-52 flex flex-col items-center justify-center text-xs text-[#333333] dark:text-[#d1d2d5] border border-dashed border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.15)] rounded-md hover:border-[#6d28d9] dark:hover:border-[#c190ff] hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                    >
                      <Eye className="w-7 h-7 mb-2 opacity-60 text-[#6d28d9] dark:text-[#c190ff]" />
                      Click the eye icon to generate scaled render
                    </button>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#252525] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.15)] text-[#6d28d9] dark:text-[#c190ff]">
                    {width} × {height} px{targetDpi ? ` · ${targetDpi} DPI` : ''}{targetMaxKB ? ` · <${targetMaxKB}KB` : ''}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-3.5 max-h-[340px] overflow-y-auto pr-1">
              {items.map((item) => {
                const targetDims = computeTargetDimsForItem(item.img);
                return (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#fafafa] dark:bg-[#0b0d0a] flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={item.src}
                        alt={item.file.name}
                        className="w-12 h-12 rounded-md object-cover border border-[rgba(24,30,21,0.1)] shrink-0 bg-white dark:bg-black"
                      />
                      <div className="min-w-0 flex-1 text-left">
                        <div className="text-[11px] font-bold text-[#181e15] dark:text-[#ffffff] truncate" title={item.file.name}>
                          {item.file.name}
                        </div>
                        <div className="text-[10px] text-[#333333] dark:text-[#d1d2d5] mt-0.5">
                          {item.img.width}×{item.img.height} →{' '}
                          <strong className="text-[#6d28d9] dark:text-[#c190ff]">
                            {targetDims.w}×{targetDims.h}px
                          </strong>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleResizeDownloadSingle(item)}
                      className="w-full py-1 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] text-[11px] font-semibold text-[#181e15] dark:text-[#ffffff] hover:bg-[#c190ff] hover:text-[#181e15] transition-colors flex items-center justify-center gap-1"
                    >
                      <Download className="w-3 h-3" /> Save Resized
                    </button>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <CropTool
            ref={cropToolRef}
            imageSrc={primaryItem.src}
            naturalWidth={origW}
            naturalHeight={origH}
            outputFormat={format}
            onCropChange={setCropBoxPixels}
          />
        )}
      </StudioWorkspace>
    </div>
  );
}

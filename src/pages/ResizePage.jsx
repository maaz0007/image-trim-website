import React, { useState, useEffect, useCallback } from 'react';
import JSZip from 'jszip';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { TOOL_CONTENT } from '../seo/toolContent';
import UploadZone from '../components/UploadZone';
import CropTool from '../components/CropTool';
import StudioWorkspace from '../components/StudioWorkspace';
import ToolContentSection from '../components/ToolContentSection';
import useClipboardPaste from '../hooks/useClipboardPaste';
import {
  prepareImageFile,
  deduplicateBatchNames,
  fmtBytes,
  getExt,
  downloadBlob,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import { useToast } from '../context/ToastContext';
import {
  Maximize2, Download, Eye, Lock, Unlock, Scissors
} from 'lucide-react';

const PRESETS = [
  { label: 'HD 720p', w: 1280, h: 720 },
  { label: 'Full HD', w: 1920, h: 1080 },
  { label: '4K Ultra', w: 3840, h: 2160 },
  { label: 'Insta Square', w: 1080, h: 1080 },
  { label: 'Insta Story', w: 1080, h: 1920 },
  { label: 'Facebook', w: 1200, h: 630 },
  { label: 'Twitter Banner', w: 1500, h: 500 },
  { label: '800 × 600', w: 800, h: 600 },
];

const PASSPORT_PRESETS = [
  { label: 'India / UK 35×45mm', w: 413, h: 531 },
  { label: 'US Passport 2×2"', w: 600, h: 600 },
  { label: 'Schengen Visa', w: 413, h: 531 },
  { label: 'PAN / SSC Photo', w: 413, h: 531 },
  { label: 'Stamp Size', w: 236, h: 295 },
  { label: 'Postcard 4×6"', w: 1800, h: 1200 },
  { label: 'Visa Square 51mm', w: 600, h: 600 },
  { label: 'Signature Box', w: 300, h: 120 },
];

const PERCENT_PRESETS = [25, 50, 75, 150, 200];

function renderResizedBlob(img, w, h, format) {
  return new Promise((resolve, reject) => {
    const safeW = Math.max(1, Math.round(w));
    const safeH = Math.max(1, Math.round(h));
    const canvas = document.createElement('canvas');
    canvas.width = safeW;
    canvas.height = safeH;
    const ctx = canvas.getContext('2d');
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, safeW, safeH);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, safeW, safeH);

    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error(`Browser could not encode resized ${format} output.`));
        return;
      }
      resolve({ blob, dataUrl: canvas.toDataURL(format, 0.95), w: safeW, h: safeH });
    }, format, 0.95);
  });
}

export default function ResizePage({
  seoKey = 'resize',
  initialTab = 'resize',
  isPassportMode = false,
}) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.resize;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.resize;

  const [items, setItems] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [resizeMode, setResizeMode] = useState('pixels');
  const [percent, setPercent] = useState(50);
  const [lockAspect, setLockAspect] = useState(!isPassportMode);
  const [format, setFormat] = useState('image/jpeg');

  const [previewSrc, setPreviewSrc] = useState(null);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);

  const primaryItem = items[0] || null;
  const isBatch = items.length > 1;

  useEffect(() => {
    setActiveTab(initialTab);
    setLockAspect(!isPassportMode);
    if (isPassportMode && primaryItem?.img) {
      setResizeMode('pixels');
      setWidth(413);
      setHeight(531);
    } else if (!isPassportMode && primaryItem?.img) {
      setWidth(primaryItem.img.width);
      setHeight(primaryItem.img.height);
    }
  }, [initialTab, isPassportMode, seoKey, primaryItem]);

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
    if (isPassportMode) {
      setResizeMode('pixels');
      setWidth(413);
      setHeight(531);
    } else {
      setWidth(firstImg.width);
      setHeight(firstImg.height);
    }
    setPreviewSrc(null);
    setIsDrawerOpen(true);
    showToast(
      loaded.length > 1
        ? `${loaded.length} images loaded for batch resize!`
        : 'Image loaded! Ready to resize or crop.',
      'success'
    );
  }, [activeTab, isPassportMode, showToast]);

  useClipboardPaste(handleFilesSelected, { multiple: activeTab === 'resize', enabled: true });

  const handleWidthChange = (val) => {
    const parsed = parseInt(val, 10);
    const w = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
    setWidth(w);
    if (lockAspect && origW > 0) {
      setHeight(Math.max(1, Math.round((w * origH) / origW)));
    }
  };

  const handleHeightChange = (val) => {
    const parsed = parseInt(val, 10);
    const h = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
    setHeight(h);
    if (lockAspect && origH > 0) {
      setWidth(Math.max(1, Math.round((h * origW) / origH)));
    }
  };

  const handlePercentChange = (pctVal) => {
    const pct = Math.max(5, Math.min(500, parseInt(pctVal, 10) || 50));
    setPercent(pct);
    setResizeMode('percent');
    if (origW > 0 && origH > 0) {
      setWidth(Math.max(1, Math.round((origW * pct) / 100)));
      setHeight(Math.max(1, Math.round((origH * pct) / 100)));
    }
  };

  const applyPreset = (preset) => {
    setResizeMode('pixels');
    setWidth(preset.w);
    setHeight(preset.h);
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
      const res = await renderResizedBlob(primaryItem.img, dims.w, dims.h, format);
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
      const res = await renderResizedBlob(item.img, dims.w, dims.h, format);
      const baseName = item.file.name.replace(/\.[^.]+$/, '') || 'resized';
      const ext = getExt(format);
      downloadBlob(res.blob, `${baseName}_${dims.w}x${dims.h}.${ext}`);
      celebrateOncePerSession();
      showToast(`Resized to ${dims.w}×${dims.h} downloaded!`, 'success');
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
          const res = await renderResizedBlob(items[i].img, dims.w, dims.h, format);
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
        faqList={content.faqs}
      />

      <StudioWorkspace
        compactHero={{
          badge: isPassportMode ? '300 DPI Passport Studio' : 'Pixel & Ratio Studio',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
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
                    </>
                  )}
                </div>

                <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-2">
                    {isPassportMode ? 'Passport & Visa Presets (300 DPI)' : 'Social & Screen Presets'}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {activePresets.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => applyPreset(p)}
                        className={`p-1.5 rounded-md border text-center transition-all flex flex-col items-center justify-center ${
                          resizeMode === 'pixels' && width === p.w && height === p.h
                            ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15]'
                            : 'border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#181e15]'
                        }`}
                      >
                        <span className="text-[10px] font-bold leading-tight">{p.label}</span>
                        <span className="text-[9px] opacity-80 font-normal">{p.w}×{p.h}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] text-[11px] text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                Drag the crop handles directly on the image preview on the left, choose an aspect ratio preset (including true 1:1 square lock), and download your cropped image cleanly.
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
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md border border-[rgba(24,30,21,0.2)] dark:border-[rgba(255,255,255,0.2)] bg-transparent hover:bg-[rgba(24,30,21,0.05)] text-xs font-semibold text-[#181e15] dark:text-[#ffffff] transition-colors focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3.5">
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
                    Resized Preview ({width} × {height} px)
                  </span>
                  {previewSrc ? (
                    <img
                      src={previewSrc}
                      alt={`Resized preview (${width} by ${height} pixels)`}
                      loading="lazy"
                      decoding="async"
                      className="max-h-56 xl:max-h-64 mx-auto rounded-md object-contain border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white dark:bg-black"
                    />
                  ) : (
                    <div className="h-52 flex flex-col items-center justify-center text-xs text-[#333333] dark:text-[#d1d2d5] border border-dashed border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.15)] rounded-md">
                      <Eye className="w-7 h-7 mb-2 opacity-40" />
                      Click &quot;Preview&quot; to generate scaled render
                    </div>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#252525] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.15)] text-[#6d28d9] dark:text-[#c190ff]">
                    {width} × {height} px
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
            imageSrc={primaryItem.src}
            naturalWidth={origW}
            naturalHeight={origH}
            outputFormat={format}
          />
        )}
      </StudioWorkspace>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolContentSection content={content} />
      </div>
    </div>
  );
}

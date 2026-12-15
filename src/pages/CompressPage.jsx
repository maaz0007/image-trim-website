import React, { useState, useEffect, useRef, useCallback } from 'react';
import JSZip from 'jszip';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { TOOL_CONTENT } from '../seo/toolContent';
import UploadZone from '../components/UploadZone';
import StudioWorkspace from '../components/StudioWorkspace';
import ToolContentSection from '../components/ToolContentSection';
import useClipboardPaste from '../hooks/useClipboardPaste';
import {
  prepareImageFile,
  hasTransparentPixels,
  deduplicateBatchNames,
  fmtBytes,
  getExt,
  mimeLabel,
  downloadBlob,
  compressImageToTarget,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import { useToast } from '../context/ToastContext';
import { loadToolSettings, saveToolSettings, clearToolSettings } from '../utils/storageUtils';
import { Archive, Download, ArrowDownRight, RotateCcw } from 'lucide-react';

const COMPRESS_PRESETS = [
  { label: '20 KB', targetKB: 20 },
  { label: '50 KB', targetKB: 50 },
  { label: '100 KB', targetKB: 100 },
  { label: '200 KB', targetKB: 200 },
  { label: '500 KB', targetKB: 500 },
  { label: '1 MB', targetKB: 1024 },
];

async function compressSingleImage(img, mode, targetKB, quality, format) {
  if (mode === 'target') {
    const targetBytes = Math.max(1024, targetKB * 1024);
    const result = await compressImageToTarget(img, format, targetBytes);
    if (!result || !result.blob) {
      throw new Error(`Browser failed to encode ${mimeLabel(format)} compressed image.`);
    }
    return {
      blob: result.blob,
      src: result.canvas.toDataURL(format),
      size: result.blob.size,
      hitTarget: result.hitTarget,
    };
  }

  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);

  const q = quality / 100;
  const blob = await new Promise((res) => canvas.toBlob(res, format, q));
  if (!blob) {
    throw new Error(`Browser failed to encode ${mimeLabel(format)} compressed image.`);
  }
  return {
    blob,
    src: canvas.toDataURL(format, q),
    size: blob.size,
    hitTarget: true,
  };
}

export default function CompressPage({
  seoKey = 'compress',
  initialTargetKB = 100,
  locale = 'en',
}) {
  const isHindi = locale === 'hi';
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.compress;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.compress;

  const defaultSettings = {
    mode: 'target',
    targetKB: initialTargetKB,
    customValue: initialTargetKB,
    customUnit: 'kb',
    quality: 80,
    format: 'image/jpeg',
  };
  const savedSettings = loadToolSettings(seoKey, defaultSettings);

  const [items, setItems] = useState([]);
  const [batchResults, setBatchResults] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const [mode, setMode] = useState(savedSettings.mode);
  const [targetKB, setTargetKB] = useState(savedSettings.targetKB);
  const [customValue, setCustomValue] = useState(savedSettings.customValue);
  const [customUnit, setCustomUnit] = useState(savedSettings.customUnit);
  const [quality, setQuality] = useState(savedSettings.quality);
  const [format, setFormat] = useState(savedSettings.format);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [isCompressing, setIsCompressing] = useState(false);

  const jobCounter = useRef(0);

  useEffect(() => {
    const routeDefaults = {
      mode: 'target',
      targetKB: initialTargetKB,
      customValue: initialTargetKB,
      customUnit: 'kb',
      quality: 80,
      format: 'image/jpeg',
    };
    const loaded = loadToolSettings(seoKey, routeDefaults);
    setMode(loaded.mode);
    setTargetKB(loaded.targetKB);
    setCustomValue(loaded.customValue);
    setCustomUnit(loaded.customUnit);
    setQuality(loaded.quality);
    setFormat(loaded.format);
  }, [initialTargetKB, seoKey]);

  useEffect(() => {
    saveToolSettings(seoKey, { mode, targetKB, customValue, customUnit, quality, format });
  }, [seoKey, mode, targetKB, customValue, customUnit, quality, format]);

  const handleResetDefaults = () => {
    clearToolSettings(seoKey);
    setMode('target');
    setTargetKB(initialTargetKB);
    setCustomValue(initialTargetKB);
    setCustomUnit('kb');
    setQuality(80);
    setFormat('image/jpeg');
    showToast(isHindi ? 'सेटिंग्स डिफ़ॉल्ट पर रीसेट की गईं' : 'Settings reset to defaults', 'info');
  };

  const handleFilesSelected = useCallback(async (files) => {
    if (!files || !files.length) return;
    setErrorMsg('');

    const limited = Array.from(files).slice(0, 30);
    const loaded = [];
    const failed = [];

    for (let i = 0; i < limited.length; i++) {
      try {
        const prep = await prepareImageFile(limited[i]);
        const alpha = hasTransparentPixels(prep.img);
        loaded.push({
          id: `${Date.now()}-${i}-${prep.file.name}`,
          file: prep.file,
          src: prep.src,
          img: prep.img,
          hasAlpha: alpha,
        });
      } catch (err) {
        failed.push(`${limited[i]?.name || 'File'}: ${err?.message || 'Invalid image'}`);
      }
    }

    if (loaded.length === 0) {
      const msg = failed[0] || 'Failed to load uploaded image(s).';
      setErrorMsg(msg);
      showToast(msg, 'error');
      return;
    }

    if (failed.length > 0) {
      const warn = `Skipped ${failed.length} invalid file(s): ${failed.join(' | ')}`;
      setErrorMsg(warn);
      showToast(warn, 'error');
    }

    const anyPngOrAlpha = loaded.some(
      (it) => it.hasAlpha || it.file.type === 'image/png'
    );
    if (anyPngOrAlpha) {
      setFormat((prev) => (prev === 'image/jpeg' ? 'image/png' : prev));
    }

    setItems(loaded);
    setBatchResults([]);
    setIsDrawerOpen(true);
    showToast(
      loaded.length > 1
        ? `${loaded.length} images loaded! Compressing batch...`
        : 'Image loaded! Compressing...',
      'success'
    );
  }, [showToast]);

  useClipboardPaste(handleFilesSelected, { multiple: true, enabled: true });

  useEffect(() => {
    if (!items.length) return;

    const performCompression = async () => {
      const jobId = ++jobCounter.current;
      setIsCompressing(true);

      const nextResults = [];
      for (const item of items) {
        try {
          const out = await compressSingleImage(item.img, mode, targetKB, quality, format);
          if (jobId !== jobCounter.current) return;
          nextResults.push({ id: item.id, ...out, error: null });
        } catch (err) {
          if (jobId !== jobCounter.current) return;
          nextResults.push({
            id: item.id,
            blob: null,
            src: null,
            size: null,
            hitTarget: false,
            error: err?.message || 'Compression failed',
          });
        }
      }

      if (jobId === jobCounter.current) {
        setBatchResults(nextResults);
        setIsCompressing(false);
      }
    };

    const timer = setTimeout(performCompression, 180);
    return () => clearTimeout(timer);
  }, [items, mode, targetKB, quality, format]);

  const handlePresetClick = (preset) => {
    setMode('target');
    setTargetKB(preset.targetKB);
    setCustomValue(preset.targetKB);
    setCustomUnit('kb');
    showToast(`Target set to under ${preset.label}`, 'info');
  };

  const handleApplyCustomTarget = () => {
    const val = parseFloat(customValue);
    if (!Number.isFinite(val) || val <= 0) {
      setErrorMsg('Please enter a valid positive number for Custom Target Size.');
      showToast('Invalid target size value.', 'error');
      return;
    }
    setErrorMsg('');
    const kb = customUnit === 'mb' ? val * 1024 : val;
    setMode('target');
    setTargetKB(kb);
    showToast(`Target set to ${val} ${customUnit.toUpperCase()}`, 'info');
  };

  const handleDownloadSingle = (item, result, forceCompressed = false) => {
    if (!result?.blob) return;
    if (!forceCompressed && result.size >= item.file.size) {
      downloadBlob(item.file, item.file.name);
      celebrateOncePerSession();
      showToast(`Downloaded smaller original file (${fmtBytes(item.file.size)})!`, 'success');
      return;
    }
    const baseName = item.file.name.replace(/\.[^.]+$/, '') || 'compressed';
    const ext = getExt(format);
    downloadBlob(result.blob, `${baseName}_compressed.${ext}`);
    celebrateOncePerSession();
    showToast('Compressed image downloaded!', 'success');
  };

  const handleDownloadAllZip = async () => {
    const validPairs = items
      .map((item) => ({ item, res: batchResults.find((r) => r.id === item.id) }))
      .filter((pair) => pair.res?.blob);

    if (!validPairs.length) {
      setErrorMsg('No valid compressed images are ready to download.');
      return;
    }

    try {
      const zip = new JSZip();
      const ext = getExt(format);
      const { resolvedNames, renamedNotices } = deduplicateBatchNames(
        validPairs.map((p) => p.item.file),
        ext
      );

      let keptOriginals = 0;
      validPairs.forEach((pair, idx) => {
        if (pair.res.size >= pair.item.file.size) {
          keptOriginals++;
          const origExt = pair.item.file.name.includes('.')
            ? pair.item.file.name.split('.').pop().toLowerCase()
            : ext;
          const base = resolvedNames[idx].replace(/\.[^.]+$/, '');
          zip.file(`${base}.${origExt}`, pair.item.file);
        } else {
          zip.file(resolvedNames[idx], pair.res.blob);
        }
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, 'imagetrim_compressed_batch.zip');
      celebrateOncePerSession();
      if (keptOriginals > 0) {
        showToast(
          `Downloaded ZIP! Kept original smaller file for ${keptOriginals} already-optimized image(s).`,
          'info'
        );
      } else if (renamedNotices.length > 0) {
        showToast(
          `Downloaded ZIP! ${renamedNotices.length} duplicate filename(s) were automatically kept distinct.`,
          'info'
        );
      } else {
        showToast(`${validPairs.length} compressed images downloaded as ZIP!`, 'success');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to package compressed ZIP.');
      showToast('Failed to create ZIP archive.', 'error');
    }
  };

  const handleCancel = () => {
    setItems([]);
    setBatchResults([]);
    setErrorMsg('');
    showToast('Images cleared', 'info');
  };

  const isBatch = items.length > 1;
  const primaryItem = items[0] || null;
  const primaryResult = primaryItem ? batchResults.find((r) => r.id === primaryItem.id) : null;

  const totalOrigBytes = items.reduce((acc, it) => acc + it.file.size, 0);
  const totalOutBytes = batchResults.reduce((acc, r) => acc + (r.size || 0), 0);
  const savedBytes = totalOutBytes > 0 ? Math.max(0, totalOrigBytes - totalOutBytes) : 0;
  const savedPercent = totalOrigBytes > 0 && totalOutBytes > 0
    ? Math.round((savedBytes / totalOrigBytes) * 100)
    : 0;

  const singleIsLargerOrEqual = Boolean(
    !isBatch && primaryItem && primaryResult?.size && primaryResult.size >= primaryItem.file.size
  );
  const anyBatchLargerOrEqual = Boolean(
    isBatch &&
      items.some((it) => {
        const res = batchResults.find((r) => r.id === it.id);
        return res?.size && res.size >= it.file.size;
      })
  );

  const alreadyOptimizedWarning =
    singleIsLargerOrEqual || anyBatchLargerOrEqual
      ? 'This file is already optimized. Compressing it further does not reduce its size.'
      : '';

  const hasAnyTransparency = items.some((it) => it.hasAlpha || it.file.type === 'image/png');
  const transparencyWarning =
    hasAnyTransparency && format === 'image/jpeg'
      ? 'PNG / transparent source detected: exporting as JPG will fill transparent pixels with solid white. Choose PNG or WebP to preserve transparency.'
      : '';

  const targetMissWarning =
    mode === 'target' &&
    format === 'image/png' &&
    batchResults.some((r) => r.blob && r.hitTarget === false)
      ? `Lossless PNG could not shrink all files under ${fmtBytes(targetKB * 1024)} cleanly. Switch Output Format to WebP (preserves transparency) or JPG for smaller sizes.`
      : '';

  const combinedWarning = [alreadyOptimizedWarning, transparencyWarning, targetMissWarning]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="w-full py-4 sm:py-5">
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords}
        canonical={seo.canonical}
        lang={isHindi ? 'hi' : 'en'}
        toolName={seo.toolName}
        toolCategory={seo.toolCategory}
        breadcrumbs={seo.breadcrumbs}
        howToSteps={content.howToSteps}
        faqList={content.faqs}
      />

      <StudioWorkspace
        compactHero={{
          badge: isHindi ? '100% प्राइवेट ब्राउज़र टूल' : 'Smart Client-Side Compressor',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
          directAnswer: content.directSummary,
        }}
        hasSelection={items.length > 0}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        drawerLabel={isHindi ? 'कम्प्रेशन सेटिंग्स' : 'Compression Panel'}
        errorMessage={errorMsg}
        onDismissError={() => setErrorMsg('')}
        warningMessage={combinedWarning}
        previewTitle={
          items.length === 0
            ? ''
            : isCompressing
            ? 'Optimizing Image Canvas...'
            : isBatch
            ? `Batch Compression (${items.length} images)`
            : mode === 'target'
            ? `Compression Preview · Target Under ${fmtBytes(targetKB * 1024)}`
            : `Compression Preview · Quality ${quality}%`
        }
        drawerIcon={<Archive className="w-4 h-4" />}
        drawerTitle={isBatch ? `${items.length} Images Selected` : primaryItem?.file.name || ''}
        drawerSubtitle={
          isBatch
            ? `Total input: ${fmtBytes(totalOrigBytes)}`
            : primaryItem
            ? `${fmtBytes(primaryItem.file.size)} · ${primaryItem.img.width}×${primaryItem.img.height}px`
            : ''
        }
        onRemove={handleCancel}
        removeLabel={isBatch ? 'Clear All' : 'Remove'}
        drawerContent={
          <>
            {/* Compact Mode Switcher & Presets Card */}
            <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                  Compression Mode
                </span>
                <div className="flex items-center gap-1 text-[10px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setMode('target')}
                    className={`px-2 py-0.5 rounded-full border transition-all ${
                      mode === 'target'
                        ? 'bg-[#181e15] border-[#181e15] text-[#ffffff] dark:bg-[#ffffff] dark:border-[#ffffff] dark:text-[#181e15]'
                        : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] text-[#333333] dark:text-[#d1d2d5]'
                    }`}
                  >
                    Target Size
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('quality')}
                    className={`px-2 py-0.5 rounded-full border transition-all ${
                      mode === 'quality'
                        ? 'bg-[#181e15] border-[#181e15] text-[#ffffff] dark:bg-[#ffffff] dark:border-[#ffffff] dark:text-[#181e15]'
                        : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] text-[#333333] dark:text-[#d1d2d5]'
                    }`}
                  >
                    Quality %
                  </button>
                </div>
              </div>

              {mode === 'target' ? (
                <div className="grid grid-cols-3 gap-1.5">
                  {COMPRESS_PRESETS.map((p) => {
                    const isSelected = targetKB === p.targetKB;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => handlePresetClick(p)}
                        className={`p-2 rounded-md border text-center transition-all flex flex-col items-center justify-center ${
                          isSelected
                            ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] font-bold shadow-xs'
                            : 'border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#181e15]'
                        }`}
                      >
                        <span className="text-[9px] opacity-80 leading-none">Under</span>
                        <span className="text-[11px] font-bold mt-0.5">{p.label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-semibold text-[#333333] dark:text-[#d1d2d5]">Quality Slider</span>
                    <span className="text-xs font-bold text-[#6d28d9] dark:text-[#c190ff]">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full h-1.5 bg-[rgba(24,30,21,0.1)] dark:bg-[rgba(255,255,255,0.15)] rounded-lg cursor-pointer accent-[#6d28d9] dark:accent-[#c190ff]"
                  />
                </div>
              )}
            </div>

            {/* Compact Format & Custom Target Card */}
            <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                  Output Format
                </label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                >
                  <option value="image/png">PNG (Preserves Transparency)</option>
                  <option value="image/webp">WEBP (Compact &amp; Alpha Support)</option>
                  <option value="image/jpeg">JPG (Smallest Photographic Size, No Alpha)</option>
                </select>
              </div>

              {mode === 'target' && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                    Custom Target Size
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="1"
                      value={customValue}
                      onChange={(e) => setCustomValue(e.target.value)}
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                      placeholder="100"
                    />
                    <select
                      value={customUnit}
                      onChange={(e) => setCustomUnit(e.target.value)}
                      className="px-2 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none"
                    >
                      <option value="kb">KB</option>
                      <option value="mb">MB</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleApplyCustomTarget}
                      className="px-3 py-1.5 rounded-md bg-[#181e15] dark:bg-[#ffffff] text-[#ffffff] dark:text-[#181e15] text-[11px] font-semibold hover:opacity-90 transition-opacity shrink-0"
                    >
                      {isHindi ? 'लागू करें' : 'Apply'}
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-[rgba(24,30,21,0.06)] dark:border-[rgba(255,255,255,0.08)] flex justify-end">
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6d28d9] dark:text-[#c190ff] hover:underline"
                >
                  <RotateCcw className="w-3 h-3" /> {isHindi ? 'डिफ़ॉल्ट रीसेट करें' : 'Reset defaults'}
                </button>
              </div>
            </div>
          </>
        }
        actions={
          items.length > 0
            ? isBatch
              ? (
                <button
                  type="button"
                  onClick={handleDownloadAllZip}
                  disabled={isCompressing || batchResults.every((r) => !r.blob)}
                  className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] font-bold text-xs sm:text-sm shadow-sm transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                >
                  <Download className="w-4 h-4" /> Download All Compressed ({items.length} Files ZIP)
                </button>
              )
              : singleIsLargerOrEqual ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleDownloadSingle(primaryItem, primaryResult, false)}
                    className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] font-bold text-xs sm:text-sm shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                  >
                    <Download className="w-4 h-4" /> Download Original File ({fmtBytes(primaryItem.file.size)} · Smaller)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSingle(primaryItem, primaryResult, true)}
                    className="px-4 py-2.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] text-xs font-semibold text-[#181e15] dark:text-[#ffffff] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    Save Re-encoded ({fmtBytes(primaryResult.size)})
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => handleDownloadSingle(primaryItem, primaryResult)}
                  disabled={!primaryResult?.blob || isCompressing}
                  className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] font-bold text-xs sm:text-sm shadow-sm transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                >
                  <Download className="w-4 h-4" />{' '}
                  {isHindi
                    ? `कम्प्रेस्ड फ़ोटो डाउनलोड करें (${mimeLabel(format)})`
                    : `Download Compressed Image (${mimeLabel(format)})`}
                </button>
              )
            : null
        }
        belowContent={<ToolContentSection content={content} />}
      >
        {items.length === 0 ? (
          <UploadZone
            compact
            multiple={true}
            enablePaste={false}
            onFilesSelected={handleFilesSelected}
            title={isHindi ? 'फ़ोटो यहाँ डालें या चुनने के लिए क्लिक करें' : 'Drop single or multiple images to compress'}
            subtitle={
              isHindi
                ? 'JPG, PNG, WebP, AVIF, HEIC सपोर्ट - 20KB, 50KB या 100KB साइज़ तुरंत बनाएं'
                : 'Supports JPG, PNG (preserves alpha), WebP, AVIF, HEIC (compress 1 photo or up to 30 in batch)'
            }
          />
        ) : (
          <>
            {/* Compact Size Savings Metric Banner */}
            <div className="p-3 rounded-xl border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.12)] bg-[#f5f5f7] dark:bg-[#0b0d0a] mb-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs text-[#333333] dark:text-[#d1d2d5] font-normal">
                    Original: <strong className="text-[#181e15] dark:text-[#ffffff] font-semibold">{fmtBytes(totalOrigBytes)}</strong> → Output:{' '}
                    <strong className="text-[#6d28d9] dark:text-[#c190ff] font-semibold">
                      {totalOutBytes > 0 ? fmtBytes(totalOutBytes) : 'Processing...'}
                    </strong>
                  </div>
                  {totalOutBytes > 0 && totalOutBytes >= totalOrigBytes ? (
                    <div className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold">
                      Already optimized · Keeping original smaller file ({fmtBytes(totalOrigBytes)})
                    </div>
                  ) : (
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                      Saved {fmtBytes(savedBytes)} ({savedPercent}% reduction)
                    </div>
                  )}
                </div>
              </div>

              {isCompressing && (
                <span className="text-xs font-semibold text-[#6d28d9] dark:text-[#c190ff] animate-pulse">
                  Optimizing canvas...
                </span>
              )}
            </div>

            {!isBatch ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-1">
                <div className="p-3 rounded-xl border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#fafafa] dark:bg-[#0b0d0a] text-center flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-semibold text-[#333333] dark:text-[#d1d2d5] uppercase tracking-wider block mb-2">
                      Original Image
                    </span>
                    <img
                      src={primaryItem.src}
                      alt="Original uploaded image before browser compression"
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
                      Compressed Output
                    </span>
                    {primaryResult?.error ? (
                      <div className="h-52 flex items-center justify-center text-xs text-red-600 dark:text-red-400 px-4">
                        {primaryResult.error}
                      </div>
                    ) : primaryResult?.src ? (
                      <img
                        src={primaryResult.src}
                        alt="Compressed output image preview"
                        loading="lazy"
                        decoding="async"
                        className="max-h-56 xl:max-h-64 mx-auto rounded-md object-contain border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white dark:bg-black"
                      />
                    ) : (
                      <div className="h-52 flex items-center justify-center text-xs text-[#333333] dark:text-[#d1d2d5]">
                        Generating compression...
                      </div>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        primaryResult?.size && primaryResult.size >= primaryItem.file.size
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                          : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      }`}
                    >
                      {primaryResult?.size
                        ? primaryResult.size >= primaryItem.file.size
                          ? `${fmtBytes(primaryResult.size)} (Already Optimized)`
                          : fmtBytes(primaryResult.size)
                        : '...'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-1 max-h-[340px] overflow-y-auto pr-1">
                {items.map((item) => {
                  const res = batchResults.find((r) => r.id === item.id);
                  return (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#fafafa] dark:bg-[#0b0d0a] flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={res?.src || item.src}
                          alt={item.file.name}
                          className="w-12 h-12 rounded-md object-cover border border-[rgba(24,30,21,0.1)] shrink-0 bg-white dark:bg-black"
                        />
                        <div className="min-w-0 flex-1 text-left">
                          <div className="text-[11px] font-bold text-[#181e15] dark:text-[#ffffff] truncate" title={item.file.name}>
                            {item.file.name}
                          </div>
                          <div className="text-[10px] text-[#333333] dark:text-[#d1d2d5] mt-0.5">
                            {fmtBytes(item.file.size)} →{' '}
                            <strong className="text-[#6d28d9] dark:text-[#c190ff]">
                              {res?.size ? fmtBytes(res.size) : res?.error ? 'Error' : '...'}
                            </strong>
                          </div>
                        </div>
                      </div>
                      {res?.error ? (
                        <div className="text-[10px] text-red-600 dark:text-red-400 font-semibold">{res.error}</div>
                      ) : (
                        <button
                          type="button"
                          disabled={!res?.blob || isCompressing}
                          onClick={() => handleDownloadSingle(item, res)}
                          className="w-full py-1 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] text-[11px] font-semibold text-[#181e15] dark:text-[#ffffff] hover:bg-[#c190ff] hover:text-[#181e15] transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
                        >
                          <Download className="w-3 h-3" /> Save
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </StudioWorkspace>
    </div>
  );
}

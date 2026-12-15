import React, { useState, useCallback } from 'react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { TOOL_CONTENT } from '../seo/toolContent';
import UploadZone from '../components/UploadZone';
import StudioWorkspace from '../components/StudioWorkspace';
import ToolContentSection from '../components/ToolContentSection';
import useClipboardPaste from '../hooks/useClipboardPaste';
import {
  prepareImageFile,
  deduplicateBatchNames,
  fmtBytes,
  getExt,
  mimeLabel,
  downloadBlob,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import { useToast } from '../context/ToastContext';
import { loadToolSettings, saveToolSettings, clearToolSettings } from '../utils/storageUtils';
import JSZip from 'jszip';
import { Layers, Download, RotateCcw } from 'lucide-react';

export default function BulkPage({ seoKey = 'bulk' }) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.bulk;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.bulk;
  const saved = loadToolSettings(seoKey, { format: 'image/jpeg', quality: 90 });

  const [items, setItems] = useState([]);
  const [format, setFormat] = useState(saved.format);
  const [quality, setQuality] = useState(saved.quality);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');

  const persistFormat = (nextFmt) => {
    setFormat(nextFmt);
    saveToolSettings(seoKey, { format: nextFmt, quality });
  };

  const persistQuality = (nextQ) => {
    setQuality(nextQ);
    saveToolSettings(seoKey, { format, quality: nextQ });
  };

  const handleResetDefaults = () => {
    clearToolSettings(seoKey);
    setFormat('image/jpeg');
    setQuality(90);
    showToast('Bulk settings reset to defaults', 'info');
  };

  const handleFilesSelected = useCallback(async (newFiles) => {
    if (!newFiles || !newFiles.length) return;
    setErrorMsg('');
    setNoticeMsg('');

    const limitedFiles = Array.from(newFiles).slice(0, 50);
    const prepared = [];
    const failed = [];

    for (let i = 0; i < limitedFiles.length; i++) {
      try {
        const res = await prepareImageFile(limitedFiles[i]);
        prepared.push({
          id: `${Date.now()}-${i}-${res.file.name}`,
          file: res.file,
          src: res.src,
          img: res.img,
          status: 'ready',
          error: null,
        });
      } catch (err) {
        failed.push(`${limitedFiles[i]?.name || 'File'}: ${err?.message || 'Corrupted or unsupported file'}`);
      }
    }

    if (prepared.length === 0) {
      const msg = failed[0] || 'No valid image files found in selection.';
      setErrorMsg(msg);
      showToast(msg, 'error');
      return;
    }

    if (failed.length > 0) {
      setErrorMsg(`Skipped ${failed.length} unsupported/corrupted file(s): ${failed.join(' | ')}`);
    }

    setItems(prepared);
    setIsDrawerOpen(true);
    showToast(`${prepared.length} image(s) loaded for bulk conversion!`, 'success');
  }, [showToast]);

  useClipboardPaste(handleFilesSelected, { multiple: true, enabled: true });

  const removeFile = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setNoticeMsg('');
  };

  const handleBulkConvert = async () => {
    if (!items.length) {
      setErrorMsg('Please select images first!');
      showToast('Please select images first!', 'error');
      return;
    }

    setErrorMsg('');
    setNoticeMsg('');
    setIsProcessing(true);
    setProgress(0);

    try {
      const zip = new JSZip();
      const ext = getExt(format);
      const q = quality / 100;

      const { resolvedNames, renamedNotices } = deduplicateBatchNames(
        items.map((it) => it.file),
        ext
      );

      let convertedCount = 0;
      const failedFiles = [];
      const updatedItems = [...items];

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        try {
          const canvas = document.createElement('canvas');
          canvas.width = item.img.width;
          canvas.height = item.img.height;
          const ctx = canvas.getContext('2d');

          if (format === 'image/jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(item.img, 0, 0);

          const blob = await new Promise((res) => canvas.toBlob(res, format, q));
          if (!blob) {
            throw new Error(`Browser encoder failed for ${mimeLabel(format)}`);
          }
          zip.file(resolvedNames[i], blob);
          updatedItems[i] = { ...item, status: 'done', outName: resolvedNames[i], outSize: blob.size, error: null };
          convertedCount++;
        } catch (fileErr) {
          const reason = fileErr?.message || 'Failed to encode';
          updatedItems[i] = { ...item, status: 'error', error: reason };
          failedFiles.push(`${item.file.name} (${reason})`);
        }

        setProgress(Math.round(((i + 1) / items.length) * 100));
      }

      setItems(updatedItems);

      if (convertedCount === 0) {
        throw new Error(failedFiles.join(' | ') || 'No images could be converted.');
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, 'imagetrim_bulk_converted.zip');
      celebrateOncePerSession();

      if (renamedNotices.length > 0) {
        setNoticeMsg(
          `Duplicate basenames detected: automatically kept all files distinct in ZIP: ${renamedNotices.slice(0, 4).join(', ')}${
            renamedNotices.length > 4 ? ` (+${renamedNotices.length - 4} more)` : ''
          }`
        );
      }

      if (failedFiles.length > 0) {
        setErrorMsg(`${convertedCount} succeeded, ${failedFiles.length} failed: ${failedFiles.join(' | ')}`);
        showToast(`${convertedCount} images zipped (${failedFiles.length} failed).`, 'info');
      } else {
        showToast(`All ${convertedCount} images converted and zipped!`, 'success');
      }
    } catch (err) {
      console.error(err);
      const msg = err?.message || 'Error during bulk conversion.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setIsProcessing(false);
      setTimeout(() => setProgress(0), 2000);
    }
  };

  const handleClearAll = () => {
    setItems([]);
    setErrorMsg('');
    setNoticeMsg('');
  };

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
          badge: 'High-Throughput Batch Engine',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
          directAnswer: content.directSummary,
        }}
        hasSelection={items.length > 0}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        drawerLabel="Batch Panel"
        errorMessage={errorMsg}
        onDismissError={() => setErrorMsg('')}
        warningMessage={noticeMsg}
        previewTitle={items.length > 0 ? `Batch Queue Preview (${items.length} Images)` : ''}
        drawerIcon={<Layers className="w-4 h-4" />}
        drawerTitle={`${items.length} Images in Batch`}
        drawerSubtitle={`Target format: ${mimeLabel(format)}`}
        onRemove={handleClearAll}
        removeLabel="Clear All"
        drawerContent={
          <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
                Convert All To
              </label>
              <select
                value={format}
                onChange={(e) => persistFormat(e.target.value)}
                className="w-full px-2.5 py-2 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
              >
                <option value="image/jpeg">JPG / JPEG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WEBP</option>
                <option value="image/bmp">BMP</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                  Batch Quality
                </label>
                <span className="text-xs font-bold text-[#6d28d9] dark:text-[#c190ff]">{quality}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={quality}
                onChange={(e) => persistQuality(Number(e.target.value))}
                className="w-full h-1.5 accent-[#6d28d9] dark:accent-[#c190ff] bg-[rgba(24,30,21,0.1)] dark:bg-[rgba(255,255,255,0.1)] rounded-lg cursor-pointer"
              />
            </div>

            <div className="text-[11px] text-[#333333] dark:text-[#d1d2d5] leading-snug pt-1 border-t border-[rgba(24,30,21,0.06)] dark:border-[rgba(255,255,255,0.08)] flex items-center justify-between gap-2 flex-wrap">
              <span>Duplicate basenames are kept distinct inside the ZIP.</span>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6d28d9] dark:text-[#c190ff] hover:underline shrink-0"
              >
                <RotateCcw className="w-3 h-3" /> Reset defaults
              </button>
            </div>
          </div>
        }
        actions={
          items.length > 0 ? (
            <button
              onClick={handleBulkConvert}
              disabled={isProcessing}
              className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] active:bg-[#a160ff] text-[#181e15] font-bold text-xs sm:text-sm shadow-sm transition-all disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
            >
              <Download className="w-4 h-4" />
              {isProcessing ? `Processing ${progress}%...` : `Convert All & Download ZIP (${items.length} images)`}
            </button>
          ) : null
        }
        belowContent={<ToolContentSection content={content} />}
      >
        {items.length === 0 ? (
          <UploadZone
            compact
            enablePaste={false}
            onFilesSelected={handleFilesSelected}
            multiple={true}
            title="Drop multiple images here (up to 50)"
            subtitle="Supports JPG, PNG, WEBP, AVIF, TIFF, BMP, SVG, HEIC"
          />
        ) : (
          <>
            {isProcessing && (
              <div className="mb-3.5 p-3 rounded-xl bg-[#f5f5f7] dark:bg-[#0b0d0a] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)]">
                <div className="flex justify-between text-xs font-semibold text-[#333333] dark:text-[#d1d2d5] mb-1">
                  <span>Converting batch images...</span>
                  <span className="font-bold text-[#6d28d9] dark:text-[#c190ff]">{progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[rgba(24,30,21,0.1)] dark:bg-[rgba(255,255,255,0.1)] overflow-hidden">
                  <div
                    style={{ width: `${progress}%` }}
                    className="h-full bg-[#6d28d9] dark:bg-[#c190ff] transition-all duration-200"
                  />
                </div>
              </div>
            )}

            {!isProcessing && items.some((it) => it.status === 'done' && typeof it.outSize === 'number') && (() => {
              const doneItems = items.filter((it) => it.status === 'done' && typeof it.outSize === 'number');
              const totalIn = doneItems.reduce((a, b) => a + b.file.size, 0);
              const totalOut = doneItems.reduce((a, b) => a + b.outSize, 0);
              const diffPct = totalIn > 0 ? Math.round(((totalIn - totalOut) / totalIn) * 100) : 0;
              return (
                <div className="mb-3.5 p-2.5 rounded-xl bg-[#f5f5f7] dark:bg-[#0b0d0a] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.12)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#333333] dark:text-[#d1d2d5]">
                    Original: <strong className="text-[#181e15] dark:text-[#ffffff]">{fmtBytes(totalIn)}</strong> → Converted:{' '}
                    <strong className="text-[#6d28d9] dark:text-[#c190ff]">{fmtBytes(totalOut)}</strong>
                  </span>
                  <span className={`font-bold ${totalOut <= totalIn ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}>
                    {diffPct > 0 ? `${diffPct}% smaller` : diffPct < 0 ? `${Math.abs(diffPct)}% larger` : 'Same size (0%)'}
                  </span>
                </div>
              );
            })()}

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 mb-3.5 max-h-[340px] overflow-y-auto pt-2 pr-1">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`relative p-2 rounded-md border text-center flex flex-col justify-between ${
                    item.status === 'error'
                      ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/20'
                      : item.status === 'done'
                      ? 'border-emerald-300 dark:border-emerald-800 bg-[#fafafa] dark:bg-[#0b0d0a]'
                      : 'border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#fafafa] dark:bg-[#0b0d0a]'
                  }`}
                >
                  <button
                    onClick={() => removeFile(item.id)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#181e15] dark:bg-[#ffffff] text-[#ffffff] dark:text-[#181e15] text-[10px] flex items-center justify-center font-bold shadow-xs hover:bg-red-600 dark:hover:bg-red-600 dark:hover:text-white transition-colors"
                    title="Remove this image"
                  >
                    ✕
                  </button>
                  <img
                    src={item.src}
                    alt={`Batch thumbnail for ${item.file.name}`}
                    loading="lazy"
                    decoding="async"
                    className="h-16 w-full object-cover rounded-sm mb-1 border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#181c16]"
                  />
                  <div className="text-[10px] font-semibold text-[#181e15] dark:text-[#ffffff] truncate" title={item.outName || item.file.name}>
                    {item.outName || item.file.name}
                  </div>
                  <div className="text-[9px] font-semibold mt-0.5">
                    {item.status === 'error' ? (
                      <span className="text-red-600 dark:text-red-400">Failed</span>
                    ) : item.status === 'done' && typeof item.outSize === 'number' ? (
                      (() => {
                        const diffPct = item.file.size > 0
                          ? Math.round(((item.file.size - item.outSize) / item.file.size) * 100)
                          : 0;
                        return (
                          <span className={item.outSize <= item.file.size ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                            {fmtBytes(item.outSize)}{' '}
                            {diffPct > 0 ? `(-${diffPct}%)` : diffPct < 0 ? `(+${Math.abs(diffPct)}%)` : '(0%)'}
                          </span>
                        );
                      })()
                    ) : (
                      <span className="text-[#333333] dark:text-[#d1d2d5]">{fmtBytes(item.file.size)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </StudioWorkspace>
    </div>
  );
}

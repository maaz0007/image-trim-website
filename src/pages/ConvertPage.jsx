import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  fmtBytes,
  getExt,
  mimeLabel,
  downloadBlob,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import { jsPDF } from 'jspdf';
import { useToast } from '../context/ToastContext';
import {
  RefreshCw, Download, Eye, ArrowRight
} from 'lucide-react';

const FORMAT_PRESETS = [
  { id: 'jpg-to-png', from: 'JPG', to: 'PNG', mime: 'image/png' },
  { id: 'png-to-jpg', from: 'PNG', to: 'JPG', mime: 'image/jpeg' },
  { id: 'png-to-webp', from: 'PNG', to: 'WEBP', mime: 'image/webp' },
  { id: 'jpg-to-webp', from: 'JPG', to: 'WEBP', mime: 'image/webp' },
  { id: 'webp-to-png', from: 'WEBP', to: 'PNG', mime: 'image/png' },
  { id: 'webp-to-jpg', from: 'WEBP', to: 'JPG', mime: 'image/jpeg' },
  { id: 'jpg-to-pdf', from: 'JPG', to: 'PDF', mime: 'application/pdf' },
  { id: 'png-to-pdf', from: 'PNG', to: 'PDF', mime: 'application/pdf' },
  { id: 'jpg-to-avif', from: 'JPG', to: 'AVIF', mime: 'image/avif' },
  { id: 'png-to-avif', from: 'PNG', to: 'AVIF', mime: 'image/avif' },
  { id: 'jpg-to-svg', from: 'JPG', to: 'SVG', mime: 'image/svg+xml' },
  { id: 'png-to-svg', from: 'PNG', to: 'SVG', mime: 'image/svg+xml' },
];

export default function ConvertPage({
  seoKey = 'convert',
  initialPresetId = 'jpg-to-png',
  initialFormat = 'image/png',
}) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.convert;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.convert;

  const [selectedFile, setSelectedFile] = useState(null);
  const [originalSrc, setOriginalSrc] = useState(null);
  const [loadedImg, setLoadedImg] = useState(null);
  const [hasAlpha, setHasAlpha] = useState(false);

  const [selectedPresetId, setSelectedPresetId] = useState(initialPresetId);
  const [targetFormat, setTargetFormat] = useState(initialFormat);
  const [quality, setQuality] = useState(92);
  const [previewSrc, setPreviewSrc] = useState(null);
  const [previewSize, setPreviewSize] = useState(null);
  const [isUpdatingPreview, setIsUpdatingPreview] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [presetNotice, setPresetNotice] = useState('');

  const jobCounter = useRef(0);

  useEffect(() => {
    setSelectedPresetId(initialPresetId);
    setTargetFormat(initialFormat);
    setPresetNotice('');
  }, [initialPresetId, initialFormat, seoKey]);

  const handleFilesSelected = useCallback(async (files) => {
    const file = files?.[0];
    if (!file) return;
    setErrorMsg('');
    setPresetNotice('');

    try {
      const prep = await prepareImageFile(file);
      setSelectedFile(prep.file);
      setOriginalSrc(prep.src);
      setLoadedImg(prep.img);
      setHasAlpha(hasTransparentPixels(prep.img));
      setPreviewSrc(null);
      setPreviewSize(null);
      setIsDrawerOpen(true);

      const fileExt = getExt(prep.file.type).toUpperCase();
      const currentPreset = FORMAT_PRESETS.find((p) => p.id === selectedPresetId);
      if (currentPreset && currentPreset.to === fileExt) {
        const altPreset = FORMAT_PRESETS.find((p) => p.from === fileExt);
        if (altPreset) {
          setSelectedPresetId(altPreset.id);
          setTargetFormat(altPreset.mime);
        }
      }

      showToast('Image loaded! Previewing converted size...', 'success');
    } catch (err) {
      const msg = err?.message || 'Failed to load image file.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  }, [selectedPresetId, showToast]);

  useClipboardPaste(handleFilesSelected, { multiple: false, enabled: true });

  useEffect(() => {
    if (!loadedImg) return;
    const jobId = ++jobCounter.current;
    setIsUpdatingPreview(true);
    setErrorMsg('');

    const runPreview = async () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = loadedImg.width;
        canvas.height = loadedImg.height;
        const ctx = canvas.getContext('2d');

        if (targetFormat === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(loadedImg, 0, 0);

        if (targetFormat === 'image/svg+xml') {
          const dataUrl = canvas.toDataURL('image/png', 1);
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}"><image href="${dataUrl}" width="${canvas.width}" height="${canvas.height}"/></svg>`;
          const blob = new Blob([svg], { type: 'image/svg+xml' });
          if (jobId !== jobCounter.current) return;
          setPreviewSrc(dataUrl);
          setPreviewSize(blob.size);
          setIsUpdatingPreview(false);
          return;
        }

        if (targetFormat === 'application/pdf') {
          const pdf = new jsPDF({
            orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
            unit: 'px',
            format: [canvas.width, canvas.height],
          });
          const jpgUrl = canvas.toDataURL('image/jpeg', 0.95);
          pdf.addImage(jpgUrl, 'JPEG', 0, 0, canvas.width, canvas.height);
          const pdfBlob = pdf.output('blob');
          if (jobId !== jobCounter.current) return;
          setPreviewSrc(jpgUrl);
          setPreviewSize(pdfBlob.size);
          setIsUpdatingPreview(false);
          return;
        }

        const q = quality / 100;
        const blob = await new Promise((res) => canvas.toBlob(res, targetFormat, q));
        if (jobId !== jobCounter.current) return;

        if (!blob) {
          setPreviewSrc(null);
          setPreviewSize(null);
          setErrorMsg(
            `This browser cannot encode ${mimeLabel(targetFormat)} natively. Please pick PNG, JPG, or WebP.`
          );
          setIsUpdatingPreview(false);
          return;
        }

        const objUrl = URL.createObjectURL(blob);
        setPreviewSrc((prevUrl) => {
          if (prevUrl && prevUrl.startsWith('blob:')) URL.revokeObjectURL(prevUrl);
          return objUrl;
        });
        setPreviewSize(blob.size);
      } catch (err) {
        if (jobId !== jobCounter.current) return;
        setErrorMsg(err?.message || 'Failed to compute preview.');
      } finally {
        if (jobId === jobCounter.current) {
          setIsUpdatingPreview(false);
        }
      }
    };

    const timer = setTimeout(runPreview, 120);
    return () => clearTimeout(timer);
  }, [loadedImg, targetFormat, quality]);

  const handlePresetSelect = (preset) => {
    setSelectedPresetId(preset.id);
    setTargetFormat(preset.mime);
    setPreviewSrc(null);
    setPreviewSize(null);

    if (selectedFile) {
      const actualExt = getExt(selectedFile.type).toUpperCase();
      if (actualExt && preset.from !== actualExt && !(actualExt === 'JPG' && preset.from === 'JPEG')) {
        setPresetNotice(
          `Your uploaded file is ${actualExt}; converting it directly into ${preset.to} (${mimeLabel(preset.mime)}).`
        );
      } else {
        setPresetNotice('');
      }
    }
    showToast(`Target format set to ${preset.to}`, 'info');
  };

  const handleFormatChange = (newMime) => {
    setTargetFormat(newMime);
    setPreviewSrc(null);
    setPreviewSize(null);
    setPresetNotice('');
    const inputExt = selectedFile ? getExt(selectedFile.type).toUpperCase() : null;
    const matching = FORMAT_PRESETS.find((p) => (inputExt ? p.from === inputExt : true) && p.mime === newMime)
      || FORMAT_PRESETS.find((p) => p.mime === newMime);
    setSelectedPresetId(matching ? matching.id : null);
  };

  const handlePreview = () => {
    if (!loadedImg) return;
    setPreviewSrc(null);
    setPreviewSize(null);
    setQuality((q) => q);
    showToast('Preview refreshed!', 'info');
  };

  const handleConvert = async () => {
    if (!loadedImg) {
      setErrorMsg('Please upload an image first!');
      showToast('Please upload an image first!', 'error');
      return;
    }

    setErrorMsg('');
    setIsProcessing(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = loadedImg.width;
      canvas.height = loadedImg.height;
      const ctx = canvas.getContext('2d');

      if (targetFormat === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(loadedImg, 0, 0);

      const baseName = selectedFile ? selectedFile.name.replace(/\.[^.]+$/, '') : 'image';

      if (targetFormat === 'application/pdf') {
        const pdf = new jsPDF({
          orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
          unit: 'px',
          format: [canvas.width, canvas.height],
        });
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, canvas.width, canvas.height);
        pdf.save(`${baseName}.pdf`);
        celebrateOncePerSession();
        showToast('Converted and downloaded as PDF!', 'success');
        setIsProcessing(false);
        return;
      }

      if (targetFormat === 'image/svg+xml') {
        const dataUrl = canvas.toDataURL('image/png', 1);
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}"><image href="${dataUrl}" width="${canvas.width}" height="${canvas.height}"/></svg>`;
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        downloadBlob(blob, `${baseName}.svg`);
        celebrateOncePerSession();
        showToast('Converted and downloaded as SVG!', 'success');
        setIsProcessing(false);
        return;
      }

      const q = quality / 100;
      const blob = await new Promise((res) => canvas.toBlob(res, targetFormat, q));
      if (!blob) {
        throw new Error(`Browser failed to encode output as ${mimeLabel(targetFormat)}. Try PNG, JPG, or WebP.`);
      }
      downloadBlob(blob, `${baseName}.${getExt(targetFormat)}`);
      celebrateOncePerSession();
      showToast(`Converted to ${mimeLabel(targetFormat)} successfully!`, 'success');
    } catch (err) {
      const msg = err?.message || 'Error during conversion.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setOriginalSrc(null);
    setLoadedImg(null);
    setHasAlpha(false);
    setPreviewSrc(null);
    setPreviewSize(null);
    setErrorMsg('');
    setPresetNotice('');
    showToast('Image removed', 'info');
  };

  const transparencyWarning =
    hasAlpha && targetFormat === 'image/jpeg'
      ? 'This image has transparent pixels; converting to JPG fills transparency with solid white.'
      : '';

  const combinedWarning = [presetNotice, transparencyWarning].filter(Boolean).join(' ');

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
          badge: 'Browser Format Converter',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
        }}
        hasSelection={Boolean(selectedFile)}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        drawerLabel="Conversion Panel"
        errorMessage={errorMsg}
        onDismissError={() => setErrorMsg('')}
        warningMessage={combinedWarning}
        previewTitle={selectedFile ? `Before & After Comparison (${mimeLabel(targetFormat)})` : ''}
        drawerIcon={<RefreshCw className="w-4 h-4" />}
        drawerTitle={selectedFile?.name || ''}
        drawerSubtitle={selectedFile ? `${fmtBytes(selectedFile.size)}${loadedImg ? ` · ${loadedImg.width}×${loadedImg.height}px` : ''}` : ''}
        onRemove={handleCancel}
        removeLabel="Remove"
        drawerContent={
          <>
            {/* Compact Output Format & Quality Card */}
            <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                  Output Format
                </label>
                <select
                  value={targetFormat}
                  onChange={(e) => handleFormatChange(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                >
                  <option value="image/jpeg">JPG / JPEG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WEBP (Modern &amp; Compact)</option>
                  <option value="image/avif">AVIF (Ultra High Compression)</option>
                  <option value="application/pdf">PDF Document</option>
                  <option value="image/svg+xml">SVG Vector Container</option>
                  <option value="image/bmp">BMP Bitmap</option>
                  <option value="image/tiff">TIFF</option>
                </select>
              </div>

              {targetFormat !== 'application/pdf' && targetFormat !== 'image/svg+xml' && targetFormat !== 'image/png' ? (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                      Quality
                    </label>
                    <span className="text-xs font-bold text-[#6d28d9] dark:text-[#c190ff]">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full h-1.5 bg-[rgba(24,30,21,0.1)] dark:bg-[rgba(255,255,255,0.15)] rounded-lg cursor-pointer accent-[#6d28d9] dark:accent-[#c190ff]"
                  />
                </div>
              ) : (
                <p className="text-[10px] text-[#333333] dark:text-[#d1d2d5]">
                  {mimeLabel(targetFormat)} exports losslessly at native dimensions.
                </p>
              )}
            </div>

            {/* Compact Quick Format Presets inside Right Panel */}
            <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] block mb-2">
                Quick Format Presets
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {FORMAT_PRESETS.map((preset) => {
                  const isSelected = selectedPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetSelect(preset)}
                      className={`p-1.5 rounded-md border text-center transition-all flex flex-col items-center gap-0.5 ${
                        isSelected
                          ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] shadow-xs'
                          : 'border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#181e15]'
                      }`}
                    >
                      <div className={`flex items-center gap-0.5 text-[9px] font-semibold ${isSelected ? 'text-[#181e15]/80' : 'text-[#333333] dark:text-[#d1d2d5]'}`}>
                        <span>{preset.from}</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </div>
                      <span className="text-[11px] font-bold leading-none">{preset.to}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        }
        actions={
          selectedFile ? (
            <>
              <button
                type="button"
                onClick={handlePreview}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md border border-[rgba(24,30,21,0.2)] dark:border-[rgba(255,255,255,0.2)] bg-transparent hover:bg-[rgba(24,30,21,0.05)] text-xs font-semibold text-[#181e15] dark:text-[#ffffff] transition-colors focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
              >
                <Eye className="w-3.5 h-3.5" /> Refresh Preview
              </button>
              <button
                type="button"
                onClick={handleConvert}
                disabled={isProcessing || Boolean(errorMsg && !previewSize)}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-xs sm:text-sm font-bold shadow-sm transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
              >
                <Download className="w-4 h-4" />
                {isProcessing ? 'Converting...' : `Convert & Download (${mimeLabel(targetFormat)})`}
              </button>
            </>
          ) : null
        }
      >
        {!selectedFile ? (
          <UploadZone
            compact
            enablePaste={false}
            onFilesSelected={handleFilesSelected}
            title="Drop image here or click to convert"
            subtitle="Supports JPG, PNG, WEBP, GIF, BMP, TIFF, SVG, AVIF, HEIC"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3.5">
            {/* Original Card */}
            <div className="p-3 rounded-xl border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#fafafa] dark:bg-[#0b0d0a] text-center flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-semibold text-[#333333] dark:text-[#d1d2d5] uppercase tracking-wider block mb-2">
                  Original Image
                </span>
                <img
                  src={originalSrc}
                  alt="Original uploaded source image before format conversion"
                  loading="lazy"
                  decoding="async"
                  className="max-h-56 xl:max-h-64 mx-auto rounded-md object-contain border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white dark:bg-black"
                />
              </div>
              <div className="mt-2 flex items-center justify-center gap-1.5 flex-wrap">
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#252525] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.15)] text-[#181e15] dark:text-[#ffffff]">
                  {selectedFile.type ? mimeLabel(selectedFile.type) : 'ORIGINAL'}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#252525] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.15)] text-[#6d28d9] dark:text-[#c190ff]">
                  {fmtBytes(selectedFile.size)}
                </span>
                {loadedImg && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#252525] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.15)] text-[#333333] dark:text-[#d1d2d5]">
                    {loadedImg.width} × {loadedImg.height}
                  </span>
                )}
              </div>
            </div>

            {/* Converted Preview Card */}
            <div className="p-3 rounded-xl border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#fafafa] dark:bg-[#0b0d0a] text-center flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-semibold text-[#333333] dark:text-[#d1d2d5] uppercase tracking-wider block mb-2">
                  Converted Preview
                </span>
                {isUpdatingPreview ? (
                  <div className="h-44 sm:h-52 flex items-center justify-center text-xs text-[#6d28d9] dark:text-[#c190ff] animate-pulse">
                    Computing exact {mimeLabel(targetFormat)} output...
                  </div>
                ) : previewSrc ? (
                  <img
                    src={previewSrc}
                    alt={`Converted ${mimeLabel(targetFormat)} image preview`}
                    loading="lazy"
                    decoding="async"
                    className="max-h-56 xl:max-h-64 mx-auto rounded-md object-contain border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-white dark:bg-black"
                  />
                ) : (
                  <div className="h-44 sm:h-52 flex flex-col items-center justify-center text-xs text-[#333333] dark:text-[#d1d2d5] border border-dashed border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.15)] rounded-md">
                    <Eye className="w-7 h-7 mb-2 opacity-40" />
                    Preview unavailable for this format
                  </div>
                )}
              </div>
              <div className="mt-2 flex items-center justify-center gap-1.5 flex-wrap">
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  {mimeLabel(targetFormat)}
                </span>
                {previewSize !== null && !isUpdatingPreview && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#252525] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.15)] text-[#6d28d9] dark:text-[#c190ff]">
                    {fmtBytes(previewSize)}
                  </span>
                )}
                {loadedImg && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#252525] border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.15)] text-[#333333] dark:text-[#d1d2d5]">
                    {loadedImg.width} × {loadedImg.height}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </StudioWorkspace>

      {/* How It Works & Tool Content below studio */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <section aria-labelledby="convert-steps-heading" className="my-12">
          <h2 id="convert-steps-heading" className="sr-only">How Image Conversion Works in 3 Steps</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-lg border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310]">
              <div className="font-primary text-xl font-extrabold text-[#6d28d9] dark:text-[#c190ff] mb-1">01</div>
              <h3 className="font-semibold text-sm text-[#181e15] dark:text-[#ffffff] mb-1">Pick Target Format</h3>
              <p className="text-xs text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                Choose from JPG, PNG, WEBP, AVIF, PDF, SVG, and configure compression.
              </p>
            </div>
            <div className="p-5 rounded-lg border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310]">
              <div className="font-primary text-xl font-extrabold text-[#181e15] dark:text-[#ffffff] mb-1">02</div>
              <h3 className="font-semibold text-sm text-[#181e15] dark:text-[#ffffff] mb-1">Drop Image</h3>
              <p className="text-xs text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                Drag and drop your file, paste from clipboard, or click to browse.
              </p>
            </div>
            <div className="p-5 rounded-lg border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310]">
              <div className="font-primary text-xl font-extrabold text-[#6d28d9] dark:text-[#c190ff] mb-1">03</div>
              <h3 className="font-semibold text-sm text-[#181e15] dark:text-[#ffffff] mb-1">Instant Download</h3>
              <p className="text-xs text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                Conversion executes in milliseconds entirely in your browser.
              </p>
            </div>
          </div>
        </section>

        <ToolContentSection content={content} />
      </div>
    </div>
  );
}

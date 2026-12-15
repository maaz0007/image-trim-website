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
  getExt,
  downloadBlob,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import { useToast } from '../context/ToastContext';
import {
  RotateCw, RotateCcw, Download, Sparkles, FlipHorizontal, FlipVertical, RefreshCw, AlertTriangle
} from 'lucide-react';

import {
  saveToolSettings,
  loadToolSettings,
  clearToolSettings,
} from '../utils/storageUtils';

export default function RotatePage({ seoKey = 'rotate' }) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.rotate;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.rotate;
  const savedRotate = loadToolSettings('rotate', { format: 'image/jpeg' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadedImg, setLoadedImg] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [rotation, setRotation] = useState(0);
  const [straightenAngle, setStraightenAngle] = useState(0); // fine angle -45 to +45 deg
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [format, setFormat] = useState(savedRotate.format);

  useEffect(() => {
    saveToolSettings('rotate', { format });
  }, [format]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);

  const canvasRef = useRef(null);

  const handleFilesSelected = useCallback(async (files) => {
    const file = files?.[0];
    if (!file) return;
    setErrorMsg('');

    try {
      const prep = await prepareImageFile(file);
      setSelectedFile(prep.file);
      setLoadedImg(prep.img);
      setRotation(0);
      setStraightenAngle(0);
      setFlipH(false);
      setFlipV(false);
      setIsDrawerOpen(true);
      showToast('Image loaded! Rotate, straighten, or flip.', 'success');
    } catch (err) {
      const msg = err?.message || 'Failed to load image.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  }, [showToast]);

  useClipboardPaste(handleFilesSelected, { multiple: false, enabled: true });

  const handleRotate = (deg) => {
    setRotation((prev) => (prev + deg) % 360);
    showToast(`Rotated ${deg}°`, 'info');
  };

  const handleFlip = (direction) => {
    if (direction === 'h') setFlipH(!flipH);
    if (direction === 'v') setFlipV(!flipV);
    showToast(`Flipped ${direction === 'h' ? 'horizontally' : 'vertically'}!`, 'info');
  };

  const handleReset = () => {
    setRotation(0);
    setStraightenAngle(0);
    setFlipH(false);
    setFlipV(false);
    setFormat('image/jpeg');
    clearToolSettings('rotate');
    showToast('Settings & orientation reset to defaults', 'info');
  };

  // Draw rotated + straightened canvas
  const renderRotated = useCallback((canvas, img) => {
    if (!canvas || !img) return;
    const totalDeg = rotation + straightenAngle;
    const rad = (totalDeg * Math.PI) / 180;
    const sin = Math.abs(Math.sin(rad));
    const cos = Math.abs(Math.cos(rad));

    const w = Math.max(1, Math.round(img.width * cos + img.height * sin));
    const h = Math.max(1, Math.round(img.width * sin + img.height * cos));

    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }

    ctx.translate(w / 2, h / 2);
    ctx.rotate(rad);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
  }, [rotation, straightenAngle, flipH, flipV, format]);

  useEffect(() => {
    if (!loadedImg || !canvasRef.current) return;
    renderRotated(canvasRef.current, loadedImg);
  }, [loadedImg, renderRotated]);

  const handleDownload = () => {
    if (!loadedImg) return;
    setErrorMsg('');
    const workCanvas = document.createElement('canvas');
    renderRotated(workCanvas, loadedImg);

    workCanvas.toBlob((blob) => {
      if (blob) {
        const baseName = selectedFile ? selectedFile.name.replace(/\.[^.]+$/, '') : 'transformed';
        const ext = getExt(format);
        downloadBlob(blob, `${baseName}_rotated.${ext}`);
        celebrateOncePerSession();
        showToast('Transformed image downloaded!', 'success');
      } else {
        setErrorMsg('Failed to export transformed image.');
      }
    }, format, 0.95);
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setLoadedImg(null);
    setErrorMsg('');
    showToast('Image removed', 'info');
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

      {/* Full-Width Compact Studio Workspace + Right Transform Panel */}
      <StudioWorkspace
        compactHero={{
          badge: 'Instant Geometric Alignment',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
          directAnswer: content.directSummary,
        }}
        hasSelection={Boolean(selectedFile)}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        drawerLabel="Transform Drawer"
        errorMessage={errorMsg}
        onDismissError={() => setErrorMsg('')}
        previewTitle={
          selectedFile
            ? `Render Preview (Rotate: ${rotation}°, Straighten: ${straightenAngle > 0 ? `+${straightenAngle}` : straightenAngle}°, FlipH: ${flipH ? 'Yes' : 'No'}, FlipV: ${flipV ? 'Yes' : 'No'})`
            : 'Rotate, Straighten & Flip Workspace'
        }
        drawerIcon={<RotateCw className="w-4 h-4" />}
        drawerTitle={selectedFile ? selectedFile.name : 'Transform Tools'}
        drawerSubtitle={
          selectedFile
            ? `${fmtBytes(selectedFile.size)}${loadedImg ? ` · ${loadedImg.width} × ${loadedImg.height}px` : ''}`
            : 'Rotate, straighten & mirror'
        }
        onRemove={selectedFile ? handleCancel : null}
        removeLabel="Remove"
        drawerContent={
          <>
            {/* Transform Buttons */}
            <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] block mb-2">
                Rotate &amp; Mirror Actions
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleRotate(90)}
                  className="p-2 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-all flex items-center justify-center gap-1.5 font-bold text-[11px]"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                  <span>90° Right</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRotate(270)}
                  className="p-2 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-all flex items-center justify-center gap-1.5 font-bold text-[11px]"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                  <span>90° Left</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRotate(180)}
                  className="p-2 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-all flex items-center justify-center gap-1.5 font-bold text-[11px] col-span-2"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                  <span>180° Invert</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleFlip('h')}
                  className={`p-2 rounded-md border transition-all flex items-center justify-center gap-1.5 font-bold text-[11px] ${
                    flipH
                      ? 'border-[#181e15] bg-[#181e15] text-[#ffffff] dark:border-[#c190ff] dark:bg-[#c190ff] dark:text-[#181e15] shadow-sm'
                      : 'border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff]'
                  }`}
                >
                  <FlipHorizontal className={`w-3.5 h-3.5 ${flipH ? 'text-inherit' : 'text-[#6d28d9] dark:text-[#c190ff]'}`} />
                  <span>Flip H</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleFlip('v')}
                  className={`p-2 rounded-md border transition-all flex items-center justify-center gap-1.5 font-bold text-[11px] ${
                    flipV
                      ? 'border-[#181e15] bg-[#181e15] text-[#ffffff] dark:border-[#c190ff] dark:bg-[#c190ff] dark:text-[#181e15] shadow-sm'
                      : 'border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff]'
                  }`}
                >
                  <FlipVertical className={`w-3.5 h-3.5 ${flipV ? 'text-inherit' : 'text-[#6d28d9] dark:text-[#c190ff]'}`} />
                  <span>Flip V</span>
                </button>
              </div>
            </div>

            {/* Fine Straighten Angle Control (-45° to +45°) */}
            <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="straighten-angle-slider" className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                  Fine Straighten Angle
                </label>
                <span className="text-[11px] font-bold text-[#6d28d9] dark:text-[#c190ff]">
                  {straightenAngle > 0 ? `+${straightenAngle}°` : `${straightenAngle}°`}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  id="straighten-angle-slider"
                  type="range"
                  min="-45"
                  max="45"
                  step="0.5"
                  value={straightenAngle}
                  onChange={(e) => setStraightenAngle(Number(e.target.value))}
                  className="flex-1 h-2 accent-[#6d28d9] dark:accent-[#c190ff] cursor-pointer"
                />
                <input
                  type="number"
                  min="-45"
                  max="45"
                  step="0.5"
                  value={straightenAngle}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setStraightenAngle(Number.isFinite(val) ? Math.max(-45, Math.min(45, val)) : 0);
                  }}
                  className="w-14 px-1.5 py-1 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-white dark:bg-[#181c16] text-xs font-bold text-center text-[#181e15] dark:text-[#ffffff]"
                />
              </div>
              <div className="flex justify-between text-[10px] text-[#333333] dark:text-[#d1d2d5]">
                <span>-45°</span>
                <button type="button" onClick={() => setStraightenAngle(0)} className="hover:underline font-semibold text-[#6d28d9] dark:text-[#c190ff]">
                  Center (0°)
                </button>
                <span>+45°</span>
              </div>
            </div>

            {/* Format Control */}
            <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
                Save As Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
              >
                <option value="image/jpeg">JPG / JPEG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WEBP</option>
              </select>
            </div>
          </>
        }
        actions={
          selectedFile ? (
            <>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-xs font-bold text-[#181e15] dark:text-[#ffffff] hover:bg-[rgba(24,30,21,0.04)] dark:hover:bg-[rgba(255,255,255,0.06)] transition-all flex items-center justify-center"
              >
                Reset Orientation
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] active:bg-[#a160ff] text-[#181e15] font-bold text-xs sm:text-sm shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
              >
                <Download className="w-4 h-4" /> Download Transformed Image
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
            title="Drop image to rotate, straighten, or flip"
            subtitle="Supports JPG, PNG, WebP, AVIF, TIFF, BMP, HEIC"
          />
        ) : (
          <div className="rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#fafafa] dark:bg-[#0b0d0a] p-2.5 sm:p-3 text-center overflow-hidden flex items-center justify-center min-h-[200px] sm:min-h-[260px]">
            <canvas
              ref={canvasRef}
              className="max-h-[260px] sm:max-h-[300px] xl:max-h-[360px] max-w-full mx-auto rounded-md object-contain border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] shadow-sm bg-white dark:bg-[#111310]"
            />
          </div>
        )}
      </StudioWorkspace>
    </div>
  );
}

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

  // Manual Touch-Up Brushes
  const [activeTool, setActiveTool] = useState('view'); // 'view' | 'erase' | 'restore'
  const [brushSize, setBrushSize] = useState(25);

  // Canvases & Refs
  const previewCanvasRef = useRef(null);
  const previewContainerRef = useRef(null);
  const touchUpCanvasRef = useRef(null);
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
              setProcessStatus(`Downloading AI Model (${p}%)...`);
            } else if (key.includes('compute') || key.includes('onnx')) {
              setProcessStatus(`AI Isolating Subject (${p}%)...`);
            } else {
              setProcessStatus(`Processing (${p}%)...`);
            }
          }
        },
      };

      setProcessStatus('AI Detecting & Segmenting Subject...');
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

      const tCanvas = document.createElement('canvas');
      tCanvas.width = imgObj.width;
      tCanvas.height = imgObj.height;
      touchUpCanvasRef.current = tCanvas;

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

        const tCanvas = document.createElement('canvas');
        tCanvas.width = imgObj.width;
        tCanvas.height = imgObj.height;
        touchUpCanvasRef.current = tCanvas;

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

    const cutCanvas = document.createElement('canvas');
    cutCanvas.width = dw;
    cutCanvas.height = dh;
    const cCtx = cutCanvas.getContext('2d');
    cCtx.drawImage(cutoutImg, 0, 0, dw, dh);

    if (touchUpCanvasRef.current) {
      cCtx.drawImage(touchUpCanvasRef.current, 0, 0, dw, dh);
    }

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
      applyBrushStroke(coords.x, coords.y, coords.x, coords.y);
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
        applyBrushStroke(lastPointRef.current.x, lastPointRef.current.y, coords.x, coords.y);
      }
      lastPointRef.current = { x: coords.x, y: coords.y };
    }
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const applyBrushStroke = (x1, y1, x2, y2) => {
    if (!touchUpCanvasRef.current) return;
    const tCtx = touchUpCanvasRef.current.getContext('2d');
    tCtx.save();
    tCtx.lineCap = 'round';
    tCtx.lineJoin = 'round';
    tCtx.lineWidth = brushSize * 2;

    if (activeTool === 'erase') {
      tCtx.globalCompositeOperation = 'destination-out';
      tCtx.strokeStyle = 'rgba(0,0,0,1)';
      tCtx.beginPath();
      tCtx.moveTo(x1, y1);
      tCtx.lineTo(x2, y2);
      tCtx.stroke();
    } else if (activeTool === 'restore' && loadedImg) {
      tCtx.globalCompositeOperation = 'source-over';
      const pat = tCtx.createPattern(loadedImg, 'no-repeat');
      if (pat) {
        tCtx.strokeStyle = pat;
        tCtx.beginPath();
        tCtx.moveTo(x1, y1);
        tCtx.lineTo(x2, y2);
        tCtx.stroke();
      }
    }
    tCtx.restore();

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

    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    const outCtx = outCanvas.getContext('2d');

    if (bgMode !== 'transparent') {
      drawSelectedBackdrop(outCtx, w, h, cutoutImg);
    }

    outCtx.drawImage(cutoutImg, 0, 0, w, h);

    if (touchUpCanvasRef.current) {
      outCtx.drawImage(touchUpCanvasRef.current, 0, 0, w, h);
    }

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
        faqList={content.faqs}
      />

      {/* Full-Width Compact Studio Workspace + Right Background Panel */}
      <StudioWorkspace
        compactHero={{
          badge: 'On-Device Background Cutout',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ToolContentSection content={content} />
      </div>
    </div>
  );
}

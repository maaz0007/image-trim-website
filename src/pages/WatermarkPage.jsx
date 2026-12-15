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
import { Shield, Download, Sparkles, Type, Image as ImageIcon, AlertTriangle } from 'lucide-react';

import {
  saveToolSettings,
  loadToolSettings,
  clearToolSettings,
} from '../utils/storageUtils';

const POSITIONS = [
  { id: 'top-left', label: '↖' },
  { id: 'top-center', label: '↑' },
  { id: 'top-right', label: '↗' },
  { id: 'mid-left', label: '←' },
  { id: 'center', label: '●' },
  { id: 'mid-right', label: '→' },
  { id: 'bot-left', label: '↙' },
  { id: 'bot-center', label: '↓' },
  { id: 'bot-right', label: '↘' },
];

export default function WatermarkPage({ seoKey = 'watermark' }) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.watermark;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.watermark;
  const savedWm = loadToolSettings('watermark', {
    text: '© ImageTrim',
    fontSize: 40,
    color: '#ffffff',
    opacity: 60,
    style: 'single',
    position: 'bot-right',
    logoScalePct: 20,
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [loadedImg, setLoadedImg] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Watermark parameters
  const [wmMode, setWmMode] = useState('text'); // 'text' | 'logo'
  const [text, setText] = useState(savedWm.text);
  const [fontSize, setFontSize] = useState(savedWm.fontSize);
  const [color, setColor] = useState(savedWm.color);

  // Logo watermark parameters
  const [logoImg, setLogoImg] = useState(null);
  const [logoName, setLogoName] = useState('');
  const [logoScalePct, setLogoScalePct] = useState(savedWm.logoScalePct); // % of image width

  const [opacity, setOpacity] = useState(savedWm.opacity);
  const [style, setStyle] = useState(savedWm.style); // 'single' | 'tile'
  const [position, setPosition] = useState(savedWm.position);

  useEffect(() => {
    saveToolSettings('watermark', {
      text,
      fontSize,
      color,
      opacity,
      style,
      position,
      logoScalePct,
    });
  }, [text, fontSize, color, opacity, style, position, logoScalePct]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);

  const canvasRef = useRef(null);
  const previewContainerRef = useRef(null);
  const logoInputRef = useRef(null);

  const handleFilesSelected = useCallback(async (files) => {
    const file = files?.[0];
    if (!file) return;
    setErrorMsg('');

    try {
      const prep = await prepareImageFile(file);
      setSelectedFile(prep.file);
      setLoadedImg(prep.img);
      setIsDrawerOpen(true);
      showToast('Image loaded! Add your text or logo watermark.', 'success');
    } catch (err) {
      const msg = err?.message || 'Failed to load image.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  }, [showToast]);

  useClipboardPaste(handleFilesSelected, { multiple: false, enabled: true });

  const handleLogoSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg('');
    try {
      const prep = await prepareImageFile(file);
      setLogoImg(prep.img);
      setLogoName(prep.file.name);
      setWmMode('logo');
      showToast('Logo watermark loaded!', 'success');
    } catch (err) {
      const msg = err?.message || 'Failed to load logo image.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  // Draw Watermark on Canvas
  const drawWatermark = useCallback((canvas, img, scale = 1) => {
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const cw = canvas.width;
    const ch = canvas.height;
    ctx.save();
    ctx.globalAlpha = opacity / 100;

    if (wmMode === 'logo' && logoImg) {
      const lw = Math.max(16, Math.round(cw * (logoScalePct / 100)));
      const lh = Math.max(16, Math.round(lw * (logoImg.height / logoImg.width)));
      const pad = Math.max(12, Math.round(cw * 0.03));

      if (style === 'tile') {
        const stepX = lw + Math.max(30, lw * 0.7);
        const stepY = lh + Math.max(30, lh * 0.7);
        for (let y = pad; y < ch; y += stepY) {
          for (let x = pad; x < cw; x += stepX) {
            ctx.drawImage(logoImg, x, y, lw, lh);
          }
        }
      } else {
        const posMap = {
          'top-left': [pad, pad],
          'top-center': [(cw - lw) / 2, pad],
          'top-right': [cw - lw - pad, pad],
          'mid-left': [pad, (ch - lh) / 2],
          'center': [(cw - lw) / 2, (ch - lh) / 2],
          'mid-right': [cw - lw - pad, (ch - lh) / 2],
          'bot-left': [pad, ch - lh - pad],
          'bot-center': [(cw - lw) / 2, ch - lh - pad],
          'bot-right': [cw - lw - pad, ch - lh - pad],
        };
        const [x, y] = posMap[position] || posMap.center;
        ctx.drawImage(logoImg, x, y, lw, lh);
      }
    } else if (text.trim()) {
      const padX = Math.max(Math.round(16 * scale), Math.round(cw * 0.03));
      const padY = Math.max(Math.round(16 * scale), Math.round(ch * 0.03));
      let actualFontSize = Math.max(10, Math.round(fontSize * scale));

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.font = `bold ${actualFontSize}px "Plus Jakarta Sans", sans-serif`;

      if (style === 'tile') {
        const measured = ctx.measureText(text).width;
        const stepX = Math.max(measured + actualFontSize * 2, actualFontSize * 4);
        const stepY = actualFontSize * 3;
        for (let y = padY + actualFontSize / 2; y < ch; y += stepY) {
          for (let x = padX; x < cw; x += stepX) {
            ctx.fillText(text, x, y);
          }
        }
      } else {
        let tw = ctx.measureText(text).width;
        const maxAvailableW = Math.max(40, cw - padX * 2);
        if (tw > maxAvailableW) {
          actualFontSize = Math.max(10, Math.floor(actualFontSize * (maxAvailableW / tw)));
          ctx.font = `bold ${actualFontSize}px "Plus Jakarta Sans", sans-serif`;
          tw = ctx.measureText(text).width;
        }

        const halfH = Math.ceil(actualFontSize * 0.6);
        const posMap = {
          'top-left': [padX, padY + halfH],
          'top-center': [(cw - tw) / 2, padY + halfH],
          'top-right': [cw - tw - padX, padY + halfH],
          'mid-left': [padX, ch / 2],
          'center': [(cw - tw) / 2, ch / 2],
          'mid-right': [cw - tw - padX, ch / 2],
          'bot-left': [padX, ch - padY - halfH],
          'bot-center': [(cw - tw) / 2, ch - padY - halfH],
          'bot-right': [cw - tw - padX, ch - padY - halfH],
        };

        const rawPos = posMap[position] || posMap.center;
        const x = Math.max(padX, Math.min(cw - tw - padX, rawPos[0]));
        const y = Math.max(padY + halfH, Math.min(ch - padY - halfH, rawPos[1]));
        ctx.fillText(text, x, y);
      }
    }
    ctx.restore();
  }, [wmMode, text, fontSize, color, logoImg, logoScalePct, opacity, style, position]);

  const renderPreview = useCallback(() => {
    if (!loadedImg || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const containerWidth = previewContainerRef.current
      ? Math.max(240, previewContainerRef.current.clientWidth - 48)
      : (canvas.parentElement?.clientWidth || 700);
    const maxW = Math.min(containerWidth, loadedImg.width);
    const scale = maxW / loadedImg.width;

    canvas.width = Math.round(loadedImg.width * scale);
    canvas.height = Math.round(loadedImg.height * scale);

    drawWatermark(canvas, loadedImg, scale);
  }, [loadedImg, drawWatermark]);

  useEffect(() => {
    renderPreview();
  }, [renderPreview, isDrawerOpen]);

  useEffect(() => {
    const handleResize = () => renderPreview();
    window.addEventListener('resize', handleResize);
    let observer;
    if (previewContainerRef.current && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => renderPreview());
      observer.observe(previewContainerRef.current);
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      if (observer) observer.disconnect();
    };
  }, [renderPreview]);

  const handleDownload = () => {
    if (!loadedImg) return;
    if (wmMode === 'logo' && !logoImg) {
      setErrorMsg('Please upload a logo image first or switch to Text Watermark.');
      return;
    }
    const workCanvas = document.createElement('canvas');
    workCanvas.width = loadedImg.width;
    workCanvas.height = loadedImg.height;

    drawWatermark(workCanvas, loadedImg, 1.0);

    workCanvas.toBlob((blob) => {
      if (blob) {
        const baseName = selectedFile ? selectedFile.name.replace(/\.[^.]+$/, '') : 'watermarked';
        downloadBlob(blob, `${baseName}_watermarked.jpg`);
        celebrateOncePerSession();
        showToast('Watermarked image downloaded!', 'success');
      } else {
        setErrorMsg('Failed to export watermarked image.');
      }
    }, 'image/jpeg', 0.95);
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

      {/* Full-Width Compact Studio Workspace + Right Watermark Panel */}
      <StudioWorkspace
        compactHero={{
          badge: 'Copyright & Branding',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
          directAnswer: content.directSummary,
        }}
        hasSelection={Boolean(selectedFile)}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        drawerLabel="Watermark Drawer"
        errorMessage={errorMsg}
        onDismissError={() => setErrorMsg('')}
        previewTitle={
          selectedFile
            ? `Live Watermark Render (${wmMode === 'logo' ? 'Logo Overlay' : 'Text Overlay'})`
            : `Watermark Workspace (${wmMode === 'logo' ? 'Logo Overlay' : 'Text Overlay'})`
        }
        drawerIcon={<Shield className="w-4 h-4" />}
        drawerTitle={selectedFile ? selectedFile.name : 'Watermark Studio'}
        drawerSubtitle={
          selectedFile
            ? `${fmtBytes(selectedFile.size)}${loadedImg ? ` · ${loadedImg.width} × ${loadedImg.height}px` : ''}`
            : 'Text & brand logo overlay'
        }
        onRemove={selectedFile ? handleCancel : null}
        removeLabel="Remove"
        drawerHeaderExtra={
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setWmMode('text')}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-all border ${
                wmMode === 'text'
                  ? 'bg-[#181e15] border-[#181e15] text-[#ffffff] dark:bg-[#ffffff] dark:border-[#ffffff] dark:text-[#181e15]'
                  : 'bg-white dark:bg-[#181c16] border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.2)] text-[#333333] dark:text-[#d1d2d5]'
              }`}
            >
              <Type className="w-3.5 h-3.5" /> Text Watermark
            </button>
            <button
              type="button"
              onClick={() => setWmMode('logo')}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-all border ${
                wmMode === 'logo'
                  ? 'bg-[#181e15] border-[#181e15] text-[#ffffff] dark:bg-[#ffffff] dark:border-[#ffffff] dark:text-[#181e15]'
                  : 'bg-white dark:bg-[#181c16] border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.2)] text-[#333333] dark:text-[#d1d2d5]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" /> Logo Image
            </button>
          </div>
        }
        drawerContent={
          <>
            <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-3">
              {wmMode === 'text' ? (
                <>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                      Watermark Text
                    </label>
                    <input
                      type="text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] text-xs font-medium outline-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
                      placeholder="Enter watermark string..."
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                        Font Size
                      </label>
                      <span className="text-[11px] font-bold text-[#6d28d9] dark:text-[#c190ff]">{fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="200"
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="w-full h-2 accent-[#6d28d9] dark:accent-[#c190ff] bg-[rgba(24,30,21,0.1)] dark:bg-[rgba(255,255,255,0.1)] rounded-lg cursor-pointer"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                      Brand Logo Image
                    </label>
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="w-full px-3 py-2 rounded-md border border-dashed border-[rgba(24,30,21,0.28)] dark:border-[rgba(255,255,255,0.28)] bg-[#f8f8fa] dark:bg-[#181c16] text-[11px] font-bold text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-colors flex items-center justify-center gap-2"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                      <span className="truncate">{logoName ? `Replace Logo (${logoName})` : 'Upload Transparent PNG / SVG Logo'}</span>
                    </button>
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*,.heic,.heif"
                      onChange={handleLogoSelected}
                      className="hidden"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                        Logo Width (% of Image)
                      </label>
                      <span className="text-[11px] font-bold text-[#6d28d9] dark:text-[#c190ff]">{logoScalePct}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="60"
                      value={logoScalePct}
                      onChange={(e) => setLogoScalePct(Number(e.target.value))}
                      className="w-full h-2 accent-[#6d28d9] dark:accent-[#c190ff] bg-[rgba(24,30,21,0.1)] dark:bg-[rgba(255,255,255,0.1)] rounded-lg cursor-pointer"
                    />
                  </div>
                </>
              )}

              <div className="flex items-center gap-3">
                {wmMode === 'text' && (
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                      Color
                    </label>
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-10 h-8 rounded-md cursor-pointer border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-transparent p-0.5"
                    />
                  </div>
                )}

                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                      Opacity
                    </label>
                    <span className="text-[11px] font-bold text-[#6d28d9] dark:text-[#c190ff]">{opacity}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    value={opacity}
                    onChange={(e) => setOpacity(Number(e.target.value))}
                    className="w-full h-2 accent-[#6d28d9] dark:accent-[#c190ff] bg-[rgba(24,30,21,0.1)] dark:bg-[rgba(255,255,255,0.1)] rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
                  Display Style
                </label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] text-xs font-medium outline-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
                >
                  <option value="single">Single Position</option>
                  <option value="tile">Tiled Pattern (Repeated)</option>
                </select>
              </div>

              {style === 'single' && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
                    Alignment Position
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 w-32">
                    {POSITIONS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPosition(p.id)}
                        className={`h-8 rounded-md border font-bold text-xs transition-all flex items-center justify-center ${
                          position === p.id
                            ? 'bg-[#181e15] text-[#ffffff] border-[#181e15] dark:bg-[#c190ff] dark:text-[#181e15] dark:border-[#c190ff] shadow-sm'
                            : 'border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:bg-[rgba(24,30,21,0.05)] dark:hover:bg-[rgba(255,255,255,0.06)]'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setText('© ImageTrim');
                setFontSize(40);
                setColor('#ffffff');
                setOpacity(60);
                setStyle('single');
                setPosition('bot-right');
                setLogoScalePct(20);
                clearToolSettings('watermark');
                showToast('Watermark settings reset to defaults.', 'info');
              }}
              className="w-full py-1.5 rounded-md border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-white dark:bg-[#111310] text-[11px] font-semibold text-[#333333] dark:text-[#d1d2d5] hover:border-[#6d28d9] transition-colors"
            >
              Reset defaults
            </button>
          </>
        }
        actions={
          selectedFile ? (
            <button
              type="button"
              onClick={handleDownload}
              disabled={wmMode === 'logo' && !logoImg}
              className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] active:bg-[#a160ff] text-[#181e15] font-bold text-xs sm:text-sm shadow-sm transition-all disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
            >
              <Download className="w-4 h-4" /> Download with Watermark
            </button>
          ) : null
        }
        belowContent={<ToolContentSection content={content} />}
      >
        {!selectedFile ? (
          <UploadZone
            compact
            enablePaste={false}
            onFilesSelected={handleFilesSelected}
            title="Drop image for watermark"
            subtitle="Supports JPG, PNG, WebP, AVIF, TIFF, BMP, HEIC to add custom text or logo"
          />
        ) : (
          <div
            ref={previewContainerRef}
            className="rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#fafafa] dark:bg-[#0b0d0a] p-2.5 sm:p-3 text-center overflow-hidden flex items-center justify-center min-h-[200px] sm:min-h-[260px]"
          >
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

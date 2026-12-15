import React, { useState, useEffect, useRef, useCallback } from 'react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { TOOL_CONTENT } from '../seo/toolContent';
import UploadZone from '../components/UploadZone';
import StudioWorkspace from '../components/StudioWorkspace';
import ToolContentSection from '../components/ToolContentSection';
import useClipboardPaste from '../hooks/useClipboardPaste';
import { embedDpi } from '../utils/dpiUtils';
import {
  prepareImageFile,
  fmtBytes,
  downloadBlob,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import { loadToolSettings, saveToolSettings, clearToolSettings } from '../utils/storageUtils';
import { useToast } from '../context/ToastContext';
import { Grid, Download, ZoomIn, RotateCcw } from 'lucide-react';

const PHOTO_FORMATS = [
  { id: '35x45', label: '35×45mm (India / UK)', w: 413, h: 531 },
  { id: '2x2', label: '2×2 inch (US / Visa)', w: 600, h: 600 },
];

const COPY_COUNTS = [4, 6, 8];

export default function PassportSheetPage({ seoKey = 'passportSheet' }) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.passportSheet;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.passportSheet;

  const saved = loadToolSettings(seoKey, {
    photoFormatId: '35x45',
    copies: 8,
    bgColor: '#ffffff',
    showCutLines: true,
    zoom: 1,
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [loadedImg, setLoadedImg] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);

  const [photoFormatId, setPhotoFormatId] = useState(saved.photoFormatId);
  const [copies, setCopies] = useState(saved.copies);
  const [bgColor, setBgColor] = useState(saved.bgColor);
  const [showCutLines, setShowCutLines] = useState(saved.showCutLines);
  const [zoom, setZoom] = useState(saved.zoom);

  const canvasRef = useRef(null);

  useEffect(() => {
    saveToolSettings(seoKey, { photoFormatId, copies, bgColor, showCutLines, zoom });
  }, [seoKey, photoFormatId, copies, bgColor, showCutLines, zoom]);

  const handleResetDefaults = () => {
    clearToolSettings(seoKey);
    setPhotoFormatId('35x45');
    setCopies(8);
    setBgColor('#ffffff');
    setShowCutLines(true);
    setZoom(1);
    showToast('4×6 print sheet settings reset', 'info');
  };

  const handleFilesSelected = useCallback(async (files) => {
    const file = files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const prep = await prepareImageFile(file);
      setSelectedFile(prep.file);
      setLoadedImg(prep.img);
      setIsDrawerOpen(true);
      showToast('Portrait loaded onto 4×6 print sheet!', 'success');
    } catch (err) {
      const msg = err?.message || 'Failed to load portrait image.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  }, [showToast]);

  useClipboardPaste(handleFilesSelected, { multiple: false, enabled: true });

  const renderSheet = useCallback((canvas, img, sheetScale = 1) => {
    if (!canvas || !img) return;
    // 4x6 inch landscape @ 300 DPI = 1800 x 1200 px (fits 8 of 35x45mm 4x2 cleanly!)
    const fullW = 1800;
    const fullH = 1200;
    const cw = Math.round(fullW * sheetScale);
    const ch = Math.round(fullH * sheetScale);

    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor || '#ffffff';
    ctx.fillRect(0, 0, cw, ch);

    const fmtSpec = PHOTO_FORMATS.find((f) => f.id === photoFormatId) || PHOTO_FORMATS[0];
    const cellW = Math.round(fmtSpec.w * sheetScale);
    const cellH = Math.round(fmtSpec.h * sheetScale);

    const cols = copies <= 4 ? 2 : copies <= 6 ? 3 : 4;
    const rows = Math.ceil(copies / cols);

    const gapX = Math.max(8, Math.round((cw - cols * cellW) / (cols + 1)));
    const gapY = Math.max(8, Math.round((ch - rows * cellH) / (rows + 1)));

    const totalGridW = cols * cellW + (cols - 1) * gapX;
    const totalGridH = rows * cellH + (rows - 1) * gapY;
    const startX = Math.round((cw - totalGridW) / 2);
    const startY = Math.round((ch - totalGridH) / 2);

    // Pre-render single crisp cropped passport cell so all tiles look uniform
    const cellCanvas = document.createElement('canvas');
    cellCanvas.width = cellW;
    cellCanvas.height = cellH;
    const cellCtx = cellCanvas.getContext('2d');
    cellCtx.fillStyle = '#ffffff';
    cellCtx.fillRect(0, 0, cellW, cellH);
    cellCtx.imageSmoothingEnabled = true;
    cellCtx.imageSmoothingQuality = 'high';

    const baseScale = Math.max(cellW / img.width, cellH / img.height);
    const drawW = img.width * baseScale * zoom;
    const drawH = img.height * baseScale * zoom;
    const dx = (cellW - drawW) / 2;
    const dy = (cellH - drawH) / 2;
    cellCtx.drawImage(img, dx, dy, drawW, drawH);

    let drawn = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (drawn >= copies) break;
        const x = startX + c * (cellW + gapX);
        const y = startY + r * (cellH + gapY);
        ctx.drawImage(cellCanvas, x, y, cellW, cellH);

        if (showCutLines) {
          ctx.save();
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.lineWidth = Math.max(1, Math.round(2 * sheetScale));
          ctx.strokeRect(x, y, cellW, cellH);
          ctx.restore();
        }
        drawn++;
      }
    }
  }, [photoFormatId, copies, bgColor, showCutLines, zoom]);

  useEffect(() => {
    if (!loadedImg || !canvasRef.current) return;
    renderSheet(canvasRef.current, loadedImg, 0.45);
  }, [loadedImg, renderSheet, isDrawerOpen]);

  const handleDownloadSheet = async () => {
    if (!loadedImg) return;
    setErrorMsg('');
    try {
      const fullCanvas = document.createElement('canvas');
      renderSheet(fullCanvas, loadedImg, 1.0);
      const rawBlob = await new Promise((res, rej) =>
        fullCanvas.toBlob((b) => (b ? res(b) : rej(new Error('Failed to encode 4×6 print sheet.'))), 'image/jpeg', 0.96)
      );
      const finalBlob = await embedDpi(rawBlob, 300, 'image/jpeg');
      const baseName = selectedFile?.name.replace(/\.[^.]+$/, '') || 'passport';
      downloadBlob(finalBlob, `${baseName}_4x6_sheet_${copies}photos_300dpi.jpg`);
      celebrateOncePerSession();
      showToast(`4×6 300 DPI sheet (${copies} photos) downloaded!`, 'success');
    } catch (err) {
      const msg = err?.message || 'Unable to generate print sheet.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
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
          badge: '4×6 Inch 300 DPI Print Sheet',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
          directAnswer: content.directSummary,
        }}
        hasSelection={Boolean(selectedFile)}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        drawerLabel="Print Sheet Settings"
        errorMessage={errorMsg}
        onDismissError={() => setErrorMsg('')}
        previewTitle={
          selectedFile
            ? `4×6 Print Sheet Preview (1800 × 1200 px @ 300 DPI · ${copies} Photos)`
            : '4×6 Passport Print Sheet Builder'
        }
        drawerIcon={<Grid className="w-4 h-4" />}
        drawerTitle={selectedFile ? selectedFile.name : '4×6 Print Sheet'}
        drawerSubtitle={selectedFile ? `${fmtBytes(selectedFile.size)} · 300 DPI Ready` : '4, 6, or 8 passport copies'}
        onRemove={selectedFile ? () => { setSelectedFile(null); setLoadedImg(null); setErrorMsg(''); } : null}
        removeLabel="Remove"
        drawerContent={
          <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
                Passport Photo Size
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {PHOTO_FORMATS.map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setPhotoFormatId(fmt.id)}
                    className={`p-2 rounded-md border text-left transition-all flex items-center justify-between text-xs font-semibold ${
                      photoFormatId === fmt.id
                        ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15]'
                        : 'border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff]'
                    }`}
                  >
                    <span>{fmt.label}</span>
                    <span className="text-[10px] opacity-80">{fmt.w}×{fmt.h}px</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
                Photos Per 4×6 Sheet
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {COPY_COUNTS.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setCopies(cnt)}
                    className={`py-2 rounded-md border text-xs font-bold transition-all ${
                      copies === cnt
                        ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15]'
                        : 'border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff]'
                    }`}
                  >
                    {cnt} Photos
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] flex items-center gap-1">
                  <ZoomIn className="w-3 h-3 text-[#6d28d9] dark:text-[#c190ff]" /> Portrait Zoom
                </label>
                <span className="text-[11px] font-bold text-[#6d28d9] dark:text-[#c190ff]">{zoom.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min="1"
                max="2.5"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full h-1.5 accent-[#6d28d9] dark:accent-[#c190ff]"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#181e15] dark:text-[#ffffff] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCutLines}
                  onChange={(e) => setShowCutLines(e.target.checked)}
                  className="accent-[#6d28d9]"
                />
                Show Scissors Border
              </label>

              <button
                type="button"
                onClick={handleResetDefaults}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6d28d9] dark:text-[#c190ff] hover:underline"
              >
                <RotateCcw className="w-3 h-3" /> Reset defaults
              </button>
            </div>
          </div>
        }
        actions={
          selectedFile ? (
            <button
              type="button"
              onClick={handleDownloadSheet}
              className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] font-bold text-xs sm:text-sm shadow-sm transition-colors"
            >
              <Download className="w-4 h-4" /> Download 4×6 Print Sheet ({copies} Photos · 300 DPI)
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
            title="Drop your passport portrait to build a 4×6 print sheet"
            subtitle="Supports JPG, PNG, WebP, AVIF, HEIC, exports 1800×1200px @ 300 DPI ready for photo lab printing"
          />
        ) : (
          <div className="rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#fafafa] dark:bg-[#0b0d0a] p-3 text-center flex items-center justify-center min-h-[220px]">
            <canvas
              ref={canvasRef}
              className="max-h-[320px] max-w-full mx-auto rounded-md border border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] shadow-sm bg-white"
            />
          </div>
        )}
      </StudioWorkspace>
    </div>
  );
}

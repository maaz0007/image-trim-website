import React, { useState, useEffect, useRef, useCallback } from 'react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { TOOL_CONTENT } from '../seo/toolContent';
import UploadZone from '../components/UploadZone';
import ToolContentSection from '../components/ToolContentSection';
import useClipboardPaste from '../hooks/useClipboardPaste';
import {
  prepareImageFile,
  fmtBytes,
  downloadBlob,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import {
  readImageDpi, embedDpi, calculatePrintDimensions
} from '../utils/dpiUtils';
import { useToast } from '../context/ToastContext';
import {
  Sparkles, Download, Printer, ZoomIn, Eye, Activity, RefreshCw,
  FileCheck, AlertTriangle, X, PanelRightOpen, PanelRightClose, Info
} from 'lucide-react';

import {
  saveToolSettings,
  loadToolSettings,
  clearToolSettings,
} from '../utils/storageUtils';

const DPI_PRESETS = [
  { val: 72, label: '72 DPI', desc: 'Screen & Web' },
  { val: 150, label: '150 DPI', desc: 'Draft Print' },
  { val: 200, label: '200 DPI', desc: 'Document' },
  { val: 300, label: '300 DPI', desc: 'Print Std' },
  { val: 600, label: '600 DPI', desc: 'Archival HD' },
];

export default function DpiPage({ seoKey = 'dpi' }) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.dpi;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.dpi;
  const savedDpi = loadToolSettings('dpi', {
    targetDpi: 300,
    conversionMethod: 'metadata',
    contrast: 15,
    brightness: 0,
    saturation: 15,
    scaleFactor: 2,
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [loadedImg, setLoadedImg] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Active Tool Mode
  const [activeTab, setActiveTab] = useState('convert');
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);

  // DPI Conversion State
  const [targetDpi, setTargetDpi] = useState(savedDpi.targetDpi);
  const [customDpiInput, setCustomDpiInput] = useState(String(savedDpi.targetDpi));
  const [exportFormat, setExportFormat] = useState('image/jpeg'); // 'image/jpeg' | 'image/png'
  const [conversionMethod, setConversionMethod] = useState(savedDpi.conversionMethod); // 'metadata' | 'resample'

  // Image DPI Info
  const [detectedDpi, setDetectedDpi] = useState(null);

  // Quality Enhancement State
  const [contrast, setContrast] = useState(savedDpi.contrast); // -30 - 50
  const [brightness, setBrightness] = useState(savedDpi.brightness); // -40 - 40
  const [saturation, setSaturation] = useState(savedDpi.saturation); // -40 - 60

  // Super Resolution State
  const [scaleFactor, setScaleFactor] = useState(savedDpi.scaleFactor); // 2x | 3x | 4x

  useEffect(() => {
    saveToolSettings('dpi', {
      targetDpi,
      conversionMethod,
      contrast,
      brightness,
      saturation,
      scaleFactor,
    });
  }, [targetDpi, conversionMethod, contrast, brightness, saturation, scaleFactor]);

  // Comparison Split Slider
  const [compareSplit, setCompareSplit] = useState(50);
  const [showSplit, setShowSplit] = useState(false);

  // Canvases
  const canvasRef = useRef(null);
  const previewContainerRef = useRef(null);

  // Handle File Selection
  const handleFilesSelected = useCallback(async (files) => {
    const file = files?.[0];
    if (!file) return;
    setErrorMsg('');

    try {
      const prep = await prepareImageFile(file);
      setSelectedFile(prep.file);
      setLoadedImg(prep.img);
      setIsDrawerOpen(true);

      // Inspect native DPI accurately
      const dpiInfo = await readImageDpi(prep.file);
      setDetectedDpi(dpiInfo);

      const isPng = prep.file.type === 'image/png' || prep.file.name.toLowerCase().endsWith('.png');
      setExportFormat(isPng ? 'image/png' : 'image/jpeg');

      showToast(
        dpiInfo.hasMetadata
          ? `Image loaded! Detected ${dpiInfo.dpiX} DPI (${dpiInfo.source})`
          : 'Image loaded! DPI metadata not embedded (using 72 DPI display fallback).',
        'success'
      );
    } catch (err) {
      const msg = err?.message || 'Failed to load image file.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  }, [showToast]);

  useClipboardPaste(handleFilesSelected, { multiple: false, enabled: true });

  // Render Quality & Preview on Canvas
  const renderCanvas = useCallback(() => {
    if (!loadedImg || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const containerWidth = previewContainerRef.current
      ? Math.max(240, previewContainerRef.current.clientWidth - 32)
      : (canvas.parentElement?.clientWidth || 700);
    const maxW = Math.min(containerWidth, loadedImg.width);
    const scale = maxW / loadedImg.width;

    canvas.width = Math.round(loadedImg.width * scale);
    canvas.height = Math.round(loadedImg.height * scale);

    if (activeTab === 'quality' && showSplit) {
      ctx.drawImage(loadedImg, 0, 0, canvas.width, canvas.height);

      const splitX = Math.round((compareSplit / 100) * canvas.width);

      const enh = document.createElement('canvas');
      enh.width = canvas.width;
      enh.height = canvas.height;
      const eCtx = enh.getContext('2d');

      const cVal = 100 + contrast;
      const bVal = 100 + brightness;
      const sVal = 100 + saturation;
      eCtx.filter = `contrast(${cVal}%) brightness(${bVal}%) saturate(${sVal}%)`;
      eCtx.drawImage(loadedImg, 0, 0, canvas.width, canvas.height);
      eCtx.filter = 'none';

      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, canvas.width - splitX, canvas.height);
      ctx.clip();
      ctx.drawImage(enh, 0, 0);
      ctx.restore();

      ctx.strokeStyle = '#c190ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, canvas.height);
      ctx.stroke();

      ctx.fillStyle = '#c190ff';
      ctx.beginPath();
      ctx.arc(splitX, canvas.height / 2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(splitX, canvas.height / 2, 3, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (activeTab === 'quality') {
      const cVal = 100 + contrast;
      const bVal = 100 + brightness;
      const sVal = 100 + saturation;
      ctx.filter = `contrast(${cVal}%) brightness(${bVal}%) saturate(${sVal}%)`;
      ctx.drawImage(loadedImg, 0, 0, canvas.width, canvas.height);
      ctx.filter = 'none';
      return;
    }

    ctx.drawImage(loadedImg, 0, 0, canvas.width, canvas.height);
  }, [loadedImg, activeTab, contrast, brightness, saturation, showSplit, compareSplit]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas, isDrawerOpen]);

  useEffect(() => {
    const handleResize = () => renderCanvas();
    window.addEventListener('resize', handleResize);
    let observer;
    if (previewContainerRef.current && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => renderCanvas());
      observer.observe(previewContainerRef.current);
    }
    return () => {
      window.removeEventListener('resize', handleResize);
      if (observer) observer.disconnect();
    };
  }, [renderCanvas]);

  const handlePointerMove = (e) => {
    if (!showSplit || activeTab !== 'quality' || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
    const normX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setCompareSplit(Math.round(normX * 100));
  };

  const handleSelectDpi = (val) => {
    setTargetDpi(val);
    setCustomDpiInput(val.toString());
    showToast(`Target set to ${val} DPI`, 'info');
  };

  const handleCustomDpiChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    setCustomDpiInput(val);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num >= 10 && num <= 2400) {
      setTargetDpi(num);
    }
  };

  const isNativeFormatMatch =
    selectedFile &&
    ((exportFormat === 'image/jpeg' &&
      (selectedFile.type === 'image/jpeg' || /\.(jpg|jpeg)$/i.test(selectedFile.name))) ||
      (exportFormat === 'image/png' &&
        (selectedFile.type === 'image/png' || /\.png$/i.test(selectedFile.name))));

  const isTrueMetadataOnly =
    activeTab === 'convert' && conversionMethod === 'metadata' && isNativeFormatMatch;

  // Download Action Dispatcher
  const handleDownload = async () => {
    if (!loadedImg || !selectedFile) return;
    setErrorMsg('');

    try {
      const finalDpi = activeTab === 'super' ? 300 : targetDpi;
      if (!Number.isFinite(finalDpi) || finalDpi < 10) {
        setErrorMsg('Please enter a valid target DPI between 10 and 2400.');
        return;
      }

      showToast('Processing and embedding DPI metadata...', 'info');
      let rawBlob;

      if (isTrueMetadataOnly) {
        rawBlob = selectedFile;
      } else {
        const outCanvas = document.createElement('canvas');

        if (activeTab === 'super') {
          const nw = loadedImg.width * scaleFactor;
          const nh = loadedImg.height * scaleFactor;
          outCanvas.width = nw;
          outCanvas.height = nh;
          const oCtx = outCanvas.getContext('2d');
          oCtx.imageSmoothingEnabled = true;
          oCtx.imageSmoothingQuality = 'high';
          oCtx.drawImage(loadedImg, 0, 0, nw, nh);
        } else if (activeTab === 'quality') {
          outCanvas.width = loadedImg.width;
          outCanvas.height = loadedImg.height;
          const oCtx = outCanvas.getContext('2d');
          const cVal = 100 + contrast;
          const bVal = 100 + brightness;
          const sVal = 100 + saturation;
          oCtx.filter = `contrast(${cVal}%) brightness(${bVal}%) saturate(${sVal}%)`;
          oCtx.drawImage(loadedImg, 0, 0);
          oCtx.filter = 'none';
        } else if (conversionMethod === 'resample') {
          const baseDpi = detectedDpi?.hasMetadata ? detectedDpi.dpiX : 72;
          const ratio = targetDpi / Math.max(10, baseDpi);
          const nw = Math.max(1, Math.round(loadedImg.width * ratio));
          const nh = Math.max(1, Math.round(loadedImg.height * ratio));
          outCanvas.width = nw;
          outCanvas.height = nh;
          const oCtx = outCanvas.getContext('2d');
          oCtx.imageSmoothingEnabled = true;
          oCtx.imageSmoothingQuality = 'high';
          oCtx.drawImage(loadedImg, 0, 0, nw, nh);
        } else {
          outCanvas.width = loadedImg.width;
          outCanvas.height = loadedImg.height;
          const oCtx = outCanvas.getContext('2d');
          oCtx.drawImage(loadedImg, 0, 0);
        }

        rawBlob = await new Promise((res) => outCanvas.toBlob(res, exportFormat, 0.95));
        if (!rawBlob) {
          throw new Error('Failed to encode canvas output.');
        }
      }

      const finalBlob = await embedDpi(rawBlob, finalDpi, exportFormat);

      const ext = exportFormat === 'image/png' ? 'png' : 'jpg';
      const baseName = selectedFile ? selectedFile.name.replace(/\.[^.]+$/, '') : 'image';
      const suffix = activeTab === 'super' ? `${scaleFactor}x_300dpi` : `${finalDpi}dpi`;

      downloadBlob(finalBlob, `${baseName}_${suffix}.${ext}`);
      celebrateOncePerSession();
      showToast(
        `Downloaded (${fmtBytes(finalBlob.size)}) with verified ${finalDpi} DPI header!`,
        'success'
      );
    } catch (err) {
      console.error(err);
      const msg = err?.message || 'Error during DPI conversion.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    }
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setLoadedImg(null);
    setDetectedDpi(null);
    setErrorMsg('');
    showToast('Image cleared', 'info');
  };

  const printDims = loadedImg
    ? calculatePrintDimensions(loadedImg.width, loadedImg.height, targetDpi)
    : null;

  const detectedPrintDims = (loadedImg && detectedDpi)
    ? calculatePrintDimensions(loadedImg.width, loadedImg.height, detectedDpi.dpiX)
    : null;

  const tabIcon = activeTab === 'convert'
    ? <Printer className="w-4 h-4" />
    : activeTab === 'check'
      ? <Activity className="w-4 h-4" />
      : activeTab === 'quality'
        ? <Sparkles className="w-4 h-4" />
        : <ZoomIn className="w-4 h-4" />;

  const dpiWarning =
    activeTab === 'convert' && conversionMethod === 'metadata' && selectedFile && !isNativeFormatMatch
      ? `Input format differs from ${exportFormat === 'image/png' ? 'PNG' : 'JPEG'}; browser re-encoding will run before writing the DPI header, so output file size may differ.`
      : '';

  const toolModes = [
    { id: 'quality', label: 'Image Quality', icon: Sparkles },
    { id: 'convert', label: 'Convert DPI', icon: Printer },
    { id: 'check', label: 'Check DPI', icon: Activity },
    { id: 'super', label: 'Super Res', icon: ZoomIn },
  ];

  const rightPanelContent = (
    <aside
      aria-label="DPI & Quality Tools Side Panel"
      className="w-full shrink-0 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-[5.75rem] lg:self-start lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#0b0d0a] shadow-sm p-3.5 sm:p-4 flex flex-col gap-3 transition-all duration-200"
    >
      {/* File Info Header Bar (when loaded) */}
      {selectedFile && (
        <div className="pb-3 border-b border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#6d28d9] dark:bg-[#c190ff] flex items-center justify-center text-white dark:text-[#181e15] shrink-0">
              {tabIcon}
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-semibold text-[#181e15] dark:text-[#ffffff] truncate" title={selectedFile.name}>
                {selectedFile.name}
              </h3>
              <span className="text-[11px] text-[#333333] dark:text-[#d1d2d5] block truncate">
                {fmtBytes(selectedFile.size)} · {loadedImg?.width}×{loadedImg?.height} · {detectedDpi?.hasMetadata ? `${detectedDpi.dpiX} DPI` : '72 DPI fallback'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCancel}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 hover:bg-red-100 dark:hover:bg-red-900/60 transition-colors shrink-0"
          >
            <X className="w-3 h-3" /> Remove
          </button>
        </div>
      )}

      {/* Compact Feature Selector Mode Bar in Right Side Panel */}
      <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-2">
          DPI &amp; Quality Tools
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {toolModes.map((m) => {
            const Icon = m.icon;
            const isActive = activeTab === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveTab(m.id)}
                className={`px-2.5 py-2 rounded-md border text-[11px] font-semibold transition-all flex items-center gap-1.5 text-left focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none ${isActive
                    ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] font-bold shadow-xs'
                    : 'border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff]'
                  }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#181e15]' : 'text-[#6d28d9] dark:text-[#c190ff]'}`} />
                <span className="truncate">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode-Specific Compact Controls */}
      {activeTab === 'convert' && (
        <>
          <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-2">
              Target DPI Preset
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {DPI_PRESETS.map((p) => (
                <button
                  key={p.val}
                  type="button"
                  onClick={() => handleSelectDpi(p.val)}
                  className={`p-2 rounded-md border text-left transition-all ${targetDpi === p.val
                      ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] shadow-xs'
                      : 'border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff]'
                    }`}
                >
                  <div className="text-[11px] font-bold leading-tight">{p.label}</div>
                  <div className={`text-[9px] truncate mt-0.5 ${targetDpi === p.val ? 'text-[#181e15]/80' : 'text-[#333333] dark:text-[#d1d2d5]'}`}>{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                  Custom DPI
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={customDpiInput}
                    onChange={handleCustomDpiChange}
                    className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-white dark:bg-[#181c16] text-xs font-bold text-[#181e15] dark:text-[#ffffff] outline-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
                    placeholder="300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                  Export Format
                </label>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-white dark:bg-[#181c16] text-xs font-medium text-[#181e15] dark:text-[#ffffff] outline-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
                >
                  <option value="image/jpeg">JPEG (JFIF)</option>
                  <option value="image/png">PNG (pHYs)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                Conversion Method
              </label>
              <select
                value={conversionMethod}
                onChange={(e) => setConversionMethod(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-white dark:bg-[#181c16] text-xs font-medium text-[#181e15] dark:text-[#ffffff] outline-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
              >
                <option value="metadata">Lossless Header Update (keep pixels &amp; size)</option>
                <option value="resample">Resample (Scale pixels to target DPI)</option>
              </select>
              <p className="text-[10px] text-[#333333] dark:text-[#d1d2d5] mt-1 leading-snug">
                {!selectedFile || isTrueMetadataOnly
                  ? 'Lossless mode writes DPI headers directly without re-encoding image streams.'
                  : conversionMethod === 'resample'
                    ? 'Resampling re-encodes and scales pixel dimensions.'
                    : 'Format conversion re-encodes canvas pixels before embedding DPI metadata.'}
              </p>
            </div>
          </div>
        </>
      )}

      {activeTab === 'check' && (
        <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] block">
            Quick Upgrade
          </span>
          <button
            type="button"
            onClick={() => {
              handleSelectDpi(300);
              setActiveTab('convert');
            }}
            className="w-full px-3 py-2 rounded-[100px] text-xs font-bold bg-[#c190ff] text-[#181e15] hover:bg-[#b178ff] transition-colors"
          >
            Convert to 300 DPI (Commercial Standard)
          </button>
          <button
            type="button"
            onClick={() => {
              handleSelectDpi(600);
              setActiveTab('convert');
            }}
            className="w-full px-3 py-2 rounded-full text-xs font-bold border border-[rgba(24,30,21,0.2)] dark:border-[rgba(255,255,255,0.2)] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-colors"
          >
            Convert to 600 DPI (Archival Ultra HD)
          </button>
        </div>
      )}

      {activeTab === 'quality' && (
        <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
              Visual Quality Controls
            </span>
            {selectedFile && (
              <button
                type="button"
                onClick={() => setShowSplit(!showSplit)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-colors ${showSplit
                    ? 'bg-[#181e15] text-[#ffffff] border-[#181e15] dark:bg-[#ffffff] dark:text-[#181e15]'
                    : 'bg-[#f8f8fa] dark:bg-[#181c16] border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] text-[#181e15] dark:text-[#ffffff]'
                  }`}
              >
                <Eye className="w-3 h-3" />
                <span>{showSplit ? 'Hide Split' : 'Split Compare'}</span>
              </button>
            )}
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span className="text-[#333333] dark:text-[#d1d2d5]">Contrast / Clarity</span>
              <span className="text-[#6d28d9] dark:text-[#c190ff]">{contrast > 0 ? `+${contrast}` : contrast}%</span>
            </div>
            <input
              type="range"
              min="-30"
              max="50"
              value={contrast}
              onChange={(e) => setContrast(Number(e.target.value))}
              className="w-full h-1.5 accent-[#6d28d9] dark:accent-[#c190ff]"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span className="text-[#333333] dark:text-[#d1d2d5]">Brightness &amp; Tone</span>
              <span className="text-[#6d28d9] dark:text-[#c190ff]">{brightness > 0 ? `+${brightness}` : brightness}%</span>
            </div>
            <input
              type="range"
              min="-40"
              max="40"
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-full h-1.5 accent-[#6d28d9] dark:accent-[#c190ff]"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span className="text-[#333333] dark:text-[#d1d2d5]">Color Vibrance</span>
              <span className="text-[#6d28d9] dark:text-[#c190ff]">{saturation > 0 ? `+${saturation}` : saturation}%</span>
            </div>
            <input
              type="range"
              min="-40"
              max="60"
              value={saturation}
              onChange={(e) => setSaturation(Number(e.target.value))}
              className="w-full h-1.5 accent-[#6d28d9] dark:accent-[#c190ff]"
            />
          </div>
        </div>
      )}

      {activeTab === 'super' && (
        <div className="p-3 rounded-lg bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2.5">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
            Upscaling Scale Factor
          </label>
          <div className="space-y-1.5">
            {[2, 3, 4].map((scale) => {
              const newW = loadedImg ? loadedImg.width * scale : 0;
              const newH = loadedImg ? loadedImg.height * scale : 0;
              const mp = loadedImg ? ((newW * newH) / 1000000).toFixed(1) : '-';
              return (
                <button
                  key={scale}
                  type="button"
                  onClick={() => setScaleFactor(scale)}
                  className={`w-full p-2.5 rounded-md border text-left transition-all flex items-center justify-between ${scaleFactor === scale
                      ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] shadow-xs'
                      : 'border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff]'
                    }`}
                >
                  <div>
                    <div className="text-xs font-black">{scale}× Super Res</div>
                    <div className={`text-[10px] ${scaleFactor === scale ? 'text-[#181e15]/80' : 'text-[#333333] dark:text-[#d1d2d5]'}`}>
                      {loadedImg ? `${mp} MP` : `${scale}× dimensions`}
                    </div>
                  </div>
                  <div className="text-[11px] font-bold">
                    {loadedImg ? `${newW} × ${newH}px` : `${scale}00%`}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-[10px] text-[#333333] dark:text-[#d1d2d5] leading-snug pt-1">
            Super Resolution executes bicubic upscaling and embeds 300 DPI print metadata onto the export.
          </p>
        </div>
      )}
    </aside>
  );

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

      {/* Full-Width Split Edge Workspace (Left Card + Educational Guide + Sticky Right-Edge Side Panel) */}
      <div className="w-full px-2.5 sm:px-5 lg:px-6">
        <div
          className={`grid grid-cols-1 gap-3 sm:gap-4 items-start relative ${isDrawerOpen
              ? 'lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]'
              : ''
            }`}
        >

          {/* LEFT SIDE CARD: Compact Left-Aligned Header + Upload/Render Canvas Preview & Bottom Action Row */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-1 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310] shadow-sm p-3 sm:p-5 flex flex-col justify-start gap-2.5">
            <div>
              {/* Compact Left-Aligned Hero Header + Drawer Toggle */}
              <div className="flex flex-wrap items-start justify-between gap-2.5 sm:gap-3 pb-3 mb-3 sm:pb-3.5 sm:mb-3.5 border-b border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.08)]">
                <div className="text-left max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#e3f2fd] text-[#1976d2] dark:bg-[#1565c0]/30 dark:text-[#90caf9] border border-[#90caf9]/50 mb-1.5">
                    <Sparkles className="w-3 h-3 text-[#6d28d9] dark:text-[#c190ff]" /> Print &amp; Resolution Suite
                  </div>
                  <h1 className="font-primary text-xl sm:text-2xl lg:text-[26px] font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff] leading-tight">
                    {seo.h1Prefix} <span className="text-[#6d28d9] dark:text-[#c190ff]">{seo.h1Accent}</span>
                  </h1>
                  <p className="text-xs text-[#333333] dark:text-[#d1d2d5] mt-1 leading-snug">
                    {seo.heroSubtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDrawerOpen((prev) => !prev)}
                  aria-expanded={isDrawerOpen}
                  aria-label={isDrawerOpen ? 'Close DPI tools side panel' : 'Open DPI tools side panel'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.18)] bg-[#f5f5f7] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff] transition-colors shrink-0"
                >
                  {isDrawerOpen ? (
                    <>
                      <PanelRightClose className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                      <span>Hide Panel</span>
                    </>
                  ) : (
                    <>
                      <PanelRightOpen className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                      <span>DPI &amp; Tools Panel</span>
                    </>
                  )}
                </button>
              </div>

              {/* Error & Warning Notices */}
              {errorMsg && (
                <div role="alert" className="mb-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-700 dark:text-red-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {dpiWarning && (
                <div role="status" className="mb-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-center gap-2">
                  <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>{dpiWarning}</span>
                </div>
              )}

              {!selectedFile ? (
                <UploadZone
                  compact
                  enablePaste={false}
                  onFilesSelected={handleFilesSelected}
                  title="Drop image to convert DPI or enhance quality"
                  subtitle="Supports JPG, JPEG, PNG, WEBP, AVIF, HEIC with embedded DPI inspection"
                />
              ) : (
                <>
                  {/* Compact Stage Title */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                      {activeTab === 'quality' && showSplit
                        ? 'Split View: Drag center line to inspect quality difference'
                        : 'Interactive Render Preview'}
                    </span>
                  </div>

                  {/* Live Canvas Preview Compact for Laptop & Mobile Screen */}
                  <div
                    ref={previewContainerRef}
                    onMouseMove={handlePointerMove}
                    onTouchMove={handlePointerMove}
                    className="mb-3.5 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#fafafa] dark:bg-[#0b0d0a] p-2.5 sm:p-3 text-center overflow-hidden flex items-center justify-center min-h-[180px] sm:min-h-[220px]"
                  >
                    <canvas
                      ref={canvasRef}
                      className={`max-h-[260px] sm:max-h-[300px] xl:max-h-[360px] max-w-full mx-auto rounded-md object-contain border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] shadow-sm bg-white dark:bg-[#111310] ${showSplit && activeTab === 'quality' ? 'cursor-ew-resize touch-none' : 'cursor-default'
                        }`}
                    />
                  </div>

                  {/* Compact Physical Print Dimensions Card (Convert DPI Mode) */}
                  {activeTab === 'convert' && printDims && (
                    <div className="mb-3.5 p-3 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#0b0d0a]">
                      <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] flex items-center gap-1.5">
                          <Printer className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" /> Physical Print Size @ {targetDpi} DPI
                        </span>
                        <span className={`text-[11px] font-bold ${printDims.qualityColor}`}>
                          {printDims.qualityGrade}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                        <div className="p-2 rounded-md bg-white dark:bg-[#181c16] border border-[rgba(24,30,21,0.06)] dark:border-[rgba(255,255,255,0.08)]">
                          <div className="text-[10px] text-[#333333] dark:text-[#d1d2d5]">Width (in)</div>
                          <div className="text-sm font-extrabold text-[#181e15] dark:text-[#ffffff]">{printDims.widthInches}&quot;</div>
                        </div>
                        <div className="p-2 rounded-md bg-white dark:bg-[#181c16] border border-[rgba(24,30,21,0.06)] dark:border-[rgba(255,255,255,0.08)]">
                          <div className="text-[10px] text-[#333333] dark:text-[#d1d2d5]">Height (in)</div>
                          <div className="text-sm font-extrabold text-[#181e15] dark:text-[#ffffff]">{printDims.heightInches}&quot;</div>
                        </div>
                        <div className="p-2 rounded-md bg-white dark:bg-[#181c16] border border-[rgba(24,30,21,0.06)] dark:border-[rgba(255,255,255,0.08)]">
                          <div className="text-[10px] text-[#333333] dark:text-[#d1d2d5]">Width (cm)</div>
                          <div className="text-sm font-extrabold text-[#181e15] dark:text-[#ffffff]">{printDims.widthCm} cm</div>
                        </div>
                        <div className="p-2 rounded-md bg-white dark:bg-[#181c16] border border-[rgba(24,30,21,0.06)] dark:border-[rgba(255,255,255,0.08)]">
                          <div className="text-[10px] text-[#333333] dark:text-[#d1d2d5]">Height (cm)</div>
                          <div className="text-sm font-extrabold text-[#181e15] dark:text-[#ffffff]">{printDims.heightCm} cm</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Compact Check Image DPI Inspection Report */}
                  {activeTab === 'check' && (
                    <div className="mb-3.5 p-3 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#0b0d0a]">
                      <h4 className="text-xs font-semibold text-[#181e15] dark:text-[#ffffff] flex items-center gap-1.5 mb-2">
                        <FileCheck className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" /> Metadata &amp; DPI Inspection Report
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2">
                        <div className="p-2.5 rounded-md bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                          <span className="text-[10px] text-[#333333] dark:text-[#d1d2d5] block">Horizontal (X)</span>
                          <span className="text-sm font-extrabold text-[#6d28d9] dark:text-[#c190ff]">
                            {detectedDpi?.hasMetadata ? `${detectedDpi.dpiX} DPI` : 'Unspecified (72 DPI)'}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-md bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                          <span className="text-[10px] text-[#333333] dark:text-[#d1d2d5] block">Vertical (Y)</span>
                          <span className="text-sm font-extrabold text-[#6d28d9] dark:text-[#c190ff]">
                            {detectedDpi?.hasMetadata ? `${detectedDpi.dpiY} DPI` : 'Unspecified (72 DPI)'}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-md bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                          <span className="text-[10px] text-[#333333] dark:text-[#d1d2d5] block">Source Tag</span>
                          <span className="text-[11px] font-bold text-[#181e15] dark:text-[#ffffff] block truncate mt-0.5" title={detectedDpi?.source}>
                            {detectedDpi?.source}
                          </span>
                        </div>
                      </div>

                      {detectedPrintDims && (
                        <p className="text-[11px] text-[#333333] dark:text-[#d1d2d5]">
                          <strong className={detectedPrintDims.qualityColor}>{detectedPrintDims.qualityGrade}</strong>: Maps to {detectedPrintDims.widthInches}&quot; × {detectedPrintDims.heightInches}&quot; ({detectedPrintDims.widthCm} × {detectedPrintDims.heightCm} cm). {detectedPrintDims.description}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Action Row (Bottom Left when file loaded) */}
            {selectedFile && (
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setTargetDpi(300);
                    setCustomDpiInput('300');
                    setConversionMethod('metadata');
                    setContrast(15);
                    setBrightness(0);
                    setSaturation(15);
                    setScaleFactor(2);
                    clearToolSettings('dpi');
                    showToast('Reset to default presets', 'info');
                  }}
                  className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-xs font-bold text-[#181e15] dark:text-[#ffffff] hover:bg-[rgba(24,30,21,0.04)] dark:hover:bg-[rgba(255,255,255,0.06)] transition-all flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reset Settings
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] active:bg-[#a160ff] text-[#181e15] font-bold text-xs sm:text-sm shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                >
                  <Download className="w-4 h-4" />
                  {activeTab === 'super'
                    ? `Download ${scaleFactor}× Super-Res (${loadedImg?.width * scaleFactor} × ${loadedImg?.height * scaleFactor}px @ 300 DPI)`
                    : activeTab === 'quality'
                      ? `Download Enhanced Image (${targetDpi} DPI)`
                      : `Download Image with ${targetDpi} DPI (${printDims?.widthInches}" × ${printDims?.heightInches}")`}
                </button>
              </div>
            )}
          </div>

          {/* RIGHT SIDE PANEL: Compact Mode Switcher & Controls Flush to Right Screen Edge */}
          {isDrawerOpen && rightPanelContent}

          {/* Educational Content Section inside Left Scrollable Column */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <ToolContentSection content={content} />
          </div>
        </div>
      </div>
    </div>
  );
}

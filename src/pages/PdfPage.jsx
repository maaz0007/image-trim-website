import React, { useState, useEffect, useCallback } from 'react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { TOOL_CONTENT } from '../seo/toolContent';
import UploadZone from '../components/UploadZone';
import StudioWorkspace from '../components/StudioWorkspace';
import ToolContentSection from '../components/ToolContentSection';
import useClipboardPaste from '../hooks/useClipboardPaste';
import {
  imagesToPdf, pdfToImages, mergePdfs, splitPdf, compressPdf, getPdfInfo
} from '../utils/pdfUtils';
import {
  validateImageFile,
  prepareImageFile,
  isHeicFile,
  fmtBytes,
  downloadBlob,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import { useToast } from '../context/ToastContext';
import JSZip from 'jszip';
import {
  FileText, Download, Layers,
  FilePlus, Split, Image as ImageIcon, CheckCircle2,
  Archive, Sparkles, SlidersHorizontal, Gauge, AlertTriangle
} from 'lucide-react';

const PDF_TOOLS = [
  { id: 'compress-pdf', label: 'Compress PDF', icon: Archive, desc: 'Shrink PDF file size up to 80% with crisp document quality' },
  { id: 'img-to-pdf', label: 'Images to PDF', icon: FilePlus, desc: 'Combine multiple JPG, PNG, WEBP images into a PDF' },
  { id: 'pdf-to-img', label: 'PDF to Images', icon: ImageIcon, desc: 'Extract all pages of a PDF into high-res JPG or PNG' },
  { id: 'merge', label: 'Merge PDF', icon: Layers, desc: 'Combine 2 or more PDF documents into one' },
  { id: 'split', label: 'Split PDF', icon: Split, desc: 'Split a multi-page PDF into separate single-page files' },
];

export default function PdfPage({ seoKey = 'pdf', initialTool = 'img-to-pdf' }) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.pdf;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.pdf;

  const [activeTool, setActiveTool] = useState(initialTool);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setActiveTool(initialTool);
  }, [initialTool, seoKey]);
  const [files, setFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // Settings for Images to PDF
  const [pageSize, setPageSize] = useState('a4');
  const [orientation, setOrientation] = useState('portrait');
  const [quality, setQuality] = useState(0.95);
  const [extractFormat, setExtractFormat] = useState('image/jpeg');

  // Settings for Compress PDF
  const [compressLevel, setCompressLevel] = useState('recommended'); // 'recommended' | 'extreme' | 'low' | 'custom'
  const [customReduction, setCustomReduction] = useState(65);
  const [targetSizeKB, setTargetSizeKB] = useState(null);
  const [pdfMeta, setPdfMeta] = useState(null);
  const [compressResult, setCompressResult] = useState(null);
  const [compressProgress, setCompressProgress] = useState({ percent: 0, currentPage: 0, totalPages: 0, stage: '' });

  // Results
  const [extractedImages, setExtractedImages] = useState([]);
  const [splitResults, setSplitResults] = useState([]);

  const getEstimatedTargetBytes = () => {
    if (!files[0]) return 0;
    const rawTarget = targetSizeKB
      ? targetSizeKB * 1024
      : Math.round(files[0].size * (1 - customReduction / 100));

    if (pdfMeta && pdfMeta.maxPossibleBytes && rawTarget > pdfMeta.maxPossibleBytes) {
      return pdfMeta.maxPossibleBytes;
    }

    return Math.max(1024, rawTarget);
  };

  const handleToolChange = (toolId) => {
    setActiveTool(toolId);
    setFiles([]);
    setExtractedImages([]);
    setSplitResults([]);
    setCompressResult(null);
    setCompressProgress({ percent: 0, currentPage: 0, totalPages: 0, stage: '' });
    setTargetSizeKB(null);
    setPdfMeta(null);
    setErrorMsg('');
  };

  const handleFilesSelected = useCallback(async (incomingFiles) => {
    if (!incomingFiles || !incomingFiles.length) return;
    setErrorMsg('');

    const validated = [];
    const failed = [];

    for (const file of incomingFiles) {
      if (activeTool === 'img-to-pdf') {
        const check = validateImageFile(file);
        if (!check.valid) {
          failed.push(check.error);
          continue;
        }
        if (isHeicFile(file)) {
          try {
            const prep = await prepareImageFile(file);
            validated.push(prep.file);
          } catch (err) {
            failed.push(err?.message || `Failed to decode HEIC "${file.name}".`);
          }
        } else {
          validated.push(file);
        }
      } else {
        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        if (!isPdf || file.size === 0) {
          failed.push(`"${file.name || 'File'}" is not a valid non-empty PDF.`);
        } else {
          validated.push(file);
        }
      }
    }

    if (validated.length === 0) {
      const msg = failed[0] || 'No valid files selected.';
      setErrorMsg(msg);
      showToast(msg, 'error');
      return;
    }

    if (failed.length > 0) {
      setErrorMsg(`Skipped ${failed.length} invalid file(s): ${failed.join(' | ')}`);
    }

    setFiles(validated);
    setExtractedImages([]);
    setSplitResults([]);
    setCompressResult(null);
    setCompressProgress({ percent: 0, currentPage: 0, totalPages: 0, stage: '' });
    setTargetSizeKB(null);
    setPdfMeta(null);
    setIsDrawerOpen(true);
    showToast(`${validated.length} file(s) selected`, 'success');

    if (validated[0] && (validated[0].type === 'application/pdf' || validated[0].name.toLowerCase().endsWith('.pdf'))) {
      try {
        const meta = await getPdfInfo(validated[0]);
        setPdfMeta(meta);
      } catch (err) {
        console.warn('PDF metadata read error:', err);
      }
    }
  }, [activeTool, showToast]);

  useClipboardPaste(handleFilesSelected, {
    multiple: true,
    enabled: activeTool === 'img-to-pdf',
  });

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setCompressResult(null);
    setTargetSizeKB(null);
    setPdfMeta(null);
    setErrorMsg('');
  };

  const handleProcess = async () => {
    if (!files.length) {
      setErrorMsg('Please select files first!');
      showToast('Please select files first!', 'error');
      return;
    }

    setErrorMsg('');
    setIsProcessing(true);
    try {
      if (activeTool === 'compress-pdf') {
        const targetBytes = getEstimatedTargetBytes();
        const result = await compressPdf(files[0], {
          level: compressLevel,
          reductionPercent: customReduction,
          targetBytes: targetBytes,
          onProgress: (percent, current, total, stage) => {
            setCompressProgress({
              percent,
              currentPage: current,
              totalPages: total,
              stage: stage || `Processing page ${current} of ${total}...`,
            });
          },
        });
        const isAlreadyOptimized = result.compressedSize >= files[0].size;
        setCompressResult({ ...result, isAlreadyOptimized, originalFile: files[0] });
        if (isAlreadyOptimized) {
          showToast('This file is already optimized. Original PDF kept as smaller default.', 'info');
        } else {
          downloadBlob(result.blob, `compressed_${files[0].name.replace(/\.[^.]+$/, '')}.pdf`);
          celebrateOncePerSession();
          showToast(`Compressed by ${result.savingsPercent}%! PDF downloaded successfully.`, 'success');
        }
      } else if (activeTool === 'img-to-pdf') {
        const blob = await imagesToPdf(files, { pageSize, orientation, quality });
        downloadBlob(blob, 'imagetrim_document.pdf');
        celebrateOncePerSession();
        showToast('PDF created and downloaded successfully!', 'success');
      } else if (activeTool === 'pdf-to-img') {
        const results = await pdfToImages(files[0], { format: extractFormat, scale: 2.0 });
        setExtractedImages(results);
        showToast(`Extracted ${results.length} page(s)!`, 'success');
      } else if (activeTool === 'merge') {
        if (files.length < 2) {
          const msg = 'Please upload at least 2 PDF files to merge.';
          setErrorMsg(msg);
          showToast(msg, 'error');
          setIsProcessing(false);
          return;
        }
        const mergedBlob = await mergePdfs(files);
        downloadBlob(mergedBlob, 'merged_document.pdf');
        celebrateOncePerSession();
        showToast('PDF files merged and downloaded!', 'success');
      } else if (activeTool === 'split') {
        const results = await splitPdf(files[0]);
        setSplitResults(results);
        showToast(`Split into ${results.length} single page files!`, 'success');
      }
    } catch (err) {
      console.error(err);
      const msg = err?.message || 'Error processing document. Please verify the file is not password-protected or corrupted.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadAllExtracted = async () => {
    if (!extractedImages.length) return;
    const zip = new JSZip();
    const ext = extractFormat === 'image/png' ? 'png' : 'jpg';

    extractedImages.forEach((img) => {
      zip.file(`page_${img.pageNumber}.${ext}`, img.blob);
    });

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'extracted_pdf_pages.zip');
    showToast('All pages downloaded as ZIP!', 'success');
  };

  const downloadAllSplit = async () => {
    if (!splitResults.length) return;
    const zip = new JSZip();

    splitResults.forEach((item) => {
      zip.file(`page_${item.pageNumber}.pdf`, item.blob);
    });

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'split_pdf_pages.zip');
    showToast('All split pages downloaded as ZIP!', 'success');
  };

  const currentToolObj = PDF_TOOLS.find((t) => t.id === activeTool);
  const CurrentToolIcon = currentToolObj?.icon || FileText;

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

      {/* Full-Width Compact Studio Workspace + Right PDF Tools Panel */}
      <StudioWorkspace
        compactHero={{
          badge: 'Client-Side PDF Studio',
          h1Prefix: seo.h1Prefix,
          h1Accent: seo.h1Accent,
          subtitle: seo.heroSubtitle,
          directAnswer: content.directSummary,
        }}
        hasSelection={files.length > 0}
        isDrawerOpen={isDrawerOpen}
        onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
        drawerLabel="PDF Settings Drawer"
        errorMessage={errorMsg}
        onDismissError={() => setErrorMsg('')}
        previewTitle={
          files.length > 0
            ? `${currentToolObj?.label || 'PDF Suite'} Queue (${files.length} file${files.length > 1 ? 's' : ''})`
            : `${currentToolObj?.label || 'PDF Suite'} Workspace`
        }
        drawerIcon={<CurrentToolIcon className="w-4 h-4" />}
        drawerTitle={files.length > 0 ? `${files.length} File(s) Selected` : 'PDF Suite Tools'}
        drawerSubtitle={files.length > 0 ? (currentToolObj?.label || 'PDF Tool') : 'Choose mode & configure options'}
        onRemove={files.length > 0 ? () => {
          setFiles([]);
          setCompressResult(null);
          setErrorMsg('');
        } : null}
        removeLabel="Clear All"
        drawerHeaderExtra={
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] block mb-1.5">
              PDF Mode
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {PDF_TOOLS.map((t) => {
                const Icon = t.icon;
                const isActive = activeTool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleToolChange(t.id)}
                    className={`px-2 py-1.5 rounded-lg border text-left transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none ${
                      isActive
                        ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] shadow-xs'
                        : 'border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310] text-[#333333] dark:text-[#d1d2d5] hover:border-[#181e15]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#181e15]' : 'text-[#6d28d9] dark:text-[#c190ff]'}`} />
                    <span className="font-primary text-[11px] font-bold truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        }
        drawerContent={
          <>
            {activeTool === 'compress-pdf' && (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3 h-3 text-[#6d28d9] dark:text-[#c190ff]" />
                      Compression Level
                    </label>
                    <span className="text-[10px] font-bold text-[#6d28d9] dark:text-[#c190ff] bg-[rgba(193,144,255,0.16)] dark:bg-[rgba(193,144,255,0.22)] px-2 py-0.5 rounded-full">
                      {customReduction}% Target
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setTargetSizeKB(null);
                        setCompressLevel('recommended');
                        setCustomReduction(65);
                      }}
                      className={`p-2 rounded-lg border text-left transition-all ${
                        compressLevel === 'recommended' && !targetSizeKB
                          ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[rgba(193,144,255,0.16)] text-[#181e15] dark:text-[#ffffff] shadow-xs'
                          : 'border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#333333] dark:text-[#d1d2d5]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[10px] font-bold uppercase text-[#6d28d9] dark:text-[#c190ff]">Recommended</span>
                        <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">~65%</span>
                      </div>
                      <div className="text-[11px] font-bold text-[#181e15] dark:text-[#ffffff]">Balanced</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setTargetSizeKB(null);
                        setCompressLevel('extreme');
                        setCustomReduction(85);
                      }}
                      className={`p-2 rounded-lg border text-left transition-all ${
                        compressLevel === 'extreme' && !targetSizeKB
                          ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[rgba(193,144,255,0.16)] text-[#181e15] dark:text-[#ffffff] shadow-xs'
                          : 'border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#333333] dark:text-[#d1d2d5]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[10px] font-bold uppercase text-[#6d28d9] dark:text-[#c190ff]">Extreme</span>
                        <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">~85%</span>
                      </div>
                      <div className="text-[11px] font-bold text-[#181e15] dark:text-[#ffffff]">Max Compress</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setTargetSizeKB(null);
                        setCompressLevel('low');
                        setCustomReduction(35);
                      }}
                      className={`p-2 rounded-lg border text-left transition-all ${
                        compressLevel === 'low' && !targetSizeKB
                          ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[rgba(193,144,255,0.16)] text-[#181e15] dark:text-[#ffffff] shadow-xs'
                          : 'border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#333333] dark:text-[#d1d2d5]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[10px] font-bold uppercase text-[#6d28d9] dark:text-[#c190ff]">Low</span>
                        <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">~35%</span>
                      </div>
                      <div className="text-[11px] font-bold text-[#181e15] dark:text-[#ffffff]">High Quality</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setTargetSizeKB(null);
                        setCompressLevel('custom');
                      }}
                      className={`p-2 rounded-lg border text-left transition-all ${
                        compressLevel === 'custom' || targetSizeKB
                          ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[rgba(193,144,255,0.16)] text-[#181e15] dark:text-[#ffffff] shadow-xs'
                          : 'border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#333333] dark:text-[#d1d2d5]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[10px] font-bold uppercase text-[#6d28d9] dark:text-[#c190ff]">Custom</span>
                        <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">{customReduction}%</span>
                      </div>
                      <div className="text-[11px] font-bold text-[#181e15] dark:text-[#ffffff]">Custom Range</div>
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[11px] font-bold text-[#181e15] dark:text-[#ffffff] flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5 text-[#6d28d9] dark:text-[#c190ff]" />
                      Custom Reduction Slider
                    </div>
                    <span className="text-sm font-black text-[#6d28d9] dark:text-[#c190ff] font-primary">
                      {customReduction}%
                    </span>
                  </div>

                  <div>
                    <input
                      type="range"
                      min="10"
                      max="90"
                      step="1"
                      value={customReduction}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setTargetSizeKB(null);
                        setCustomReduction(val);
                        setCompressLevel('custom');
                      }}
                      className="w-full h-2.5 rounded-lg appearance-none cursor-pointer accent-[#6d28d9] dark:accent-[#c190ff] focus:outline-none transition-all"
                      style={{
                        background: `linear-gradient(to right, #c190ff 0%, #c190ff ${((customReduction - 10) / 80) * 100}%, rgba(24,30,21,0.14) ${((customReduction - 10) / 80) * 100}%, rgba(24,30,21,0.14) 100%)`,
                      }}
                    />
                    <div className="flex justify-between items-center text-[10px] font-semibold text-[#333333] dark:text-[#d1d2d5] mt-1">
                      <button type="button" onClick={() => { setTargetSizeKB(null); setCustomReduction(20); setCompressLevel('custom'); }}>20%</button>
                      <button type="button" onClick={() => { setTargetSizeKB(null); setCustomReduction(35); setCompressLevel('low'); }}>35%</button>
                      <button type="button" onClick={() => { setTargetSizeKB(null); setCustomReduction(50); setCompressLevel('custom'); }}>50%</button>
                      <button type="button" onClick={() => { setTargetSizeKB(null); setCustomReduction(65); setCompressLevel('recommended'); }}>65%</button>
                      <button type="button" onClick={() => { setTargetSizeKB(null); setCustomReduction(85); setCompressLevel('extreme'); }}>85%</button>
                    </div>
                  </div>

                  {files[0] && (() => {
                    const estTargetBytes = getEstimatedTargetBytes();
                    const estSavedBytes = Math.max(0, files[0].size - estTargetBytes);
                    const estSavingsPercent = Math.round((estSavedBytes / files[0].size) * 100);

                    return (
                      <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[10px]">
                        <div className="p-1.5 rounded bg-[#f8f8fa] dark:bg-[#181c16]">
                          <span className="text-[9px] text-[#333333] dark:text-[#d1d2d5] block uppercase font-bold">Original</span>
                          <span className="font-bold text-[#181e15] dark:text-[#ffffff]">{fmtBytes(files[0].size)}</span>
                        </div>
                        <div className="p-1.5 rounded bg-[#f8f8fa] dark:bg-[#181c16]">
                          <span className="text-[9px] text-[#333333] dark:text-[#d1d2d5] block uppercase font-bold">Est. Output</span>
                          <span className="font-bold text-[#6d28d9] dark:text-[#c190ff]">~{fmtBytes(estTargetBytes)}</span>
                        </div>
                        <div className="p-1.5 rounded bg-[#f8f8fa] dark:bg-[#181c16]">
                          <span className="text-[9px] text-[#333333] dark:text-[#d1d2d5] block uppercase font-bold">Savings</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">~{estSavingsPercent}%</span>
                        </div>
                      </div>
                    );
                  })()}

                  {files[0] && (
                    <div className="pt-2 border-t border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.08)] space-y-1.5 text-xs">
                      <span className="text-[10px] font-semibold text-[#333333] dark:text-[#d1d2d5] block">
                        Quick Target Limits:
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {[150, 300, 500, 1024, 2048].map((targetKB) => {
                          const targetBytes = targetKB * 1024;
                          if (targetBytes >= files[0].size) return null;
                          const red = Math.min(90, Math.max(10, Math.round(((files[0].size - targetBytes) / files[0].size) * 100)));
                          const isSelected = targetSizeKB === targetKB;
                          return (
                            <button
                              key={targetKB}
                              type="button"
                              onClick={() => {
                                setTargetSizeKB(targetKB);
                                setCustomReduction(red);
                                setCompressLevel('custom');
                                showToast(`Target set to under ${targetKB >= 1024 ? `${targetKB / 1024} MB` : `${targetKB} KB`} (${red}% reduction)`, 'info');
                              }}
                              className={`px-2 py-1 rounded text-[10px] font-semibold border transition-all ${
                                isSelected
                                  ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[#c190ff] text-[#181e15] shadow-xs'
                                  : 'border-[rgba(24,30,21,0.15)] dark:border-[rgba(255,255,255,0.15)] bg-[#f8f8fa] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] hover:border-[#6d28d9] dark:hover:border-[#c190ff]'
                              }`}
                            >
                              Under {targetKB >= 1024 ? `${targetKB / 1024} MB` : `${targetKB} KB`}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTool === 'img-to-pdf' && (
              <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                    Page Size
                  </label>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                  >
                    <option value="a4">A4 (Standard 210 × 297 mm)</option>
                    <option value="a3">A3 (Large 297 × 420 mm)</option>
                    <option value="letter">US Letter (8.5 × 11 in)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                    Orientation
                  </label>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                  >
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1">
                    Quality
                  </label>
                  <select
                    value={quality}
                    onChange={(e) => setQuality(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                  >
                    <option value={0.95}>High (0.95)</option>
                    <option value={0.75}>Medium (0.75)</option>
                    <option value={0.5}>Compact (0.50)</option>
                  </select>
                </div>
              </div>
            )}

            {activeTool === 'pdf-to-img' && (
              <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5] mb-1.5">
                  Image Extraction Format
                </label>
                <select
                  value={extractFormat}
                  onChange={(e) => setExtractFormat(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] bg-[#ffffff] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] font-medium text-xs outline-none focus:border-[#6d28d9] dark:focus:border-[#c190ff]"
                >
                  <option value="image/jpeg">JPG (Fast &amp; Small)</option>
                  <option value="image/png">PNG (Lossless High Detail)</option>
                </select>
              </div>
            )}

            {(activeTool === 'merge' || activeTool === 'split') && (
              <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] text-[11px] text-[#333333] dark:text-[#d1d2d5] leading-relaxed">
                {activeTool === 'merge'
                  ? 'All selected PDF files on the left will be combined sequentially into a single unified PDF document.'
                  : 'Every page inside your uploaded PDF will be split into standalone single-page PDF documents ready for download or ZIP export.'}
              </div>
            )}
          </>
        }
        actions={
          files.length > 0 ? (
            <button
              type="button"
              onClick={handleProcess}
              disabled={isProcessing}
              className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] font-bold text-xs sm:text-sm shadow-sm transition-colors disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
            >
              {isProcessing
                ? 'Processing PDF...'
                : activeTool === 'compress-pdf'
                ? `Compress PDF (${customReduction}% Reduction)`
                : `Execute ${currentToolObj?.label}`}
            </button>
          ) : null
        }
        belowContent={
          <>
            {extractedImages.length > 0 && (
              <div className="mt-6 p-6 rounded-lg border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310] shadow-sm">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <h3 className="font-primary text-base font-semibold text-[#181e15] dark:text-[#ffffff] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    {extractedImages.length} Extracted Pages Ready
                  </h3>
                  <button
                    type="button"
                    onClick={downloadAllExtracted}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#181e15] dark:bg-[#ffffff] text-[#ffffff] dark:text-[#181e15] text-xs font-semibold shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                  >
                    <Download className="w-3.5 h-3.5" /> Download All as ZIP
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {extractedImages.map((img) => (
                    <div key={img.pageNumber} className="p-3 rounded-md border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#f5f5f7] dark:bg-[#181c16] text-center">
                      <img
                        src={img.dataUrl}
                        alt={`Extracted PDF page ${img.pageNumber} preview`}
                        loading="lazy"
                        decoding="async"
                        className="rounded-sm max-h-40 mx-auto object-contain mb-2 border border-[rgba(24,30,21,0.08)] bg-white dark:bg-black"
                      />
                      <div className="text-xs font-semibold text-[#181e15] dark:text-[#ffffff] mb-2">
                        Page {img.pageNumber} ({img.width}×{img.height})
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadBlob(img.blob, `page_${img.pageNumber}.${extractFormat === 'image/png' ? 'png' : 'jpg'}`)}
                        className="w-full flex items-center justify-center gap-1 py-1.5 rounded-md border border-[rgba(24,30,21,0.2)] dark:border-[rgba(255,255,255,0.2)] hover:bg-[rgba(24,30,21,0.05)] text-xs font-semibold text-[#181e15] dark:text-[#ffffff] transition-colors focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {splitResults.length > 0 && (
              <div className="mt-6 p-6 rounded-lg border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310] shadow-sm">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <h3 className="font-primary text-base font-semibold text-[#181e15] dark:text-[#ffffff] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    {splitResults.length} Single-Page Documents Ready
                  </h3>
                  <button
                    type="button"
                    onClick={downloadAllSplit}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#181e15] dark:bg-[#ffffff] text-[#ffffff] dark:text-[#181e15] text-xs font-semibold shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                  >
                    <Download className="w-3.5 h-3.5" /> Download All as ZIP
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                  {splitResults.map((item) => (
                    <div key={item.pageNumber} className="p-3 rounded-md border border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)] bg-[#f5f5f7] dark:bg-[#181c16] text-center">
                      <FileText className="w-8 h-8 text-[#6d28d9] dark:text-[#c190ff] mx-auto mb-1" />
                      <div className="text-xs font-semibold mb-2 text-[#181e15] dark:text-[#ffffff]">Page {item.pageNumber}.pdf</div>
                      <button
                        type="button"
                        onClick={() => downloadBlob(item.blob, `page_${item.pageNumber}.pdf`)}
                        className="w-full flex items-center justify-center gap-1 py-1 rounded-md border border-[rgba(24,30,21,0.2)] dark:border-[rgba(255,255,255,0.2)] hover:bg-[rgba(24,30,21,0.05)] text-[11px] font-semibold text-[#181e15] dark:text-[#ffffff] transition-colors focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
                      >
                        <Download className="w-3 h-3" /> Save
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <ToolContentSection content={content} />
          </>
        }
      >
        {files.length === 0 ? (
          <UploadZone
            compact
            enablePaste={false}
            onFilesSelected={handleFilesSelected}
            multiple={activeTool === 'img-to-pdf' || activeTool === 'merge'}
            accept={activeTool === 'img-to-pdf' ? 'image/*,.heic,.heif' : 'application/pdf'}
            title={
              activeTool === 'img-to-pdf'
                ? 'Drop images for PDF (multi-select OK)'
                : activeTool === 'merge'
                ? 'Drop 2 or more PDF files to merge'
                : activeTool === 'compress-pdf'
                ? 'Drop PDF file to compress'
                : 'Drop PDF file here'
            }
            subtitle={
              activeTool === 'img-to-pdf'
                ? 'Supports JPG, PNG, WebP, HEIC (each image becomes a page)'
                : activeTool === 'compress-pdf'
                ? 'Shrink PDF file size up to 80% with crisp document readability'
                : '100% private, processed in browser'
            }
            hint={activeTool === 'img-to-pdf' ? '📋 Or paste image with Ctrl+V' : ''}
          />
        ) : (
          <>
            {activeTool === 'compress-pdf' && isProcessing && (
              <div className="mb-4 p-3.5 rounded-xl bg-[rgba(193,144,255,0.1)] border border-[#c190ff]/50 animate-fade-in shadow-xs">
                <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                  <span className="text-[#181e15] dark:text-[#ffffff] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#6d28d9] dark:text-[#c190ff] animate-spin" />
                    {compressProgress.stage || `Compressing PDF pages (${compressProgress.currentPage} of ${compressProgress.totalPages})...`}
                  </span>
                  <span className="text-sm font-extrabold text-[#6d28d9] dark:text-[#c190ff] font-primary">
                    {compressProgress.percent}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[rgba(24,30,21,0.1)] dark:bg-[rgba(255,255,255,0.15)] overflow-hidden shadow-inner">
                  <div
                    style={{ width: `${compressProgress.percent}%` }}
                    className="h-full bg-gradient-to-r from-[#6d28d9] via-[#9333ea] to-[#c190ff] transition-all duration-300 rounded-full"
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] text-[#333333] dark:text-[#d1d2d5] mt-1.5">
                  <span>Page {compressProgress.currentPage} of {compressProgress.totalPages || 1} processed</span>
                  <span>Applying {customReduction}% size reduction</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-1 mb-4">
              {files.map((file, idx) => (
                <div
                  key={idx}
                  className="relative p-2.5 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#fafafa] dark:bg-[#0b0d0a] text-center flex flex-col justify-between group"
                >
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#181e15] dark:bg-white text-white dark:text-[#181e15] text-[10px] flex items-center justify-center font-bold shadow hover:scale-105 transition-transform"
                  >
                    ✕
                  </button>
                  <div className="h-12 flex items-center justify-center mb-1">
                    <FileText className="w-7 h-7 text-[#6d28d9] dark:text-[#c190ff]" />
                  </div>
                  <div className="text-[11px] font-semibold text-[#181e15] dark:text-[#ffffff] truncate">
                    {file.name}
                  </div>
                  <div className="text-[10px] text-[#333333] dark:text-[#d1d2d5] font-normal">
                    {fmtBytes(file.size)}
                  </div>
                </div>
              ))}
            </div>

            {compressResult && (
              <div className="mb-3 p-3.5 rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-[#f8f8fa] dark:bg-[#0b0d0a] animate-fade-up">
                {compressResult.isAlreadyOptimized && (
                  <div
                    role="status"
                    className="mb-3 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-start gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                    <span>
                      This file is already optimized. Compressing it further does not reduce its size.
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between mb-2.5 flex-wrap gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#181e15] dark:text-[#ffffff] flex items-center gap-1.5">
                    <CheckCircle2 className={`w-4 h-4 ${compressResult.isAlreadyOptimized ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
                    {compressResult.isAlreadyOptimized
                      ? `Original Already Smaller (${compressResult.pageCount} Pages)`
                      : `Compression Complete (${compressResult.pageCount} Pages)`}
                  </span>
                  {compressResult.isAlreadyOptimized ? (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                      Already Optimized
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
                      ⚡ {compressResult.savingsPercent}% Smaller
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 text-center my-2">
                  <div className="p-2 rounded-md bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                    <span className="text-[10px] text-[#333333] dark:text-[#d1d2d5] block">Original</span>
                    <span className={`text-xs font-bold block mt-0.5 ${compressResult.isAlreadyOptimized ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#333333] dark:text-[#d1d2d5] line-through'}`}>
                      {fmtBytes(compressResult.originalSize)}
                    </span>
                  </div>
                  <div className="p-2 rounded-md bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                    <span className="text-[10px] text-[#333333] dark:text-[#d1d2d5] block">Compressed</span>
                    <span className={`text-xs font-extrabold block mt-0.5 ${compressResult.isAlreadyOptimized ? 'text-amber-700 dark:text-amber-300' : 'text-[#6d28d9] dark:text-[#c190ff]'}`}>
                      {fmtBytes(compressResult.compressedSize)}
                    </span>
                  </div>
                  <div className="p-2 rounded-md bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)]">
                    <span className="text-[10px] text-[#333333] dark:text-[#d1d2d5] block">
                      {compressResult.isAlreadyOptimized ? 'Difference' : 'Saved'}
                    </span>
                    <span className={`text-xs font-extrabold block mt-0.5 ${compressResult.isAlreadyOptimized ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      {compressResult.isAlreadyOptimized
                        ? `+${fmtBytes(compressResult.compressedSize - compressResult.originalSize)}`
                        : `-${fmtBytes(Math.max(0, compressResult.originalSize - compressResult.compressedSize))}`}
                    </span>
                  </div>
                </div>

                {compressResult.isAlreadyOptimized ? (
                  <div className="flex flex-col sm:flex-row gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => downloadBlob(compressResult.originalFile || files[0], files[0]?.name || 'document.pdf')}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-xs font-bold transition-colors shadow-xs"
                    >
                      <Download className="w-4 h-4" /> Download Original PDF ({fmtBytes(compressResult.originalSize)})
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadBlob(compressResult.blob, `compressed_${files[0]?.name.replace(/\.[^.]+$/, '') || 'document'}.pdf`)}
                      className="px-3 py-2 rounded-md border border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] text-[#181e15] dark:text-[#ffffff] text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      Save Re-packed ({fmtBytes(compressResult.compressedSize)})
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => downloadBlob(compressResult.blob, `compressed_${files[0]?.name.replace(/\.[^.]+$/, '') || 'document'}.pdf`)}
                    className="w-full mt-2 flex items-center justify-center gap-2 py-2 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-xs font-bold transition-colors shadow-xs"
                  >
                    <Download className="w-4 h-4" /> Download Compressed PDF
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </StudioWorkspace>
    </div>
  );
}

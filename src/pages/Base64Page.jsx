import React, { useState, useCallback, useRef } from 'react';
import SEO from '../components/SEO';
import { PAGE_SEO } from '../seo/seoConfig';
import { TOOL_CONTENT } from '../seo/toolContent';
import UploadZone from '../components/UploadZone';
import StudioWorkspace from '../components/StudioWorkspace';
import ToolContentSection from '../components/ToolContentSection';
import useClipboardPaste from '../hooks/useClipboardPaste';
import {
  prepareImageFile,
  loadImage,
  fmtBytes,
  downloadBlob,
  celebrateOncePerSession,
} from '../utils/imageUtils';
import { useToast } from '../context/ToastContext';
import { Code2, Copy, Download, Sparkles, Check, Image as ImageIcon, AlertTriangle } from 'lucide-react';

export default function Base64Page({ seoKey = 'base64' }) {
  const { showToast } = useToast();
  const seo = PAGE_SEO[seoKey] || PAGE_SEO.base64;
  const content = TOOL_CONTENT[seoKey] || TOOL_CONTENT.base64;

  // Image to Base64 State
  const [b64File, setB64File] = useState(null);
  const [b64Output, setB64Output] = useState('');
  const [copied, setCopied] = useState(false);
  const [encodeError, setEncodeError] = useState('');
  const [isEncodeDrawerOpen, setIsEncodeDrawerOpen] = useState(true);

  // Base64 to Image State
  const [rawInput, setRawInput] = useState('');
  const [decodedSrc, setDecodedSrc] = useState(null);
  const [decodeError, setDecodeError] = useState('');
  const [isValidatingDecode, setIsValidatingDecode] = useState(false);
  const [isDecodeDrawerOpen, setIsDecodeDrawerOpen] = useState(true);

  const decodeValidationId = useRef(0);

  const handleImageUploaded = useCallback(async (files) => {
    const file = files?.[0];
    if (!file) return;
    setEncodeError('');

    try {
      const prep = await prepareImageFile(file);
      setB64File(prep.file);
      setB64Output(prep.src);
      setIsEncodeDrawerOpen(true);
      showToast('Base64 string generated!', 'success');
    } catch (err) {
      const msg = err?.message || 'Error reading image file.';
      setEncodeError(msg);
      showToast(msg, 'error');
    }
  }, [showToast]);

  useClipboardPaste(handleImageUploaded, { multiple: false, enabled: true });

  const copyToClipboard = async () => {
    if (!b64Output) return;
    try {
      await navigator.clipboard.writeText(b64Output);
      setCopied(true);
      showToast('Base64 copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setEncodeError('Clipboard write permission denied. Please select and copy the text manually.');
      showToast('Clipboard permission denied.', 'error');
    }
  };

  const handleDecodeInput = async (text) => {
    setRawInput(text);
    const trimmed = text.trim();
    const checkId = ++decodeValidationId.current;

    if (!trimmed) {
      setDecodedSrc(null);
      setDecodeError('');
      setIsValidatingDecode(false);
      return;
    }

    // Validate Data URI or raw Base64 character format before image load
    let candidateSrc = '';
    if (/^data:/i.test(trimmed)) {
      if (!/^data:image\/[a-z0-9.+-]+(?:;charset=[^;,]+)?;base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
        setDecodedSrc(null);
        setDecodeError('Malformed image Data URI. Expected "data:image/<format>;base64,<valid-base64>".');
        setIsValidatingDecode(false);
        return;
      }
      candidateSrc = trimmed.replace(/\s+/g, '');
    } else {
      const cleaned = trimmed.replace(/\s+/g, '');
      if (cleaned.length < 16 || !/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
        setDecodedSrc(null);
        setDecodeError('Invalid Base64 characters. Please paste valid Base64 image data or a data:image/... URI.');
        setIsValidatingDecode(false);
        return;
      }
      candidateSrc = `data:image/png;base64,${cleaned}`;
    }

    setIsValidatingDecode(true);
    setDecodeError('');

    try {
      await loadImage(candidateSrc);
      if (checkId !== decodeValidationId.current) return;
      setDecodedSrc(candidateSrc);
      setDecodeError('');
    } catch {
      if (checkId !== decodeValidationId.current) return;
      setDecodedSrc(null);
      setDecodeError('Base64 data could not be decoded into a valid image (corrupt or unsupported format).');
    } finally {
      if (checkId === decodeValidationId.current) {
        setIsValidatingDecode(false);
      }
    }
  };

  const handleDownloadDecoded = async () => {
    if (!decodedSrc || decodeError) return;
    try {
      const response = await fetch(decodedSrc);
      const blob = await response.blob();
      const mimeExt = (blob.type || 'image/png').split('/')[1]?.split('+')[0] || 'png';
      downloadBlob(blob, `decoded_image.${mimeExt}`);
      celebrateOncePerSession();
      showToast('Decoded image downloaded!', 'success');
    } catch {
      setDecodeError('Invalid Base64 data: unable to create downloadable image.');
      showToast('Invalid Base64 data.', 'error');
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

      {/* Full-Width Compact Workspace 1: Image -> Base64 */}
      <div className="mb-5">
        <StudioWorkspace
          compactHero={{
            badge: 'Developer Tools & Data URIs',
            h1Prefix: seo.h1Prefix,
            h1Accent: seo.h1Accent,
            subtitle: seo.heroSubtitle,
            directAnswer: content.directSummary,
          }}
          hasSelection={Boolean(b64File)}
          isDrawerOpen={isEncodeDrawerOpen}
          onToggleDrawer={() => setIsEncodeDrawerOpen((prev) => !prev)}
          drawerLabel="Base64 Output Drawer"
          errorMessage={encodeError}
          onDismissError={() => setEncodeError('')}
          previewTitle={b64File ? 'Image → Base64 Encoded Preview' : 'Image → Base64 Encoder'}
          drawerIcon={<Code2 className="w-4 h-4" />}
          drawerTitle={b64File ? b64File.name : 'Base64 Encoder'}
          drawerSubtitle={
            b64File
              ? `${fmtBytes(b64File.size)} · ${b64Output.length.toLocaleString()} characters`
              : 'Data URI string generator'
          }
          onRemove={
            b64File
              ? () => {
                  setB64File(null);
                  setB64Output('');
                  setEncodeError('');
                }
              : null
          }
          removeLabel="Clear"
          drawerContent={
            <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#333333] dark:text-[#d1d2d5]">
                Base64 Data URI String
              </label>
              <textarea
                readOnly
                value={b64Output}
                placeholder="Upload an image on the left to generate its Base64 Data URI string..."
                rows={7}
                className="w-full p-2.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#f8f8fa] dark:bg-[#181c16] text-[11px] font-mono text-[#181e15] dark:text-[#ffffff] outline-none resize-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
              />
            </div>
          }
          actions={
            b64File ? (
              <button
                type="button"
                onClick={copyToClipboard}
                className="w-full flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-xs sm:text-sm font-bold shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Base64'}
              </button>
            ) : null
          }
        >
          {!b64File ? (
            <UploadZone
              compact
              enablePaste={false}
              onFilesSelected={handleImageUploaded}
              title="Drop image to encode to Base64"
              subtitle="Supports JPG, PNG, WebP, SVG, AVIF, HEIC, outputting a clean Data URI string"
              hint="📋 Click, drop, or paste image (Ctrl+V)"
            />
          ) : (
            <div className="rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#fafafa] dark:bg-[#0b0d0a] p-3 sm:p-4 text-center flex items-center justify-center min-h-[180px] sm:min-h-[220px]">
              <img
                src={b64Output}
                alt={`Encoded Base64 preview for ${b64File.name}`}
                loading="lazy"
                decoding="async"
                className="max-h-48 sm:max-h-56 mx-auto rounded-md object-contain border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310]"
              />
            </div>
          )}
        </StudioWorkspace>
      </div>

      {/* Full-Width Compact Workspace 2: Base64 -> Image */}
      <div className="mb-8">
        <StudioWorkspace
          hasSelection={Boolean(decodedSrc)}
          isDrawerOpen={isDecodeDrawerOpen}
          onToggleDrawer={() => setIsDecodeDrawerOpen((prev) => !prev)}
          drawerLabel="Base64 Input Drawer"
          errorMessage={decodeError}
          onDismissError={() => setDecodeError('')}
          previewTitle="Base64 → Image Decoded Preview"
          drawerIcon={<ImageIcon className="w-4 h-4" />}
          drawerTitle="Base64 Decoder"
          drawerSubtitle={rawInput ? `${rawInput.trim().length.toLocaleString()} chars pasted` : 'Paste Data URI or raw Base64'}
          onRemove={
            rawInput
              ? () => {
                  setRawInput('');
                  setDecodedSrc(null);
                  setDecodeError('');
                }
              : null
          }
          removeLabel="Clear"
          drawerContent={
            <div className="p-3 rounded-xl bg-white dark:bg-[#111310] border border-[rgba(24,30,21,0.08)] dark:border-[rgba(255,255,255,0.1)] space-y-1.5">
              <p className="text-[11px] text-[#333333] dark:text-[#d1d2d5] font-semibold">
                Paste a raw Base64 string or a data:image/... URI below:
              </p>
              <textarea
                value={rawInput}
                onChange={(e) => handleDecodeInput(e.target.value)}
                placeholder="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
                rows={7}
                className="w-full p-2.5 rounded-md border border-[rgba(24,30,21,0.16)] dark:border-[rgba(255,255,255,0.18)] bg-[#f8f8fa] dark:bg-[#181c16] text-[11px] font-mono text-[#181e15] dark:text-[#ffffff] outline-none resize-none focus:ring-2 focus:ring-[#6d28d9] dark:focus:ring-[#c190ff]"
              />
            </div>
          }
          actions={
            <button
              type="button"
              onClick={handleDownloadDecoded}
              disabled={!decodedSrc || Boolean(decodeError) || isValidatingDecode}
              className="w-full flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-md bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-xs sm:text-sm font-bold shadow-sm transition-all disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff]"
            >
              <Download className="w-4 h-4" /> Download Decoded Image
            </button>
          }
          belowContent={<ToolContentSection content={content} />}
        >
          <div className="rounded-xl border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.12)] bg-[#fafafa] dark:bg-[#0b0d0a] p-3 sm:p-4 text-center flex items-center justify-center min-h-[180px] sm:min-h-[220px]">
            {isValidatingDecode ? (
              <div className="text-xs font-semibold text-[#6d28d9] dark:text-[#c190ff] animate-pulse">
                Validating Base64 image data...
              </div>
            ) : decodedSrc && !decodeError ? (
              <img
                src={decodedSrc}
                alt="Decoded image from Base64 Data URI string"
                loading="lazy"
                decoding="async"
                onError={() => {
                  setDecodedSrc(null);
                  setDecodeError('Decoded image failed to render cleanly.');
                }}
                className="max-h-48 sm:max-h-56 mx-auto rounded-md object-contain border border-[rgba(24,30,21,0.12)] dark:border-[rgba(255,255,255,0.14)] bg-white dark:bg-[#111310]"
              />
            ) : (
              <div className="text-xs text-[#333333] dark:text-[#d1d2d5] flex flex-col items-center gap-2">
                <ImageIcon className="w-7 h-7 opacity-40" />
                <span>
                  {decodeError
                    ? 'Fix the Base64 input in the right drawer to preview and download.'
                    : 'Paste a valid Base64 string in the right drawer to preview the decoded image.'}
                </span>
              </div>
            )}
          </div>
        </StudioWorkspace>
      </div>
    </div>
  );
}

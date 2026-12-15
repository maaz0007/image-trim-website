import React, { useRef, useState, useEffect } from 'react';
import { Upload } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function UploadZone({
  onFilesSelected,
  multiple = false,
  accept = 'image/*,.heic,.heif',
  title = 'Drop image here or click to add',
  subtitle = 'Supports JPG, PNG, WEBP, GIF, BMP, TIFF, SVG, AVIF, HEIC',
  hint = '📋 Or paste with Ctrl+V / Cmd+V',
  enablePaste = true,
  compact = false,
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef(null);
  const { showToast } = useToast();

  useEffect(() => {
    if (!enablePaste) return;

    const handlePaste = (e) => {
      const target = e.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {
        const textData = e.clipboardData?.getData('text/plain');
        if (textData) return;
      }

      const items = e.clipboardData?.items;
      if (!items) return;

      const files = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) files.push(file);
        }
      }

      if (files.length > 0) {
        e.preventDefault();
        showToast('Image pasted from clipboard!', 'success');
        onFilesSelected(multiple ? files : [files[0]]);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [enablePaste, multiple, onFilesSelected, showToast]);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      onFilesSelected(multiple ? droppedFiles : [droppedFiles[0]]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      onFilesSelected(multiple ? selectedFiles : [selectedFiles[0]]);
      e.target.value = '';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={handleKeyDown}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`group relative rounded-[10px] border-2 border-dashed ${
        compact ? 'p-5 sm:p-8' : 'p-6 sm:p-12'
      } text-center cursor-pointer transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none ${
        isDragOver
          ? 'border-[#6d28d9] dark:border-[#c190ff] bg-[rgba(193,144,255,0.14)] scale-[1.005]'
          : 'border-[rgba(24,30,21,0.2)] dark:border-[rgba(255,255,255,0.22)] bg-[#ffffff] dark:bg-[#111310] hover:border-[#6d28d9] dark:hover:border-[#c190ff] hover:bg-[#f5f5f7] dark:hover:bg-[#181c16]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="hidden"
      />

      {/* Decorative center icon bubble */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 rounded-[10px] bg-[#c190ff]/25 dark:bg-[#c190ff]/20 border border-[#c190ff]/50 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
        <Upload className="w-6 h-6 text-[#6d28d9] dark:text-[#c190ff] transition-transform duration-200 group-hover:-translate-y-0.5" />
      </div>

      <h2 className="font-primary text-base sm:text-lg font-semibold tracking-tight text-[#181e15] dark:text-[#ffffff] mb-1">
        {title}
      </h2>
      <p className="text-xs sm:text-sm text-[#333333] dark:text-[#d1d2d5] max-w-md mx-auto mb-3 font-normal">
        {subtitle}
      </p>

      {hint && (
        <div className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1 rounded-[100px] text-xs font-semibold bg-[#f5f5f7] dark:bg-[#181c16] text-[#181e15] dark:text-[#ffffff] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)]">
          <span>{hint}</span>
        </div>
      )}
    </div>
  );
}

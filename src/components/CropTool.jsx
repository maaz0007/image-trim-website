import React, { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { Scissors, RotateCcw, AlertCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { downloadBlob, loadImage, getExt } from '../utils/imageUtils';

const parseRatio = (r) => {
  if (r === 'free' || !r) return null;
  if (typeof r === 'number') return Number.isFinite(r) && r > 0 ? r : null;
  if (r === '1:1') return 1;
  if (r === '4:3') return 4 / 3;
  if (r === '16:9') return 16 / 9;
  if (r === '3:2') return 3 / 2;
  const parts = String(r).split(':').map(Number);
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1]) && parts[1] > 0) {
    return parts[0] / parts[1];
  }
  return null;
};

const CropTool = forwardRef(function CropTool(
  { imageSrc, naturalWidth, naturalHeight, outputFormat = 'image/jpeg', onCropped, onCropChange },
  ref
) {
  const { showToast } = useToast();
  const containerRef = useRef(null);
  const imgRef = useRef(null);

  const [ratio, setRatio] = useState('free');
  const [dispSize, setDispSize] = useState({ w: 0, h: 0 });
  const [crop, setCrop] = useState({ x: 20, y: 20, w: 200, h: 150 });
  const [dragging, setDragging] = useState(null);
  const [cropError, setCropError] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const startRef = useRef({});
  const exactPixelsRef = useRef(null);
  const lastReportedRef = useRef('');

  const clampCrop = useCallback((next, size, r) => {
    const dw = Number.isFinite(size?.w) && size.w > 0 ? size.w : 0;
    const dh = Number.isFinite(size?.h) && size.h > 0 ? size.h : 0;
    if (dw <= 0 || dh <= 0) {
      return { x: 0, y: 0, w: 0, h: 0 };
    }

    const minDim = Math.min(24, dw, dh);
    let x = Number.isFinite(next.x) ? next.x : 0;
    let y = Number.isFinite(next.y) ? next.y : 0;
    let w = Number.isFinite(next.w) ? next.w : dw * 0.8;
    let h = Number.isFinite(next.h) ? next.h : dh * 0.8;

    x = Math.max(0, Math.min(dw - minDim, x));
    y = Math.max(0, Math.min(dh - minDim, y));
    w = Math.max(minDim, Math.min(dw - x, w));
    h = Math.max(minDim, Math.min(dh - y, h));

    const numRatio = parseRatio(r);
    if (numRatio) {
      const maxW = Math.min(dw - x, (dh - y) * numRatio);
      w = Math.max(Math.min(minDim, maxW), Math.min(w, maxW));
      h = w / numRatio;
      if (y + h > dh) {
        h = dh - y;
        w = h * numRatio;
      }
      if (x + w > dw) {
        w = dw - x;
        h = w / numRatio;
      }
    }

    return {
      x: Math.round(x),
      y: Math.round(y),
      w: Math.max(1, Math.round(w)),
      h: Math.max(1, Math.round(h)),
    };
  }, []);

  const syncImageSize = useCallback(() => {
    if (!imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    const w = Math.round(rect.width || imgRef.current.clientWidth);
    const h = Math.round(rect.height || imgRef.current.clientHeight);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return;

    setDispSize((prev) => {
      if (prev.w === 0 || prev.h === 0) {
        const init = clampCrop(
          {
            x: Math.round(w * 0.1),
            y: Math.round(h * 0.1),
            w: Math.round(w * 0.8),
            h: Math.round(h * 0.8),
          },
          { w, h },
          ratio
        );
        setCrop(init);
      } else if (prev.w !== w || prev.h !== h) {
        const rx = w / prev.w;
        const ry = h / prev.h;
        setCrop((c) =>
          clampCrop(
            { x: c.x * rx, y: c.y * ry, w: c.w * rx, h: c.h * ry },
            { w, h },
            ratio
          )
        );
      }
      return { w, h };
    });
  }, [clampCrop, ratio]);

  useEffect(() => {
    exactPixelsRef.current = null;
    setDispSize({ w: 0, h: 0 });
    setCropError('');
    if (imgRef.current && imgRef.current.complete) {
      syncImageSize();
    }
  }, [imageSrc]);

  useEffect(() => {
    if (!imgRef.current || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => syncImageSize());
    observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, [syncImageSize]);

  const validDisp = Number.isFinite(dispSize.w) && Number.isFinite(dispSize.h) && dispSize.w > 0 && dispSize.h > 0;
  const scaleX = validDisp && Number.isFinite(naturalWidth) && naturalWidth > 0 ? naturalWidth / dispSize.w : 1;
  const scaleY = validDisp && Number.isFinite(naturalHeight) && naturalHeight > 0 ? naturalHeight / dispSize.h : 1;

  const rawActualW = exactPixelsRef.current
    ? exactPixelsRef.current.width
    : Number.isFinite(crop.w)
    ? Math.max(1, Math.round(crop.w * scaleX))
    : 1;
  const rawActualH = exactPixelsRef.current
    ? exactPixelsRef.current.height
    : Number.isFinite(crop.h)
    ? Math.max(1, Math.round(crop.h * scaleY))
    : 1;

  // Enforce strict pixel equality when 1:1 square ratio is selected
  const actualW = ratio === 1 ? Math.min(rawActualW, rawActualH) : rawActualW;
  const actualH = ratio === 1 ? actualW : rawActualH;
  const actualX = exactPixelsRef.current
    ? exactPixelsRef.current.x
    : Math.max(0, Math.min(Math.max(0, (naturalWidth || 1) - actualW), Math.round(crop.x * scaleX)));
  const actualY = exactPixelsRef.current
    ? exactPixelsRef.current.y
    : Math.max(0, Math.min(Math.max(0, (naturalHeight || 1) - actualH), Math.round(crop.y * scaleY)));

  const isCropReady = validDisp && Number.isFinite(actualW) && Number.isFinite(actualH) && actualW > 0 && actualH > 0;

  // Notify parent (e.g. Crop options panel in right drawer) whenever crop coordinates update
  useEffect(() => {
    if (!isCropReady || !onCropChange) return;
    const key = `${actualW}x${actualH}@${actualX},${actualY}|${String(ratio)}`;
    if (lastReportedRef.current === key) return;
    lastReportedRef.current = key;
    onCropChange({
      width: actualW,
      height: actualH,
      x: actualX,
      y: actualY,
      ratio,
    });
  }, [isCropReady, actualW, actualH, actualX, actualY, ratio, onCropChange]);

  // Allow external numeric Crop options (Width, Height, Position X, Position Y) to update canvas crop cleanly
  useImperativeHandle(
    ref,
    () => ({
      setCropFromPixels: ({ width: nextW, height: nextH, x: nextX, y: nextY, field }) => {
        if (!validDisp || !naturalWidth || !naturalHeight) return;

        let pw = Math.max(1, Math.min(naturalWidth, Math.round(nextW || 1)));
        let ph = Math.max(1, Math.min(naturalHeight, Math.round(nextH || 1)));
        let px = Math.max(0, Math.round(nextX || 0));
        let py = Math.max(0, Math.round(nextY || 0));

        const numRatio = parseRatio(ratio);
        if (numRatio) {
          if (field === 'height') {
            pw = Math.max(1, Math.round(ph * numRatio));
            if (pw > naturalWidth) {
              pw = naturalWidth;
              ph = Math.max(1, Math.round(pw / numRatio));
            }
          } else {
            ph = Math.max(1, Math.round(pw / numRatio));
            if (ph > naturalHeight) {
              ph = naturalHeight;
              pw = Math.max(1, Math.round(ph * numRatio));
            }
          }
          if (ratio === 1) {
            const side = Math.min(pw, ph);
            pw = side;
            ph = side;
          }
        }

        if (px + pw > naturalWidth) px = Math.max(0, naturalWidth - pw);
        if (py + ph > naturalHeight) py = Math.max(0, naturalHeight - ph);

        exactPixelsRef.current = { width: pw, height: ph, x: px, y: py };
        const dispCrop = clampCrop(
          {
            x: px / scaleX,
            y: py / scaleY,
            w: pw / scaleX,
            h: ph / scaleY,
          },
          dispSize,
          ratio
        );
        setCrop(dispCrop);
      },
    }),
    [validDisp, naturalWidth, naturalHeight, ratio, scaleX, scaleY, dispSize, clampCrop]
  );

  const applyRatio = (r) => {
    exactPixelsRef.current = null;
    setRatio(r);
    setCropError('');
    if (dispSize.w <= 0 || dispSize.h <= 0) return;

    const numRatio = parseRatio(r);
    if (!numRatio) return;

    setCrop((prev) => {
      const baseAreaSide = Math.min(prev.w, prev.h * numRatio, dispSize.w, dispSize.h * numRatio);
      const targetW = Math.max(24, baseAreaSide);
      const targetH = targetW / numRatio;
      const nextX = Math.min(prev.x, Math.max(0, dispSize.w - targetW));
      const nextY = Math.min(prev.y, Math.max(0, dispSize.h - targetH));
      return clampCrop({ x: nextX, y: nextY, w: targetW, h: targetH }, dispSize, r);
    });
  };

  const getRawClientPoint = (e) => {
    const clientX =
      e.clientX !== undefined
        ? e.clientX
        : e.touches?.[0]?.clientX ?? e.changedTouches?.[0]?.clientX;
    const clientY =
      e.clientY !== undefined
        ? e.clientY
        : e.touches?.[0]?.clientY ?? e.changedTouches?.[0]?.clientY;

    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return null;
    return { clientX, clientY };
  };

  const handlePointerDown = (e, handleType) => {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    const pt = getRawClientPoint(e);
    if (!pt || dispSize.w <= 0 || dispSize.h <= 0) return;

    exactPixelsRef.current = null;
    setDragging(handleType);
    startRef.current = { clientX: pt.clientX, clientY: pt.clientY, ...crop };
  };

  const latestMoveRef = useRef(null);
  latestMoveRef.current = (e) => {
    if (!dragging || dispSize.w <= 0 || dispSize.h <= 0) return;
    if (e.cancelable) e.preventDefault();
    const pt = getRawClientPoint(e);
    if (!pt) return;

    const dx = pt.clientX - startRef.current.clientX;
    const dy = pt.clientY - startRef.current.clientY;
    const numRatio = parseRatio(ratio);

    if (dragging === 'move') {
      const maxX = Math.max(0, dispSize.w - startRef.current.w);
      const maxY = Math.max(0, dispSize.h - startRef.current.h);
      setCrop((prev) => ({
        ...prev,
        x: Math.round(Math.max(0, Math.min(maxX, startRef.current.x + dx))),
        y: Math.round(Math.max(0, Math.min(maxY, startRef.current.y + dy))),
      }));
      return;
    }

    let { x, y, w, h } = startRef.current;
    const minDim = Math.min(24, dispSize.w, dispSize.h);

    if (dragging.includes('r')) {
      w = Math.max(minDim, Math.min(dispSize.w - x, startRef.current.w + dx));
    }
    if (dragging.includes('b')) {
      h = Math.max(minDim, Math.min(dispSize.h - y, startRef.current.h + dy));
    }
    if (dragging.includes('l')) {
      const rightEdge = startRef.current.x + startRef.current.w;
      const newX = Math.max(0, Math.min(rightEdge - minDim, startRef.current.x + dx));
      x = newX;
      w = rightEdge - newX;
    }
    if (dragging.includes('t')) {
      const bottomEdge = startRef.current.y + startRef.current.h;
      const newY = Math.max(0, Math.min(bottomEdge - minDim, startRef.current.y + dy));
      y = newY;
      h = bottomEdge - newY;
    }

    if (numRatio) {
      if (dragging === 't' || dragging === 'b') {
        w = h * numRatio;
      } else {
        h = w / numRatio;
      }
      const maxAllowedW = Math.min(dispSize.w - x, (dispSize.h - y) * numRatio);
      w = Math.max(Math.min(minDim, maxAllowedW), Math.min(w, maxAllowedW));
      h = w / numRatio;
    }

    setCrop(clampCrop({ x, y, w, h }, dispSize, ratio));
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (ev) => latestMoveRef.current?.(ev);
    const onUp = () => setDragging(null);

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    window.addEventListener('touchcancel', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('touchcancel', onUp);
    };
  }, [dragging]);

  const handleReset = () => {
    exactPixelsRef.current = null;
    setCropError('');
    setRatio('free');
    if (dispSize.w > 0 && dispSize.h > 0) {
      setCrop({
        x: Math.round(dispSize.w * 0.1),
        y: Math.round(dispSize.h * 0.1),
        w: Math.round(dispSize.w * 0.8),
        h: Math.round(dispSize.h * 0.8),
      });
    }
  };

  const handleApplyCrop = async () => {
    setCropError('');
    if (!imageSrc || !isCropReady) {
      const msg = 'Crop selection is invalid or image is still loading.';
      setCropError(msg);
      showToast(msg, 'error');
      return;
    }

    setIsExporting(true);
    try {
      const img = await loadImage(imageSrc);
      const sx = Math.max(0, Math.min(img.width - 1, actualX));
      const sy = Math.max(0, Math.min(img.height - 1, actualY));
      const sw = Math.max(1, Math.min(img.width - sx, actualW));
      const sh = ratio === 1 ? sw : Math.max(1, Math.min(img.height - sy, actualH));

      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');
      if (outputFormat === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, sw, sh);
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      const blob = await new Promise((res) => canvas.toBlob(res, outputFormat, 0.95));
      if (!blob) {
        throw new Error(`Browser failed to encode cropped ${outputFormat} image.`);
      }

      if (onCropped) {
        onCropped(blob, canvas.toDataURL(outputFormat, 0.95));
      } else {
        const ext = getExt(outputFormat);
        downloadBlob(blob, `cropped_${sw}x${sh}.${ext}`);
        showToast(`Cropped to ${sw}×${sh} px downloaded!`, 'success');
      }
    } catch (err) {
      const msg = err?.message || 'Failed to crop and download image.';
      setCropError(msg);
      showToast(msg, 'error');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-3.5 sm:p-5 rounded-[10px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] bg-[#ffffff] dark:bg-[#111310] mt-2 shadow-sm">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
        <h3 className="font-primary text-base font-semibold text-[#181e15] dark:text-[#ffffff] flex items-center gap-2">
          <Scissors className="w-4 h-4 text-[#6d28d9] dark:text-[#c190ff]" /> Interactive Visual Crop
        </h3>

        {/* Aspect Ratio Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          {[
            { label: 'Free', val: 'free' },
            { label: '1:1', val: 1 },
            { label: '4:3', val: 4 / 3 },
            { label: '16:9', val: 16 / 9 },
            { label: '3:2', val: 3 / 2 },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => applyRatio(item.val)}
              className={`px-3 py-1 rounded-[100px] border transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none ${
                ratio === item.val
                  ? 'bg-[#181e15] border-[#181e15] text-[#ffffff] dark:bg-[#c190ff] dark:border-[#c190ff] dark:text-[#181e15]'
                  : 'border-[rgba(24,30,21,0.18)] dark:border-[rgba(255,255,255,0.2)] text-[#333333] dark:text-[#d1d2d5] hover:border-[#181e15] dark:hover:border-[#c190ff]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {cropError && (
        <div role="alert" className="mb-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{cropError}</span>
        </div>
      )}

      {/* Cropper Workspace */}
      <div className="text-center p-2 sm:p-3 rounded-[8px]">
        <div
          ref={containerRef}
          className="relative inline-block max-w-full select-none rounded-[5px] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] mx-auto bg-black/50 touch-none"
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt="Image selected for interactive cropping"
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            onLoad={syncImageSize}
            onError={() => setCropError('Unable to load image for cropping. Please try a different file.')}
            className="max-h-[300px] sm:max-h-[420px] max-w-full block object-contain rounded-[4px] pointer-events-none select-none"
          />

          {/* Clipped backdrop mask overlay inside exact image bounds */}
          {validDisp && (
            <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[5px]">
              <div
                style={{
                  left: `${crop.x}px`,
                  top: `${crop.y}px`,
                  width: `${crop.w}px`,
                  height: `${crop.h}px`,
                }}
                className="absolute shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]"
              />
            </div>
          )}

          {/* Crop Selection Box & Handles (unclipped along image edges) */}
          {validDisp && (
            <div
              style={{
                left: `${crop.x}px`,
                top: `${crop.y}px`,
                width: `${crop.w}px`,
                height: `${crop.h}px`,
              }}
              onMouseDown={(e) => handlePointerDown(e, 'move')}
              onTouchStart={(e) => handlePointerDown(e, 'move')}
              className="absolute border-2 border-white cursor-move z-10 box-border"
            >
              {/* Grid overlay lines */}
              <div className="w-full h-full grid grid-cols-3 grid-rows-3 pointer-events-none opacity-40">
                <div className="border-r border-b border-dashed border-white/60"></div>
                <div className="border-r border-b border-dashed border-white/60"></div>
                <div className="border-b border-dashed border-white/60"></div>
                <div className="border-r border-b border-dashed border-white/60"></div>
                <div className="border-r border-b border-dashed border-white/60"></div>
                <div className="border-b border-dashed border-white/60"></div>
                <div className="border-r border-dashed border-white/60"></div>
                <div className="border-r border-dashed border-white/60"></div>
                <div></div>
              </div>

              {/* Full-edge grab bars (higher z-index than move body so Y/X border drags always work) */}
              <div onMouseDown={(e) => handlePointerDown(e, 't')} onTouchStart={(e) => handlePointerDown(e, 't')} className="absolute -top-2.5 left-2.5 right-2.5 h-5 cursor-n-resize z-20" />
              <div onMouseDown={(e) => handlePointerDown(e, 'b')} onTouchStart={(e) => handlePointerDown(e, 'b')} className="absolute -bottom-2.5 left-2.5 right-2.5 h-5 cursor-s-resize z-20" />
              <div onMouseDown={(e) => handlePointerDown(e, 'l')} onTouchStart={(e) => handlePointerDown(e, 'l')} className="absolute top-2.5 bottom-2.5 -left-2.5 w-5 cursor-w-resize z-20" />
              <div onMouseDown={(e) => handlePointerDown(e, 'r')} onTouchStart={(e) => handlePointerDown(e, 'r')} className="absolute top-2.5 bottom-2.5 -right-2.5 w-5 cursor-e-resize z-20" />

              {/* Corner & edge handles */}
              <div onMouseDown={(e) => handlePointerDown(e, 'tl')} onTouchStart={(e) => handlePointerDown(e, 'tl')} className="absolute -top-2.5 -left-2.5 sm:-top-1.5 sm:-left-1.5 w-5 h-5 sm:w-3.5 sm:h-3.5 bg-white border-2 border-[#c190ff] rounded-[5px] cursor-nw-resize z-30" />
              <div onMouseDown={(e) => handlePointerDown(e, 'tr')} onTouchStart={(e) => handlePointerDown(e, 'tr')} className="absolute -top-2.5 -right-2.5 sm:-top-1.5 sm:-right-1.5 w-5 h-5 sm:w-3.5 sm:h-3.5 bg-white border-2 border-[#c190ff] rounded-[5px] cursor-ne-resize z-30" />
              <div onMouseDown={(e) => handlePointerDown(e, 'bl')} onTouchStart={(e) => handlePointerDown(e, 'bl')} className="absolute -bottom-2.5 -left-2.5 sm:-bottom-1.5 sm:-left-1.5 w-5 h-5 sm:w-3.5 sm:h-3.5 bg-white border-2 border-[#c190ff] rounded-[5px] cursor-sw-resize z-30" />
              <div onMouseDown={(e) => handlePointerDown(e, 'br')} onTouchStart={(e) => handlePointerDown(e, 'br')} className="absolute -bottom-2.5 -right-2.5 sm:-bottom-1.5 sm:-right-1.5 w-5 h-5 sm:w-3.5 sm:h-3.5 bg-white border-2 border-[#c190ff] rounded-[5px] cursor-se-resize z-30" />
              <div onMouseDown={(e) => handlePointerDown(e, 't')} onTouchStart={(e) => handlePointerDown(e, 't')} className="absolute -top-2.5 sm:-top-1.5 left-1/2 -translate-x-1/2 w-5 h-5 sm:w-3.5 sm:h-3.5 bg-white border-2 border-[#c190ff] rounded-[5px] cursor-n-resize z-30" />
              <div onMouseDown={(e) => handlePointerDown(e, 'b')} onTouchStart={(e) => handlePointerDown(e, 'b')} className="absolute -bottom-2.5 sm:-bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-5 sm:w-3.5 sm:h-3.5 bg-white border-2 border-[#c190ff] rounded-[5px] cursor-s-resize z-30" />
              <div onMouseDown={(e) => handlePointerDown(e, 'l')} onTouchStart={(e) => handlePointerDown(e, 'l')} className="absolute top-1/2 -left-2.5 sm:-left-1.5 -translate-y-1/2 w-5 h-5 sm:w-3.5 sm:h-3.5 bg-white border-2 border-[#c190ff] rounded-[5px] cursor-w-resize z-30" />
              <div onMouseDown={(e) => handlePointerDown(e, 'r')} onTouchStart={(e) => handlePointerDown(e, 'r')} className="absolute top-1/2 -right-2.5 sm:-right-1.5 -translate-y-1/2 w-5 h-5 sm:w-3.5 sm:h-3.5 bg-white border-2 border-[#c190ff] rounded-[5px] cursor-e-resize z-30" />
            </div>
          )}
        </div>
      </div>

      {/* Info & Action Buttons */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[rgba(24,30,21,0.1)] dark:border-[rgba(255,255,255,0.1)]">
        <div className="text-xs text-[#333333] dark:text-[#d1d2d5] font-semibold">
          Crop Selection: <strong className="text-[#181e15] dark:text-[#ffffff]">{isCropReady ? `${actualW} × ${actualH} px` : 'Calculating...'}</strong>
          {ratio === 1 && isCropReady && (
            <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#c190ff]/30 text-[#181e15] dark:text-[#c190ff]">
              1:1 Square Locked
            </span>
          )}
        </div>

        <div className="flex w-full sm:w-auto items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 rounded-[5px] border border-[rgba(24,30,21,0.2)] dark:border-[rgba(255,255,255,0.22)] hover:bg-[rgba(24,30,21,0.05)] dark:hover:bg-[rgba(255,255,255,0.08)] text-xs font-semibold text-[#181e15] dark:text-[#ffffff] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleApplyCrop}
            disabled={!isCropReady || isExporting}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 sm:py-1.5 rounded-[5px] bg-[#c190ff] hover:bg-[#b178ff] text-[#181e15] text-xs font-bold shadow-sm transition-colors duration-200 disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#5b21b6] dark:focus-visible:ring-[#c190ff] outline-none"
          >
            <Scissors className="w-3.5 h-3.5" /> {isExporting ? 'Cropping...' : 'Crop & Download'}
          </button>
        </div>
      </div>
    </div>
  );
});

export default CropTool;

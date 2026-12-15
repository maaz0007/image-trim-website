import { useEffect } from 'react';
import { useToast } from '../context/ToastContext';

/**
 * Enable Ctrl+V / Cmd+V clipboard image paste across tool pages,
 * even when an image is already loaded and UploadZone is unmounted.
 * Safely skips pasting when focus is inside a text input or textarea.
 */
export default function useClipboardPaste(onFilesPasted, { multiple = false, enabled = true } = {}) {
  const { showToast } = useToast();

  useEffect(() => {
    if (!enabled || typeof onFilesPasted !== 'function') return;

    const handlePaste = (e) => {
      const target = e.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {
        // Allow normal text pasting inside inputs unless clipboard only contains image files
        const textData = e.clipboardData?.getData('text/plain');
        if (textData) return;
      }

      const items = e.clipboardData?.items;
      if (!items) return;

      const files = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) files.push(file);
        }
      }

      if (files.length > 0) {
        e.preventDefault();
        showToast(
          files.length > 1
            ? `${files.length} images pasted from clipboard!`
            : 'Image pasted from clipboard!',
          'success'
        );
        onFilesPasted(multiple ? files : [files[0]]);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [enabled, multiple, onFilesPasted, showToast]);
}


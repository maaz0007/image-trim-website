import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0 pointer-events-none">
        {toasts.map((toast) => {
          let iconColor = 'text-[#6d28d9] dark:text-[#c190ff]';
          let borderAccent = 'border-l-[#c190ff]';
          let Icon = Info;

          if (toast.type === 'success') {
            iconColor = 'text-emerald-700 dark:text-emerald-400';
            borderAccent = 'border-l-emerald-600';
            Icon = CheckCircle2;
          } else if (toast.type === 'error') {
            iconColor = 'text-rose-700 dark:text-rose-400';
            borderAccent = 'border-l-rose-600';
            Icon = AlertCircle;
          }

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-[10px] bg-white dark:bg-[#111310] text-[#181e15] dark:text-[#ffffff] border border-[rgba(24,30,21,0.14)] dark:border-[rgba(255,255,255,0.16)] border-l-4 ${borderAccent} shadow-md text-sm font-medium transition-all duration-200`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
                <span className="text-xs sm:text-sm font-medium">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="opacity-70 hover:opacity-100 transition-opacity duration-100 p-0.5 rounded-[5px] focus-visible:ring-2 focus-visible:ring-[#c190ff]"
                aria-label="Close notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

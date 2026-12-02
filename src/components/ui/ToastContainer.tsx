import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useGestio } from '../../context/GestioContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useGestio();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 flex flex-col gap-3 sm:max-w-md sm:w-[400px] pointer-events-none"
    >
      {toasts.map((toast) => {
        const isWarn = toast.variant === 'warning';
        const isInfo = toast.variant === 'info';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-modal-in bg-white rounded-2xl shadow-xl px-4.5 py-3.5 flex items-start gap-3 border ${
              isWarn
                ? 'border-[#FECACA]'
                : isInfo
                  ? 'border-[#CBE5E3]'
                  : 'border-[#A7F3D0]'
            }`}
          >
            {isWarn ? (
              <AlertCircle className="w-5 h-5 text-[#DC2626] mt-0.5 shrink-0" />
            ) : isInfo ? (
              <Info className="w-5 h-5 text-[#0D7377] mt-0.5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#059669] mt-0.5 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-semibold text-[#0F172A] leading-snug">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-sm text-[#475569] mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-[#94A3B8] hover:text-[#0F172A] p-1 rounded-lg cursor-pointer"
              aria-label="Fermer la notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

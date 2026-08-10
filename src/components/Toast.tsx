import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X, BellRing } from 'lucide-react';

interface ToastProps {
  message: string;
  title?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  title,
  type = 'info',
  onClose,
  duration = 5000,
}) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        onClose();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />,
    error: <XCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    warning: <BellRing className="w-5 h-5 text-amber-400 shrink-0 animate-bounce" />,
    info: <Info className="w-5 h-5 text-cyan-400 shrink-0" />,
  };

  const borders = {
    success: 'border-emerald-500/40 bg-[#0B0E11]/95 text-emerald-100 shadow-emerald-500/10',
    error: 'border-rose-500/40 bg-[#0B0E11]/95 text-rose-100 shadow-rose-500/10',
    warning: 'border-amber-500/50 bg-[#0B0E11]/95 text-amber-100 shadow-amber-500/15',
    info: 'border-cyan-500/40 bg-[#0B0E11]/95 text-cyan-100 shadow-cyan-500/10',
  };

  const progressColors = {
    success: 'bg-emerald-400',
    error: 'bg-rose-400',
    warning: 'bg-amber-400',
    info: 'bg-cyan-400',
  };

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 flex flex-col max-w-md w-full sm:w-96 rounded-xl border shadow-2xl backdrop-blur-xl overflow-hidden transition-all duration-300 animate-slide-up ${borders[type]}`}
    >
      <div className="flex items-start justify-between p-3.5 gap-3">
        <div className="flex items-start space-x-3">
          {icons[type]}
          <div className="space-y-0.5 font-mono">
            {title && <p className="text-xs font-bold text-white uppercase tracking-wider">{title}</p>}
            <p className="text-xs leading-snug">{message}</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Animated Timer Bar */}
      <div className="w-full bg-white/10 h-1">
        <div
          className={`h-full transition-all duration-75 ${progressColors[type]}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};


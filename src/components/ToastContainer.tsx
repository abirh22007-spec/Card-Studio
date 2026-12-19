import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-6 right-4 z-[90] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styles =
          toast.type === 'error'
            ? 'bg-red-50 border-red-200 text-red-900 dark:bg-red-950/95 dark:border-red-800 dark:text-red-100'
            : toast.type === 'info'
              ? 'bg-slate-900 border-slate-700 text-white dark:bg-slate-800 dark:border-slate-600'
              : 'bg-emerald-950 border-emerald-700 text-white dark:bg-emerald-900 dark:border-emerald-700';

        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
              ? Info
              : CheckCircle2;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg text-sm font-medium transition-all ${styles}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="opacity-70 hover:opacity-100 p-0.5 rounded-lg"
              aria-label="বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

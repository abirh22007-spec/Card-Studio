import { Download, FileJson, X } from 'lucide-react';
import { useState } from 'react';
import { CanvasSize } from '../../types/design';
import { toBanglaNumber } from '../../utils/bangla';
import { ExportFormat, ExportOptions } from '../../utils/export';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  size: CanvasSize;
  onExport: (options: ExportOptions) => Promise<void>;
  onSaveJson: () => void;
}

export function ExportModal({
  open,
  onClose,
  title,
  size,
  onExport,
  onSaveJson,
}: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('png');
  const [scale, setScale] = useState<1 | 2 | 3>(2);
  const [quality, setQuality] = useState(0.92);
  const [transparent, setTransparent] = useState(false);
  const [fileName, setFileName] = useState(title);
  const [exporting, setExporting] = useState(false);

  if (!open) return null;

  const outW = size.width * scale;
  const outH = size.height * scale;

  const handleConfirm = async () => {
    setExporting(true);
    try {
      await onExport({
        format,
        scale,
        quality,
        transparent: format === 'png' ? transparent : false,
        fileName: fileName || title,
      });
      onClose();
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
            ডিজাইন ডাউনলোড করুন
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* File Name */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
              ফাইলের নাম
            </label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F7A2E]/40"
            />
          </div>

          {/* Format selector */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
              ফরম্যাট নির্বাচন করুন
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['png', 'jpg', 'pdf'] as ExportFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`py-2.5 rounded-xl text-sm font-bold border uppercase transition-all ${
                    format === fmt
                      ? 'brand-gradient text-white border-transparent shadow-md'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Quality / Resolution scale */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-400">
                রেজোলিউশন (কোয়ালিটি স্কেল)
              </label>
              <span className="text-xs font-semibold text-[#0B5D1E] dark:text-emerald-400 tabular-nums">
                {toBanglaNumber(outW)} × {toBanglaNumber(outH)} px
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as (1 | 2 | 3)[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setScale(s)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    scale === s
                      ? 'bg-[#E8F5EC] border-[#0F7A2E] text-[#0B5D1E] dark:bg-emerald-950 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {toBanglaNumber(s)}x {s === 1 ? 'সাধারণ' : s === 2 ? 'এইচডি' : 'আল্ট্রা'}
                </button>
              ))}
            </div>
          </div>

          {format === 'png' && (
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 cursor-pointer">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                স্বচ্ছ ব্যাকগ্রাউন্ড (Transparent PNG)
              </span>
              <input
                type="checkbox"
                checked={transparent}
                onChange={(e) => setTransparent(e.target.checked)}
                className="w-4 h-4 accent-[#0B5D1E]"
              />
            </label>
          )}

          {format === 'jpg' && (
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                <span>JPG কোয়ালিটি</span>
                <span className="tabular-nums">{toBanglaNumber(Math.round(quality * 100))}%</span>
              </div>
              <input
                type="range"
                min={0.55}
                max={1}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full accent-[#0B5D1E]"
              />
            </div>
          )}

          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={exporting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full brand-gradient text-white text-sm font-bold shadow-lg hover:brightness-110 transition-all disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {exporting ? 'তৈরি হচ্ছে...' : `${format.toUpperCase()} ডাউনলোড করুন`}
            </button>

            <button
              type="button"
              onClick={onSaveJson}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <FileJson className="w-4 h-4" />
              পরে এডিট করতে প্রোজেক্ট (.json) সেভ করুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

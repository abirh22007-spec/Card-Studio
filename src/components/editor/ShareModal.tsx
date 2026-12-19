import { Check, Copy, Share2, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { shareViaWebShare } from '../../utils/export';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  getPreviewDataUrl: () => string;
}

export function ShareModal({ open, onClose, title, getPreviewDataUrl }: ShareModalProps) {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const shareUrl = window.location.href;
  const shareText = `${title} — কার্ড স্টুডিও বিডি দিয়ে তৈরি`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast('লিংক কপি হয়েছে', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('লিংক কপি করা যায়নি', 'error');
    }
  };

  const handleNativeShare = async () => {
    const dataUrl = getPreviewDataUrl();
    const res = await shareViaWebShare(title, dataUrl);
    if (res === 'unsupported') {
      showToast('আপনার ব্রাউজারে সরাসরি শেয়ার সমর্থিত নয়, লিংক কপি করুন', 'info');
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-white">শেয়ার করুন</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          <button
            type="button"
            onClick={handleNativeShare}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full brand-gradient text-white text-sm font-bold shadow-md hover:brightness-110"
          >
            <Share2 className="w-4 h-4" />
            মোবাইল / অ্যাপে শেয়ার করুন
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`}
              target="_blank"
              rel="noreferrer"
              className="py-2.5 rounded-xl bg-[#25D366]/12 text-[#128C7E] dark:text-emerald-300 text-center text-sm font-bold hover:bg-[#25D366]/20 transition-colors"
            >
              WhatsApp
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              className="py-2.5 rounded-xl bg-[#1877F2]/12 text-[#1877F2] dark:text-blue-300 text-center text-sm font-bold hover:bg-[#1877F2]/20 transition-colors"
            >
              Facebook
            </a>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'কপি হয়েছে' : 'কপি'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

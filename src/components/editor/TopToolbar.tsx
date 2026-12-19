import {
  ArrowLeft,
  Download,
  Maximize2,
  Redo2,
  Save,
  Share2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toBanglaNumber } from '../../utils/bangla';

interface TopToolbarProps {
  title: string;
  onTitleChange: (title: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onFitZoom: () => void;
  onSaveProject: () => void;
  onOpenShare: () => void;
  onOpenExport: () => void;
  isSaving: boolean;
}

export function TopToolbar({
  title,
  onTitleChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  zoom,
  onZoomChange,
  onFitZoom,
  onSaveProject,
  onOpenShare,
  onOpenExport,
  isSaving,
}: TopToolbarProps) {
  return (
    <header className="h-[58px] bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-2.5 md:px-4 flex items-center justify-between gap-2 shrink-0 z-30">
      {/* Left: Back & editable title */}
      <div className="flex items-center gap-2 min-w-0">
        <Link
          to="/"
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          title="হোমে ফিরে যান"
          aria-label="হোমে ফিরে যান"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          aria-label="প্রোজেক্টের নাম"
          className="min-w-0 w-32 sm:w-52 md:w-64 px-2.5 py-1.5 rounded-lg text-sm font-bold text-[#0F172A] dark:text-white bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-slate-50 dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F7A2E]/40 truncate"
        />
      </div>

      {/* Center: Undo/Redo & Zoom */}
      <div className="hidden md:flex items-center gap-1.5">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="আনডু (Ctrl+Z)"
          aria-label="আনডু"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="রিডু (Ctrl+Y)"
          aria-label="রিডু"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <span className="h-5 w-px bg-slate-200 dark:bg-slate-700 mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={() => onZoomChange(Math.max(0.2, +(zoom - 0.1).toFixed(2)))}
          title="ছোট করুন"
          aria-label="জুম আউট"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-xs font-bold tabular-nums w-12 text-center text-slate-600 dark:text-slate-300">
          {toBanglaNumber(Math.round(zoom * 100))}%
        </span>
        <button
          type="button"
          onClick={() => onZoomChange(Math.min(2, +(zoom + 0.1).toFixed(2)))}
          title="বড় করুন"
          aria-label="জুম ইন"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onFitZoom}
          title="ফিট স্ক্রিন"
          aria-label="ফিট স্ক্রিন"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right: Save, Share, Download */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="flex md:hidden items-center">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="আনডু"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-30"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="রিডু"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 disabled:opacity-30"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onSaveProject}
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          <Save className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isSaving ? 'সেভ হচ্ছে...' : 'সেভ'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenShare}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          aria-label="শেয়ার করুন"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">শেয়ার</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full brand-gradient text-white text-xs font-bold shadow-md hover:brightness-110 transition-all whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>ডাউনলোড</span>
        </button>
      </div>
    </header>
  );
}

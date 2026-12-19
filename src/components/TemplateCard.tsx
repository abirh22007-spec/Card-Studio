import { ArrowUpRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getCategoryLabel } from '../data/categories';
import { TemplateDef } from '../types/design';
import { formatBanglaCount } from '../utils/bangla';
import { TemplatePreview } from './TemplatePreview';

export function TemplateCard({ template }: { template: TemplateDef }) {
  const { isFavorite, toggleFavorite } = useApp();
  const liked = isFavorite(template.id);

  return (
    <article className="group animate-pop-in bg-white dark:bg-[#101C16] rounded-2xl border border-slate-200/80 dark:border-emerald-950 hover:border-[#0F6A44]/50 dark:hover:border-emerald-700 hover:shadow-[0_14px_30px_rgba(10,63,43,0.1)] hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col">
      <Link
        to={`/editor/${template.id}`}
        className="relative block aspect-square bg-[#F2F4F1] dark:bg-slate-900 overflow-hidden p-3 tap-pop"
      >
        <div className="w-full h-full rounded-xl overflow-hidden bg-white shadow-xs ring-1 ring-black/5">
          <TemplatePreview
            size={template.size}
            background={template.background}
            elements={template.elements}
            idPrefix={`card_${template.id}`}
          />
        </div>

        {/* Subtle hover quick-edit bar */}
        <div className="pointer-events-none absolute inset-x-5 bottom-5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <span className="w-full py-2 rounded-xl bg-[#0A3F2B]/92 backdrop-blur-xs text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg">
            এডিটরে খুলুন
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(template.id);
          }}
          aria-label={liked ? 'পছন্দ থেকে সরান' : 'পছন্দের তালিকায় রাখুন'}
          className={`tap-pop absolute top-5 right-5 w-8 h-8 rounded-xl flex items-center justify-center backdrop-blur-md transition-all shadow-sm ${
            liked
              ? 'bg-rose-500 text-white animate-heart-beat'
              : 'bg-white/90 text-slate-600 hover:text-rose-500 hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
        </button>
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span>{getCategoryLabel(template.category)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatBanglaCount(template.uses)} ব্যবহার</span>
          </p>
          <h3 className="mt-1 text-[15px] font-bold text-[#0F172A] dark:text-slate-100 leading-snug line-clamp-1 group-hover:text-[#0A3F2B] dark:group-hover:text-emerald-300 transition-colors">
            {template.title}
          </h3>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
          {template.creatorName}
        </span>
      </div>
    </article>
  );
}

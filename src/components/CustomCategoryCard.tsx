import { ArrowRight, PlusCircle, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategoryLabel } from '../data/categories';
import { CategoryId } from '../types/design';

export function CustomCategoryCard({ category }: { category: CategoryId }) {
  const isVideo = category === 'birthday-video';
  const label = category === 'all' ? 'যেকোনো ডিজাইন' : getCategoryLabel(category);
  const to =
    category === 'routine'
      ? '/exam-routine'
      : isVideo
        ? '/birthday-video'
        : `/editor?custom=1&category=${category}`;

  return (
    <Link
      to={to}
      className={`group tap-pop animate-pop-in rounded-2xl border-2 border-dashed hover:shadow-[0_14px_30px_rgba(10,63,43,0.12)] hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col justify-between p-5 min-h-[290px] ${
        isVideo
          ? 'bg-gradient-to-br from-[#FDF2F8] via-white to-[#EDE9FE]/70 dark:from-[#2B1020] dark:via-[#101C16] dark:to-[#1F1030] border-[#DB2777]/60 hover:border-[#DB2777]'
          : 'bg-gradient-to-br from-[#F0FDF4] via-white to-[#FEF3C7]/40 dark:from-[#0E2419] dark:via-[#101C16] dark:to-[#1C1B10] border-[#0F6A44]/50 dark:border-emerald-700/70 hover:border-[#0F6A44]'
      }`}
    >
      <div className="space-y-3">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold ${
            isVideo
              ? 'bg-[#DB2777] text-white'
              : 'bg-[#0A3F2B] text-amber-300'
          }`}
        >
          {isVideo ? 'অ্যানিমেটেড ভিডিও' : 'কাস্টম অপশন'}
        </span>
        <div
          className={`w-14 h-14 rounded-2xl text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-200 ${
            isVideo ? 'bg-gradient-to-br from-[#DB2777] to-[#7C3AED]' : 'brand-gradient'
          }`}
        >
          {isVideo ? <Video className="w-7 h-7" /> : <PlusCircle className="w-7 h-7" />}
        </div>
        <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-white leading-snug">
          {isVideo ? 'জন্মদিনের উইশ ভিডিও বানান' : `কাস্টম ${label} তৈরি করুন`}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {isVideo
            ? 'কনফেটি, ভাসমান বেলুন, প্রিয়জনের ছবি ও মিউজিকসহ ভিডিও তৈরি করে সরাসরি ডাউনলোড করুন।'
            : 'নিজের পছন্দমতো সাইজ, ছবি, ফন্ট, রঙ, স্টিকার ও QR কোড দিয়ে একদম নতুনভাবে সাজান।'}
        </p>
      </div>

      <span
        className={`mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold group-hover:translate-x-1 transition-transform ${
          isVideo
            ? 'text-[#BE185D] dark:text-pink-300'
            : 'text-[#0A3F2B] dark:text-emerald-300'
        }`}
      >
        {isVideo ? 'ভিডিও তৈরি করুন' : 'শুরু করুন'}
        <ArrowRight className="w-4 h-4" />
      </span>
    </Link>
  );
}

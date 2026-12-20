import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CategoryChipIcon } from '../components/CategoryChipIcon';
import { CustomCategoryCard } from '../components/CustomCategoryCard';
import { TemplateCard } from '../components/TemplateCard';
import { CATEGORIES } from '../data/categories';
import { TEMPLATES } from '../data/templates';
import { CategoryId } from '../types/design';
import { toBanglaNumber } from '../utils/bangla';

interface GalleryPageProps {
  mode: 'popular' | 'templates' | 'designs';
}

export function GalleryPage({ mode }: GalleryPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryId>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'newest'>(
    mode === 'popular' ? 'popular' : 'newest'
  );
  const [visibleCount, setVisibleCount] = useState(8);

  const heading =
    mode === 'popular'
      ? 'জনপ্রিয় ফ্রেমসমূহ'
      : mode === 'templates'
        ? 'টেমপ্লেট গ্যালারি'
        : 'সকল ডিজাইন';

  const subtitle =
    mode === 'popular'
      ? 'সবচেয়ে বেশি ব্যবহৃত ও পছন্দের ফটো ফ্রেমগুলো এক ক্লিকেই কাস্টমাইজ করুন।'
      : 'ক্যাটাগরি অনুযায়ী বেছে নিন এবং নিজের ছবি ও বাংলা লেখা দিয়ে সাজান।';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = TEMPLATES.filter((t) => {
      if (mode === 'popular' && !t.isPopular) return false;
      const catMatch =
        category === 'all' ||
        t.category === category ||
        (category === 'birthday-video' && t.category === 'birthday');
      const qMatch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.creatorName.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
    return [...list].sort((a, b) =>
      sortBy === 'popular' ? b.uses - a.uses : b.createdAt - a.createdAt
    );
  }, [category, mode, search, sortBy]);

  const displayed = filtered.slice(0, visibleCount);

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12 min-h-[70vh]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0F172A] dark:text-white">{heading}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="খুঁজুন..."
              className="pl-10 pr-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F7A2E]/40"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest')}
            className="px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            <option value="popular">জনপ্রিয়তা অনুযায়ী</option>
            <option value="newest">সর্বশেষ প্রকাশিত</option>
          </select>
        </div>
      </div>

      {/* Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                setVisibleCount(11);
              }}
              className={`tap-pop inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all ${
                active
                  ? 'brand-gradient text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0F7A2E]'
              }`}
            >
              <CategoryChipIcon name={cat.icon} className="w-4 h-4" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {displayed.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <CustomCategoryCard category={category} />
          <div className="sm:col-span-2 xl:col-span-3 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center flex items-center justify-center">
            <p className="font-bold text-slate-700 dark:text-slate-200">
              এই ফিল্টারে কোনো রেডি ডিজাইন পাওয়া যায়নি — বাম দিক থেকে কাস্টম তৈরি করুন!
            </p>
          </div>
        </div>
      ) : (
        <>
          <div
            key={`${category}_${sortBy}`}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            <CustomCategoryCard category={category} />
            {displayed.map((tpl) => (
              <TemplateCard key={tpl.id} template={tpl} />
            ))}
          </div>

          {filtered.length > visibleCount && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="tap-pop px-7 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-[#0B5D1E] dark:text-emerald-400 hover:border-[#0F7A2E]"
              >
                আরও দেখুন ({toBanglaNumber(filtered.length - visibleCount)}টি বাকি)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Download,
  ImagePlus,
  LayoutGrid,
  Newspaper,
  PenTool,
  Search,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CategoryChipIcon } from '../components/CategoryChipIcon';
import { CustomCategoryCard } from '../components/CustomCategoryCard';
import { TemplateCard } from '../components/TemplateCard';
import { TemplatePreview } from '../components/TemplatePreview';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/categories';
import { CREATORS, TEMPLATES } from '../data/templates';
import { CategoryId } from '../types/design';
import { formatBanglaCount, toBanglaNumber } from '../utils/bangla';
import { compressImage } from '../utils/image';

const FAQ_ITEMS = [
  {
    q: 'সরাসরি নিজের ছবি আপলোড করে কি কার্ড তৈরি করা যায়?',
    a: 'হ্যাঁ! হোম পেজের "ছবি আপলোড করুন" বাটন থেকে অথবা এডিটরে ড্র্যাগ-অ্যান্ড-ড্রপ ও Ctrl+V পেস্ট করে যেকোনো ছবি যোগ করে বৃত্ত, আর্চ বা রাউন্ডেড ফ্রেমে সাজাতে পারবেন।',
  },
  {
    q: 'বাংলা লেখা ডাউনলোড করার পর ভেঙে যাবে কি?',
    a: 'না, আমাদের ডাউনলোড সিস্টেম ক্যানভাস এক্সপোর্টের আগে সব বাংলা ফন্ট লোড নিশ্চিত করে, তাই PNG, JPG বা PDF প্রতিটি ফাইলে বাংলা লেখা নিখুঁত থাকে।',
  },
  {
    q: 'নিজের তৈরি ডিজাইন কি পরে আবার এডিট করা যাবে?',
    a: 'হ্যাঁ, এডিটরে অটো-সেভ চালু থাকে। এছাড়াও "সেভ" বাটনে ক্লিক করে সংরক্ষণ এবং প্রোজেক্ট (.json) হিসেবে ডাউনলোড করে যেকোনো সময় পুনরায় এডিট করা যাবে।',
  },
  {
    q: 'লগইন করলে কী সুবিধা পাওয়া যাবে?',
    a: 'লগইন করে আপনার অ্যাকাউন্ট প্রোফাইল, পছন্দের টেমপ্লেট তালিকা এবং সংরক্ষিত ডিজাইনগুলো সহজে এক জায়গায় ম্যানেজ করতে পারবেন।',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const heroUploadRef = useRef<HTMLInputElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'newest'>('popular');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [uploading, setUploading] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(11);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = TEMPLATES.filter((t) => {
      const catMatch =
        activeCategory === 'all' ||
        t.category === activeCategory ||
        (activeCategory === 'birthday-video' && t.category === 'birthday');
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
  }, [activeCategory, searchQuery, sortBy]);

  const handleInstantPhoto = async (file: File) => {
    setUploading(true);
    try {
      const res = await compressImage(file, 1400, 0.86);
      sessionStorage.setItem(
        'csbd_pending_upload',
        JSON.stringify({ src: res.src, name: file.name })
      );
      navigate('/editor');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি', 'error');
    } finally {
      setUploading(false);
    }
  };

  const quickTools = [
    {
      title: 'শুভেচ্ছা কার্ড',
      desc: 'জন্মদিন, ঈদ, বিবাহবার্ষিকী ও ভালোবাসা',
      to: '/editor/birthday-pink-joy',
      previewId: 'birthday-pink-joy',
      icon: PenTool,
    },
    {
      title: 'ফটো ফ্রেম',
      desc: 'আর্চ, বৃত্ত ও রাউন্ডেড ফ্রেমে ছবি',
      to: '/editor/eid-mubarak-arch',
      previewId: 'eid-mubarak-arch',
      icon: ImagePlus,
    },
    {
      title: 'নিউজ কার্ড',
      desc: 'ব্রেকিং নিউজ, টিভি ব্যানার ও টিকার',
      to: '/news-card',
      previewId: 'breaking-news-tv',
      icon: Newspaper,
    },
    {
      title: 'পরীক্ষার রুটিন',
      desc: 'স্কুল ও কলেজের A4 বাংলা রুটিন',
      to: '/exam-routine',
      previewId: 'exam-routine-starter',
      icon: CalendarDays,
    },
  ];

  return (
    <div className="min-h-screen">
      {/* FRESH DARK EMERALD EDITORIAL STUDIO HERO (distinct from screenshot) */}
      <section className="studio-hero-bg text-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-12 md:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Headline & Instant Upload CTA */}
          <div className="lg:col-span-6 space-y-7 animate-fade-up">
            <p className="text-amber-300 text-sm font-bold tracking-[0.04em]">
              বাংলা ডিজাইন ও ফটো ফ্রেম স্টুডিও
            </p>

            <h1 className="text-[clamp(2.15rem,4.1vw,3.45rem)] font-extrabold leading-[1.32] tracking-[0.015em] text-white [text-wrap:balance]">
              আপনার ছবি ও বাংলা লেখায় তৈরি করুন{' '}
              <span className="text-amber-400">অনন্য ডিজাইন</span>
            </h1>

            <p className="text-emerald-100/90 text-base md:text-lg max-w-xl leading-[1.75] tracking-[0.01em]">
              কোনো জটিল সফটওয়্যার ছাড়াই শুভেচ্ছা কার্ড, ফটো ফ্রেম, পোস্টার, নিউজ কার্ড ও পরীক্ষার
              রুটিন বানান এবং উচ্চ মানে ডাউনলোড করুন।
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                disabled={uploading}
                onClick={() => heroUploadRef.current?.click()}
                className="tap-pop inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-400 text-slate-950 text-sm sm:text-base font-extrabold shadow-lg hover:bg-amber-300 transition-colors whitespace-nowrap disabled:opacity-70"
              >
                <Upload className="w-4 h-4" />
                {uploading ? 'প্রসেস হচ্ছে...' : 'ছবি আপলোড করুন'}
              </button>
              <input
                ref={heroUploadRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleInstantPhoto(file);
                  e.target.value = '';
                }}
              />

              <button
                type="button"
                onClick={() => navigate('/editor?custom=1&category=all')}
                className="tap-pop inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm sm:text-base font-bold transition-colors whitespace-nowrap"
              >
                কাস্টম ক্যানভাস
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Quick-Create Studio Tool Dock (2x2 clean cards) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickTools.map((tool) => {
              const Icon = tool.icon;
              const tpl = TEMPLATES.find((t) => t.id === tool.previewId);
              return (
                <Link
                  key={tool.title}
                  to={tool.to}
                  className="tap-pop animate-pop-in group bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex items-center gap-4 transition-all hover:-translate-y-0.5"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-white shrink-0 shadow-md">
                    {tpl ? (
                      <TemplatePreview
                        size={tpl.size}
                        background={tpl.background}
                        elements={tpl.elements}
                        idPrefix={`dock_${tool.previewId}`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#0A3F2B]">
                        <Icon className="w-7 h-7" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-extrabold text-white flex items-center gap-1.5">
                      <span className="truncate">{tool.title}</span>
                      <ArrowRight className="w-4 h-4 text-amber-300 opacity-70 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </h2>
                    <p className="text-xs text-emerald-100/80 mt-1 leading-snug">{tool.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* MODERN LEFT-ALIGNED DISCOVERY TOOLBAR & CATEGORY TABS */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-6 pt-10 pb-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#0F172A] dark:text-white">
              {activeCategory === 'all'
                ? 'সব রেডি টেমপ্লেট'
                : `${CATEGORIES.find((c) => c.id === activeCategory)?.label} ডিজাইনসমূহ`}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              মোট {toBanglaNumber(filteredTemplates.length)}টি কাস্টমাইজযোগ্য টেমপ্লেট
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-none min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="টেমপ্লেট খুঁজুন..."
                className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101C16] text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F6A44]/35"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101C16] text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              <option value="popular">জনপ্রিয়</option>
              <option value="newest">সর্বশেষ</option>
            </select>
          </div>
        </div>

        {/* Clean Segmented Rectangular Category Tabs */}
        <div className="mt-5 flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setVisibleLimit(11);
                }}
                className={`tap-pop inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold tracking-[0.01em] whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'bg-[#0A3F2B] text-white shadow-sm'
                    : 'bg-white dark:bg-[#101C16] border border-slate-200 dark:border-emerald-950 text-slate-700 dark:text-slate-200 hover:border-[#0F6A44]'
                }`}
              >
                <CategoryChipIcon name={cat.icon} className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TEMPLATE GRID */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-6 pb-14">
        {filteredTemplates.length === 0 ? (
          <div className="bg-white dark:bg-[#101C16] rounded-2xl border border-slate-200 dark:border-emerald-950 p-12 text-center animate-pop-in">
            <LayoutGrid className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">
              কোনো টেমপ্লেট পাওয়া যায়নি
            </h3>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              অন্য শব্দ লিখে খুঁজুন অথবা খালি ক্যানভাস থেকে শুরু করুন।
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="tap-pop px-6 py-2.5 rounded-xl brand-gradient text-white text-sm font-bold"
              >
                সব দেখুন
              </button>
              <Link
                to={`/editor?custom=1&category=${activeCategory}`}
                className="tap-pop px-6 py-2.5 rounded-xl border border-[#0F6A44] text-[#0A3F2B] dark:text-emerald-300 text-sm font-bold"
              >
                কাস্টম তৈরি করুন
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div
              key={`${activeCategory}_${sortBy}`}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            >
              <CustomCategoryCard category={activeCategory} />
              {filteredTemplates.slice(0, visibleLimit).map((tpl) => (
                <TemplateCard key={tpl.id} template={tpl} />
              ))}
            </div>

            {filteredTemplates.length > visibleLimit && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + 12)}
                  className="tap-pop px-8 py-3 rounded-xl bg-white dark:bg-[#101C16] border border-slate-200 dark:border-emerald-950 text-sm font-bold text-[#0A3F2B] dark:text-emerald-300 hover:border-[#0F6A44] shadow-xs"
                >
                  আরও দেখুন ({toBanglaNumber(filteredTemplates.length - visibleLimit)}টি বাকি)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* HOW IT WORKS - COMPACT HORIZONTAL STUDIO STRIP */}
      <section className="bg-white dark:bg-[#0D1813] border-y border-slate-200/80 dark:border-emerald-950 py-14">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-[#0F172A] dark:text-white">
                কীভাবে কাজ করে
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                তিনটি সহজ ধাপে নিজের পেশাদার ডিজাইন প্রস্তুত করুন
              </p>
            </div>
            <Link
              to="/editor"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A3F2B] dark:text-emerald-300 hover:underline"
            >
              এখনই এডিটর খুলুন
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                num: '01',
                title: 'টেমপ্লেট বা ছবি নির্বাচন',
                desc: 'গ্যালারি থেকে রেডি ডিজাইন বাছুন অথবা সরাসরি নিজের ছবি ড্র্যাগ-ড্রপ করে শুরু করুন।',
                icon: LayoutGrid,
              },
              {
                num: '02',
                title: 'বাংলা ফন্ট ও ইফেক্ট',
                desc: 'ক্রপ, ফ্লিপ, ফিল্টার প্রিসেট, স্টিকার, QR কোড ও কাস্টম .ttf ফন্ট দিয়ে সাজান।',
                icon: SlidersHorizontal,
              },
              {
                num: '03',
                title: 'ডাউনলোড ও শেয়ার',
                desc: 'PNG (স্বচ্ছসহ), JPG, PDF অথবা .json প্রোজেক্ট আকারে সেভ ও শেয়ার করুন।',
                icon: Download,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.num}
                  className="p-6 rounded-2xl bg-[#F7F8F5] dark:bg-[#101C16] border border-slate-200/70 dark:border-emerald-950 flex gap-4"
                >
                  <div className="w-11 h-11 rounded-xl brand-gradient text-white flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                      ধাপ {toBanglaNumber(item.num)}
                    </p>
                    <h3 className="text-base font-extrabold text-[#0F172A] dark:text-white mt-0.5">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CREATORS */}
      <section className="max-w-[1280px] mx-auto px-4 md:px-6 py-12">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-[#0F172A] dark:text-white">
            ক্রিয়েটর প্রোফাইল
          </h2>
          <Link
            to="/creators"
            className="text-sm font-bold text-[#0A3F2B] dark:text-emerald-300 hover:underline"
          >
            সবাইকে দেখুন
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CREATORS.map((creator) => (
            <Link
              key={creator.id}
              to={`/creators?id=${creator.id}`}
              className="bg-white dark:bg-[#101C16] rounded-2xl p-5 border border-slate-200/80 dark:border-emerald-950 hover:border-[#0F6A44] transition-all flex items-center gap-3.5"
            >
              <div
                className="w-11 h-11 rounded-xl text-white font-extrabold flex items-center justify-center shrink-0"
                style={{ backgroundColor: creator.accent }}
              >
                {creator.initials}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-white truncate">
                  {creator.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {creator.city} · {formatBanglaCount(creator.downloads)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-[860px] mx-auto px-4 md:px-6 py-10 pb-16">
        <h2 className="text-2xl md:text-3xl font-extrabold text-center text-[#0F172A] dark:text-white mb-7">
          সাধারণ প্রশ্নোত্তর
        </h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-[#101C16] rounded-2xl border border-slate-200 dark:border-emerald-950 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="tap-pop w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-bold text-[#0F172A] dark:text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed animate-accordion">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

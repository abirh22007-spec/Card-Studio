import { ArrowRight, LogOut, Palette, Type, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CustomCategoryCard } from '../components/CustomCategoryCard';
import { TemplateCard } from '../components/TemplateCard';
import { useApp } from '../context/AppContext';
import { GRADIENT_SWATCHES, STICKERS } from '../data/stickers';
import { CREATORS, TEMPLATES } from '../data/templates';
import { BUILT_IN_FONTS, formatBanglaCount, toBanglaNumber } from '../utils/bangla';

export function NewsCardLauncherPage() {
  const newsTemplates = TEMPLATES.filter((t) => t.category === 'news' || t.category === 'poster');
  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12 min-h-[70vh]">
      <div className="rounded-3xl bg-gradient-to-br from-[#7F1D1D] to-[#0F172A] text-white p-7 md:p-10 mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">
            নতুন ফিচার
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold">নিউজ কার্ড স্টুডিও</h1>
          <p className="text-slate-200 text-sm md:text-base">
            ব্রেকিং নিউজ, পোর্টাল লোগো, শিরোনাম ও টিকার বার সহ নিউজ কার্ড টেমপ্লেট সরাসরি এডিটরে খুলুন
            এবং ডাউনলোড করুন।
          </p>
        </div>
        <Link
          to="/editor/breaking-news-tv"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-400 text-slate-950 font-extrabold text-sm hover:bg-amber-300 shrink-0"
        >
          ব্রেকিং নিউজ বানান
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        <CustomCategoryCard category="news" />
        {newsTemplates.map((tpl) => (
          <TemplateCard key={tpl.id} template={tpl} />
        ))}
      </div>
    </div>
  );
}

export function ExamRoutineLauncherPage() {
  const routineTemplates = TEMPLATES.filter((t) => t.category === 'routine');
  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12 min-h-[70vh]">
      <div className="rounded-3xl brand-gradient text-white p-7 md:p-10 mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl md:text-4xl font-extrabold">পরীক্ষার রুটিন মেকার</h1>
          <p className="text-emerald-50 text-sm md:text-base">
            স্কুল, কলেজ ও মাদ্রাসার জন্য বাংলা সংখ্যা ও বারসহ পরিষ্কার A4 রুটিন তৈরি ও PDF ডাউনলোড করুন।
          </p>
        </div>
        <Link
          to="/editor/exam-routine-starter"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#0B5D1E] font-extrabold text-sm hover:bg-emerald-50 shrink-0"
        >
          রুটিন তৈরি শুরু করুন
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {routineTemplates.map((tpl) => (
          <TemplateCard key={tpl.id} template={tpl} />
        ))}
      </div>
    </div>
  );
}

export function ResourceHubPage() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12 space-y-12 min-h-[70vh]">
      <div>
        <h1 className="text-3xl font-extrabold text-[#0F172A] dark:text-white">রিসোর্স হাব</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          ফ্রি বাংলা ফন্ট, রেডি স্টিকার এবং গ্রেডিয়েন্ট ব্যাকগ্রাউন্ডের সংগ্রহ
        </p>
      </div>

      {/* Fonts */}
      <section>
        <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-white flex items-center gap-2 mb-4">
          <Type className="w-5 h-5 text-[#0B5D1E]" />
          ফ্রি বাংলা ও ইংরেজি ফন্ট সংগ্রহ ({toBanglaNumber(BUILT_IN_FONTS.length)}টি)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BUILT_IN_FONTS.map((font) => (
            <div
              key={font.id}
              className="tap-pop animate-pop-in bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-[#0F6A44] flex flex-col justify-between gap-3"
            >
              <div>
                <p className="text-xs font-bold text-slate-500">{font.name}</p>
                <p
                  className="text-2xl mt-2 text-[#0F172A] dark:text-white"
                  style={{ fontFamily: `"${font.family}", sans-serif` }}
                >
                  {font.sample}
                </p>
              </div>
              <Link
                to="/editor"
                className="text-xs font-bold text-[#0B5D1E] dark:text-emerald-400 hover:underline"
              >
                এডিটরে ব্যবহার করুন →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Stickers */}
      <section>
        <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-white mb-4">
          ভেক্টর স্টিকার প্যাক
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {STICKERS.map((sticker) => (
            <Link
              key={sticker.id}
              to="/editor"
              className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 hover:border-[#0F7A2E] flex flex-col items-center gap-2"
            >
              <img src={sticker.dataUrl} alt={sticker.label} className="w-16 h-16 object-contain" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 text-center">
                {sticker.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Gradients */}
      <section>
        <h2 className="text-xl font-extrabold text-[#0F172A] dark:text-white flex items-center gap-2 mb-4">
          <Palette className="w-5 h-5 text-[#0B5D1E]" />
          জনপ্রিয় ব্যাকগ্রাউন্ড গ্রেডিয়েন্ট
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {GRADIENT_SWATCHES.map((g) => (
            <Link
              key={g.label}
              to="/editor"
              className="h-24 rounded-2xl p-4 flex items-end text-white font-bold text-sm shadow-sm hover:scale-[1.02] transition-transform"
              style={{ background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})` }}
            >
              {g.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export function CreatorsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCreatorId = searchParams.get('id');
  const displayedTemplates = activeCreatorId
    ? TEMPLATES.filter((t) => t.creatorId === activeCreatorId)
    : TEMPLATES;

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12 min-h-[70vh]">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-[#0F172A] dark:text-white">ক্রিয়েটর প্রোফাইল</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          আমাদের ডিজাইনারদের তৈরি সকল টেমপ্লেট দেখুন ও ব্যবহার করুন
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {CREATORS.map((c) => {
          const active = activeCreatorId === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSearchParams(active ? {} : { id: c.id })}
              className={`text-left rounded-2xl p-5 border transition-all ${
                active
                  ? 'bg-[#E8F5EC] border-[#0F7A2E] dark:bg-emerald-950'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-[#0F7A2E]'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <span
                  className="w-11 h-11 rounded-2xl text-white font-extrabold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: c.accent }}
                >
                  {c.initials}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-[#0F172A] dark:text-white truncate">{c.name}</p>
                  <p className="text-xs text-slate-500">
                    {c.city} · {formatBanglaCount(c.downloads)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{c.role}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {displayedTemplates.map((tpl) => (
          <TemplateCard key={tpl.id} template={tpl} />
        ))}
      </div>
    </div>
  );
}

export function LoginPage() {
  const { user, signInWithGoogle, signInWithEmail, registerWithEmail, logout, favorites } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 min-h-[70vh]">
        <div className="bg-white dark:bg-[#101C16] rounded-3xl p-8 border border-slate-200 dark:border-emerald-950 shadow-sm text-center space-y-5">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-full object-cover mx-auto ring-4 ring-emerald-100 dark:ring-emerald-900"
            />
          ) : (
            <div className="w-20 h-20 rounded-full brand-gradient text-white text-3xl font-extrabold flex items-center justify-center mx-auto">
              {user.avatarInitials}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F172A] dark:text-white">{user.name}</h1>
            <p className="text-sm text-slate-500 mt-1">{user.email}</p>
            <p className="text-xs font-bold text-[#0F6A44] dark:text-emerald-400 mt-2">
              ক্লাউড ডাটাবেসে সংযুক্ত · পছন্দসমূহ সিঙ্ক হচ্ছে
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2 flex-wrap">
            <Link
              to="/my-designs"
              className="px-5 py-2.5 rounded-xl bg-[#E8F3EE] dark:bg-emerald-950 text-[#0A3F2B] dark:text-emerald-300 text-sm font-bold"
            >
              আমার ডিজাইন
            </Link>
            <Link
              to="/my-designs"
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200"
            >
              পছন্দসমূহ ({favorites.length})
            </Link>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 text-sm font-bold text-red-600 hover:underline pt-2"
          >
            <LogOut className="w-4 h-4" />
            লগআউট করুন
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (mode === 'register') {
      if (name.trim().length < 2) {
        setFormError('অনুগ্রহ করে আপনার পুরো নাম লিখুন।');
        return;
      }
      if (password.length < 6) {
        setFormError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('দুটি পাসওয়ার্ড এক নয়। আবার মিলিয়ে দেখুন।');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await registerWithEmail(name, email, password);
      } else {
        await signInWithEmail(email, password);
      }
    } catch {
      // Friendly toast already displayed by AppContext
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setFormError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch {
      // Toast already handled
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 min-h-[70vh]">
      <div className="bg-white dark:bg-[#101C16] rounded-3xl p-7 md:p-8 border border-slate-200 dark:border-emerald-950 shadow-sm space-y-5">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-2xl brand-gradient text-white flex items-center justify-center mx-auto mb-3">
            <User className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0F172A] dark:text-white">
            {mode === 'login' ? 'অ্যাকাউন্টে লগইন' : 'নতুন অ্যাকাউন্ট তৈরি'}
          </h1>
          <p className="text-xs text-slate-500">
            Firebase ক্লাউড ডাটাবেসে নিরাপদে আপনার প্রোফাইল ও পছন্দসমূহ সংরক্ষিত থাকবে
          </p>
        </div>

        {/* Google One-Click Login (configured automatically!) */}
        <button
          type="button"
          disabled={submitting}
          onClick={() => void handleGoogle()}
          className="w-full py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2.5 shadow-xs transition-colors disabled:opacity-60"
        >
          <span className="w-5 h-5 rounded-full bg-slate-100 text-[#0A3F2B] font-extrabold text-xs flex items-center justify-center">
            G
          </span>
          Google দিয়ে চালিয়ে যান
        </button>

        <div className="relative text-center">
          <div className="absolute inset-x-0 top-1/2 h-px bg-slate-200 dark:bg-slate-800" />
          <span className="relative bg-white dark:bg-[#101C16] px-3 text-xs text-slate-400">
            অথবা ইমেইল ব্যবহার করুন
          </span>
        </div>

        {/* Login / Registration Mode Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setFormError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-white dark:bg-slate-900 text-[#0A3F2B] dark:text-emerald-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            লগইন
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setFormError('');
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-all ${
              mode === 'register'
                ? 'bg-white dark:bg-slate-900 text-[#0A3F2B] dark:text-emerald-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            রেজিস্ট্রেশন
          </button>
        </div>

        {formError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs font-semibold text-red-700 dark:text-red-300">
            {formError}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                আপনার নাম
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="যেমন: আবির হাসান"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              ইমেইল
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              পাসওয়ার্ড
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="কমপক্ষে ৬ অক্ষর"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                পাসওয়ার্ড নিশ্চিত করুন
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="আবার পাসওয়ার্ড লিখুন"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl brand-gradient text-white font-bold text-sm shadow-md hover:brightness-110 disabled:opacity-60"
          >
            {submitting
              ? 'অপেক্ষা করুন...'
              : mode === 'login'
                ? 'লগইন করুন'
                : 'অ্যাকাউন্ট তৈরি করুন'}
          </button>
        </form>
      </div>
    </div>
  );
}

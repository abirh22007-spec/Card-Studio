import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800 pb-20 md:pb-0">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <Logo />
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
            বাংলায় শুভেচ্ছা কার্ড, ফটো ফ্রেম, পোস্টার, নিউজ কার্ড এবং পরীক্ষার রুটিন তৈরির সহজ ও দ্রুত
            অনলাইন ডিজাইন স্টুডিও। কোনো সফটওয়্যার ছাড়াই মোবাইল বা কম্পিউটার থেকে তৈরি করুন ও ডাউনলোড
            করুন।
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-[#0F172A] dark:text-white mb-3">দ্রুত লিংক</h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li>
              <Link to="/popular" className="hover:text-[#0B5D1E] dark:hover:text-emerald-400">
                জনপ্রিয় ফ্রেম
              </Link>
            </li>
            <li>
              <Link to="/templates" className="hover:text-[#0B5D1E] dark:hover:text-emerald-400">
                টেমপ্লেট গ্যালারি
              </Link>
            </li>
            <li>
              <Link to="/designs" className="hover:text-[#0B5D1E] dark:hover:text-emerald-400">
                সকল ডিজাইন
              </Link>
            </li>
            <li>
              <Link to="/my-designs" className="hover:text-[#0B5D1E] dark:hover:text-emerald-400">
                আমার ডিজাইন
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-[#0F172A] dark:text-white mb-3">স্টুডিও টুলস</h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li>
              <Link to="/editor" className="hover:text-[#0B5D1E] dark:hover:text-emerald-400">
                কাস্টম এডিটর
              </Link>
            </li>
            <li>
              <Link to="/news-card" className="hover:text-[#0B5D1E] dark:hover:text-emerald-400">
                নিউজ কার্ড মেকার
              </Link>
            </li>
            <li>
              <Link to="/exam-routine" className="hover:text-[#0B5D1E] dark:hover:text-emerald-400">
                পরীক্ষার রুটিন মেকার
              </Link>
            </li>
            <li>
              <Link to="/resources" className="hover:text-[#0B5D1E] dark:hover:text-emerald-400">
                রিসোর্স হাব
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 dark:border-slate-800 py-5 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
        © ২০২৬ কার্ড স্টুডিও বিডি — সর্বস্বত্ব সংরক্ষিত।
      </div>
    </footer>
  );
}

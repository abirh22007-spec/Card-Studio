import {
  FolderOpen,
  Home,
  LayoutGrid,
  LogIn,
  Menu,
  Moon,
  Newspaper,
  PenTool,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Logo } from './Logo';

const NAV_ITEMS = [
  { to: '/', label: 'হোম' },
  { to: '/templates', label: 'টেমপ্লেট' },
  { to: '/news-card', label: 'নিউজ কার্ড' },
  { to: '/exam-routine', label: 'রুটিন' },
  { to: '/birthday-video', label: 'উইশ ভিডিও' },
  { to: '/resources', label: 'রিসোর্স' },
];

export function Navbar() {
  const { theme, toggleTheme, user } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#0D1813]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-emerald-950/80 shadow-[0_1px_12px_rgba(10,63,43,0.04)]">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 h-[76px] flex items-center justify-between gap-8">
          <Link
            to="/"
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6A44] rounded-xl py-1"
          >
            <Logo />
          </Link>

          <nav className="hidden lg:flex items-center gap-2 xl:gap-3" aria-label="প্রধান মেনু">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative tap-pop text-[15px] font-semibold tracking-[0.015em] whitespace-nowrap shrink-0 px-3.5 py-2 rounded-xl transition-all ${
                    isActive
                      ? 'text-[#0A3F2B] dark:text-emerald-300 bg-[#E8F3EE]/80 dark:bg-emerald-950/80'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#0A3F2B] dark:hover:text-emerald-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute inset-x-3 bottom-1 h-[2.5px] rounded-full bg-amber-500 animate-tab-indicator" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/my-designs"
              className="hidden xl:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-bold tracking-[0.01em] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap tap-pop"
            >
              <FolderOpen className="w-4 h-4" />
              আমার ডিজাইন
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'লাইট মোড চালু করুন' : 'ডার্ক মোড চালু করুন'}
              className="tap-pop w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/login"
              className="tap-pop hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-xl brand-gradient text-white text-[14px] font-bold tracking-[0.015em] hover:brightness-110 shadow-sm transition-all whitespace-nowrap shrink-0"
            >
              {user ? <User className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              <span>{user ? user.name.split(' ')[0] : 'লগইন'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="মেনু খুলুন"
              className="tap-pop lg:hidden w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute right-0 top-0 bottom-0 w-72 max-w-[85vw] bg-white dark:bg-slate-900 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 h-[64px] border-b border-slate-100 dark:border-slate-800">
              <Logo compact />
              <span className="font-bold text-[#0A3F2B] dark:text-emerald-300">মেনু</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                aria-label="মেনু বন্ধ করুন"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-semibold transition-colors ${
                    location.pathname === item.to
                      ? 'bg-[#E8F3EE] text-[#0A3F2B] dark:bg-emerald-950 dark:text-emerald-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              ))}
              <Link
                to="/designs"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span>সকল ডিজাইন</span>
              </Link>
              <Link
                to="/creators"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span>ক্রিয়েটর</span>
              </Link>
              <Link
                to="/my-designs"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span>আমার ডিজাইন</span>
              </Link>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <Link
                to="/editor"
                onClick={() => setDrawerOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl brand-gradient text-white text-sm font-bold shadow-md"
              >
                <PenTool className="w-4 h-4" />
                নতুন ডিজাইন তৈরি করুন
              </Link>
              <Link
                to="/login"
                onClick={() => setDrawerOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold"
              >
                {user ? <User className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                {user ? `${user.name} (প্রোফাইল)` : 'লগইন / রেজিস্ট্রেশন'}
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 dark:bg-[#0D1813]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center px-1"
        aria-label="মোবাইল ন্যাভিগেশন"
      >
        {[
          { to: '/', label: 'হোম', icon: Home },
          { to: '/templates', label: 'টেমপ্লেট', icon: LayoutGrid },
          { to: '/editor', label: 'তৈরি করুন', icon: PenTool, primary: true },
          { to: '/news-card', label: 'নিউজ', icon: Newspaper },
          { to: '/my-designs', label: 'সংরক্ষিত', icon: FolderOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = tab.to === '/' ? location.pathname === '/' : location.pathname.startsWith(tab.to);
          if (tab.primary) {
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className="flex flex-col items-center justify-center gap-0.5 -mt-4"
              >
                <span className="w-11 h-11 rounded-2xl brand-gradient text-white shadow-lg flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-bold text-[#0A3F2B] dark:text-emerald-300">
                  {tab.label}
                </span>
              </Link>
            );
          }
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`flex flex-col items-center justify-center gap-1 py-1 ${
                active ? 'text-[#0A3F2B] dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium whitespace-nowrap">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

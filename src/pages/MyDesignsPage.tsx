import { Copy, Edit3, FileJson, FolderOpen, Heart, PenTool, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TemplateCard } from '../components/TemplateCard';
import { TemplatePreview } from '../components/TemplatePreview';
import { useApp } from '../context/AppContext';
import { TEMPLATES } from '../data/templates';
import { deleteCloudDesignMeta, syncCloudDesignMeta } from '../firebase/service';
import { DesignDocument } from '../types/design';
import { formatBanglaDate, toBanglaNumber } from '../utils/bangla';
import { parseProjectJsonFile } from '../utils/export';
import {
  designRepository,
  duplicateProject,
  renameProject,
} from '../utils/storage';

export function MyDesignsPage() {
  const navigate = useNavigate();
  const { favorites, showToast, user } = useApp();
  const [projects, setProjects] = useState<DesignDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'saved' | 'favorites'>('saved');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const importRef = useRef<HTMLInputElement | null>(null);

  const loadList = async () => {
    setLoading(true);
    const list = await designRepository.listProjects();
    setProjects(list);
    setLoading(false);
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleDelete = async (id: string) => {
    await designRepository.deleteProject(id);
    if (user) {
      void deleteCloudDesignMeta(user.id, id).catch(() => {
        // ignore offline cloud sync error
      });
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
    showToast('ডিজাইনটি মুছে ফেলা হয়েছে', 'info');
  };

  const handleDuplicate = async (id: string) => {
    const copy = await duplicateProject(id);
    if (copy) {
      if (user) {
        void syncCloudDesignMeta(user.id, copy).catch(() => {
          // ignore offline cloud sync error
        });
      }
      setProjects((prev) => [copy, ...prev]);
      showToast('ডিজাইনের একটি কপি তৈরি হয়েছে', 'success');
    }
  };

  const handleRenameSubmit = async (id: string) => {
    const updated = await renameProject(id, renameValue);
    if (updated) {
      if (user) {
        void syncCloudDesignMeta(user.id, updated).catch(() => {
          // ignore offline cloud sync error
        });
      }
      setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
      showToast('নাম পরিবর্তন হয়েছে', 'success');
    }
    setRenamingId(null);
  };

  const handleImportJson = async (file: File) => {
    try {
      const doc = await parseProjectJsonFile(file);
      const saved = await designRepository.saveProject(doc);
      if (user) {
        void syncCloudDesignMeta(user.id, saved).catch(() => {
          // ignore offline cloud sync error
        });
      }
      showToast('প্রোজেক্ট ইমপোর্ট হয়েছে', 'success');
      navigate(`/editor?project=${saved.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'ফাইল পড়া যায়নি', 'error');
    }
  };

  const favTemplates = TEMPLATES.filter((t) => favorites.includes(t.id));

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 md:py-12 min-h-[70vh]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0F172A] dark:text-white">আমার ডিজাইন</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            সংরক্ষিত প্রোজেক্টসমূহ এবং আপনার পছন্দের টেমপ্লেট তালিকা
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#0F7A2E]"
          >
            <FileJson className="w-4 h-4" />
            JSON ইমপোর্ট
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImportJson(file);
              e.target.value = '';
            }}
          />
          <Link
            to="/editor"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full brand-gradient text-white text-xs font-bold shadow-md"
          >
            <PenTool className="w-4 h-4" />
            নতুন ডিজাইন
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex p-1 rounded-full bg-slate-200/70 dark:bg-slate-800 mb-7">
        <button
          type="button"
          onClick={() => setTab('saved')}
          className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-all ${
            tab === 'saved'
              ? 'bg-white dark:bg-slate-900 text-[#0B5D1E] dark:text-emerald-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          সংরক্ষিত ({toBanglaNumber(projects.length)})
        </button>
        <button
          type="button"
          onClick={() => setTab('favorites')}
          className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-all ${
            tab === 'favorites'
              ? 'bg-white dark:bg-slate-900 text-[#0B5D1E] dark:text-emerald-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Heart className="w-4 h-4" />
          পছন্দের তালিকা ({toBanglaNumber(favTemplates.length)})
        </button>
      </div>

      {tab === 'favorites' ? (
        favTemplates.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center">
            <Heart className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="font-bold text-slate-700 dark:text-slate-200">
              পছন্দের তালিকায় এখনো কোনো টেমপ্লেট নেই
            </p>
            <Link
              to="/templates"
              className="mt-4 inline-block px-6 py-2.5 rounded-full brand-gradient text-white text-sm font-bold"
            >
              টেমপ্লেট দেখুন
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favTemplates.map((tpl) => (
              <TemplateCard key={tpl.id} template={tpl} />
            ))}
          </div>
        )
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="aspect-square rounded-2xl bg-slate-200/70 dark:bg-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <FolderOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">
            কোনো সংরক্ষিত ডিজাইন নেই
          </h3>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            এডিটরে গিয়ে কোনো কার্ড তৈরি করে "সেভ" বাটনে ক্লিক করুন।
          </p>
          <Link
            to="/editor"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full brand-gradient text-white text-sm font-bold"
          >
            প্রথম ডিজাইন তৈরি করুন
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col"
            >
              <Link
                to={`/editor?project=${proj.id}`}
                className="aspect-square bg-slate-50 dark:bg-slate-800/50 p-3 block"
              >
                <div className="w-full h-full rounded-xl overflow-hidden bg-white shadow-xs">
                  {proj.thumbnailDataUrl ? (
                    <img
                      src={proj.thumbnailDataUrl}
                      alt={proj.title}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <TemplatePreview
                      size={proj.size}
                      background={proj.background}
                      elements={proj.elements}
                      idPrefix={`saved_${proj.id}`}
                    />
                  )}
                </div>
              </Link>

              <div className="p-4 space-y-3">
                {renamingId === proj.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleRenameSubmit(proj.id);
                    }}
                    className="flex gap-1.5"
                  >
                    <input
                      autoFocus
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border border-[#0F7A2E] text-xs font-bold"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1 rounded-lg bg-[#0B5D1E] text-white text-xs font-bold"
                    >
                      ঠিক
                    </button>
                  </form>
                ) : (
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A] dark:text-white truncate">
                      {proj.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      আপডেট: {formatBanglaDate(proj.updatedAt)}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Link
                    to={`/editor?project=${proj.id}`}
                    className="text-xs font-bold text-[#0B5D1E] dark:text-emerald-400 hover:underline"
                  >
                    এডিট করুন
                  </Link>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingId(proj.id);
                        setRenameValue(proj.title);
                      }}
                      title="নাম পরিবর্তন"
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(proj.id)}
                      title="ডুপ্লিকেট"
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(proj.id)}
                      title="মুছুন"
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

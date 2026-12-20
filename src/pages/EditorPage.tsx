import { SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { CanvasStage, CanvasStageHandle } from '../components/editor/CanvasStage';
import { ExportModal } from '../components/editor/ExportModal';
import {
  EDITOR_TABS,
  EditorTab,
  LeftSidebarPanel,
} from '../components/editor/LeftSidebar';
import { RightInspector } from '../components/editor/RightInspector';
import { ShareModal } from '../components/editor/ShareModal';
import { TopToolbar } from '../components/editor/TopToolbar';
import { useApp } from '../context/AppContext';
import { TEMPLATES } from '../data/templates';
import { syncCloudDesignMeta } from '../firebase/service';
import {
  CanvasBackground,
  CanvasElement,
  CanvasSize,
  CategoryId,
  DesignDocument,
  FontOption,
  ImageElement,
  ShapeKind,
  TemplateDef,
  TextElement,
  UploadedAsset,
} from '../types/design';
import { createId } from '../utils/bangla';
import {
  ExportOptions,
  downloadProjectJson,
  exportDesignFile,
  parseProjectJsonFile,
} from '../utils/export';
import { compressImage, loadCustomFontFile } from '../utils/image';
import {
  clearAutoDraft,
  deleteUploadedAsset,
  designRepository,
  listUploadedAssets,
  loadAutoDraft,
  saveAutoDraft,
  saveUploadedAsset,
} from '../utils/storage';

function cloneElements(els: CanvasElement[]): CanvasElement[] {
  return JSON.parse(JSON.stringify(els)) as CanvasElement[];
}

function docFromTemplate(tpl: TemplateDef): DesignDocument {
  return {
    id: createId('proj'),
    title: tpl.title,
    category: tpl.category,
    size: { ...tpl.size },
    background: { ...tpl.background },
    elements: cloneElements(tpl.elements),
    createdAt: Date.now(),
    updatedAt: Date.now(),
    templateId: tpl.id,
  };
}

function createBlankDoc(category: CategoryId = 'misc'): DesignDocument {
  const presets: Record<
    string,
    { title: string; headline: string; from: string; to: string; textColor: string; w: number; h: number; presetId: string }
  > = {
    birthday: { title: 'কাস্টম জন্মদিন কার্ড', headline: 'শুভ জন্মদিন!', from: '#FDF2F8', to: '#FCE7F3', textColor: '#9D174D', w: 1080, h: 1080, presetId: 'fb-post' },
    anniversary: { title: 'কাস্টম বিবাহবার্ষিকী কার্ড', headline: 'শুভ বিবাহবার্ষিকী', from: '#FFFBEB', to: '#FDE68A', textColor: '#78350F', w: 1080, h: 1080, presetId: 'fb-post' },
    thankyou: { title: 'কাস্টম ধন্যবাদ কার্ড', headline: 'অসংখ্য ধন্যবাদ', from: '#ECFEFF', to: '#CCFBF1', textColor: '#0F766E', w: 1080, h: 1080, presetId: 'fb-post' },
    islamic: { title: 'কাস্টম ইসলামিক কার্ড', headline: 'ঈদ / জুম্মা মোবারক', from: '#064E3B', to: '#022C22', textColor: '#FDE68A', w: 1080, h: 1080, presetId: 'fb-post' },
    festival: { title: 'কাস্টম উৎসব কার্ড', headline: 'শুভ উৎসবের শুভেচ্ছা', from: '#FFF7ED', to: '#FFEDD5', textColor: '#9A3412', w: 1080, h: 1080, presetId: 'fb-post' },
    election: { title: 'কাস্টম নির্বাচন ফ্রেম', headline: 'আপনার মূল্যবান ভোট দিন', from: '#F0FDF4', to: '#DCFCE7', textColor: '#0B5D1E', w: 1080, h: 1080, presetId: 'fb-post' },
    political: { title: 'কাস্টম রাজনৈতিক ব্যানার', headline: 'শুভেচ্ছা ও অভিনন্দন', from: '#FEF2F2', to: '#FEE2E2', textColor: '#991B1B', w: 1080, h: 1080, presetId: 'fb-post' },
    news: { title: 'কাস্টম নিউজ কার্ড', headline: 'এখানে ব্রেকিং নিউজ শিরোনাম লিখুন', from: '#0F172A', to: '#1E293B', textColor: '#FDE047', w: 1080, h: 1080, presetId: 'fb-post' },
    poster: { title: 'কাস্টম A4 পোস্টার', headline: 'আপনার পোস্টারের শিরোনাম', from: '#EEF2FF', to: '#E0E7FF', textColor: '#1E3A8A', w: 1240, h: 1754, presetId: 'a4-portrait' },
    routine: { title: 'কাস্টম পরীক্ষার রুটিন', headline: 'পরীক্ষার সময়সূচি ২০২৬', from: '#F8FAFC', to: '#E0F2FE', textColor: '#0C4A6E', w: 1240, h: 1754, presetId: 'a4-portrait' },
    weather: { title: 'কাস্টম আবহাওয়া ও সতর্কতা কার্ড', headline: 'আজকের আবহাওয়া ও সতর্কতা', from: '#0C4A6E', to: '#0284C7', textColor: '#FDE047', w: 1080, h: 1080, presetId: 'fb-post' },
    quiz: { title: 'কাস্টম কুইজ ও পোল কার্ড', headline: 'আজকের কুইজ প্রশ্ন লিখুন?', from: '#4C1D95', to: '#7C3AED', textColor: '#FDE047', w: 1080, h: 1080, presetId: 'fb-post' },
    factcheck: { title: 'কাস্টম ফ্যাক্ট চেক কার্ড', headline: 'ফ্যাক্ট চেক রিপোর্ট', from: '#FEF2F2', to: '#FEE2E2', textColor: '#B91C1C', w: 1080, h: 1080, presetId: 'fb-post' },
  };
  const cfg = presets[category] || {
    title: 'নতুন কাস্টম ডিজাইন',
    headline: 'আপনার সুন্দর শিরোনাম লিখুন',
    from: '#F0FDF4',
    to: '#DCFCE7',
    textColor: '#0B5D1E',
    w: 1080,
    h: 1080,
    presetId: 'fb-post',
  };
  return {
    id: createId('proj'),
    title: cfg.title,
    category,
    size: { width: cfg.w, height: cfg.h, presetId: cfg.presetId },
    background: {
      type: 'gradient',
      color: cfg.from,
      gradientFrom: cfg.from,
      gradientTo: cfg.to,
      gradientAngle: 145,
    },
    elements: [
      {
        id: createId('txt'),
        type: 'text',
        name: 'শিরোনাম',
        text: cfg.headline,
        x: Math.round(cfg.w * 0.1),
        y: Math.round(cfg.h * 0.4),
        width: Math.round(cfg.w * 0.8),
        height: 160,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        fontFamily: 'Anek Bangla',
        fontSize: cfg.w > 1100 ? 78 : 72,
        fontWeight: 'bold',
        fontStyle: 'normal',
        textDecoration: 'none',
        fill: cfg.textColor,
        align: 'center',
        letterSpacing: 0,
        lineHeight: 1.3,
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export function EditorPage() {
  const { templateId } = useParams();
  const [searchParams] = useSearchParams();
  const projectIdParam = searchParams.get('project');
  const categoryParam = (searchParams.get('category') as CategoryId | null) || 'misc';
  const isCustomParam = searchParams.get('custom') === '1';
  const { showToast, user } = useApp();

  const stageHandleRef = useRef<CanvasStageHandle | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const frameUploadRef = useRef<HTMLInputElement | null>(null);
  const targetFrameIdRef = useRef<string | null>(null);

  const [doc, setDoc] = useState<DesignDocument>(() => {
    if (templateId) {
      const tpl = TEMPLATES.find((t) => t.id === templateId);
      if (tpl) return docFromTemplate(tpl);
    }
    return createBlankDoc(isCustomParam ? categoryParam : 'misc');
  });

  // Undo / Redo stacks storing element snapshots
  const [history, setHistory] = useState<CanvasElement[][]>([]);
  const [future, setFuture] = useState<CanvasElement[][]>([]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>('templates');
  const [zoom, setZoom] = useState(0.5);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<DesignDocument | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState<'none' | 'tools' | 'inspector'>('none');
  const [uploadedAssets, setUploadedAssets] = useState<UploadedAsset[]>([]);
  const [customFonts, setCustomFonts] = useState<FontOption[]>([]);

  const docRef = useRef(doc);
  docRef.current = doc;

  // Load saved project if ?project= exists, check auto-draft, or ingest photo uploaded from Home hero
  useEffect(() => {
    let active = true;
    const init = async () => {
      const assets = await listUploadedAssets();
      if (active) setUploadedAssets(assets);

      if (projectIdParam) {
        const saved = await designRepository.getProject(projectIdParam);
        if (saved && active) {
          setDoc(saved);
          setHistory([]);
          setFuture([]);
          setSelectedId(null);
          return;
        }
      }

      if (templateId) {
        const tpl = TEMPLATES.find((t) => t.id === templateId);
        if (tpl && active) {
          setDoc(docFromTemplate(tpl));
          setHistory([]);
          setFuture([]);
          setSelectedId(null);
        }
      } else {
        // Check for a photo uploaded right from the Home page
        const pendingImgRaw = sessionStorage.getItem('csbd_pending_upload');
        if (pendingImgRaw && active) {
          sessionStorage.removeItem('csbd_pending_upload');
          try {
            const parsed = JSON.parse(pendingImgRaw) as { src: string; name: string };
            const imgEl: ImageElement = {
              id: createId('img'),
              type: 'image',
              name: parsed.name || 'আপলোড করা ছবি',
              src: parsed.src,
              frameShape: 'rounded',
              cornerRadius: 28,
              x: 190,
              y: 190,
              width: 700,
              height: 700,
              rotation: 0,
              opacity: 1,
              visible: true,
              locked: false,
              stroke: '#0F7A2E',
              strokeWidth: 8,
              imageZoom: 1,
              offsetXPercent: 0,
              offsetYPercent: 0,
              brightness: 0,
              contrast: 0,
              blur: 0,
              grayscale: false,
            };
            setDoc((prev) => ({
              ...prev,
              title: 'আমার ছবির কার্ড',
              elements: [imgEl, ...prev.elements.map((e) => ({ ...e, y: 920 }))],
            }));
            setSelectedId(imgEl.id);
            showToast('আপনার ছবি এডিটরে যোগ হয়েছে!', 'success');
            return;
          } catch {
            // ignore bad session payload
          }
        }

        // Offer draft restore if user left an auto-saved draft
        const draft = loadAutoDraft();
        if (draft && draft.elements.length > 0 && active) {
          setPendingDraft(draft);
        }
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [projectIdParam, showToast, templateId]);

  // Fit canvas nicely into viewport
  const fitZoom = useCallback(() => {
    const wrap = canvasWrapRef.current;
    if (!wrap) return;
    const padX = window.innerWidth < 768 ? 32 : 80;
    const padY = window.innerWidth < 768 ? 48 : 80;
    const availW = Math.max(200, wrap.clientWidth - padX);
    const availH = Math.max(200, wrap.clientHeight - padY);
    const ratio = Math.min(availW / doc.size.width, availH / doc.size.height, 1);
    setZoom(Math.max(0.2, Math.round(ratio * 100) / 100));
  }, [doc.size.height, doc.size.width]);

  useEffect(() => {
    fitZoom();
    window.addEventListener('resize', fitZoom);
    return () => window.removeEventListener('resize', fitZoom);
  }, [fitZoom]);

  // Debounced auto-save draft to localStorage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveAutoDraft(doc);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [doc]);

  const commitHistorySnapshot = useCallback((snapshot: CanvasElement[]) => {
    setHistory((prev) => [...prev.slice(-30), cloneElements(snapshot)]);
    setFuture([]);
  }, []);

  const handleUpdateElement = useCallback(
    (id: string, patch: Partial<CanvasElement>, commitHistory = true) => {
      setDoc((prev) => {
        if (commitHistory) {
          commitHistorySnapshot(prev.elements);
        }
        return {
          ...prev,
          elements: prev.elements.map((el) =>
            el.id === id ? ({ ...el, ...patch } as CanvasElement) : el
          ),
          updatedAt: Date.now(),
        };
      });
    },
    [commitHistorySnapshot]
  );

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setFuture((f) => [cloneElements(docRef.current.elements), ...f.slice(0, 30)]);
      setDoc((curr) => ({ ...curr, elements: previous, updatedAt: Date.now() }));
      return prev.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[0];
      setHistory((h) => [...h.slice(-30), cloneElements(docRef.current.elements)]);
      setDoc((curr) => ({ ...curr, elements: next, updatedAt: Date.now() }));
      return prev.slice(1);
    });
  }, []);

  const handleDeleteElement = useCallback(
    (id: string) => {
      setDoc((prev) => {
        commitHistorySnapshot(prev.elements);
        return {
          ...prev,
          elements: prev.elements.filter((el) => el.id !== id),
          updatedAt: Date.now(),
        };
      });
      setSelectedId((curr) => (curr === id ? null : curr));
    },
    [commitHistorySnapshot]
  );

  const handleDuplicateElement = useCallback(
    (id: string) => {
      const target = docRef.current.elements.find((e) => e.id === id);
      if (!target) return;
      const copy: CanvasElement = {
        ...JSON.parse(JSON.stringify(target)),
        id: createId(target.type),
        name: `${target.name} (কপি)`,
        x: target.x + 28,
        y: target.y + 28,
        locked: false,
      };
      setDoc((prev) => {
        commitHistorySnapshot(prev.elements);
        return { ...prev, elements: [...prev.elements, copy], updatedAt: Date.now() };
      });
      setSelectedId(copy.id);
    },
    [commitHistorySnapshot]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (isTyping) return;
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        if (isTyping) return;
        e.preventDefault();
        handleRedo();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedId && !isTyping) {
        e.preventDefault();
        handleDuplicateElement(selectedId);
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId && !isTyping) {
        e.preventDefault();
        handleDeleteElement(selectedId);
        return;
      }

      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) &&
        selectedId &&
        !isTyping
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        const el = docRef.current.elements.find((x) => x.id === selectedId);
        if (!el || el.locked) return;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        handleUpdateElement(selectedId, { x: el.x + dx, y: el.y + dy }, false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDeleteElement, handleDuplicateElement, handleRedo, handleUndo, handleUpdateElement, selectedId]);

  const handleApplyTemplate = (tpl: TemplateDef) => {
    commitHistorySnapshot(doc.elements);
    setDoc(docFromTemplate(tpl));
    setSelectedId(null);
    setMobileSheet('none');
    showToast(`"${tpl.title}" লোড হয়েছে`, 'success');
  };

  const handleAddText = (preset: 'heading' | 'subheading' | 'body' | 'curved') => {
    const newEl: TextElement = {
      id: createId('txt'),
      type: 'text',
      name:
        preset === 'heading'
          ? 'শিরোনাম'
          : preset === 'subheading'
            ? 'উপ-শিরোনাম'
            : preset === 'curved'
              ? 'বাঁকানো টেক্সট'
              : 'বার্তা',
      text:
        preset === 'heading'
          ? 'নতুন শিরোনাম'
          : preset === 'subheading'
            ? 'এখানে উপ-শিরোনাম লিখুন'
            : preset === 'curved'
              ? 'আন্তরিক শুভেচ্ছা ও ভালোবাসা'
              : 'এখানে আপনার সুন্দর বাংলা বার্তা লিখুন।',
      x: Math.round(doc.size.width / 2 - 300),
      y: Math.round(doc.size.height / 2 - 60),
      width: 600,
      height: preset === 'heading' ? 110 : 80,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      fontFamily: preset === 'heading' ? 'Anek Bangla' : preset === 'curved' ? 'Galada' : 'Hind Siliguri',
      fontSize: preset === 'heading' ? 76 : preset === 'subheading' ? 46 : preset === 'curved' ? 54 : 34,
      fontWeight: preset === 'body' ? 'normal' : 'bold',
      fontStyle: 'normal',
      textDecoration: 'none',
      fill: '#0B5D1E',
      align: 'center',
      letterSpacing: 0,
      lineHeight: 1.3,
      curved: preset === 'curved',
      curveRadius: preset === 'curved' ? 360 : undefined,
    };
    setDoc((prev) => {
      commitHistorySnapshot(prev.elements);
      return { ...prev, elements: [...prev.elements, newEl] };
    });
    setSelectedId(newEl.id);
    setMobileSheet('none');
  };

  const insertImageIntoCanvas = (src: string, name: string, frameId?: string | null) => {
    if (frameId) {
      handleUpdateElement(frameId, { src, isPlaceholderFrame: false } as Partial<ImageElement>, true);
      setSelectedId(frameId);
      showToast('ফ্রেমে ছবি যোগ করা হয়েছে', 'success');
      return;
    }

    const newImg: ImageElement = {
      id: createId('img'),
      type: 'image',
      name,
      src,
      frameShape: 'rounded',
      cornerRadius: 20,
      x: Math.round(doc.size.width / 2 - 220),
      y: Math.round(doc.size.height / 2 - 220),
      width: 440,
      height: 440,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      stroke: '#FFFFFF',
      strokeWidth: 0,
      imageZoom: 1,
      offsetXPercent: 0,
      offsetYPercent: 0,
      brightness: 0,
      contrast: 0,
      blur: 0,
      grayscale: false,
    };
    setDoc((prev) => {
      commitHistorySnapshot(prev.elements);
      return { ...prev, elements: [...prev.elements, newImg] };
    });
    setSelectedId(newImg.id);
    setMobileSheet('none');
  };

  const handleUploadPhoto = useCallback(
    async (file: File, kind: 'photo' | 'logo' = 'photo', frameId?: string | null) => {
      setIsUploading(true);
      try {
        const compressed = await compressImage(file, kind === 'logo' ? 800 : 1400, 0.86);
        const asset: UploadedAsset = {
          id: createId('asset'),
          name: file.name || 'image.png',
          src: compressed.src,
          width: compressed.width,
          height: compressed.height,
          createdAt: Date.now(),
          kind,
        };
        await saveUploadedAsset(asset);
        setUploadedAssets((prev) => [asset, ...prev]);

        // Priority: explicit frameId -> currently selected image element -> first empty placeholder frame
        let autoFrame = frameId ?? null;
        if (!autoFrame && kind === 'photo') {
          const selectedEl = docRef.current.elements.find((el) => el.id === selectedId);
          if (selectedEl?.type === 'image') {
            autoFrame = selectedEl.id;
          } else {
            const placeholder = docRef.current.elements.find(
              (el): el is ImageElement => el.type === 'image' && !el.src
            );
            if (placeholder) autoFrame = placeholder.id;
          }
        }

        insertImageIntoCanvas(compressed.src, kind === 'logo' ? 'লোগো' : 'আপলোড করা ছবি', autoFrame);
        if (!autoFrame) showToast('ছবি সফলভাবে ক্যানভাসে যোগ হয়েছে', 'success');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি', 'error');
      } finally {
        setIsUploading(false);
      }
    },
    [selectedId, showToast]
  );

  // Clipboard Ctrl+V image paste support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            handleUploadPhoto(file, 'photo');
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleUploadPhoto]);

  const handleUploadFont = async (file: File) => {
    try {
      const loaded = await loadCustomFontFile(file);
      const fontObj: FontOption = {
        id: createId('font'),
        name: `${loaded.name} (কাস্টম)`,
        family: loaded.family,
        sample: 'নতুন বাংলা ফন্ট',
        category: 'bangla',
        isCustom: true,
      };
      setCustomFonts((prev) => [...prev, fontObj]);
      // Immediately apply to selected text if one is selected
      const sel = docRef.current.elements.find((e) => e.id === selectedId);
      if (sel?.type === 'text') {
        handleUpdateElement(sel.id, { fontFamily: loaded.family }, true);
      }
      showToast(`"${loaded.name}" ফন্ট সফলভাবে লোড ও যুক্ত হয়েছে`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'ফন্ট লোড করা যায়নি', 'error');
    }
  };

  const handleImportJson = async (file: File) => {
    try {
      const imported = await parseProjectJsonFile(file);
      setDoc(imported);
      setHistory([]);
      setFuture([]);
      setSelectedId(null);
      showToast('প্রোজেক্ট ফাইল সফলভাবে খোলা হয়েছে', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'ভুল ফাইল ফরম্যাট', 'error');
    }
  };

  const handleAddShape = (shape: ShapeKind) => {
    const isBorder = shape === 'border-frame';
    const isLine = shape === 'line';
    const el: CanvasElement = {
      id: createId('shp'),
      type: 'shape',
      name: isBorder ? 'বর্ডার ফ্রেম' : isLine ? 'রেখা' : 'শেপ',
      shape,
      x: isBorder ? 40 : Math.round(doc.size.width / 2 - 140),
      y: isBorder ? 40 : Math.round(doc.size.height / 2 - 140),
      width: isBorder ? doc.size.width - 80 : isLine ? 420 : 280,
      height: isBorder ? doc.size.height - 80 : isLine ? 16 : 280,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      fill: isBorder || isLine ? 'transparent' : '#0F7A2E',
      stroke: isBorder ? '#FACC15' : isLine ? '#0B5D1E' : '#FFFFFF',
      strokeWidth: isBorder ? 10 : isLine ? 8 : 0,
      cornerRadius: shape === 'rounded-rect' || isBorder ? 24 : 0,
      numPoints: 5,
    };
    setDoc((prev) => {
      commitHistorySnapshot(prev.elements);
      return { ...prev, elements: [...prev.elements, el] };
    });
    setSelectedId(el.id);
    setMobileSheet('none');
  };

  const handleAddSticker = (stickerId: string, svgDataUrl: string, label: string) => {
    const el: CanvasElement = {
      id: createId('stk'),
      type: 'sticker',
      name: label,
      stickerId,
      svgDataUrl,
      x: Math.round(doc.size.width / 2 - 110),
      y: Math.round(doc.size.height / 2 - 110),
      width: 220,
      height: 220,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
    };
    setDoc((prev) => {
      commitHistorySnapshot(prev.elements);
      return { ...prev, elements: [...prev.elements, el] };
    });
    setSelectedId(el.id);
    setMobileSheet('none');
  };

  const handleAddQrCode = () => {
    const el: CanvasElement = {
      id: createId('qr'),
      type: 'qrcode',
      name: 'QR কোড',
      value: 'https://cardstudiobd.app',
      fgColor: '#0B5D1E',
      bgColor: '#FFFFFF',
      x: Math.round(doc.size.width - 240),
      y: Math.round(doc.size.height - 240),
      width: 180,
      height: 180,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
    };
    setDoc((prev) => {
      commitHistorySnapshot(prev.elements);
      return { ...prev, elements: [...prev.elements, el] };
    });
    setSelectedId(el.id);
    setMobileSheet('none');
  };

  const handleMoveLayer = (id: string, dir: 'up' | 'down') => {
    setDoc((prev) => {
      const idx = prev.elements.findIndex((e) => e.id === id);
      if (idx < 0) return prev;
      const targetIdx = dir === 'up' ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= prev.elements.length) return prev;
      commitHistorySnapshot(prev.elements);
      const arr = [...prev.elements];
      const [item] = arr.splice(idx, 1);
      arr.splice(targetIdx, 0, item);
      return { ...prev, elements: arr };
    });
  };

  const handleCenterElement = (id: string, axis: 'x' | 'y') => {
    const el = doc.elements.find((x) => x.id === id);
    if (!el) return;
    handleUpdateElement(
      id,
      axis === 'x'
        ? { x: Math.round((doc.size.width - el.width) / 2) }
        : { y: Math.round((doc.size.height - el.height) / 2) },
      true
    );
  };

  const handleSaveProject = async () => {
    setIsSaving(true);
    try {
      const thumb = stageHandleRef.current?.getThumbnailDataUrl();
      const saved = await designRepository.saveProject({
        ...doc,
        thumbnailDataUrl: thumb || doc.thumbnailDataUrl,
      });
      setDoc(saved);
      if (user) {
        await syncCloudDesignMeta(user.id, saved).catch(() => {
          // Local IndexedDB copy is already safely saved
        });
        showToast('ডিজাইনটি আপনার অ্যাকাউন্ট ও ব্রাউজারে সংরক্ষিত হয়েছে', 'success');
      } else {
        showToast('ডিজাইনটি "আমার ডিজাইন"-এ সংরক্ষিত হয়েছে', 'success');
      }
    } catch {
      showToast('সংরক্ষণে সমস্যা হয়েছে', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = async (options: ExportOptions) => {
    if (!stageHandleRef.current) return;
    try {
      const fontFamilies = doc.elements
        .filter((e): e is TextElement => e.type === 'text')
        .map((e) => e.fontFamily);
      await exportDesignFile(
        (opts) => stageHandleRef.current!.exportDataUrl(opts),
        doc.size.width,
        doc.size.height,
        options,
        fontFamilies
      );
      showToast(`${options.format.toUpperCase()} ফাইল ডাউনলোড সম্পন্ন হয়েছে`, 'success');
    } catch {
      showToast('ডাউনলোড করতে সমস্যা হয়েছে, আবার চেষ্টা করুন', 'error');
    }
  };

  const selectedElement = doc.elements.find((el) => el.id === selectedId) ?? null;

  const sidebarProps = {
    activeTab,
    elements: doc.elements,
    selectedId,
    background: doc.background,
    uploadedAssets,
    customFonts,
    onApplyTemplate: handleApplyTemplate,
    onAddText: handleAddText,
    onUploadPhoto: (file: File, kind?: 'photo' | 'logo') => handleUploadPhoto(file, kind),
    onInsertUploadedAsset: (asset: UploadedAsset) => {
      const sel = docRef.current.elements.find((e) => e.id === selectedId);
      const targetFrame = sel?.type === 'image' ? sel.id : null;
      insertImageIntoCanvas(
        asset.src,
        asset.kind === 'logo' ? 'লোগো' : asset.name,
        asset.kind === 'logo' ? null : targetFrame
      );
    },
    onDeleteUploadedAsset: async (id: string) => {
      await deleteUploadedAsset(id);
      setUploadedAssets((prev) => prev.filter((a) => a.id !== id));
    },
    onUploadFont: handleUploadFont,
    onImportJson: handleImportJson,
    onAddShape: handleAddShape,
    onAddSticker: handleAddSticker,
    onAddQrCode: handleAddQrCode,
    onBackgroundChange: (bg: CanvasBackground) => setDoc((prev) => ({ ...prev, background: bg })),
    onUploadBgImage: async (file: File) => {
      try {
        const res = await compressImage(file, 1400, 0.85);
        setDoc((prev) => ({
          ...prev,
          background: {
            ...prev.background,
            type: 'image',
            imageSrc: res.src,
            imageOpacity: 1,
          },
        }));
        showToast('ব্যাকগ্রাউন্ড ছবি পরিবর্তন হয়েছে', 'success');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'ছবি পড়া যায়নি', 'error');
      }
    },
    onSelectElement: (id: string) => setSelectedId(id),
    onMoveLayer: handleMoveLayer,
    onToggleLock: (id: string) => {
      const target = doc.elements.find((e) => e.id === id);
      if (target) handleUpdateElement(id, { locked: !target.locked }, true);
    },
    onToggleVisibility: (id: string) => {
      const target = doc.elements.find((e) => e.id === id);
      if (target) handleUpdateElement(id, { visible: !target.visible }, true);
    },
    onDuplicateElement: handleDuplicateElement,
    onDeleteElement: handleDeleteElement,
  };

  const triggerFrameUpload = (frameId: string) => {
    targetFrameIdRef.current = frameId;
    frameUploadRef.current?.click();
  };

  return (
    <div className="h-[100dvh] flex flex-col bg-[#F1F5F2] dark:bg-slate-950 overflow-hidden">
      <TopToolbar
        title={doc.title}
        onTitleChange={(title) => setDoc((prev) => ({ ...prev, title }))}
        canUndo={history.length > 0}
        canRedo={future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        zoom={zoom}
        onZoomChange={setZoom}
        onFitZoom={fitZoom}
        onSaveProject={handleSaveProject}
        onOpenShare={() => setShareOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        isSaving={isSaving}
      />

      {/* Hidden uploader for double-clicking photo frames */}
      <input
        ref={frameUploadRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            handleUploadPhoto(file, 'photo', targetFrameIdRef.current);
          }
          targetFrameIdRef.current = null;
          e.target.value = '';
        }}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Desktop Tool Icon Rail */}
        <aside className="hidden lg:flex flex-col w-[76px] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 py-3 gap-1 shrink-0 items-center">
          {EDITOR_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-[62px] py-2.5 rounded-xl flex flex-col items-center gap-1 transition-all ${
                  active
                    ? 'bg-[#E8F5EC] text-[#0B5D1E] dark:bg-emerald-950 dark:text-emerald-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-bold whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Desktop Left Sidebar Drawer */}
        <aside className="hidden lg:block w-[290px] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 overflow-y-auto thin-scroll p-4 shrink-0">
          <LeftSidebarPanel {...sidebarProps} />
        </aside>

        {/* Center Canvas Workspace with Drag-and-Drop Image Upload */}
        <main
          ref={canvasWrapRef}
          onDragOver={(e) => {
            e.preventDefault();
            if (!isDraggingFile) setIsDraggingFile(true);
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target) setIsDraggingFile(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingFile(false);
            const file = e.dataTransfer.files?.[0];
            if (file && file.type.startsWith('image/')) {
              handleUploadPhoto(file, 'photo');
            } else if (file && /\.json$/i.test(file.name)) {
              handleImportJson(file);
            }
          }}
          className="relative flex-1 min-w-0 overflow-auto flex flex-col items-center justify-center p-4 md:p-8 bg-[#EAEDE9] dark:bg-slate-950"
        >
          {/* Auto-draft restore bar */}
          {pendingDraft && (
            <div className="mb-4 max-w-lg w-full bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 shadow-sm z-20">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                আগের অসম্পূর্ণ ড্রাফট পাওয়া গেছে: “{pendingDraft.title}”
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setDoc(pendingDraft);
                    setPendingDraft(null);
                    showToast('ড্রাফট পুনরুদ্ধার করা হয়েছে', 'success');
                  }}
                  className="px-3 py-1 rounded-lg bg-[#0A3F2B] text-white text-xs font-bold"
                >
                  ফিরিয়ে আনুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAutoDraft();
                    setPendingDraft(null);
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  বাতিল
                </button>
              </div>
            </div>
          )}

          {isUploading && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full bg-[#0A3F2B] text-white text-xs font-bold shadow-lg flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              ছবি প্রসেস ও আপলোড হচ্ছে...
            </div>
          )}

          {isDraggingFile && (
            <div className="absolute inset-4 z-40 rounded-3xl border-2 border-dashed border-[#0F6A44] bg-[#0F6A44]/10 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
              <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-2xl shadow-xl text-sm font-extrabold text-[#0A3F2B] dark:text-emerald-300">
                ছবিটি বা প্রোজেক্ট (.json) ফাইল এখানে ছেড়ে দিন
              </div>
            </div>
          )}

          <CanvasStage
            ref={stageHandleRef}
            size={doc.size}
            background={doc.background}
            elements={doc.elements}
            selectedId={selectedId}
            zoom={zoom}
            onSelect={setSelectedId}
            onUpdateElement={handleUpdateElement}
            onRequestUploadForFrame={triggerFrameUpload}
          />
        </main>

        {/* Desktop Right Contextual Properties Panel */}
        <aside className="hidden lg:block w-[290px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 overflow-y-auto thin-scroll p-4 shrink-0">
          <RightInspector
            selected={selectedElement}
            canvasSize={doc.size}
            customFonts={customFonts}
            onChangeCanvasSize={(nextSize: CanvasSize) =>
              setDoc((prev) => ({ ...prev, size: nextSize }))
            }
            onUpdateElement={handleUpdateElement}
            onDuplicate={handleDuplicateElement}
            onDelete={handleDeleteElement}
            onCenter={handleCenterElement}
            onReplaceImage={triggerFrameUpload}
          />
        </aside>
      </div>

      {/* Mobile Bottom Toolbar */}
      <div className="lg:hidden bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar shrink-0 z-30">
        {EDITOR_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = mobileSheet === 'tools' && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setMobileSheet(active ? 'none' : 'tools');
              }}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl shrink-0 min-w-[56px] ${
                active
                  ? 'bg-[#E8F5EC] text-[#0B5D1E] dark:bg-emerald-950 dark:text-emerald-300'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-bold whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() =>
            setMobileSheet((prev) => (prev === 'inspector' ? 'none' : 'inspector'))
          }
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl shrink-0 min-w-[56px] ${
            mobileSheet === 'inspector'
              ? 'bg-[#0B5D1E] text-white'
              : 'text-slate-700 dark:text-slate-200'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="text-[10px] font-bold whitespace-nowrap">এডিট</span>
        </button>
      </div>

      {/* Mobile Bottom Sheet Drawer */}
      {mobileSheet !== 'none' && (
        <div className="lg:hidden fixed inset-x-0 bottom-[62px] z-40 max-h-[58vh] bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 rounded-t-3xl shadow-2xl flex flex-col">
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 dark:border-slate-800">
            <span className="text-sm font-extrabold text-[#0F172A] dark:text-white">
              {mobileSheet === 'inspector'
                ? 'প্রপার্টিজ ও স্টাইল'
                : EDITOR_TABS.find((t) => t.id === activeTab)?.label}
            </span>
            <button
              type="button"
              onClick={() => setMobileSheet('none')}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4 overflow-y-auto thin-scroll">
            {mobileSheet === 'tools' ? (
              <LeftSidebarPanel {...sidebarProps} />
            ) : (
              <RightInspector
                selected={selectedElement}
                canvasSize={doc.size}
                customFonts={customFonts}
                onChangeCanvasSize={(nextSize: CanvasSize) =>
                  setDoc((prev) => ({ ...prev, size: nextSize }))
                }
                onUpdateElement={handleUpdateElement}
                onDuplicate={handleDuplicateElement}
                onDelete={handleDeleteElement}
                onCenter={handleCenterElement}
                onReplaceImage={triggerFrameUpload}
              />
            )}
          </div>
        </div>
      )}

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        title={doc.title}
        size={doc.size}
        onExport={handleExport}
        onSaveJson={() => {
          downloadProjectJson(doc);
          showToast('প্রোজেক্ট (.json) ফাইল ডাউনলোড হয়েছে', 'success');
        }}
      />

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={doc.title}
        getPreviewDataUrl={() => stageHandleRef.current?.getThumbnailDataUrl() || ''}
      />
    </div>
  );
}

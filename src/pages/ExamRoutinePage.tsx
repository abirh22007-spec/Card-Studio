import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Download,
  FileText,
  ImagePlus,
  PenTool,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TemplateCard } from '../components/TemplateCard';
import { useApp } from '../context/AppContext';
import { TEMPLATES } from '../data/templates';
import { CanvasElement, DesignDocument } from '../types/design';
import {
  BN_DAYS,
  BUILT_IN_FONTS,
  createId,
  ensureFontsLoaded,
  toBanglaNumber,
} from '../utils/bangla';
import { compressImage } from '../utils/image';
import { designRepository } from '../utils/storage';

type InstitutionKind = 'school' | 'college' | 'madrasa' | 'coaching' | 'custom';
type RoutineThemeId =
  | 'classic-green'
  | 'college-navy'
  | 'madrasa-arch'
  | 'coaching-bold'
  | 'minimal-sky'
  | 'bw-print';

interface RoutineRow {
  id: string;
  date: string;
  day: string;
  subject: string;
  code: string;
  time: string;
}

interface RoutineTheme {
  id: RoutineThemeId;
  name: string;
  desc: string;
  primary: string;
  accent: string;
  bg: string;
  headerText: string;
  subHeaderText: string;
  rowAlt: string;
  border: string;
  text: string;
  isPrintBW?: boolean;
  isDoubleBorder?: boolean;
}

const ROUTINE_THEMES: RoutineTheme[] = [
  {
    id: 'classic-green',
    name: 'স্কুল গ্রিন ক্লাসিক',
    desc: 'বিদ্যালয়ের প্রথাগত সবুজ ডিজাইন',
    primary: '#0A3F2B',
    accent: '#F59E0B',
    bg: '#F4FBF7',
    headerText: '#FFFFFF',
    subHeaderText: '#FDE68A',
    rowAlt: '#E8F5EC',
    border: '#0F6A44',
    text: '#0F172A',
  },
  {
    id: 'college-navy',
    name: 'কলেজ নেভি গোল্ড',
    desc: 'এইচএসসি ও কলেজ অ্যাকাডেমিক স্টাইল',
    primary: '#0F172A',
    accent: '#F59E0B',
    bg: '#F8FAFC',
    headerText: '#FFFFFF',
    subHeaderText: '#FCD34D',
    rowAlt: '#EFF6FF',
    border: '#1E3A8A',
    text: '#0F172A',
  },
  {
    id: 'madrasa-arch',
    name: 'মাদ্রাসা ও দাখিল',
    desc: 'ইসলামিক বর্ডার ও স্নিগ্ধ সবুজ থিম',
    primary: '#065F46',
    accent: '#D97706',
    bg: '#F0FDF4',
    headerText: '#FFFFFF',
    subHeaderText: '#FEF08A',
    rowAlt: '#DCFCE7',
    border: '#059669',
    text: '#052E16',
    isDoubleBorder: true,
  },
  {
    id: 'coaching-bold',
    name: 'কোচিং মডেল টেস্ট',
    desc: 'আকর্ষণীয় ইন্ডিগো ও অ্যাম্বার কার্ড',
    primary: '#4338CA',
    accent: '#F59E0B',
    bg: '#FFFBEB',
    headerText: '#FEF08A',
    subHeaderText: '#FFFFFF',
    rowAlt: '#EEF2FF',
    border: '#4F46E5',
    text: '#1E1B4B',
  },
  {
    id: 'minimal-sky',
    name: 'মিনিমাল ব্লু মডার্ন',
    desc: 'ক্লাস টেস্ট ও পরিষ্কার আধুনিক লুক',
    primary: '#0284C7',
    accent: '#0EA5E9',
    bg: '#FFFFFF',
    headerText: '#FFFFFF',
    subHeaderText: '#E0F2FE',
    rowAlt: '#F0F9FF',
    border: '#7DD3FC',
    text: '#0F172A',
  },
  {
    id: 'bw-print',
    name: 'সাদা-কালো প্রিন্ট',
    desc: 'কম কালিতে A4 প্রিন্টের জন্য সেরা',
    primary: '#1E293B',
    accent: '#475569',
    bg: '#FFFFFF',
    headerText: '#FFFFFF',
    subHeaderText: '#E2E8F0',
    rowAlt: '#F1F5F9',
    border: '#0F172A',
    text: '#0F172A',
    isPrintBW: true,
    isDoubleBorder: true,
  },
];

const INSTITUTION_PRESETS: Record<
  InstitutionKind,
  {
    label: string;
    schoolName: string;
    subtitle: string;
    examTitle: string;
    className: string;
    signLeft: string;
    signRight: string;
    bismillah: string;
    defaultTheme: RoutineThemeId;
    rows: Omit<RoutineRow, 'id'>[];
  }
> = {
  school: {
    label: 'স্কুল',
    schoolName: 'আদর্শ উচ্চ বিদ্যালয়, ঢাকা',
    subtitle: 'স্থাপিত: ১৯৮৫ · EIIN: ১০৮৪২০',
    examTitle: 'অর্ধ-বার্ষিক পরীক্ষার সময়সূচি ২০২৬',
    className: 'শ্রেণি: নবম-দশম (সকল শাখা)',
    signLeft: 'পরীক্ষা নিয়ন্ত্রক',
    signRight: 'প্রধান শিক্ষকের স্বাক্ষর',
    bismillah: '',
    defaultTheme: 'classic-green',
    rows: [
      { date: '০৩ জানু ২০২৭', day: 'রবিবার', subject: 'বাংলা ১ম পত্র', code: '১০১', time: '১০:০০ - ০১:০০' },
      { date: '০৫ জানু ২০২৭', day: 'মঙ্গলবার', subject: 'বাংলা ২য় পত্র', code: '১০২', time: '১০:০০ - ০১:০০' },
      { date: '০৭ জানু ২০২৭', day: 'বৃহস্পতিবার', subject: 'ইংরেজি ১ম পত্র', code: '১০৭', time: '১০:০০ - ০১:০০' },
      { date: '১০ জানু ২০২৭', day: 'রবিবার', subject: 'সাধারণ গণিত', code: '১০৯', time: '১০:০০ - ০১:০০' },
      { date: '১২ জানু ২০২৭', day: 'মঙ্গলবার', subject: 'সাধারণ বিজ্ঞান', code: '১২৭', time: '১০:০০ - ০১:০০' },
      { date: '১৪ জানু ২০২৭', day: 'বৃহস্পতিবার', subject: 'তথ্য ও যোগাযোগ প্রযুক্তি', code: '১৫৪', time: '১০:০০ - ১২:০০' },
    ],
  },
  college: {
    label: 'কলেজ',
    schoolName: 'সরকারি মডেল কলেজ, ঢাকা',
    subtitle: 'স্থাপিত: ১৯৭২ · EIIN: ১০৭৮৯৫',
    examTitle: 'এইচএসসি প্রাক-নির্বাচনী পরীক্ষার রুটিন ২০২৬',
    className: 'শ্রেণি: দ্বাদশ (বিজ্ঞান বিভাগ)',
    signLeft: 'বিভাগীয় প্রধান',
    signRight: 'অধ্যক্ষের স্বাক্ষর',
    bismillah: '',
    defaultTheme: 'college-navy',
    rows: [
      { date: '০২ জানু ২০২৭', day: 'শনিবার', subject: 'বাংলা ১ম পত্র', code: '১০১', time: '১০:০০ - ০১:০০' },
      { date: '০৪ জানু ২০২৭', day: 'সোমবার', subject: 'ইংরেজি ১ম পত্র', code: '১০৭', time: '১০:০০ - ০১:০০' },
      { date: '০৬ জানু ২০২৭', day: 'বুধবার', subject: 'পদার্থবিজ্ঞান ১ম পত্র', code: '১৭৪', time: '১০:০০ - ০১:০০' },
      { date: '০৯ জানু ২০২৭', day: 'শনিবার', subject: 'রসায়ন ১ম পত্র', code: '১৭৬', time: '১০:০০ - ০১:০০' },
      { date: '১১ জানু ২০২৭', day: 'সোমবার', subject: 'উচ্চতর গণিত ১ম পত্র', code: '২৬৫', time: '১০:০০ - ০১:০০' },
      { date: '১৩ জানু ২০২৭', day: 'বুধবার', subject: 'জীববিজ্ঞান ১ম পত্র', code: '১৭৮', time: '১০:০০ - ০১:০০' },
    ],
  },
  madrasa: {
    label: 'মাদ্রাসা',
    schoolName: 'আল-আকসা ইসলামিয়া দাখিল মাদ্রাসা',
    subtitle: 'কোড নং: ১২৫৪০ · পোস্ট: সদর',
    examTitle: 'বার্ষিক পরীক্ষার সময়সূচি ২০২৬',
    className: 'শ্রেণি: দাখিল দশম',
    signLeft: 'পরীক্ষা সচিব',
    signRight: 'সুপারিনটেনডেন্টের স্বাক্ষর',
    bismillah: 'বিসমিল্লাহির রাহমানির রাহিম',
    defaultTheme: 'madrasa-arch',
    rows: [
      { date: '০৯ জানু ২০২৭', day: 'শনিবার', subject: 'কুরআন মাজিদ ও তাজভীদ', code: '১০১', time: '১০:০০ - ০১:০০' },
      { date: '১১ জানু ২০২৭', day: 'সোমবার', subject: 'হাদিস শরিফ', code: '১০২', time: '১০:০০ - ০১:০০' },
      { date: '১৩ জানু ২০২৭', day: 'বুধবার', subject: 'আরবি ১ম পত্র', code: '১০৩', time: '১০:০০ - ০১:০০' },
      { date: '১৬ জানু ২০২৭', day: 'শনিবার', subject: 'বাংলা ১ম পত্র', code: '১০৬', time: '১০:০০ - ০১:০০' },
      { date: '১৮ জানু ২০২৭', day: 'সোমবার', subject: 'ইংরেজি ১ম পত্র', code: '১০৭', time: '১০:০০ - ০১:০০' },
    ],
  },
  coaching: {
    label: 'কোচিং',
    schoolName: 'প্রগতি একাডেমি কোচিং সেন্টার',
    subtitle: 'মেইন রোড · যোগাযোগ: ০১৭০০-০০০০০০',
    examTitle: 'সাপ্তাহিক মডেল টেস্ট রুটিন ২০২৬',
    className: 'ব্যাচ: এসএসসি স্পেশাল ২০২৭',
    signLeft: 'ব্যাচ কো-অর্ডিনেটর',
    signRight: 'পরিচালকের স্বাক্ষর',
    bismillah: '',
    defaultTheme: 'coaching-bold',
    rows: [
      { date: '০৮ জানু ২০২৭', day: 'শুক্রবার', subject: 'পদার্থবিজ্ঞান (অধ্যায় ১-৩)', code: 'রুম ২০১', time: 'বিকাল ৩:০০' },
      { date: '১৫ জানু ২০২৭', day: 'শুক্রবার', subject: 'রসায়ন (অধ্যায় ১-৪)', code: 'রুম ২০১', time: 'বিকাল ৩:০০' },
      { date: '২২ জানু ২০২৭', day: 'শুক্রবার', subject: 'সাধারণ গণিত (বীজগণিত)', code: 'রুম ২০২', time: 'বিকাল ৩:০০' },
      { date: '২৯ জানু ২০২৭', day: 'শুক্রবার', subject: 'ইংরেজি ১ম ও ২য় পত্র', code: 'রুম ২০২', time: 'বিকাল ৩:০০' },
      { date: '০৫ ফেব্রু ২০২৭', day: 'শুক্রবার', subject: 'পূর্ণাঙ্গ ফাইনাল মডেল টেস্ট', code: 'হল রুম', time: 'বিকাল ৩:০০' },
    ],
  },
  custom: {
    label: 'কাস্টম',
    schoolName: 'আপনার প্রতিষ্ঠানের নাম',
    subtitle: 'ঠিকানা বা ফোন নম্বর লিখুন',
    examTitle: 'পরীক্ষার সময়সূচি ২০২৬',
    className: 'শ্রেণি / বিভাগ লিখুন',
    signLeft: 'প্রস্তুতকারী',
    signRight: 'প্রধানের স্বাক্ষর',
    bismillah: '',
    defaultTheme: 'minimal-sky',
    rows: [
      { date: '০১ ফেব্রু ২০২৭', day: 'সোমবার', subject: 'বিষয় ১', code: '১০১', time: '১০:০০ - ১২:০০' },
      { date: '০৩ ফেব্রু ২০২৭', day: 'বুধবার', subject: 'বিষয় ২', code: '১০২', time: '১০:০০ - ১২:০০' },
      { date: '০৫ ফেব্রু ২০২৭', day: 'শুক্রবার', subject: 'বিষয় ৩', code: '১০৩', time: '১০:০০ - ১২:০০' },
    ],
  },
};

function withIds(rows: Omit<RoutineRow, 'id'>[]): RoutineRow[] {
  return rows.map((r) => ({ ...r, id: createId('row') }));
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function ExamRoutinePage() {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const [instKind, setInstKind] = useState<InstitutionKind>('school');
  const [themeId, setThemeId] = useState<RoutineThemeId>('classic-green');
  const [customColor, setCustomColor] = useState<string>('');
  const [fontFamily, setFontFamily] = useState<string>('Hind Siliguri');
  const [autoBnDigits, setAutoBnDigits] = useState(true);
  const [showDay, setShowDay] = useState(true);
  const [showCode, setShowCode] = useState(true);
  const [showSignatures, setShowSignatures] = useState(true);
  const [logoSrc, setLogoSrc] = useState<string>('');

  const initial = INSTITUTION_PRESETS.school;
  const [bismillah, setBismillah] = useState(initial.bismillah);
  const [schoolName, setSchoolName] = useState(initial.schoolName);
  const [subtitle, setSubtitle] = useState(initial.subtitle);
  const [examTitle, setExamTitle] = useState(initial.examTitle);
  const [className, setClassName] = useState(initial.className);
  const [note, setNote] = useState(
    'বিশেষ নির্দেশনা: পরীক্ষা শুরুর ৩০ মিনিট পূর্বে কেন্দ্রে উপস্থিত হতে হবে। প্রবেশপত্র ও কলম সাথে আনতে হবে। অনিবার্য কারণবশত সময়সূচি পরিবর্তিত হতে পারে।'
  );
  const [signLeft, setSignLeft] = useState(initial.signLeft);
  const [signRight, setSignRight] = useState(initial.signRight);
  const [rows, setRows] = useState<RoutineRow[]>(() => withIds(initial.rows));
  const [exporting, setExporting] = useState(false);

  const baseTheme = useMemo(
    () => ROUTINE_THEMES.find((t) => t.id === themeId) || ROUTINE_THEMES[0],
    [themeId]
  );
  const activePrimary = customColor || baseTheme.primary;

  const fmt = (val: string) => (autoBnDigits ? toBanglaNumber(val) : val);

  const applyPreset = (kind: InstitutionKind) => {
    const preset = INSTITUTION_PRESETS[kind];
    setInstKind(kind);
    setThemeId(preset.defaultTheme);
    setCustomColor('');
    setBismillah(preset.bismillah);
    setSchoolName(preset.schoolName);
    setSubtitle(preset.subtitle);
    setExamTitle(preset.examTitle);
    setClassName(preset.className);
    setSignLeft(preset.signLeft);
    setSignRight(preset.signRight);
    setRows(withIds(preset.rows));
    showToast(`${preset.label} রুটিন টেমপ্লেট লোড হয়েছে`, 'info');
  };

  const handleLogoUpload = async (file: File) => {
    try {
      const res = await compressImage(file, 400, 0.9);
      setLogoSrc(res.src);
      showToast('লোগো যোগ হয়েছে', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'লোগো আপলোড করা যায়নি', 'error');
    }
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: createId('row'),
        date: '২০ জানু ২০২৭',
        day: 'বুধবার',
        subject: 'নতুন বিষয়',
        code: 'রুম ১০১',
        time: '১০:০০ - ০১:০০',
      },
    ]);
  };

  const updateRow = (id: string, patch: Partial<RoutineRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const moveRow = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= rows.length) return;
    setRows((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  /** Render crisp high-resolution A4 canvas (1240×1754) for PNG & PDF export */
  const renderRoutineCanvas = async (): Promise<HTMLCanvasElement> => {
    await ensureFontsLoaded([fontFamily, 'Anek Bangla', 'Noto Serif Bengali']);
    const W = 1240;
    const H = 1754;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    // Background
    ctx.fillStyle = baseTheme.bg;
    ctx.fillRect(0, 0, W, H);

    // Outer frame
    const pad = 42;
    drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 22);
    ctx.strokeStyle = activePrimary;
    ctx.lineWidth = baseTheme.isPrintBW ? 5 : 4;
    ctx.stroke();

    if (baseTheme.isDoubleBorder) {
      drawRoundedRect(ctx, pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2, 16);
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Header band
    const headX = pad + 26;
    const headY = pad + 26;
    const headW = W - headX * 2;
    const headH = bismillah ? 300 : 258;
    drawRoundedRect(ctx, headX, headY, headW, headH, 18);
    ctx.fillStyle = activePrimary;
    ctx.fill();

    // Accent strip under header
    ctx.fillStyle = baseTheme.accent;
    ctx.fillRect(headX + 24, headY + headH - 12, headW - 48, 8);

    // Optional Logo
    if (logoSrc) {
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const i = new Image();
          i.onload = () => resolve(i);
          i.onerror = reject;
          i.src = logoSrc;
        });
        ctx.save();
        ctx.beginPath();
        ctx.arc(headX + 86, headY + headH / 2 - 4, 52, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        ctx.drawImage(img, headX + 34, headY + headH / 2 - 56, 104, 104);
        ctx.restore();
      } catch {
        // Skip broken logo
      }
    }

    ctx.textAlign = 'center';
    let curY = headY + 46;
    if (bismillah) {
      ctx.font = `600 28px "Noto Serif Bengali", "${fontFamily}", sans-serif`;
      ctx.fillStyle = baseTheme.subHeaderText;
      ctx.fillText(fmt(bismillah), W / 2, curY);
      curY += 48;
    } else {
      curY += 16;
    }

    ctx.font = `800 54px "Anek Bangla", "${fontFamily}", sans-serif`;
    ctx.fillStyle = baseTheme.headerText;
    ctx.fillText(fmt(schoolName), W / 2, curY + 14, headW - (logoSrc ? 230 : 80));
    curY += 66;

    if (subtitle.trim()) {
      ctx.font = `500 27px "${fontFamily}", sans-serif`;
      ctx.fillStyle = baseTheme.headerText;
      ctx.globalAlpha = 0.88;
      ctx.fillText(fmt(subtitle), W / 2, curY, headW - 100);
      ctx.globalAlpha = 1;
      curY += 42;
    }

    ctx.font = `700 34px "Anek Bangla", "${fontFamily}", sans-serif`;
    ctx.fillStyle = baseTheme.subHeaderText;
    ctx.fillText(fmt(examTitle), W / 2, curY + 6, headW - 80);

    // Class badge pill
    const pillY = headY + headH + 28;
    const pillW = 620;
    drawRoundedRect(ctx, (W - pillW) / 2, pillY, pillW, 58, 29);
    ctx.fillStyle = baseTheme.isPrintBW ? '#E2E8F0' : '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = activePrimary;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = `700 28px "${fontFamily}", sans-serif`;
    ctx.fillStyle = baseTheme.text;
    ctx.fillText(fmt(className), W / 2, pillY + 38, pillW - 40);

    // Table columns calculation
    const tableX = headX;
    const tableW = headW;
    const tableTop = pillY + 86;

    type ColDef = { label: string; ratio: number; align: CanvasTextAlign; get: (r: RoutineRow) => string };
    const cols: ColDef[] = [
      { label: 'তারিখ', ratio: 0.21, align: 'center', get: (r) => fmt(r.date) },
    ];
    if (showDay) {
      cols.push({ label: 'বার', ratio: 0.16, align: 'center', get: (r) => fmt(r.day) });
    }
    cols.push({
      label: 'বিষয়',
      ratio: showDay && showCode ? 0.31 : showDay || showCode ? 0.42 : 0.56,
      align: 'left',
      get: (r) => fmt(r.subject),
    });
    if (showCode) {
      cols.push({
        label: instKind === 'coaching' ? 'কক্ষ' : 'কোড/কক্ষ',
        ratio: 0.13,
        align: 'center',
        get: (r) => fmt(r.code),
      });
    }
    cols.push({ label: 'সময়', ratio: 0.19, align: 'center', get: (r) => fmt(r.time) });

    // Normalize ratios
    const totalRatio = cols.reduce((s, c) => s + c.ratio, 0);
    const colWidths = cols.map((c) => (c.ratio / totalRatio) * tableW);

    // Table Header
    const thH = 74;
    drawRoundedRect(ctx, tableX, tableTop, tableW, thH, 12);
    ctx.fillStyle = activePrimary;
    ctx.fill();

    let cx = tableX;
    ctx.font = `700 28px "Anek Bangla", "${fontFamily}", sans-serif`;
    ctx.fillStyle = baseTheme.headerText;
    cols.forEach((c, idx) => {
      const w = colWidths[idx];
      ctx.textAlign = 'center';
      ctx.fillText(c.label, cx + w / 2, tableTop + 46, w - 16);
      cx += w;
    });

    // Table Rows
    const maxTableSpace = 860;
    const rowH = Math.max(54, Math.min(82, Math.floor(maxTableSpace / Math.max(rows.length, 1))));
    let ry = tableTop + thH + 8;

    rows.forEach((row, rIdx) => {
      ctx.fillStyle = rIdx % 2 === 0 ? '#FFFFFF' : baseTheme.rowAlt;
      drawRoundedRect(ctx, tableX, ry, tableW, rowH - 4, 8);
      ctx.fill();
      ctx.strokeStyle = baseTheme.border;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;

      let rx = tableX;
      ctx.fillStyle = baseTheme.text;
      ctx.font = `600 ${rowH < 64 ? 22 : 26}px "${fontFamily}", sans-serif`;
      cols.forEach((c, idx) => {
        const w = colWidths[idx];
        ctx.textAlign = c.align;
        const tx = c.align === 'left' ? rx + 20 : rx + w / 2;
        ctx.fillText(c.get(row), tx, ry + rowH / 2 + 6, w - 28);
        rx += w;
      });
      ry += rowH;
    });

    // Note box
    const noteY = Math.max(ry + 32, 1340);
    const noteH = 128;
    drawRoundedRect(ctx, tableX, noteY, tableW, noteH, 14);
    ctx.fillStyle = baseTheme.isPrintBW ? '#F8FAFC' : '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = baseTheme.accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `500 24px "${fontFamily}", sans-serif`;
    ctx.fillStyle = '#334155';
    const words = fmt(note).split(/\s+/);
    let line = '';
    let ly = noteY + 46;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > tableW - 60 && line) {
        ctx.fillText(line, tableX + 30, ly);
        line = word;
        ly += 36;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, tableX + 30, ly);

    // Signatures
    if (showSignatures) {
      const sigY = H - 150;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tableX + 30, sigY - 40);
      ctx.lineTo(tableX + 330, sigY - 40);
      ctx.moveTo(W - tableX - 330, sigY - 40);
      ctx.lineTo(W - tableX - 30, sigY - 40);
      ctx.stroke();

      ctx.font = `700 26px "Anek Bangla", "${fontFamily}", sans-serif`;
      ctx.fillStyle = baseTheme.text;
      ctx.textAlign = 'center';
      ctx.fillText(fmt(signLeft), tableX + 180, sigY);
      ctx.fillText(fmt(signRight), W - tableX - 180, sigY);
    }

    return canvas;
  };

  const handleDownloadPng = async () => {
    setExporting(true);
    try {
      const canvas = await renderRoutineCanvas();
      const url = canvas.toDataURL('image/png', 1);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${schoolName || 'exam-routine'}.png`;
      a.click();
      showToast('রুটিন PNG হিসেবে ডাউনলোড হয়েছে!', 'success');
    } catch {
      showToast('ডাউনলোড করতে সমস্যা হয়েছে', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadPdf = async () => {
    setExporting(true);
    try {
      const canvas = await renderRoutineCanvas();
      const url = canvas.toDataURL('image/png', 1);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      pdf.addImage(url, 'PNG', 0, 0, 210, 297);
      pdf.save(`${schoolName || 'exam-routine'}.pdf`);
      showToast('রুটিন A4 PDF হিসেবে ডাউনলোড হয়েছে!', 'success');
    } catch {
      showToast('PDF তৈরিতে সমস্যা হয়েছে', 'error');
    } finally {
      setExporting(false);
    }
  };

  /** Convert current routine into a full editable Konva project and open in Editor */
  const handleOpenInEditor = async () => {
    setExporting(true);
    try {
      const canvas = await renderRoutineCanvas();
      const dataUrl = canvas.toDataURL('image/png', 0.95);
      const elements: CanvasElement[] = [
        {
          id: createId('img'),
          type: 'image',
          name: 'রুটিন ব্যাকগ্রাউন্ড',
          src: dataUrl,
          frameShape: 'rect',
          cornerRadius: 0,
          x: 0,
          y: 0,
          width: 1240,
          height: 1754,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: true,
          imageZoom: 1,
          offsetXPercent: 0,
          offsetYPercent: 0,
          brightness: 0,
          contrast: 0,
          blur: 0,
          grayscale: false,
        },
      ];
      const newDoc: DesignDocument = {
        id: createId('proj'),
        title: `${schoolName} - রুটিন`,
        category: 'routine',
        size: { width: 1240, height: 1754, presetId: 'a4-portrait' },
        background: {
          type: 'color',
          color: baseTheme.bg,
          gradientFrom: baseTheme.bg,
          gradientTo: baseTheme.bg,
          gradientAngle: 180,
        },
        elements,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const saved = await designRepository.saveProject(newDoc);
      showToast('এডিটরে খোলা হচ্ছে — সিল, QR বা স্বাক্ষর যোগ করুন!', 'success');
      navigate(`/editor?project=${saved.id}`);
    } catch {
      showToast('এডিটরে খোলা যায়নি', 'error');
    } finally {
      setExporting(false);
    }
  };

  const routineTemplates = useMemo(() => TEMPLATES.filter((t) => t.category === 'routine'), []);

  return (
    <div className="max-w-[1360px] mx-auto px-4 md:px-6 py-8 md:py-10 min-h-[75vh] animate-fade-up">
      {/* Header Banner */}
      <div className="rounded-3xl studio-hero-bg text-white p-6 md:p-9 mb-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-amber-300 text-xs font-extrabold tracking-wide">
            স্কুল · কলেজ · মাদ্রাসা · কোচিং · কাস্টম
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-snug">
            স্মার্ট পরীক্ষার রুটিন মেকার
          </h1>
          <p className="text-emerald-100/90 text-sm md:text-base leading-relaxed">
            ৬টি রেডি ডিজাইন থিম থেকে বেছে নিন, নিজের প্রতিষ্ঠানের নাম, লোগো, বিষয় ও সময় বসান এবং
            সরাসরি উচ্চ মানের A4 PNG বা PDF ডাউনলোড করুন।
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleDownloadPng()}
            className="tap-pop inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-sm hover:bg-amber-300 disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            PNG ডাউনলোড
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleDownloadPdf()}
            className="tap-pop inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0A3F2B] font-extrabold text-sm hover:bg-emerald-50 disabled:opacity-60"
          >
            <FileText className="w-4 h-4" />
            A4 PDF
          </button>
        </div>
      </div>

      {/* Institution Type Quick Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(Object.keys(INSTITUTION_PRESETS) as InstitutionKind[]).map((kind) => {
            const active = instKind === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => applyPreset(kind)}
                className={`tap-pop px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'brand-gradient text-white shadow-sm'
                    : 'bg-white dark:bg-[#101C16] border border-slate-200 dark:border-emerald-950 text-slate-700 dark:text-slate-200 hover:border-[#0F6A44]'
                }`}
              >
                {INSTITUTION_PRESETS[kind].label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => applyPreset(instKind)}
          className="tap-pop inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#0A3F2B]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          স্যাম্পল রিসেট
        </button>
      </div>

      {/* Theme Switcher Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {ROUTINE_THEMES.map((t) => {
          const active = themeId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setThemeId(t.id);
                setCustomColor('');
              }}
              className={`tap-pop text-left rounded-2xl p-3 border transition-all ${
                active
                  ? 'border-[#0F6A44] ring-2 ring-[#0F6A44]/25 bg-white dark:bg-[#101C16] shadow-md'
                  : 'border-slate-200 dark:border-emerald-950 bg-white dark:bg-[#101C16] hover:border-[#0F6A44]/60'
              }`}
            >
              <div
                className="h-9 rounded-lg mb-2 flex items-center justify-between px-2"
                style={{ backgroundColor: t.primary }}
              >
                <span className="w-8 h-1.5 rounded-full bg-white/80" />
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: t.accent }} />
              </div>
              <p className="text-xs font-extrabold text-[#0F172A] dark:text-white truncate">
                {t.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {t.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace: Controls + Live A4 Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        {/* Left Controls */}
        <div className="xl:col-span-6 space-y-5">
          {/* Institution Details */}
          <div className="bg-white dark:bg-[#101C16] rounded-3xl p-5 md:p-6 border border-slate-200 dark:border-emerald-950 shadow-xs space-y-4">
            <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
              প্রতিষ্ঠান ও পরীক্ষার তথ্য
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  প্রতিষ্ঠানের নাম
                </label>
                <input
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  ঠিকানা / EIIN / ফোন
                </label>
                <input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  উপরের লাইন (ঐচ্ছিক, যেমন: বিসমিল্লাহ)
                </label>
                <input
                  value={bismillah}
                  onChange={(e) => setBismillah(e.target.value)}
                  placeholder="খালি রাখতে পারেন"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  পরীক্ষার শিরোনাম
                </label>
                <input
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  শ্রেণি / বিভাগ / ব্যাচ
                </label>
                <input
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  ফন্ট নির্বাচন
                </label>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-semibold"
                >
                  {BUILT_IN_FONTS.map((f) => (
                    <option key={f.id} value={f.family}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Logo, Custom Color & Toggles */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="tap-pop inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-[#0F6A44]"
              >
                <ImagePlus className="w-4 h-4 text-[#0F6A44]" />
                {logoSrc ? 'লোগো বদলান' : 'লোগো আপলোড'}
              </button>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleLogoUpload(f);
                  e.target.value = '';
                }}
              />
              {logoSrc && (
                <button
                  type="button"
                  onClick={() => setLogoSrc('')}
                  className="tap-pop p-2 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                  title="লোগো সরান"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                রঙ:
                <input
                  type="color"
                  value={activePrimary}
                  onChange={(e) => setCustomColor(e.target.value)}
                  className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200"
                />
              </label>

              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoBnDigits}
                  onChange={(e) => setAutoBnDigits(e.target.checked)}
                />
                বাংলা সংখ্যা
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showDay}
                  onChange={(e) => setShowDay(e.target.checked)}
                />
                বার
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCode}
                  onChange={(e) => setShowCode(e.target.checked)}
                />
                কোড/কক্ষ
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSignatures}
                  onChange={(e) => setShowSignatures(e.target.checked)}
                />
                স্বাক্ষর
              </label>
            </div>
          </div>

          {/* Dynamic Rows Editor */}
          <div className="bg-white dark:bg-[#101C16] rounded-3xl p-5 md:p-6 border border-slate-200 dark:border-emerald-950 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                বিষয় ও সময়সূচি ({toBanglaNumber(rows.length)}টি)
              </h2>
              <button
                type="button"
                onClick={addRow}
                className="tap-pop inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-gradient text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4" />
                নতুন সারি
              </button>
            </div>

            <div className="space-y-2.5 max-h-[420px] overflow-y-auto thin-scroll pr-1">
              {rows.map((row, idx) => (
                <div
                  key={row.id}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-2 animate-pop-in"
                >
                  <div className="grid grid-cols-12 gap-2">
                    <input
                      value={row.date}
                      onChange={(e) => updateRow(row.id, { date: e.target.value })}
                      placeholder="তারিখ"
                      className="col-span-5 sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                    />
                    <select
                      value={row.day}
                      onChange={(e) => updateRow(row.id, { day: e.target.value })}
                      className="col-span-4 sm:col-span-3 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                    >
                      {BN_DAYS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <input
                      value={row.time}
                      onChange={(e) => updateRow(row.id, { time: e.target.value })}
                      placeholder="সময়"
                      className="col-span-3 sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                    />
                    <div className="col-span-12 sm:col-span-3 flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => moveRow(idx, -1)}
                        disabled={idx === 0}
                        className="tap-pop p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                        title="উপরে"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveRow(idx, 1)}
                        disabled={idx === rows.length - 1}
                        className="tap-pop p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30"
                        title="নিচে"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        disabled={rows.length <= 1}
                        className="tap-pop p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/60 disabled:opacity-30"
                        title="মুছুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-12 gap-2">
                    <input
                      value={row.subject}
                      onChange={(e) => updateRow(row.id, { subject: e.target.value })}
                      placeholder="বিষয়ের নাম"
                      className="col-span-8 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-bold"
                    />
                    <input
                      value={row.code}
                      onChange={(e) => updateRow(row.id, { code: e.target.value })}
                      placeholder="কোড / কক্ষ"
                      className="col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Note & Signatures */}
          <div className="bg-white dark:bg-[#101C16] rounded-3xl p-5 md:p-6 border border-slate-200 dark:border-emerald-950 shadow-xs space-y-3.5">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
              বিশেষ নির্দেশনা
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={signLeft}
                onChange={(e) => setSignLeft(e.target.value)}
                placeholder="বাম স্বাক্ষর পদবি"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
              />
              <input
                value={signRight}
                onChange={(e) => setSignRight(e.target.value)}
                placeholder="ডান স্বাক্ষর পদবি"
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Right Live A4 Preview */}
        <div className="xl:col-span-6 xl:sticky xl:top-[92px] space-y-4">
          <div
            className="w-full rounded-3xl p-4 sm:p-6 shadow-xl border border-slate-200 dark:border-emerald-950"
            style={{ backgroundColor: baseTheme.bg, fontFamily: `"${fontFamily}", sans-serif` }}
          >
            <div
              className="rounded-2xl p-3 sm:p-5 space-y-4"
              style={{
                border: `${baseTheme.isPrintBW ? 3 : 2}px solid ${activePrimary}`,
                outline: baseTheme.isDoubleBorder ? `2px solid ${activePrimary}` : undefined,
                outlineOffset: baseTheme.isDoubleBorder ? '-7px' : undefined,
              }}
            >
              {/* Preview Header */}
              <div
                className="rounded-xl p-4 sm:p-5 text-center relative overflow-hidden"
                style={{ backgroundColor: activePrimary }}
              >
                {logoSrc && (
                  <img
                    src={logoSrc}
                    alt="লোগো"
                    className="w-12 h-12 rounded-full object-cover bg-white border-2 border-white/70 absolute left-3 top-1/2 -translate-y-1/2 hidden sm:block"
                  />
                )}
                {bismillah && (
                  <p
                    className="text-xs font-semibold mb-1"
                    style={{ color: baseTheme.subHeaderText }}
                  >
                    {fmt(bismillah)}
                  </p>
                )}
                <h3
                  className="text-lg sm:text-2xl font-extrabold leading-snug"
                  style={{ color: baseTheme.headerText }}
                >
                  {fmt(schoolName)}
                </h3>
                {subtitle && (
                  <p
                    className="text-[11px] sm:text-xs opacity-90 mt-0.5"
                    style={{ color: baseTheme.headerText }}
                  >
                    {fmt(subtitle)}
                  </p>
                )}
                <p
                  className="text-xs sm:text-sm font-bold mt-2"
                  style={{ color: baseTheme.subHeaderText }}
                >
                  {fmt(examTitle)}
                </p>
                <div
                  className="h-1.5 w-3/4 mx-auto rounded-full mt-3"
                  style={{ backgroundColor: baseTheme.accent }}
                />
              </div>

              {/* Class Pill */}
              <div className="text-center">
                <span
                  className="inline-block px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold"
                  style={{
                    backgroundColor: baseTheme.isPrintBW ? '#E2E8F0' : '#FFFFFF',
                    color: baseTheme.text,
                    border: `2px solid ${activePrimary}`,
                  }}
                >
                  {fmt(className)}
                </span>
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-xl border" style={{ borderColor: baseTheme.border }}>
                <table className="w-full text-xs sm:text-[13px] border-collapse">
                  <thead>
                    <tr style={{ backgroundColor: activePrimary, color: baseTheme.headerText }}>
                      <th className="py-2.5 px-2 font-bold text-center whitespace-nowrap">তারিখ</th>
                      {showDay && (
                        <th className="py-2.5 px-2 font-bold text-center whitespace-nowrap">বার</th>
                      )}
                      <th className="py-2.5 px-2.5 font-bold text-left">বিষয়</th>
                      {showCode && (
                        <th className="py-2.5 px-2 font-bold text-center whitespace-nowrap">
                          {instKind === 'coaching' ? 'কক্ষ' : 'কোড/কক্ষ'}
                        </th>
                      )}
                      <th className="py-2.5 px-2 font-bold text-center whitespace-nowrap">সময়</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr
                        key={r.id}
                        style={{
                          backgroundColor: i % 2 === 0 ? '#FFFFFF' : baseTheme.rowAlt,
                          color: baseTheme.text,
                        }}
                        className="border-t border-slate-200/70"
                      >
                        <td className="py-2 px-2 text-center whitespace-nowrap font-medium">
                          {fmt(r.date)}
                        </td>
                        {showDay && (
                          <td className="py-2 px-2 text-center whitespace-nowrap">{fmt(r.day)}</td>
                        )}
                        <td className="py-2 px-2.5 text-left font-bold">{fmt(r.subject)}</td>
                        {showCode && (
                          <td className="py-2 px-2 text-center whitespace-nowrap">{fmt(r.code)}</td>
                        )}
                        <td className="py-2 px-2 text-center whitespace-nowrap">{fmt(r.time)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Note */}
              <div
                className="rounded-xl p-3 text-[11px] sm:text-xs text-slate-700 leading-relaxed bg-white"
                style={{ border: `2px solid ${baseTheme.accent}` }}
              >
                {fmt(note)}
              </div>

              {/* Signatures */}
              {showSignatures && (
                <div className="pt-8 pb-2 flex items-end justify-between gap-4 px-2 text-xs font-bold">
                  <div className="text-center border-t border-slate-600 pt-1.5 min-w-[120px]" style={{ color: baseTheme.text }}>
                    {fmt(signLeft)}
                  </div>
                  <div className="text-center border-t border-slate-600 pt-1.5 min-w-[120px]" style={{ color: baseTheme.text }}>
                    {fmt(signRight)}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleOpenInEditor()}
              className="tap-pop flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl brand-gradient text-white text-sm font-bold shadow-md disabled:opacity-60"
            >
              <PenTool className="w-4 h-4" />
              এডিটরে আরও কাস্টমাইজ করুন
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Ready Routine Templates Gallery */}
      <section className="mt-14 pt-10 border-t border-slate-200 dark:border-emerald-950">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold text-[#0F172A] dark:text-white">
            রেডি রুটিন টেমপ্লেটসমূহ ({toBanglaNumber(routineTemplates.length)}টি)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            সরাসরি ক্যানভাস এডিটরে খুলে প্রতিটি লেখা, বর্ডার ও রঙ পরিবর্তন করুন
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {routineTemplates.map((tpl) => (
            <TemplateCard key={tpl.id} template={tpl} />
          ))}
        </div>
      </section>
    </div>
  );
}

import {
  CanvasElement,
  CategoryId,
  ImageElement,
  ShapeElement,
  ShapeKind,
  StickerElement,
  TemplateDef,
  TextElement,
} from '../types/design';
import { STICKERS } from './stickers';

const getSticker = (id: string) => STICKERS.find((s) => s.id === id)?.dataUrl || STICKERS[0].dataUrl;
const now = Date.now();
const day = 86400000;

let seq = 0;
const sid = (p: string) => `sp_${p}_${++seq}`;

function rect(
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  opts: Partial<ShapeElement> = {}
): ShapeElement {
  return {
    id: sid('r'),
    type: 'shape',
    name: opts.name || 'শেপ',
    shape: (opts.shape || 'rect') as ShapeKind,
    x,
    y,
    width,
    height,
    rotation: opts.rotation || 0,
    opacity: opts.opacity ?? 1,
    visible: true,
    locked: false,
    fill,
    stroke: opts.stroke || 'transparent',
    strokeWidth: opts.strokeWidth || 0,
    cornerRadius: opts.cornerRadius,
  };
}

function border(
  x: number,
  y: number,
  width: number,
  height: number,
  stroke: string,
  strokeWidth = 6,
  cornerRadius = 28
): ShapeElement {
  return {
    id: sid('b'),
    type: 'shape',
    name: 'বর্ডার',
    shape: 'border-frame',
    x,
    y,
    width,
    height,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    fill: 'transparent',
    stroke,
    strokeWidth,
    cornerRadius,
  };
}

function txt(
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  opts: Partial<TextElement> = {}
): TextElement {
  return {
    id: sid('t'),
    type: 'text',
    name: opts.name || text.slice(0, 22),
    text,
    x,
    y,
    width,
    height,
    rotation: opts.rotation || 0,
    opacity: opts.opacity ?? 1,
    visible: true,
    locked: false,
    fontFamily: opts.fontFamily || 'Anek Bangla',
    fontSize: opts.fontSize || 42,
    fontWeight: opts.fontWeight || 'bold',
    fontStyle: opts.fontStyle || 'normal',
    textDecoration: 'none',
    fill: opts.fill || '#0F172A',
    align: opts.align || 'center',
    letterSpacing: opts.letterSpacing ?? 0,
    lineHeight: opts.lineHeight ?? 1.3,
  };
}

function stkr(
  stickerId: string,
  x: number,
  y: number,
  width: number,
  height: number,
  rotation = 0
): StickerElement {
  return {
    id: sid('s'),
    type: 'sticker',
    name: stickerId,
    stickerId,
    svgDataUrl: getSticker(stickerId),
    x,
    y,
    width,
    height,
    rotation,
    opacity: 1,
    visible: true,
    locked: false,
  };
}

function photo(
  x: number,
  y: number,
  width: number,
  height: number,
  stroke = '#FFFFFF',
  strokeWidth = 8
): ImageElement {
  return {
    id: sid('img'),
    type: 'image',
    name: 'সংযুক্ত ছবি',
    src: '',
    frameShape: 'rounded',
    cornerRadius: 24,
    x,
    y,
    width,
    height,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    stroke,
    strokeWidth,
    imageZoom: 1,
    offsetXPercent: 0,
    offsetYPercent: 0,
    brightness: 0,
    contrast: 0,
    blur: 0,
    grayscale: false,
    isPlaceholderFrame: true,
  };
}

function mkTpl(cfg: {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<CategoryId, 'all'>;
  creatorId: string;
  creatorName: string;
  likes: number;
  uses: number;
  hasPhotoFrame?: boolean;
  bgFrom: string;
  bgTo: string;
  angle?: number;
  elements: CanvasElement[];
}): TemplateDef {
  return {
    id: cfg.id,
    title: cfg.title,
    subtitle: cfg.subtitle,
    category: cfg.category,
    creatorId: cfg.creatorId,
    creatorName: cfg.creatorName,
    likes: cfg.likes,
    uses: cfg.uses,
    isPopular: true,
    isNew: true,
    createdAt: now - day * 0.5,
    hasPhotoFrame: cfg.hasPhotoFrame,
    size: { width: 1080, height: 1080, presetId: 'fb-post' },
    background: {
      type: 'gradient',
      color: cfg.bgFrom,
      gradientFrom: cfg.bgFrom,
      gradientTo: cfg.bgTo,
      gradientAngle: cfg.angle ?? 145,
    },
    elements: cfg.elements,
  };
}

export const SPECIAL_TEMPLATES: TemplateDef[] = [
  // ================= WEATHER / ALERT (3 Templates) =================
  mkTpl({
    id: 'weather-rain-forecast',
    title: 'বৃষ্টি ও আবহাওয়ার পূর্বাভাস কার্ড',
    subtitle: 'তাপমাত্রা ও বৃষ্টির দৈনিক আপডেট',
    category: 'weather',
    creatorId: 'shakib',
    creatorName: 'সাকিব মাহমুদ',
    likes: 740,
    uses: 3420,
    bgFrom: '#0C4A6E',
    bgTo: '#0284C7',
    elements: [
      border(36, 36, 1008, 1008, '#7DD3FC', 4, 30),
      rect(75, 72, 330, 62, '#0369A1', { shape: 'rounded-rect', cornerRadius: 31 }),
      txt('আজকের আবহাওয়া', 75, 84, 330, 42, { fontFamily: 'Hind Siliguri', fontSize: 30, fill: '#E0F2FE' }),
      txt('ঢাকা বিভাগ', 640, 82, 365, 50, { fontFamily: 'Anek Bangla', fontSize: 34, fill: '#FDE047', align: 'right' }),
      stkr('weather-rain', 110, 215, 290, 270),
      txt('২৮°সে', 440, 235, 560, 175, { fontFamily: 'Baloo Da 2', fontSize: 148, fill: '#FFFFFF', align: 'left' }),
      txt('মাঝারি থেকে ভারী বৃষ্টিপাতের সম্ভাবনা', 445, 420, 560, 75, { fontFamily: 'Hind Siliguri', fontSize: 36, fill: '#BAE6FD', align: 'left' }),
      rect(75, 560, 930, 265, '#FFFFFF', { shape: 'rounded-rect', cornerRadius: 28, opacity: 0.14 }),
      txt('আর্দ্রতা: ৮২%          বাতাস: ১৫ কিমি/ঘণ্টা\nসর্বোচ্চ: ৩১°সে         সর্বনিম্ন: ২৪°সে\nবৃষ্টির সম্ভাবনা: ৭৫% (বিকাল ও রাত)', 115, 600, 850, 200, {
        fontFamily: 'Hind Siliguri',
        fontSize: 38,
        fill: '#FFFFFF',
        align: 'left',
        lineHeight: 1.65,
      }),
      rect(75, 885, 930, 100, '#F59E0B', { shape: 'rounded-rect', cornerRadius: 22 }),
      txt('বাইরে বের হলে ছাতা সাথে রাখুন · সতর্ক থাকুন', 95, 912, 890, 52, { fontFamily: 'Anek Bangla', fontSize: 36, fill: '#0F172A' }),
    ],
  }),
  mkTpl({
    id: 'weather-storm-warning',
    title: 'ঝড় ও বজ্রপাত সতর্কতা কার্ড',
    subtitle: 'জরুরি আবহাওয়া সতর্কবার্তা',
    category: 'weather',
    creatorId: 'shakib',
    creatorName: 'সাকিব মাহমুদ',
    likes: 890,
    uses: 4180,
    bgFrom: '#0F172A',
    bgTo: '#334155',
    elements: [
      rect(0, 0, 1080, 145, '#DC2626'),
      txt('⚠ জরুরি আবহাওয়া সতর্কতা', 80, 40, 920, 72, { fontFamily: 'Anek Bangla', fontSize: 56, fill: '#FFFFFF' }),
      stkr('weather-storm', 385, 195, 310, 290),
      txt('কালবৈশাখী ঝড় ও\nবজ্রপাতের আশঙ্কা', 100, 510, 880, 175, { fontFamily: 'Anek Bangla', fontSize: 70, fill: '#FACC15' }),
      rect(90, 715, 900, 190, '#1E293B', { shape: 'rounded-rect', cornerRadius: 24, stroke: '#FACC15', strokeWidth: 4 }),
      txt('আজ সন্ধ্যা ৬:০০ থেকে রাত ১১:০০ পর্যন্ত\nনিরাপদ আশ্রয়ে থাকুন এবং অপ্রয়োজনে বাইরে যাবেন না।', 120, 755, 840, 120, {
        fontFamily: 'Hind Siliguri',
        fontSize: 34,
        fill: '#F1F5F9',
        lineHeight: 1.5,
      }),
      txt('সূত্র: আবহাওয়া অধিদপ্তর · আপনার পোর্টালের নাম', 100, 948, 880, 58, {
        fontFamily: 'Hind Siliguri',
        fontSize: 28,
        fill: '#94A3B8',
      }),
    ],
  }),
  mkTpl({
    id: 'weather-loadshedding-update',
    title: 'লোডশেডিং ও সার্ভিস আপডেট',
    subtitle: 'বিদ্যুৎ/ইন্টারনেট বন্ধের নোটিশ',
    category: 'weather',
    creatorId: 'shakib',
    creatorName: 'সাকিব মাহমুদ',
    likes: 650,
    uses: 2940,
    bgFrom: '#1C1917',
    bgTo: '#451A03',
    elements: [
      border(38, 38, 1004, 1004, '#F59E0B', 6, 28),
      stkr('power-alert', 450, 90, 180, 170),
      txt('বিদ্যুৎ সরবরাহ আপডেট', 100, 290, 880, 95, { fontFamily: 'Anek Bangla', fontSize: 64, fill: '#FDE047' }),
      txt('জরুরি মেরামত কাজের জন্য সাময়িক লোডশেডিং', 100, 395, 880, 68, { fontFamily: 'Hind Siliguri', fontSize: 34, fill: '#FED7AA' }),
      rect(100, 505, 880, 275, '#FFFFFF', { shape: 'rounded-rect', cornerRadius: 24 }),
      txt('তারিখ: ২০ ডিসেম্বর ২০২৬ (রবিবার)\nসময়: সকাল ৯:০০ – দুপুর ১:০০ পর্যন্ত\nএলাকা: সদর ও পার্শ্ববর্তী অঞ্চলসমূহ', 140, 550, 800, 195, {
        fontFamily: 'Hind Siliguri',
        fontSize: 40,
        fill: '#0F172A',
        align: 'left',
        lineHeight: 1.6,
      }),
      rect(100, 835, 880, 115, '#F59E0B', { shape: 'rounded-rect', cornerRadius: 20 }),
      txt('সাময়িক অসুবিধার জন্য আমরা আন্তরিকভাবে দুঃখিত\nহটলাইন: ১৬৯৯৯ / আপনার এলাকার নাম', 120, 855, 840, 80, {
        fontFamily: 'Hind Siliguri',
        fontSize: 30,
        fill: '#0F172A',
      }),
    ],
  }),

  // ================= QUIZ / POLL (3 Templates) =================
  mkTpl({
    id: 'quiz-abcd-purple',
    title: 'আজকের কুইজ (A, B, C, D)',
    subtitle: 'ফেসবুক পেজ এনগেজমেন্ট কার্ড',
    category: 'quiz',
    creatorId: 'nusrat',
    creatorName: 'নুসরাত জাহান',
    likes: 920,
    uses: 4510,
    bgFrom: '#4C1D95',
    bgTo: '#7C3AED',
    elements: [
      stkr('quiz-badge', 355, 65, 370, 115),
      rect(75, 210, 930, 200, '#FFFFFF', { shape: 'rounded-rect', cornerRadius: 28 }),
      txt('বাংলাদেশের জাতীয় পাখির\nনাম কী?', 110, 245, 860, 140, { fontFamily: 'Anek Bangla', fontSize: 52, fill: '#2E1065' }),
      rect(75, 455, 930, 96, '#EDE9FE', { shape: 'rounded-rect', cornerRadius: 20 }),
      txt('A.  দোয়েল', 125, 480, 820, 52, { fontFamily: 'Anek Bangla', fontSize: 40, fill: '#2E1065', align: 'left' }),
      rect(75, 575, 930, 96, '#EDE9FE', { shape: 'rounded-rect', cornerRadius: 20 }),
      txt('B.  ময়ূর', 125, 600, 820, 52, { fontFamily: 'Anek Bangla', fontSize: 40, fill: '#2E1065', align: 'left' }),
      rect(75, 695, 930, 96, '#EDE9FE', { shape: 'rounded-rect', cornerRadius: 20 }),
      txt('C.  টিয়া', 125, 720, 820, 52, { fontFamily: 'Anek Bangla', fontSize: 40, fill: '#2E1065', align: 'left' }),
      rect(75, 815, 930, 96, '#EDE9FE', { shape: 'rounded-rect', cornerRadius: 20 }),
      txt('D.  কোকিল', 125, 840, 820, 52, { fontFamily: 'Anek Bangla', fontSize: 40, fill: '#2E1065', align: 'left' }),
      txt('সঠিক উত্তরটি কমেন্টে লিখুন! 👇', 120, 955, 840, 62, { fontFamily: 'Baloo Da 2', fontSize: 40, fill: '#FDE047' }),
    ],
  }),
  mkTpl({
    id: 'quiz-poll-emerald',
    title: 'মতামত ও পোল কার্ড (A–D)',
    subtitle: 'পাঠকের মতামত জানার কার্ড',
    category: 'quiz',
    creatorId: 'nusrat',
    creatorName: 'নুসরাত জাহান',
    likes: 780,
    uses: 3690,
    bgFrom: '#064E3B',
    bgTo: '#0F6A44',
    elements: [
      rect(310, 68, 460, 74, '#F59E0B', { shape: 'rounded-rect', cornerRadius: 37 }),
      txt('আপনার মতামত দিন', 310, 84, 460, 48, { fontFamily: 'Anek Bangla', fontSize: 34, fill: '#0F172A' }),
      txt('আপনার মতে কোন বিষয়টি\nসবচেয়ে বেশি গুরুত্বপূর্ণ?', 90, 190, 900, 160, { fontFamily: 'Anek Bangla', fontSize: 58, fill: '#FFFFFF' }),
      rect(85, 400, 440, 180, '#FFFFFF', { shape: 'rounded-rect', cornerRadius: 24 }),
      txt('A\nশিক্ষার মান উন্নয়ন', 105, 438, 400, 115, { fontFamily: 'Hind Siliguri', fontSize: 36, fill: '#0A3F2B' }),
      rect(555, 400, 440, 180, '#FFFFFF', { shape: 'rounded-rect', cornerRadius: 24 }),
      txt('B\nস্বাস্থ্যসেবা নিশ্চিত', 575, 438, 400, 115, { fontFamily: 'Hind Siliguri', fontSize: 36, fill: '#0A3F2B' }),
      rect(85, 610, 440, 180, '#FFFFFF', { shape: 'rounded-rect', cornerRadius: 24 }),
      txt('C\nরাস্তাঘাট মেরামত', 105, 648, 400, 115, { fontFamily: 'Hind Siliguri', fontSize: 36, fill: '#0A3F2B' }),
      rect(555, 610, 440, 180, '#FFFFFF', { shape: 'rounded-rect', cornerRadius: 24 }),
      txt('D\nকর্মসংস্থান সৃষ্টি', 575, 648, 400, 115, { fontFamily: 'Hind Siliguri', fontSize: 36, fill: '#0A3F2B' }),
      rect(150, 860, 780, 90, '#022C22', { shape: 'rounded-rect', cornerRadius: 45, stroke: '#FDE047', strokeWidth: 3 }),
      txt('A, B, C নাকি D? কমেন্টে জানান', 170, 882, 740, 50, { fontFamily: 'Hind Siliguri', fontSize: 34, fill: '#FDE047' }),
    ],
  }),
  mkTpl({
    id: 'quiz-dark-trivia',
    title: 'ডার্ক গোল্ড কুইজ ট্রাইভিয়া',
    subtitle: 'ইসলামিক বা সাধারণ জ্ঞান কুইজ',
    category: 'quiz',
    creatorId: 'rafiq',
    creatorName: 'রাফিকুল ইসলাম',
    likes: 830,
    uses: 3940,
    bgFrom: '#0F172A',
    bgTo: '#1E293B',
    elements: [
      border(40, 40, 1000, 1000, '#F59E0B', 5, 28),
      txt('সাধারণ জ্ঞান কুইজ #০১', 100, 85, 880, 65, { fontFamily: 'Hind Siliguri', fontSize: 36, fill: '#FACC15' }),
      txt('বিশ্বের দীর্ঘতম সমুদ্র সৈকত\nকোন দেশে অবস্থিত?', 100, 195, 880, 165, { fontFamily: 'Anek Bangla', fontSize: 56, fill: '#FFFFFF' }),
      rect(100, 420, 880, 92, '#1E293B', { shape: 'rounded-rect', cornerRadius: 18, stroke: '#F59E0B', strokeWidth: 3 }),
      txt('A)  ভারত', 140, 444, 800, 48, { fontFamily: 'Hind Siliguri', fontSize: 36, fill: '#F8FAFC', align: 'left' }),
      rect(100, 535, 880, 92, '#1E293B', { shape: 'rounded-rect', cornerRadius: 18, stroke: '#F59E0B', strokeWidth: 3 }),
      txt('B)  বাংলাদেশ', 140, 559, 800, 48, { fontFamily: 'Hind Siliguri', fontSize: 36, fill: '#F8FAFC', align: 'left' }),
      rect(100, 650, 880, 92, '#1E293B', { shape: 'rounded-rect', cornerRadius: 18, stroke: '#F59E0B', strokeWidth: 3 }),
      txt('C)  ব্রাজিল', 140, 674, 800, 48, { fontFamily: 'Hind Siliguri', fontSize: 36, fill: '#F8FAFC', align: 'left' }),
      rect(100, 765, 880, 92, '#1E293B', { shape: 'rounded-rect', cornerRadius: 18, stroke: '#F59E0B', strokeWidth: 3 }),
      txt('D)  অস্ট্রেলিয়া', 140, 789, 800, 48, { fontFamily: 'Hind Siliguri', fontSize: 36, fill: '#F8FAFC', align: 'left' }),
      txt('শেয়ার করে বন্ধুদের যাচাই করুন · আপনার পেজ', 100, 925, 880, 58, { fontFamily: 'Hind Siliguri', fontSize: 30, fill: '#CBD5E1' }),
    ],
  }),

  // ================= FACT CHECK (3 Templates) =================
  mkTpl({
    id: 'factcheck-true-green',
    title: 'ফ্যাক্ট চেক: সত্য (True) কার্ড',
    subtitle: 'যাচাইকৃত সত্য খবর স্ট্যাম্প',
    category: 'factcheck',
    creatorId: 'shakib',
    creatorName: 'সাকিব মাহমুদ',
    likes: 810,
    uses: 3820,
    hasPhotoFrame: true,
    bgFrom: '#F0FDF4',
    bgTo: '#DCFCE7',
    elements: [
      rect(0, 0, 1080, 128, '#15803D'),
      txt('ফ্যাক্ট চেক রিপোর্ট', 60, 32, 620, 68, { fontFamily: 'Anek Bangla', fontSize: 50, fill: '#FFFFFF', align: 'left' }),
      txt('VERIFIED', 720, 42, 300, 50, { fontFamily: 'Montserrat', fontSize: 30, fill: '#BBF7D0', align: 'right', letterSpacing: 4 }),
      photo(65, 165, 950, 420, '#16A34A', 8),
      stkr('stamp-true', 590, 420, 400, 165, -10),
      txt('দাবি: সামাজিক মাধ্যমে ছড়ানো\nতথ্যটি যাচাই করা হয়েছে', 75, 625, 930, 125, {
        fontFamily: 'Anek Bangla',
        fontSize: 44,
        fill: '#0F172A',
        align: 'left',
      }),
      rect(70, 775, 940, 175, '#FFFFFF', { shape: 'rounded-rect', cornerRadius: 20, stroke: '#16A34A', strokeWidth: 4 }),
      txt('সত্যতা যাচাই: বিশ্বস্ত সূত্র ও অফিসিয়াল\nনথি অনুযায়ী প্রকাশিত এই তথ্যটি সম্পূর্ণ সত্য।', 110, 815, 860, 105, {
        fontFamily: 'Hind Siliguri',
        fontSize: 34,
        fill: '#14532D',
        align: 'left',
        lineHeight: 1.45,
      }),
      txt('সূত্র: ফ্যাক্ট চেক ডেস্ক · ১৯ ডিসেম্বর ২০২৬', 75, 985, 930, 50, {
        fontFamily: 'Hind Siliguri',
        fontSize: 28,
        fill: '#15803D',
        align: 'left',
      }),
    ],
  }),
  mkTpl({
    id: 'factcheck-fake-red',
    title: 'ফ্যাক্ট চেক: মিথ্যা (Fake) কার্ড',
    subtitle: 'ভুয়া খবর শনাক্তকরণ স্ট্যাম্প',
    category: 'factcheck',
    creatorId: 'shakib',
    creatorName: 'সাকিব মাহমুদ',
    likes: 1120,
    uses: 5490,
    hasPhotoFrame: true,
    bgFrom: '#FEF2F2',
    bgTo: '#FEE2E2',
    elements: [
      rect(0, 0, 1080, 128, '#B91C1C'),
      txt('ফ্যাক্ট চেক সতর্কতা', 60, 32, 650, 68, { fontFamily: 'Anek Bangla', fontSize: 50, fill: '#FFFFFF', align: 'left' }),
      txt('FAKE NEWS', 720, 42, 300, 50, { fontFamily: 'Montserrat', fontSize: 28, fill: '#FECACA', align: 'right', letterSpacing: 3 }),
      photo(65, 165, 950, 420, '#DC2626', 8),
      stkr('stamp-fake', 590, 415, 400, 165, -12),
      txt('ভাইরাল দাবি: এখানে গুজব বা\nভুয়া সংবাদের শিরোনাম লিখুন', 75, 625, 930, 125, {
        fontFamily: 'Anek Bangla',
        fontSize: 44,
        fill: '#450A0A',
        align: 'left',
      }),
      rect(70, 775, 940, 175, '#FFFFFF', { shape: 'rounded-rect', cornerRadius: 20, stroke: '#DC2626', strokeWidth: 4 }),
      txt('প্রকৃত সত্য: এটি সম্পূর্ণ ভিত্তিহীন ও এডিটেড।\nযাচাই না করে দয়া করে শেয়ার করবেন না।', 110, 815, 860, 105, {
        fontFamily: 'Hind Siliguri',
        fontSize: 34,
        fill: '#7F1D1D',
        align: 'left',
        lineHeight: 1.45,
      }),
      txt('সূত্র: ফ্যাক্ট চেক ডেস্ক · সচেতন থাকুন', 75, 985, 930, 50, {
        fontFamily: 'Hind Siliguri',
        fontSize: 28,
        fill: '#B91C1C',
        align: 'left',
      }),
    ],
  }),
  mkTpl({
    id: 'factcheck-rumor-amber',
    title: 'ফ্যাক্ট চেক: গুজব (Rumor) কার্ড',
    subtitle: 'বিভ্রান্তিকর তথ্য যাচাই কার্ড',
    category: 'factcheck',
    creatorId: 'shakib',
    creatorName: 'সাকিব মাহমুদ',
    likes: 760,
    uses: 3560,
    hasPhotoFrame: true,
    bgFrom: '#FFFBEB',
    bgTo: '#FEF3C7',
    elements: [
      rect(0, 0, 1080, 128, '#B45309'),
      txt('গুজব বনাম সত্য', 60, 32, 650, 68, { fontFamily: 'Anek Bangla', fontSize: 50, fill: '#FFFFFF', align: 'left' }),
      txt('RUMOR ALERT', 700, 42, 320, 50, { fontFamily: 'Montserrat', fontSize: 28, fill: '#FDE68A', align: 'right', letterSpacing: 2 }),
      photo(65, 165, 950, 420, '#D97706', 8),
      stkr('stamp-rumor', 590, 415, 400, 165, -10),
      txt('ছড়িয়ে পড়া দাবি: পুরনো ছবি বা\nভুল প্রসঙ্গে তথ্য প্রচার করা হচ্ছে', 75, 625, 930, 125, {
        fontFamily: 'Anek Bangla',
        fontSize: 44,
        fill: '#451A03',
        align: 'left',
      }),
      rect(70, 775, 940, 175, '#FFFFFF', { shape: 'rounded-rect', cornerRadius: 20, stroke: '#D97706', strokeWidth: 4 }),
      txt('সতর্কবার্তা: এটি একটি বিভ্রান্তিকর গুজব।\nসঠিক তথ্যের জন্য নির্ভরযোগ্য সংবাদমাধ্যম অনুসরণ করুন।', 110, 815, 860, 105, {
        fontFamily: 'Hind Siliguri',
        fontSize: 33,
        fill: '#78350F',
        align: 'left',
        lineHeight: 1.45,
      }),
      txt('সূত্র: আপনার পেজ / ফ্যাক্ট চেক টিম', 75, 985, 930, 50, {
        fontFamily: 'Hind Siliguri',
        fontSize: 28,
        fill: '#B45309',
        align: 'left',
      }),
    ],
  }),
];

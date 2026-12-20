import { svgToDataUrl } from '../utils/image';

export interface StickerDef {
  id: string;
  label: string;
  category: 'islamic' | 'celebration' | 'badge' | 'decor' | 'election';
  svg: string;
}

const RAW_STICKERS: StickerDef[] = [
  {
    id: 'crescent-gold',
    label: 'চাঁদ ও তারা',
    category: 'islamic',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M72 18a42 42 0 1 0 26 74 34 34 0 1 1-26-74Z" fill="#F59E0B"/><path d="M84 30l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#FDE68A"/></svg>`,
  },
  {
    id: 'lantern-emerald',
    label: 'ইসলামিক ফানুস',
    category: 'islamic',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 160"><line x1="50" y1="0" x2="50" y2="26" stroke="#D97706" stroke-width="4"/><path d="M35 30h30l6 14H29z" fill="#0B5D1E"/><path d="M26 44h48l8 42-12 36H30L18 86z" fill="#F59E0B" opacity="0.92"/><path d="M36 52h28l5 32-8 26H39l-8-26z" fill="#FEF3C7"/><path d="M32 122h36l-8 14H40z" fill="#0B5D1E"/><circle cx="50" cy="144" r="6" fill="#D97706"/></svg>`,
  },
  {
    id: 'mosque-silhouette',
    label: 'মসজিদ মিনার',
    category: 'islamic',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 130"><path d="M18 125V58l8-28 8 28v67zM186 125V58l8-28 8 28v67z" fill="#0B5D1E"/><path d="M52 125V82c0-26 26-44 58-56 32 12 58 30 58 56v43z" fill="#0F7A2E"/><path d="M92 125v-26a18 18 0 0 1 36 0v26z" fill="#E8F5EC"/><rect x="8" y="120" width="204" height="8" rx="4" fill="#0B5D1E"/><circle cx="110" cy="18" r="5" fill="#F59E0B"/></svg>`,
  },
  {
    id: 'birthday-cake',
    label: 'জন্মদিনের কেক',
    category: 'celebration',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="20" y="64" width="80" height="40" rx="8" fill="#EC4899"/><path d="M20 72c10 10 20 10 27 0s20-10 26 0 17 10 27 0v-8H20z" fill="#FDF2F8"/><rect x="30" y="42" width="60" height="24" rx="6" fill="#F472B6"/><rect x="44" y="24" width="6" height="18" rx="2" fill="#F59E0B"/><rect x="57" y="20" width="6" height="22" rx="2" fill="#3B82F6"/><rect x="70" y="24" width="6" height="18" rx="2" fill="#10B981"/><path d="M47 12c4 6 4 10 0 12-4-2-4-6 0-12zM60 8c4 6 4 10 0 12-4-2-4-6 0-12zM73 12c4 6 4 10 0 12-4-2-4-6 0-12z" fill="#FDE047"/></svg>`,
  },
  {
    id: 'balloon-pair',
    label: 'বেলুন জোড়া',
    category: 'celebration',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140"><path d="M42 94c-2 16 8 24 4 38M76 86c4 18-6 26-2 46" stroke="#64748B" stroke-width="2" fill="none"/><ellipse cx="42" cy="54" rx="26" ry="34" fill="#E11D48"/><ellipse cx="34" cy="40" rx="6" ry="10" fill="#FDA4AF" opacity="0.65"/><ellipse cx="78" cy="48" rx="24" ry="32" fill="#F59E0B"/><ellipse cx="71" cy="34" rx="5" ry="9" fill="#FEF3C7" opacity="0.65"/></svg>`,
  },
  {
    id: 'heart-rose',
    label: 'ভালোবাসার হার্ট',
    category: 'celebration',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 104C22 76 12 52 12 36a24 24 0 0 1 48-6 24 24 0 0 1 48 6c0 16-10 40-48 68z" fill="#E11D48"/><path d="M36 28a12 12 0 0 0-12 12" stroke="#FECDD3" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`,
  },
  {
    id: 'ribbon-gold',
    label: 'গোল্ডেন রিবন',
    category: 'badge',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 70"><path d="M8 14h224l-14 21 14 21H8l14-21z" fill="#D97706"/><path d="M26 10h188v50H26z" fill="#F59E0B" stroke="#FEF3C7" stroke-width="2"/></svg>`,
  },
  {
    id: 'breaking-badge',
    label: 'ব্রেকিং নিউজ ব্যাজ',
    category: 'badge',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 64"><rect width="220" height="64" rx="10" fill="#DC2626"/><rect x="6" y="6" width="208" height="52" rx="7" fill="none" stroke="#FEE2E2" stroke-width="2"/><text x="110" y="42" text-anchor="middle" font-family="Hind Siliguri, sans-serif" font-weight="800" font-size="28" fill="#FFFFFF">ব্রেকিং নিউজ</text></svg>`,
  },
  {
    id: 'seal-green',
    label: 'প্রিমিয়াম সিল',
    category: 'badge',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><polygon points="60,4 74,18 94,14 98,34 116,44 106,62 116,80 98,90 94,110 74,106 60,118 46,106 26,110 22,90 4,80 14,62 4,44 22,34 26,14 46,18" fill="#0B5D1E"/><circle cx="60" cy="61" r="39" fill="none" stroke="#FDE047" stroke-width="3"/><text x="60" y="69" text-anchor="middle" font-family="Hind Siliguri, sans-serif" font-weight="700" font-size="22" fill="#FEF08A">শুভেচ্ছা</text></svg>`,
  },
  {
    id: 'corner-floral',
    label: 'আলংকারিক কোণা',
    category: 'decor',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140"><path d="M10 130V18h112" stroke="#D97706" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M22 108V30h78" stroke="#0F7A2E" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="22" cy="30" r="8" fill="#F59E0B"/><circle cx="60" cy="18" r="5" fill="#0F7A2E"/><circle cx="18" cy="68" r="5" fill="#0F7A2E"/></svg>`,
  },
  {
    id: 'confetti-burst',
    label: 'উৎসব কনফেটি',
    category: 'decor',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><circle cx="26" cy="30" r="6" fill="#EC4899"/><circle cx="128" cy="22" r="7" fill="#F59E0B"/><rect x="52" y="18" width="12" height="5" rx="2" transform="rotate(35 52 18)" fill="#0F7A2E"/><rect x="92" y="42" width="14" height="5" rx="2" transform="rotate(-25 92 42)" fill="#3B82F6"/><polygon points="74,80 80,68 86,80 74,80" fill="#E11D48"/><circle cx="40" cy="86" r="5" fill="#F59E0B"/><circle cx="124" cy="92" r="6" fill="#10B981"/><rect x="14" y="60" width="10" height="4" rx="2" transform="rotate(-40 14 60)" fill="#8B5CF6"/></svg>`,
  },
  {
    id: 'vote-stamp',
    label: 'ভোট ও সমর্থন ব্যাজ',
    category: 'election',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#0B5D1E" stroke="#FDE047" stroke-width="5"/><path d="M36 62l16 16 32-36" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'weather-rain',
    label: 'বৃষ্টি ও মেঘ আইকন',
    category: 'decor',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 130"><circle cx="96" cy="40" r="22" fill="#FBBF24"/><path d="M34 80h74a22 22 0 0 0 2-44 30 30 0 0 0-58-6 24 24 0 0 0-18 50z" fill="#E0F2FE" stroke="#38BDF8" stroke-width="3"/><line x1="46" y1="92" x2="38" y2="114" stroke="#0EA5E9" stroke-width="6" stroke-linecap="round"/><line x1="72" y1="92" x2="64" y2="114" stroke="#0EA5E9" stroke-width="6" stroke-linecap="round"/><line x1="98" y1="92" x2="90" y2="114" stroke="#0EA5E9" stroke-width="6" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'weather-storm',
    label: 'ঝড় ও বজ্রপাত আইকন',
    category: 'decor',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 130"><path d="M30 74h80a22 22 0 0 0 2-44 32 32 0 0 0-62-4 24 24 0 0 0-20 48z" fill="#334155" stroke="#94A3B8" stroke-width="3"/><polygon points="74,64 52,96 70,96 60,126 94,86 74,86" fill="#FACC15" stroke="#B45309" stroke-width="2"/></svg>`,
  },
  {
    id: 'weather-sun',
    label: 'তাপমাত্রা ও সূর্য',
    category: 'decor',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="28" fill="#F59E0B" stroke="#FEF08A" stroke-width="4"/><g stroke="#F59E0B" stroke-width="6" stroke-linecap="round"><line x1="60" y1="10" x2="60" y2="22"/><line x1="60" y1="98" x2="60" y2="110"/><line x1="10" y1="60" x2="22" y2="60"/><line x1="98" y1="60" x2="110" y2="60"/><line x1="25" y1="25" x2="34" y2="34"/><line x1="86" y1="86" x2="95" y2="95"/><line x1="95" y1="25" x2="86" y2="34"/><line x1="34" y1="86" x2="25" y2="95"/></g></svg>`,
  },
  {
    id: 'power-alert',
    label: 'বিদ্যুৎ/সতর্কতা আইকন',
    category: 'badge',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 120"><polygon points="65,8 122,110 8,110" fill="#F59E0B" stroke="#FEF3C7" stroke-width="5" stroke-linejoin="round"/><polygon points="71,38 50,74 65,74 58,98 84,64 68,64" fill="#0F172A"/></svg>`,
  },
  {
    id: 'quiz-badge',
    label: 'কুইজ ও পোল ব্যাজ',
    category: 'badge',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 68"><rect width="220" height="68" rx="34" fill="#F59E0B"/><rect x="5" y="5" width="210" height="58" rx="29" fill="none" stroke="#FFFFFF" stroke-width="3"/><text x="110" y="45" text-anchor="middle" font-family="Hind Siliguri, sans-serif" font-weight="800" font-size="30" fill="#0F172A">আজকের কুইজ?</text></svg>`,
  },
  {
    id: 'stamp-true',
    label: 'সত্য (TRUE) স্ট্যাম্প',
    category: 'badge',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100"><rect x="6" y="6" width="228" height="88" rx="14" fill="rgba(22,163,74,0.14)" stroke="#16A34A" stroke-width="8"/><rect x="16" y="16" width="208" height="68" rx="9" fill="none" stroke="#16A34A" stroke-width="3" stroke-dasharray="10 6"/><text x="120" y="56" text-anchor="middle" font-family="Hind Siliguri, sans-serif" font-weight="800" font-size="38" fill="#15803D">✓ সত্য</text><text x="120" y="79" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="16" letter-spacing="4" fill="#15803D">VERIFIED TRUE</text></svg>`,
  },
  {
    id: 'stamp-fake',
    label: 'মিথ্যা (FAKE) স্ট্যাম্প',
    category: 'badge',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100"><rect x="6" y="6" width="228" height="88" rx="14" fill="rgba(220,38,38,0.14)" stroke="#DC2626" stroke-width="8"/><rect x="16" y="16" width="208" height="68" rx="9" fill="none" stroke="#DC2626" stroke-width="3" stroke-dasharray="10 6"/><text x="120" y="56" text-anchor="middle" font-family="Hind Siliguri, sans-serif" font-weight="800" font-size="38" fill="#DC2626">✕ মিথ্যা</text><text x="120" y="79" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="16" letter-spacing="4" fill="#DC2626">FAKE NEWS</text></svg>`,
  },
  {
    id: 'stamp-rumor',
    label: 'গুজব (RUMOR) স্ট্যাম্প',
    category: 'badge',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100"><rect x="6" y="6" width="228" height="88" rx="14" fill="rgba(217,119,6,0.16)" stroke="#D97706" stroke-width="8"/><rect x="16" y="16" width="208" height="68" rx="9" fill="none" stroke="#D97706" stroke-width="3" stroke-dasharray="10 6"/><text x="120" y="56" text-anchor="middle" font-family="Hind Siliguri, sans-serif" font-weight="800" font-size="38" fill="#B45309">⚠ গুজব</text><text x="120" y="79" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="800" font-size="16" letter-spacing="4" fill="#B45309">MISLEADING</text></svg>`,
  },
];

export const STICKERS = RAW_STICKERS.map((s) => ({
  ...s,
  dataUrl: svgToDataUrl(s.svg),
}));

export const GRADIENT_SWATCHES = [
  { label: 'সবুজ গার্ডেন', from: '#0B5D1E', to: '#15803D', angle: 135 },
  { label: 'সফট মিন্ট', from: '#DCFCE7', to: '#F0FDF4', angle: 160 },
  { label: 'রয়েল গোল্ড', from: '#78350F', to: '#F59E0B', angle: 135 },
  { label: 'ক্রিমসন রেড', from: '#991B1B', to: '#EF4444', angle: 135 },
  { label: 'মিডনাইট নেভি', from: '#0F172A', to: '#1D4ED8', angle: 145 },
  { label: 'রোজ ব্লসম', from: '#9D174D', to: '#F472B6', angle: 135 },
  { label: 'সানসেট অরেঞ্জ', from: '#C2410C', to: '#FBBF24', angle: 135 },
  { label: 'টিল ওশান', from: '#115E59', to: '#14B8A6', angle: 135 },
];

export const SOLID_COLOR_SWATCHES = [
  '#FFFFFF',
  '#F1F5F9',
  '#0F172A',
  '#0B5D1E',
  '#0F7A2E',
  '#DCFCE7',
  '#DC2626',
  '#F59E0B',
  '#FEF3C7',
  '#2563EB',
  '#DB2777',
  '#7C3AED',
];

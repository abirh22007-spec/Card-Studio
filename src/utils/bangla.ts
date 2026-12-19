const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export const BN_DAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
];

export const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

/** Convert English digits in a number or string into Bangla numerals */
export function toBanglaNumber(input: number | string): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

/** Format large counts nicely in Bangla (e.g. ১২.৪ হাজার) */
export function formatBanglaCount(count: number): string {
  if (count >= 1000) {
    const k = (count / 1000).toFixed(1).replace(/\.0$/, '');
    return `${toBanglaNumber(k)} হাজার`;
  }
  return toBanglaNumber(count);
}

/** Format timestamp to human readable Bangla date */
export function formatBanglaDate(timestamp: number): string {
  const date = new Date(timestamp);
  const day = toBanglaNumber(date.getDate());
  const month = BN_MONTHS[date.getMonth()];
  const year = toBanglaNumber(date.getFullYear());
  return `${day} ${month} ${year}`;
}

export function createId(prefix = 'el'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Ensures all loaded Bangla Google Fonts are ready before exporting canvas */
export async function ensureFontsLoaded(families: string[] = []): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    const unique = Array.from(
      new Set([
        'Hind Siliguri',
        'Noto Sans Bengali',
        'Noto Serif Bengali',
        'Anek Bangla',
        'Tiro Bangla',
        'Baloo Da 2',
        'Galada',
        'Mina',
        'Atma',
        'Alkatra',
        'Poppins',
        'Montserrat',
        'Playfair Display',
        'Oswald',
        'Dancing Script',
        'Bebas Neue',
        'Lobster',
        'Merriweather',
        ...families,
      ])
    );
    await Promise.allSettled(
      unique.map((family) => document.fonts.load(`600 24px "${family}"`))
    );
    await document.fonts.ready;
  } catch {
    // Proceed even if a single font fails in offline mode
  }
}

export const BUILT_IN_FONTS = [
  { id: 'hind', name: 'হিন্দ শিলিগুড়ি', family: 'Hind Siliguri', sample: 'আপনার পছন্দের ডিজাইন', category: 'bangla' as const },
  { id: 'anek', name: 'অনেক বাংলা', family: 'Anek Bangla', sample: 'সুন্দর বাংলা শিরোনাম', category: 'display' as const },
  { id: 'noto', name: 'নোটো স্যান্স বাংলা', family: 'Noto Sans Bengali', sample: 'পরিষ্কার ও আধুনিক লেখা', category: 'bangla' as const },
  { id: 'noto-serif', name: 'নোটো সেরিফ বাংলা (নতুন)', family: 'Noto Serif Bengali', sample: 'মার্জিত পত্রিকা ও রুটিন', category: 'bangla' as const },
  { id: 'tiro', name: 'তিরো বাংলা', family: 'Tiro Bangla', sample: 'কাব্যিক শুভেচ্ছা বার্তা', category: 'bangla' as const },
  { id: 'baloo', name: 'বালু দা ২', family: 'Baloo Da 2', sample: 'উৎসবের রঙিন কার্ড', category: 'display' as const },
  { id: 'galada', name: 'গালাদা (আলংকারিক)', family: 'Galada', sample: 'ঈদ মোবারক শুভেচ্ছা', category: 'display' as const },
  { id: 'mina', name: 'মিনা (নতুন)', family: 'Mina', sample: 'সহজ ও আকর্ষণীয় ফন্ট', category: 'bangla' as const },
  { id: 'atma', name: 'আত্মা (হাতে লেখা)', family: 'Atma', sample: 'আনন্দের জন্মদিন কার্ড', category: 'display' as const },
  { id: 'alkatra', name: 'আলকাত্রা (ক্যালিগ্রাফি)', family: 'Alkatra', sample: 'শুভ নববর্ষ ১৪৩৩', category: 'display' as const },
  { id: 'poppins', name: 'Poppins (English)', family: 'Poppins', sample: 'Happy Birthday 2026', category: 'english' as const },
  { id: 'montserrat', name: 'Montserrat (Modern)', family: 'Montserrat', sample: 'CREATIVE STUDIO BD', category: 'english' as const },
  { id: 'playfair', name: 'Playfair Display (Serif)', family: 'Playfair Display', sample: 'Happy Anniversary', category: 'english' as const },
  { id: 'merriweather', name: 'Merriweather (Editorial)', family: 'Merriweather', sample: 'Breaking News Daily', category: 'english' as const },
  { id: 'oswald', name: 'Oswald (Bold Poster)', family: 'Oswald', sample: 'MEGA SALE 50% OFF', category: 'english' as const },
  { id: 'bebas', name: 'Bebas Neue (Headline)', family: 'Bebas Neue', sample: 'EXAM ROUTINE 2026', category: 'english' as const },
  { id: 'dancing', name: 'Dancing Script (Script)', family: 'Dancing Script', sample: 'With Best Wishes', category: 'english' as const },
  { id: 'lobster', name: 'Lobster (Display)', family: 'Lobster', sample: 'Congratulations!', category: 'english' as const },
];

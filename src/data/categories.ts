import { CategoryId } from '../types/design';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  icon:
    | 'LayoutGrid'
    | 'Cake'
    | 'HeartHandshake'
    | 'ThumbsUp'
    | 'MoonStar'
    | 'Gift'
    | 'Vote'
    | 'Flag'
    | 'Newspaper'
    | 'Megaphone'
    | 'CalendarDays'
    | 'CloudRain'
    | 'HelpCircle'
    | 'ShieldCheck'
    | 'Video'
    | 'Layers';
  accent: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'all',
    label: 'সব',
    shortLabel: 'সব',
    description: 'সকল ধরনের কার্ড, ফ্রেম ও পোস্টার',
    icon: 'LayoutGrid',
    accent: '#0F7A2E',
  },
  {
    id: 'birthday',
    label: 'জন্মদিন',
    shortLabel: 'জন্মদিন',
    description: 'রঙিন জন্মদিনের শুভেচ্ছা কার্ড ও ফ্রেম',
    icon: 'Cake',
    accent: '#DB2777',
  },
  {
    id: 'anniversary',
    label: 'বিবাহবার্ষিকী',
    shortLabel: 'বিবাহবার্ষিকী',
    description: 'ভালোবাসা ও বিবাহবার্ষিকীর চমৎকার কার্ড',
    icon: 'HeartHandshake',
    accent: '#E11D48',
  },
  {
    id: 'thankyou',
    label: 'ধন্যবাদ',
    shortLabel: 'ধন্যবাদ',
    description: 'কৃতজ্ঞতা ও ধন্যবাদ জানানোর মার্জিত কার্ড',
    icon: 'ThumbsUp',
    accent: '#0D9488',
  },
  {
    id: 'islamic',
    label: 'ঈদ/ইসলামিক',
    shortLabel: 'ঈদ/ইসলামিক',
    description: 'ঈদ মোবারক, মিলাদুন্নবী ও ইসলামিক ফ্রেম',
    icon: 'MoonStar',
    accent: '#0B5D1E',
  },
  {
    id: 'festival',
    label: 'উৎসব',
    shortLabel: 'উৎসব',
    description: 'পহেলা বৈশাখ, পূজা, নববর্ষ ও উৎসব কার্ড',
    icon: 'Gift',
    accent: '#D97706',
  },
  {
    id: 'election',
    label: 'নির্বাচন',
    shortLabel: 'নির্বাচন',
    description: 'নির্বাচনী প্রচারণা ও প্রার্থীদের ফটো ফ্রেম',
    icon: 'Vote',
    accent: '#15803D',
  },
  {
    id: 'political',
    label: 'রাজনৈতিক',
    shortLabel: 'রাজনৈতিক',
    description: 'রাজনৈতিক শুভেচ্ছা ও সভা-সমাবেশ ব্যানার',
    icon: 'Flag',
    accent: '#B91C1C',
  },
  {
    id: 'news',
    label: 'নিউজ',
    shortLabel: 'নিউজ',
    description: 'ব্রেকিং নিউজ, টিভি কার্ড ও সোশ্যাল নিউজ',
    icon: 'Newspaper',
    accent: '#DC2626',
  },
  {
    id: 'poster',
    label: 'পোস্টার',
    shortLabel: 'পোস্টার',
    description: 'মাহফিল, অফার, কোচিং ও ইভেন্ট পোস্টার',
    icon: 'Megaphone',
    accent: '#4F46E5',
  },
  {
    id: 'routine',
    label: 'পরীক্ষার রুটিন',
    shortLabel: 'পরীক্ষার রুটিন',
    description: 'স্কুল, কলেজ, মাদ্রাসা ও কোচিং রুটিন',
    icon: 'CalendarDays',
    accent: '#0284C7',
  },
  {
    id: 'weather',
    label: 'আবহাওয়া ও সতর্কতা',
    shortLabel: 'আবহাওয়া',
    description: 'তাপমাত্রা, বৃষ্টি, ঝড় ও লোডশেডিং আপডেট কার্ড',
    icon: 'CloudRain',
    accent: '#0369A1',
  },
  {
    id: 'quiz',
    label: 'কুইজ ও পোল',
    shortLabel: 'কুইজ ও পোল',
    description: 'প্রশ্ন ও A, B, C, D অপশনযুক্ত এনগেজমেন্ট কার্ড',
    icon: 'HelpCircle',
    accent: '#7C3AED',
  },
  {
    id: 'factcheck',
    label: 'ফ্যাক্ট চেক',
    shortLabel: 'ফ্যাক্ট চেক',
    description: 'সত্য, মিথ্যা ও গুজব স্ট্যাম্পযুক্ত যাচাই কার্ড',
    icon: 'ShieldCheck',
    accent: '#DC2626',
  },
  {
    id: 'birthday-video',
    label: 'জন্মদিনের ভিডিও',
    shortLabel: 'উইশ ভিডিও',
    description: 'অ্যানিমেটেড জন্মদিনের উইশ ভিডিও তৈরি ও ডাউনলোড',
    icon: 'Video',
    accent: '#DB2777',
  },
  {
    id: 'misc',
    label: 'বিবিধ',
    shortLabel: 'বিবিধ',
    description: 'শুভ উদ্বোধন, অভিনন্দন ও সাধারণ ডিজাইন',
    icon: 'Layers',
    accent: '#475569',
  },
];

export function getCategoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? 'বিবিধ';
}

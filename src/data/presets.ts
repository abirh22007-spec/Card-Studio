import { CanvasPreset } from '../types/design';

export const CANVAS_PRESETS: CanvasPreset[] = [
  { id: 'fb-post', label: 'ফেসবুক পোস্ট (১০৮০×১০৮০)', width: 1080, height: 1080, group: 'social' },
  { id: 'story', label: 'স্টোরি / রিলস (১০৮০×১৯২০)', width: 1080, height: 1920, group: 'social' },
  { id: 'wa-status', label: 'হোয়াটসঅ্যাপ স্ট্যাটাস (১০৮০×১৯২০)', width: 1080, height: 1920, group: 'social' },
  { id: 'fb-cover', label: 'ফেসবুক কভার (১৬৪০×৬২৪)', width: 1640, height: 624, group: 'social' },
  { id: 'yt-thumb', label: 'ইউটিউব থাম্বনেইল (১২৮০×৭২০)', width: 1280, height: 720, group: 'video' },
  { id: 'a4-portrait', label: 'A4 পোর্ট্রেট (১২৪০×১৭৫৪)', width: 1240, height: 1754, group: 'print' },
  { id: 'a4-landscape', label: 'A4 ল্যান্ডস্কেপ (১৭৫৪×১২৪০)', width: 1754, height: 1240, group: 'print' },
  { id: 'a3-poster', label: 'A3 পোস্টার (১২৪০×১৭৫৪)', width: 1240, height: 1754, group: 'print' },
];

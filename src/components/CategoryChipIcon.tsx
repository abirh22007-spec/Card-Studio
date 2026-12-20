import {
  Cake,
  CalendarDays,
  CloudRain,
  Flag,
  Gift,
  HeartHandshake,
  HelpCircle,
  Layers,
  LayoutGrid,
  Megaphone,
  MoonStar,
  Newspaper,
  ShieldCheck,
  ThumbsUp,
  Video,
  Vote,
} from 'lucide-react';
import { CategoryMeta } from '../data/categories';

export function CategoryChipIcon({
  name,
  className = 'w-4 h-4',
}: {
  name: CategoryMeta['icon'];
  className?: string;
}) {
  switch (name) {
    case 'Cake':
      return <Cake className={className} />;
    case 'HeartHandshake':
      return <HeartHandshake className={className} />;
    case 'ThumbsUp':
      return <ThumbsUp className={className} />;
    case 'MoonStar':
      return <MoonStar className={className} />;
    case 'Gift':
      return <Gift className={className} />;
    case 'Vote':
      return <Vote className={className} />;
    case 'Flag':
      return <Flag className={className} />;
    case 'Newspaper':
      return <Newspaper className={className} />;
    case 'Megaphone':
      return <Megaphone className={className} />;
    case 'CalendarDays':
      return <CalendarDays className={className} />;
    case 'CloudRain':
      return <CloudRain className={className} />;
    case 'HelpCircle':
      return <HelpCircle className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Video':
      return <Video className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    default:
      return <LayoutGrid className={className} />;
  }
}

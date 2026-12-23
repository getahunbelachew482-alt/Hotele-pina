import { useState } from 'react';
import { Coffee, Flame, Fish, Leaf, Salad, Soup, UtensilsCrossed } from 'lucide-react';
import { MenuItem } from '../types/menu';
import { resolveImageUrl, FALLBACK_DISH_IMAGE_URL } from '../utils/resolveImageUrl';

interface PlateVisualProps {
  item: MenuItem;
  size?: 'sm' | 'md' | 'lg';
  soldOut?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-20 w-20',
  md: 'h-28 w-28 sm:h-32 sm:w-32',
  lg: 'h-48 w-48 sm:h-56 sm:w-56',
};

const ICON_CLASSES = {
  sm: 'h-6 w-6',
  md: 'h-9 w-9 sm:h-10 sm:w-10',
  lg: 'h-16 w-16',
};

const TONE_ACCENT: Record<string, { ring: string; glow: string; icon: string }> = {
  crimson: {
    ring: 'border-amber-500/30',
    glow: 'from-[#F9E7E1] via-[#F4DDD6] to-[#FFFFFF] dark:from-[#3A221B] dark:via-[#211513] dark:to-[#111216]',
    icon: 'text-[#A6422C] dark:text-[#E8C980]',
  },
  emerald: {
    ring: 'border-amber-500/30',
    glow: 'from-[#E4F2EA] via-[#D9EBDF] to-[#FFFFFF] dark:from-[#1B3126] dark:via-[#14211B] dark:to-[#111216]',
    icon: 'text-[#286B49] dark:text-[#E8C980]',
  },
  amber: {
    ring: 'border-amber-500/35',
    glow: 'from-[#FCF1DC] via-[#F5E6C8] to-[#FFFFFF] dark:from-[#352A15] dark:via-[#1E1911] dark:to-[#111216]',
    icon: 'text-[#8F6518] dark:text-[#E8C980]',
  },
  slate: {
    ring: 'border-amber-500/25',
    glow: 'from-[#E7EDF2] via-[#DFE6EC] to-[#FFFFFF] dark:from-[#20272E] dark:via-[#161A20] dark:to-[#111216]',
    icon: 'text-[#405970] dark:text-[#E8C980]',
  },
  rose: {
    ring: 'border-amber-500/30',
    glow: 'from-[#F7E8E3] via-[#EFE0DA] to-[#FFFFFF] dark:from-[#331F1B] dark:via-[#1F1513] dark:to-[#111216]',
    icon: 'text-[#964D38] dark:text-[#E8C980]',
  },
  espresso: {
    ring: 'border-amber-500/30',
    glow: 'from-[#F2E9DF] via-[#EADFCE] to-[#FFFFFF] dark:from-[#322416] dark:via-[#1E1710] dark:to-[#111216]',
    icon: 'text-[#734B24] dark:text-[#E8C980]',
  },
};

function DishIcon({ item, className }: { item: MenuItem; className: string }) {
  const lower = item.name.en.toLowerCase();
  const sub = item.subgroup?.en.toLowerCase() || '';

  if (sub.includes('soup') || lower.includes('soup')) {
    return <Soup className={className} strokeWidth={1.45} />;
  }
  if (sub.includes('starter') || lower.includes('salad')) {
    return <Salad className={className} strokeWidth={1.45} />;
  }
  if (lower.includes('fish') || lower.includes('tuna') || lower.includes('sardine')) {
    return <Fish className={className} strokeWidth={1.45} />;
  }
  if (item.tags.includes('beverage') || lower.includes('coffee') || lower.includes('macchiato')) {
    return <Coffee className={className} strokeWidth={1.45} />;
  }
  if (item.tags.includes('vegan')) {
    return <Leaf className={className} strokeWidth={1.45} />;
  }
  if (item.tags.includes('spicy')) {
    return <Flame className={className} strokeWidth={1.45} />;
  }
  return <UtensilsCrossed className={className} strokeWidth={1.45} />;
}

export function PlateVisual({ item, size = 'md', soldOut = false, className = '' }: PlateVisualProps) {
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const toneKey = item.artworkTheme || 'amber';
  const tone = TONE_ACCENT[toneKey] || TONE_ACCENT.amber;
  const primaryUrl = resolveImageUrl(item.imageUrl, FALLBACK_DISH_IMAGE_URL);
  const activeUrl =
    primaryUrl && !failedUrls.includes(primaryUrl)
      ? primaryUrl
      : !failedUrls.includes(FALLBACK_DISH_IMAGE_URL)
        ? FALLBACK_DISH_IMAGE_URL
        : '';
  const showPhoto = Boolean(activeUrl);

  return (
    <div
      className={`relative ${SIZE_CLASSES[size]} shrink-0 rounded-full bg-gradient-to-br from-amber-500/25 via-transparent to-amber-500/10 p-[3px] shadow-[0_14px_30px_-8px_rgba(0,0,0,0.28)] ring-1 ring-amber-600/20 dark:shadow-[0_18px_36px_-6px_rgba(0,0,0,0.85)] dark:ring-amber-500/25 ${
        soldOut ? 'grayscale opacity-60' : ''
      } ${className}`}
    >
      {/* Fine-dining obsidian rim */}
      <div className="h-full w-full overflow-hidden rounded-full border border-[#E6DFD2] bg-[#FAF8F4] dark:border-amber-500/20 dark:bg-[#121316]">
        {showPhoto ? (
          <img
            src={activeUrl}
            alt={item.name.en}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedUrls((prev) => (prev.includes(activeUrl) ? prev : [...prev, activeUrl]))
            }
            className="h-full w-full rounded-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
          />
        ) : (
          <div
            className={`relative flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br ${tone.glow}`}
          >
            <div className={`absolute inset-2 rounded-full border ${tone.ring}`} />
            <div className="flex flex-col items-center justify-center gap-0.5">
              <DishIcon item={item} className={`${ICON_CLASSES[size]} ${tone.icon}`} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

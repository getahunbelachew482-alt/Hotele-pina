import { MenuItem } from '../types/menu';

export const DEFAULT_ACCENT_COLOR = '#D4AF37';

export const ACCENT_PRESETS: { name: string; hex: string }[] = [
  { name: 'Champagne Gold', hex: '#D4AF37' },
  { name: 'Warm Amber', hex: '#E8C980' },
  { name: 'Antique Bronze', hex: '#C59B27' },
  { name: 'Lake Emerald', hex: '#10B981' },
  { name: 'Spice Crimson', hex: '#E11D48' },
  { name: 'Burnished Copper', hex: '#D97736' },
];

export function isValidHexColor(value: string | undefined): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

/**
 * Picks high-contrast ink (#0F1012 or #FFFFFF) for any hex accent background.
 */
export function getAccentContrast(hex: string): string {
  if (!isValidHexColor(hex)) return '#0F1012';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.56 ? '#0F1012' : '#FFFFFF';
}

export function hexToSoftRgba(hex: string, alpha = 0.14): string {
  if (!isValidHexColor(hex)) return `rgba(212, 175, 55, ${alpha})`;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function applyAccentVariables(hex?: string) {
  if (typeof document === 'undefined') return;
  const safe = isValidHexColor(hex) ? hex.trim() : DEFAULT_ACCENT_COLOR;
  const root = document.documentElement;
  root.style.setProperty('--pinna-accent', safe);
  root.style.setProperty('--pinna-accent-contrast', getAccentContrast(safe));
  root.style.setProperty('--pinna-accent-soft', hexToSoftRgba(safe, 0.14));
  root.style.setProperty('--pinna-accent-border', hexToSoftRgba(safe, 0.34));
}

function stableHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function getDishMeta(item: MenuItem): {
  prepMinutes: number;
  rating: string;
  calories: number;
} {
  const h = stableHash(item.id || item.name.en);

  let defaultPrep = 18;
  let defaultCal = 420;
  const lower = item.name.en.toLowerCase();
  const sub = item.subgroup?.en.toLowerCase() || '';

  if (item.tags.includes('beverage') || lower.includes('coffee') || lower.includes('tea')) {
    defaultPrep = 5;
    defaultCal = 95;
  } else if (sub.includes('soup') || lower.includes('soup')) {
    defaultPrep = 12;
    defaultCal = 240;
  } else if (sub.includes('starter') || lower.includes('salad')) {
    defaultPrep = 10;
    defaultCal = 260;
  } else if (item.categoryId === 'breakfast') {
    defaultPrep = 12 + (h % 2) * 3;
    defaultCal = 340 + (h % 5) * 45;
  } else if (item.categoryId === 'traditional-breakfast') {
    defaultPrep = 15 + (h % 3) * 5;
    defaultCal = 460 + (h % 5) * 50;
  } else if (sub.includes('veal') || sub.includes('chicken') || item.categoryId === 'veal-chicken') {
    defaultPrep = 20 + (h % 3) * 5;
    defaultCal = 540 + (h % 6) * 45;
  }

  const ratings = ['4.7', '4.8', '4.9', '4.9', '5.0'];
  const ratingVal =
    typeof item.rating === 'number' && Number.isFinite(item.rating)
      ? item.rating.toFixed(1)
      : ratings[h % ratings.length];

  return {
    prepMinutes:
      typeof item.prepMinutes === 'number' && item.prepMinutes > 0
        ? item.prepMinutes
        : defaultPrep,
    rating: ratingVal,
    calories:
      typeof item.calories === 'number' && item.calories > 0 ? item.calories : defaultCal,
  };
}

/**
 * Direct public HTTPS food photography URLs (verified HTTP 200 on Unsplash CDN)
 * so every image loads reliably on Netlify and any static host without depending
 * on AI Studio's internal assets or Vite hashed paths.
 */
export const FALLBACK_HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80';

export const FALLBACK_DISH_IMAGE_URL =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80';

const LEGACY_TO_HTTPS: Record<string, string> = {
  hero_pinna_dining_1797933916551: FALLBACK_HERO_IMAGE_URL,
  dish_mixed_salad_1798016212892:
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
  dish_tuna_salad_1798016213911:
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  dish_spring_rolls_1798016213977:
    'https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?auto=format&fit=crop&w=800&q=80',
  dish_gourmet_soup_1798016214005:
    'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80',
  dish_breakfast_eggs_1798016214184:
    'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80',
  dish_veal_steak_1798016214598:
    'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=800&q=80',
  dish_club_sandwich_1797933915339:
    'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80',
  dish_kitfo_1797933916786:
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
  dish_doro_wat_1797933915691:
    'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=800&q=80',
  dish_grilled_tilapia_1797933914856:
    'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
  drink_macchiato_1797933918296:
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
};

export function resolveImageUrl(rawUrl?: string, fallback: string = FALLBACK_DISH_IMAGE_URL): string {
  const url = String(rawUrl || '').trim();
  if (!url) return fallback;

  // Data URLs (GM-uploaded compressed photos) & direct public HTTPS/HTTP URLs pass through unchanged
  if (url.startsWith('data:') || url.startsWith('https://') || url.startsWith('http://')) {
    return url;
  }

  // Remap any legacy local asset paths (/src/assets/images/... or /images/...) to verified HTTPS URLs
  for (const [stem, httpsUrl] of Object.entries(LEGACY_TO_HTTPS)) {
    if (url.includes(stem)) {
      return httpsUrl;
    }
  }

  return fallback;
}

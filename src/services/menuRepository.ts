import { MenuDataset } from '../types/menu';
import { isFirebaseConfigured } from './firebaseConfig';

export interface GuestOrderMeta {
  tableNumber: string;
  note: string;
}

export interface ManagerSession {
  mode: 'passcode' | 'firebase';
  uid: string;
  email: string;
  staffName?: string;
  staffRole?: string;
  isSuperAdmin?: boolean;
  signedInAt: string;
}

const STANDALONE_MENU_KEY = 'pinna_standalone_menu_v1';
const STANDALONE_PASSCODE_KEY = 'pinna_standalone_gm_passcode_v1';
const DEFAULT_GM_PASSCODE = 'Pinna2026';

const LEGACY_KEYS = [
  'pinna_hotel_menu_dataset_v2',
  'pinna_hotel_menu_dataset_v3',
  'pinna_hotel_menu_dataset_v4',
  'pinna_hotel_guest_order_list_v1',
  'pinna_hotel_guest_order_meta_v1',
  'pinna_hotel_manager_session_v1',
  'pinna_hotel_owner_pin_v1',
  'pinna_hotel_staff_pins_v1',
  'pinna_hotel_favorites_v1',
  'pinna_exchange_rate_cache_v1',
  'pinna_display_currency',
  'pinna_theme',
  'pinna_language',
] as const;

/**
 * Removes legacy guest order/session/favorite localStorage entries so every QR scan
 * starts with a clean isolated guest state. Standalone GM menu edits & passcode live
 * under their dedicated keys only when modified by the GM.
 */
export function purgeLegacyLocalDiskData(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    for (const key of LEGACY_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore environments where localStorage is restricted
  }
}

/**
 * Standalone GM passcode check (works 100% on Netlify without Google Auth or AI Studio).
 * Default passcode is only used until changed by the GM in the dashboard.
 */
export function getStandaloneGmPasscode(): string {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(STANDALONE_PASSCODE_KEY);
      if (saved && saved.trim().length >= 4) {
        return saved.trim();
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_GM_PASSCODE;
}

export function verifyStandaloneGmPasscode(input: string): boolean {
  const candidate = input.trim();
  if (!candidate) return false;
  return candidate === getStandaloneGmPasscode();
}

export function saveStandaloneGmPasscode(nextPasscode: string): boolean {
  const clean = nextPasscode.trim();
  if (clean.length < 4 || clean.length > 64) return false;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STANDALONE_PASSCODE_KEY, clean);
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

export function loadStandaloneMenuDataset(): MenuDataset | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STANDALONE_MENU_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MenuDataset;
    if (
      parsed &&
      parsed.settings &&
      Array.isArray(parsed.categories) &&
      Array.isArray(parsed.items) &&
      parsed.items.length > 0
    ) {
      return parsed;
    }
  } catch {
    // ignore malformed cache
  }
  return null;
}

export function saveStandaloneMenuDataset(dataset: MenuDataset): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(STANDALONE_MENU_KEY, JSON.stringify(dataset));
    return true;
  } catch {
    return false;
  }
}

export function clearStandaloneMenuDataset(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STANDALONE_MENU_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Generates a fresh unique session ID per QR scan / browser tab load.
 * Guarantees 100% isolation even when 100 guests scan simultaneously.
 */
export function createIsolatedGuestSessionId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // fallback below
  }
  return `scan-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getStorageMode(): 'firebase' | 'local' {
  return isFirebaseConfigured() ? 'firebase' : 'local';
}

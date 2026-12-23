import { HotelSettings } from '../types/menu';

export type DisplayCurrency = 'ETB' | 'USD';

export interface LiveExchangeRateCache {
  rate: number; // 1 USD = X ETB
  date: string; // YYYY-MM-DD (today's date key)
  updatedAt: string; // ISO string
  source: 'live' | 'fallback';
}

const FALLBACK_ETB_PER_USD = 130;

// Strictly in-memory cache per scan/session (ZERO localStorage disk storage)
let inMemoryExchangeRate: LiveExchangeRateCache | null = null;

function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadCachedExchangeRate(): LiveExchangeRateCache | null {
  return inMemoryExchangeRate;
}

/**
 * Fetches today's live USD -> ETB exchange rate from a public, no-key FX endpoint.
 * Kept strictly in memory per session (no local disk persistence).
 */
export async function fetchDailyEtbPerUsd(force = false): Promise<LiveExchangeRateCache> {
  const today = todayKey();
  if (!force && inMemoryExchangeRate && inMemoryExchangeRate.date === today && inMemoryExchangeRate.source === 'live') {
    return inMemoryExchangeRate;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      rates?: Record<string, number>;
      time_last_update_utc?: string;
    };
    const etbRate = Number(data?.rates?.ETB);
    if (!Number.isFinite(etbRate) || etbRate <= 1) {
      throw new Error('Invalid ETB rate in response');
    }
    const entry: LiveExchangeRateCache = {
      rate: Number(etbRate.toFixed(2)),
      date: today,
      updatedAt: data.time_last_update_utc
        ? new Date(data.time_last_update_utc).toISOString()
        : new Date().toISOString(),
      source: 'live',
    };
    inMemoryExchangeRate = entry;
    return entry;
  } catch {
    if (inMemoryExchangeRate) return inMemoryExchangeRate;
    const fallback: LiveExchangeRateCache = {
      rate: FALLBACK_ETB_PER_USD,
      date: today,
      updatedAt: new Date().toISOString(),
      source: 'fallback',
    };
    inMemoryExchangeRate = fallback;
    return fallback;
  }
}

export interface EffectiveUsdRateInfo {
  rate: number; // ETB per 1 USD
  mode: 'auto' | 'manual';
  source: 'manual' | 'live' | 'fallback';
  updatedAt: string;
}

export function getEffectiveUsdRate(
  settings: HotelSettings,
  liveCache: LiveExchangeRateCache | null
): EffectiveUsdRateInfo {
  const manualRate = Number(settings.manualUsdRate);
  if (settings.exchangeRateMode === 'manual' && Number.isFinite(manualRate) && manualRate > 1) {
    return {
      rate: manualRate,
      mode: 'manual',
      source: 'manual',
      updatedAt: settings.updatedAt || new Date().toISOString(),
    };
  }

  if (liveCache && Number.isFinite(liveCache.rate) && liveCache.rate > 1) {
    return {
      rate: liveCache.rate,
      mode: 'auto',
      source: liveCache.source,
      updatedAt: liveCache.updatedAt,
    };
  }

  if (Number.isFinite(manualRate) && manualRate > 1) {
    return {
      rate: manualRate,
      mode: 'auto',
      source: 'fallback',
      updatedAt: settings.updatedAt || new Date().toISOString(),
    };
  }

  return {
    rate: FALLBACK_ETB_PER_USD,
    mode: 'auto',
    source: 'fallback',
    updatedAt: new Date().toISOString(),
  };
}

export function convertEtbToUsd(etbAmount: number, etbPerUsd: number): number {
  const safeEtb = Number.isFinite(Number(etbAmount)) ? Number(etbAmount) : 0;
  const safeRate = Number.isFinite(etbPerUsd) && etbPerUsd > 0 ? etbPerUsd : FALLBACK_ETB_PER_USD;
  return safeEtb / safeRate;
}

export function formatMoneyAmount(
  etbAmount: number,
  displayCurrency: DisplayCurrency,
  etbPerUsd: number
): string {
  const safeEtb = Number.isFinite(Number(etbAmount)) ? Number(etbAmount) : 0;
  if (displayCurrency === 'USD') {
    const usd = convertEtbToUsd(safeEtb, etbPerUsd);
    return usd.toFixed(2);
  }
  return safeEtb.toFixed(2);
}

export function formatCurrencyPair(
  etbAmount: number,
  displayCurrency: DisplayCurrency,
  etbPerUsd: number,
  baseCurrency = 'ETB'
): { primary: string; primaryUnit: string; secondary: string } {
  const safeEtb = Number.isFinite(Number(etbAmount)) ? Number(etbAmount) : 0;
  const usdText = `$${convertEtbToUsd(safeEtb, etbPerUsd).toFixed(2)}`;
  const etbText = safeEtb.toFixed(2);

  if (displayCurrency === 'USD') {
    return {
      primary: usdText,
      primaryUnit: 'USD',
      secondary: `${etbText} ${baseCurrency}`,
    };
  }

  return {
    primary: etbText,
    primaryUnit: baseCurrency,
    secondary: `≈ ${usdText} USD`,
  };
}

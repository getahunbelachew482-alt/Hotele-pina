import { useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Heart,
  Minus,
  Plus,
  Star,
} from 'lucide-react';
import { HotelSettings, Language, MenuItem } from '../types/menu';
import { pickText, TranslationStrings } from '../data/translations';
import { getDishMeta } from '../utils/dishMeta';
import { DisplayCurrency, formatCurrencyPair } from '../utils/currency';
import { PlateVisual } from './PlateVisual';

interface DishDetailSheetProps {
  item: MenuItem | null;
  settings: HotelSettings;
  displayCurrency: DisplayCurrency;
  usdRate: number;
  lang: Language;
  t: TranslationStrings;
  isFavorite: boolean;
  onToggleFavorite: (itemId: string) => void;
  onClose: () => void;
  onAddMultiple: (item: MenuItem, qty: number) => void;
}

export function DishDetailSheet({
  item,
  settings,
  displayCurrency,
  usdRate,
  lang,
  t,
  isFavorite,
  onToggleFavorite,
  onClose,
  onAddMultiple,
}: DishDetailSheetProps) {
  const [qty, setQty] = useState(1);

  if (!item) return null;

  const title = pickText(item.name, lang);
  const secondary =
    lang === 'en'
      ? item.name.am !== item.name.en
        ? item.name.am
        : ''
      : item.name.en;
  const description = pickText(item.description, lang);
  const meta = getDishMeta(item);
  const soldOut = !item.inStock;
  const linePair = formatCurrencyPair(
    Number(item.price || 0) * qty,
    displayCurrency,
    usdRate,
    settings.currency
  );

  const handleConfirm = () => {
    if (soldOut) return;
    onAddMultiple(item, qty);
    setQty(1);
    onClose();
  };

  return (
    <div
      className="pinna-glass fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label={t.close}
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="animate-sheet-up relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-[34px] border border-amber-500/20 bg-[#FAF8F4] text-[#1C1917] shadow-2xl sm:rounded-[34px] dark:bg-[#0F1012] dark:text-[#F7F8FA]">
        {/* Top stage with ambient accent glow & large floating circular dish image */}
        <div className="relative flex flex-col items-center bg-[#F1ECE2] pt-5 pb-14 dark:bg-[#0B0C0E]">
          <div className="flex w-full items-center justify-between px-5">
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="pinna-glass flex h-10 w-10 items-center justify-center rounded-full border border-amber-500/20 bg-white/88 text-[#1C1917] shadow-sm transition-colors hover:bg-white dark:bg-[#16181D]/85 dark:text-[#F7F8FA] dark:hover:bg-[#1E2027]"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              aria-label="Save dish"
              aria-pressed={isFavorite}
              className={`pinna-glass flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition-colors ${
                isFavorite
                  ? 'border-transparent bg-[var(--pinna-accent)] text-[var(--pinna-accent-contrast)]'
                  : 'border-amber-500/20 bg-white/88 text-[#1C1917] hover:bg-white dark:bg-[#16181D]/85 dark:text-[#F7F8FA]'
              }`}
            >
              <Heart className="h-4.5 w-4.5" fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 h-44 w-44 rounded-full bg-[var(--pinna-accent-soft)] blur-3xl"
          />

          <div className="relative z-10 -mb-20 mt-2">
            <PlateVisual item={item} size="lg" soldOut={soldOut} />
          </div>
        </div>

        {/* Curved content body */}
        <div className="relative flex-1 overflow-y-auto rounded-t-[34px] border-t border-amber-500/20 bg-[#FAF8F4] px-6 pt-20 pb-4 dark:bg-[#16181D]">
          <div className="text-center">
            {item.subgroup && (
              <p className="mb-1 text-xs font-semibold tracking-wide text-[var(--pinna-accent)]">
                {pickText(item.subgroup, lang)}
              </p>
            )}
            <h2 className="font-display text-3xl font-semibold leading-tight text-[#1C1917] dark:text-white">
              {title}
            </h2>
            {secondary && (
              <p className="mt-1 text-sm font-medium text-[#6F665B] dark:text-[#A0A5B5]">
                {secondary}
              </p>
            )}

            {description && (
              <p className="mx-auto mt-2.5 max-w-xs text-sm leading-relaxed text-[#5E564E] dark:text-[#9EA3B2]">
                {description}
              </p>
            )}

            {/* Rating · Calories · Dietary Tags */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-[#3A352F] dark:text-[#D1D5DF]">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-3 py-1.5 tabular-nums dark:bg-white/[0.06]">
                <Star className="h-3.5 w-3.5 fill-[#F2B84B] text-[#F2B84B]" />
                {meta.rating}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] px-3 py-1.5 tabular-nums dark:bg-white/[0.06]">
                <Flame className="h-3.5 w-3.5 text-[#F2B84B]" />
                {meta.calories} kcal
              </span>
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full border border-[var(--pinna-accent-border)] bg-[var(--pinna-accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--pinna-accent)]"
                >
                  {t.filterLabels[tag]}
                </span>
              ))}
            </div>
          </div>

          {/* Qty Stepper & VAT info */}
          <div className="mt-6 flex flex-col items-center">
            <p className="text-[11px] text-[#787067] dark:text-[#969BA8]">
              {settings.pricesIncludeVat
                ? t.vatInclusiveNotice
                : `${t.vatShort} ${settings.vatRate}%${
                    settings.serviceChargeRate > 0 ? ` · ${t.serviceShort} ${settings.serviceChargeRate}%` : ''
                  }`}
            </p>

            {!soldOut && (
              <div className="mt-3 flex items-center gap-3 rounded-full border border-black/10 bg-white p-1 dark:border-white/10 dark:bg-[#272A33]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#1C1917] hover:bg-black/6 dark:text-white dark:hover:bg-white/10"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[26px] text-center text-base font-bold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#1C1917] hover:bg-black/6 dark:text-white dark:hover:bg-white/10"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Prominent Curved Bottom Action Bar with Price & Live-Accent + Add to My List Button */}
        <div className="relative bg-[#FAF8F4] px-5 pt-2 pb-5 dark:bg-[#16181D]">
          <div className="pinna-glass flex items-center justify-between gap-4 rounded-[26px] border border-amber-500/25 bg-white/92 px-5 py-3 shadow-lg dark:border-amber-500/20 dark:bg-[#0F1012]/92">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#787067] dark:text-[#8E93A2]">
                {lang === 'am' ? 'ጠቅላላ ዋጋ' : lang === 'sid' ? 'Waaga' : 'Price'}
              </p>
              <p className="truncate text-xl font-bold tabular-nums text-[var(--pinna-accent)] leading-tight">
                {linePair.primary}{' '}
                <span className="text-xs font-semibold opacity-90">{linePair.primaryUnit}</span>
              </p>
              <p className="text-[11px] font-medium tabular-nums text-[#787067] dark:text-[#A0967F]">
                {linePair.secondary}
              </p>
            </div>

            {soldOut ? (
              <button
                type="button"
                disabled
                className="flex min-h-[48px] shrink-0 cursor-not-allowed items-center justify-center rounded-full bg-[#E8E2D8] px-6 text-sm font-semibold text-[#8C837A] dark:bg-[#22252E] dark:text-[#7D8291]"
              >
                {t.soldOut}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConfirm}
                className="pinna-gold-btn flex min-h-[50px] shrink-0 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold shadow-md transition-all hover:brightness-110 active:scale-[0.97]"
              >
                <Plus className="h-5 w-5" strokeWidth={2.6} />
                <span>
                  {lang === 'am'
                    ? 'ወደ ዝርዝሬ ጨምር'
                    : lang === 'sid'
                      ? 'Tarreera Ledi'
                      : 'Add to My List'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

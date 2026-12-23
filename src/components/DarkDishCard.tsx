import { Copy, Heart, Minus, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { HotelSettings, Language, MenuItem } from '../types/menu';
import { pickText, TranslationStrings } from '../data/translations';
import { getDishMeta } from '../utils/dishMeta';
import { DisplayCurrency, formatCurrencyPair } from '../utils/currency';
import { PlateVisual } from './PlateVisual';

interface DarkDishCardProps {
  item: MenuItem;
  settings: HotelSettings;
  displayCurrency: DisplayCurrency;
  usdRate: number;
  lang: Language;
  t: TranslationStrings;
  quantity: number;
  isFavorite: boolean;
  isAdmin: boolean;
  onOpenDetail: (item: MenuItem) => void;
  onToggleFavorite: (itemId: string) => void;
  onAdd: (item: MenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onEdit: (item: MenuItem) => void;
  onDuplicate?: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
  onToggleStock: (item: MenuItem) => void;
}

export function DarkDishCard({
  item,
  settings,
  displayCurrency,
  usdRate,
  lang,
  t,
  quantity,
  isFavorite,
  isAdmin,
  onOpenDetail,
  onToggleFavorite,
  onAdd,
  onUpdateQty,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleStock,
}: DarkDishCardProps) {
  const soldOut = !item.inStock;
  const primaryName = pickText(item.name, lang);
  const pricePair = formatCurrencyPair(item.price, displayCurrency, usdRate, settings.currency);
  const meta = getDishMeta(item);

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-amber-600/18 bg-white/90 px-3.5 pt-3.5 pb-4 backdrop-blur-md transition-all duration-200 dark:border-amber-500/20 dark:bg-[#16181D]/82 ${
        soldOut
          ? 'opacity-65'
          : 'hover:-translate-y-0.5 hover:border-[#D4AF37]/55 hover:shadow-[0_16px_38px_-14px_rgba(212,175,55,0.22)] dark:hover:bg-[#1C1F26]/92 dark:hover:shadow-[0_20px_42px_-12px_rgba(0,0,0,0.85)]'
      }`}
    >
      {/* Subtle top champagne shimmer hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      {/* Top actions row (Favorite + Rating / Admin quick icons) */}
      <div className="mb-1.5 flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          aria-label="Favorite"
          aria-pressed={isFavorite}
          className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
            isFavorite
              ? 'bg-[#D4AF37]/16 text-[#8F6B16] dark:text-[#E8C980]'
              : 'text-[#9B9287] hover:bg-black/5 hover:text-[#7B581E] dark:text-[#797D8A] dark:hover:bg-white/8 dark:hover:text-[#E8C980]'
          }`}
        >
          <Heart className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
        </button>

        {isAdmin ? (
          <div className="flex items-center gap-1">
            {onDuplicate && (
              <button
                type="button"
                onClick={() => onDuplicate(item)}
                title="Duplicate / Add Similar"
                aria-label={`Duplicate ${primaryName}`}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/5 text-[#5A524B] transition-colors hover:bg-[#D4AF37] hover:text-[#0F1012] dark:bg-white/8 dark:text-[#CFC8B4]"
              >
                <Copy className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onEdit(item)}
              aria-label={t.editDish}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-black/5 text-[#5A524B] transition-colors hover:bg-[#D4AF37] hover:text-[#0F1012] dark:bg-white/8 dark:text-[#CFC8B4]"
            >
              <Pencil className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(item)}
              aria-label={t.deleteDish}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#9F2D2D]/12 text-[#9F2D2D] transition-colors hover:bg-[#9F2D2D] hover:text-white dark:text-[#F09B9B]"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold tabular-nums text-[#6F665B] dark:text-[#CFC5AF]">
            <Star className="h-3 w-3 fill-[#D4AF37] text-[#D4AF37]" />
            {meta.rating}
          </span>
        )}
      </div>

      {/* Top-down circular dish photo */}
      <button
        type="button"
        onClick={() => onOpenDetail(item)}
        className="mx-auto mb-3.5 flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37]"
        aria-label={primaryName}
      >
        <PlateVisual item={item} size="md" soldOut={soldOut} />
      </button>

      {/* Luxury Typography Hierarchy */}
      <button
        type="button"
        onClick={() => onOpenDetail(item)}
        className="flex flex-1 flex-col items-center text-center focus-visible:outline-none"
      >
        <h3 className="line-clamp-2 font-display text-[17px] font-semibold leading-tight tracking-[0.01em] text-[#1C1917] sm:text-[18.5px] dark:text-[#F7F3E8]">
          {primaryName}
        </h3>
        {(() => {
          const secondary =
            lang === 'en' && item.categoryId === 'traditional-breakfast' && item.name.am
              ? item.name.am
              : lang !== 'en' && item.name.en !== primaryName
                ? item.name.en
                : '';
          return secondary ? (
            <p className="mt-0.5 line-clamp-1 max-w-full text-[11px] font-medium tracking-[0.02em] text-[#787067] dark:text-[#A99B7B]">
              {secondary}
            </p>
          ) : null;
        })()}
      </button>

      {/* Footer: Champagne Gold price + sleek gold gradient '+' button */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-amber-600/12 pt-3 dark:border-amber-500/15">
        <div className="min-w-0 tabular-nums leading-tight">
          <div>
            <span className="text-[13.5px] font-bold text-[#8A6314] sm:text-[14.5px] dark:text-[#E8C980]">
              {pricePair.primary}
            </span>{' '}
            <span className="text-[10px] font-semibold tracking-[0.04em] text-[#787067] dark:text-[#9E937C]">
              {pricePair.primaryUnit}
            </span>
          </div>
          <p className="mt-0.5 text-[10px] font-medium text-[#8C837A] dark:text-[#A0967F]">
            {pricePair.secondary}
          </p>
        </div>

        {soldOut ? (
          <span className="shrink-0 text-[10px] font-semibold text-[#787067] dark:text-[#9EA3B0]">
            {t.soldOut}
          </span>
        ) : quantity > 0 ? (
          <div className="pinna-gold-btn inline-flex shrink-0 items-center rounded-full p-0.5 shadow-[0_6px_16px_-4px_rgba(212,175,55,0.45)]">
            <button
              type="button"
              onClick={() => onUpdateQty(item.id, -1)}
              aria-label="Decrease quantity"
              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-black/15"
            >
              <Minus className="h-3 w-3" strokeWidth={2.6} />
            </button>
            <span className="min-w-[18px] text-center text-[11px] font-bold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQty(item.id, 1)}
              aria-label="Increase quantity"
              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-black/15"
            >
              <Plus className="h-3 w-3" strokeWidth={2.6} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onAdd(item)}
            aria-label={`${t.addToList} ${primaryName}`}
            className="pinna-gold-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-[0_8px_18px_-4px_rgba(212,175,55,0.5)] transition-transform duration-150 hover:scale-105 hover:brightness-105 active:scale-95"
          >
            <Plus className="h-4 w-4" strokeWidth={2.6} />
          </button>
        )}
      </div>

      {/* Inline Admin Sold Out Toggle Switch */}
      {isAdmin && (
        <div className="mt-2.5 flex items-center justify-between rounded-xl border border-amber-600/15 bg-black/[0.03] px-2.5 py-1.5 dark:border-amber-500/15 dark:bg-white/[0.03]">
          <span
            className={`text-[10.5px] font-semibold ${
              item.inStock
                ? 'text-[#2E6A4C] dark:text-[#6EE7B7]'
                : 'text-[#9F2D2D] dark:text-[#FCA5A5]'
            }`}
          >
            {item.inStock ? t.inStock : t.soldOut}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={item.inStock}
            onClick={() => onToggleStock(item)}
            aria-label={`${t.availabilityLabel} ${primaryName}`}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              item.inStock ? 'bg-[#10B981]' : 'bg-[#6B7280]'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                item.inStock ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      )}
    </article>
  );
}

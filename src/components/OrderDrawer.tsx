import { useState } from 'react';
import { ArrowLeft, Minus, Plus, ReceiptText, Trash2, Utensils, X } from 'lucide-react';
import { HotelSettings, Language, MenuItem, OrderListItem } from '../types/menu';
import { pickText, TranslationStrings } from '../data/translations';
import { GuestOrderMeta } from '../services/menuRepository';
import { convertEtbToUsd, DisplayCurrency, formatCurrencyPair } from '../utils/currency';

interface OrderDrawerProps {
  open: boolean;
  onClose: () => void;
  orderList: OrderListItem[];
  items: MenuItem[];
  settings: HotelSettings;
  displayCurrency: DisplayCurrency;
  usdRate: number;
  meta: GuestOrderMeta;
  onChangeMeta: (meta: GuestOrderMeta) => void;
  lang: Language;
  t: TranslationStrings;
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearList: () => void;
}

export function OrderDrawer({
  open,
  onClose,
  orderList,
  items,
  settings,
  displayCurrency,
  usdRate,
  meta,
  onChangeMeta,
  lang,
  t,
  onUpdateQty,
  onRemoveItem,
  onClearList,
}: OrderDrawerProps) {
  const [waiterView, setWaiterView] = useState(false);

  if (!open) return null;

  const enriched = orderList
    .map((entry) => {
      const dish = items.find((i) => i.id === entry.itemId);
      return dish ? { entry, dish } : null;
    })
    .filter((row): row is { entry: OrderListItem; dish: MenuItem } => row !== null);

  const subtotal = enriched.reduce(
    (sum, { entry, dish }) => sum + dish.price * entry.quantity,
    0
  );
  const serviceAmount =
    settings.serviceChargeRate > 0 ? subtotal * (settings.serviceChargeRate / 100) : 0;
  const vatAmount = settings.pricesIncludeVat
    ? subtotal - subtotal / (1 + settings.vatRate / 100)
    : subtotal * (settings.vatRate / 100);
  const grandTotal = settings.pricesIncludeVat
    ? subtotal + serviceAmount
    : subtotal + serviceAmount + vatAmount;

  const formatMoney = (val: number) =>
    new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(displayCurrency === 'USD' ? convertEtbToUsd(val, usdRate) : val);

  const activeCurrencyLabel = displayCurrency === 'USD' ? 'USD' : settings.currency;
  const grandTotalPair = formatCurrencyPair(
    grandTotal,
    displayCurrency,
    usdRate,
    settings.currency
  );

  const handleClose = () => {
    setWaiterView(false);
    onClose();
  };

  return (
    <div
      className="pinna-glass fixed inset-0 z-50 flex items-end justify-end bg-black/62 md:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label={t.myOrderList}
    >
      <button
        type="button"
        aria-label={t.close}
        onClick={handleClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="animate-drawer-mobile relative flex max-h-[90vh] w-full flex-col rounded-t-3xl border-t border-amber-500/20 bg-[#FAF8F4] text-[#1C1917] shadow-2xl md:h-full md:max-h-full md:max-w-md md:rounded-none md:rounded-l-3xl md:border-t-0 md:border-l dark:bg-[#0F1012] dark:text-[#F7F8FA]">
        {/* Mobile drag handle affordance */}
        <div className="flex justify-center pt-3 md:hidden">
          <div className="h-1 w-10 rounded-full bg-[#1C1917]/15 dark:bg-white/20" />
        </div>

        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-black/8 px-5 py-4 dark:border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            {waiterView ? (
              <button
                type="button"
                onClick={() => setWaiterView(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/12 text-[#1C1917] hover:bg-black/5 dark:border-white/15 dark:text-white"
                aria-label={t.exitWaiterView}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <ReceiptText className="h-5 w-5 text-[var(--pinna-accent)]" />
            )}
            <div>
              <h2 className="font-display text-2xl font-semibold leading-none">
                {waiterView ? t.waiterBannerTitle : t.myOrderList}
              </h2>
              <p className="mt-1 text-xs text-[#665E57] dark:text-[#A69D8E]">
                {waiterView
                  ? pickText(settings.name, lang)
                  : `${enriched.reduce((s, r) => s + r.entry.quantity, 0)} ${
                      enriched.reduce((s, r) => s + r.entry.quantity, 0) === 1
                        ? t.itemSingle
                        : t.itemsCount
                    }`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t.close}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#665E57] transition-colors hover:bg-[#1C1917]/6 hover:text-[#1C1917] dark:text-[#A69D8E] dark:hover:bg-[#F5F1E8]/10 dark:hover:text-[#F5F1E8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {enriched.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFEAE0] text-[#9A7228] dark:bg-[#221F1A] dark:text-[#D4AF6A]">
                <Utensils className="h-6 w-6" strokeWidth={1.6} />
              </div>
              <h3 className="font-display text-2xl font-semibold">{t.emptyListTitle}</h3>
              <p className="mt-2 max-w-xs text-sm text-[#665E57] dark:text-[#A69D8E]">
                {t.emptyListBody}
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 min-h-[44px] rounded-xl bg-[#1C1917] px-6 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-[#9A7228] dark:bg-[#D4AF6A] dark:text-[#0E0E0D]"
              >
                {t.browseMenu}
              </button>
            </div>
          ) : waiterView ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#9A7228]/30 bg-[#FBF7EC] p-4 dark:border-[#D4AF6A]/35 dark:bg-[#211C13]">
                <p className="text-sm font-medium text-[#5C4417] dark:text-[#E8D299]">
                  {t.waiterBannerSubtitle}
                </p>
                {meta.tableNumber.trim() && (
                  <p className="mt-2 text-sm font-semibold text-[#1C1917] dark:text-[#F5F1E8]">
                    {t.tableNumberLabel}: {meta.tableNumber}
                  </p>
                )}
                {meta.note.trim() && (
                  <p className="mt-1 text-xs text-[#665E57] dark:text-[#C5BBA9]">
                    {t.orderNoteLabel}: {meta.note}
                  </p>
                )}
              </div>

              <div className="divide-y divide-[#1C1917]/10 rounded-2xl border border-[#1C1917]/10 bg-white px-4 dark:divide-[#F5F1E8]/10 dark:border-[#F5F1E8]/10 dark:bg-[#1A1916]">
                {enriched.map(({ entry, dish }) => (
                  <div key={dish.id} className="flex items-start justify-between gap-4 py-4">
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-[#1C1917] dark:text-[#F5F1E8]">
                        <span className="mr-2 font-mono text-[#9A7228] tabular-nums dark:text-[#D4AF6A]">
                          {entry.quantity}×
                        </span>
                        {pickText(dish.name, lang)}
                      </p>
                      {lang !== 'en' && (
                        <p className="mt-0.5 text-xs text-[#665E57] dark:text-[#A69D8E]">
                          {dish.name.en}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 text-right text-sm font-semibold tabular-nums text-[#1C1917] dark:text-[#F5F1E8]">
                      {formatMoney(dish.price * entry.quantity)} {activeCurrencyLabel}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="divide-y divide-[#1C1917]/8 dark:divide-[#F5F1E8]/8">
                {enriched.map(({ entry, dish }) => {
                  const dishName = pickText(dish.name, lang);
                  return (
                    <div key={dish.id} className="flex items-center justify-between gap-3 py-3.5">
                      <div className="min-w-0 flex-1">
                        <h4 className="truncate text-sm font-semibold text-[#1C1917] dark:text-[#F5F1E8]">
                          {dishName}
                        </h4>
                        <p className="mt-0.5 text-xs text-[#665E57] tabular-nums dark:text-[#A69D8E]">
                          {formatMoney(dish.price)} {activeCurrencyLabel}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <div className="flex items-center rounded-xl border border-[#1C1917]/12 bg-white p-0.5 dark:border-[#F5F1E8]/12 dark:bg-[#1E1C19]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(dish.id, -1)}
                            aria-label="Decrease quantity"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#1C1917] hover:bg-[#1C1917]/6 dark:text-[#F5F1E8] dark:hover:bg-[#F5F1E8]/10"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[24px] text-center text-sm font-semibold tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(dish.id, 1)}
                            aria-label="Increase quantity"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#1C1917] hover:bg-[#1C1917]/6 dark:text-[#F5F1E8] dark:hover:bg-[#F5F1E8]/10"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(dish.id)}
                          aria-label={t.remove}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8C837A] transition-colors hover:bg-[#9F2D2D]/10 hover:text-[#9F2D2D] dark:hover:text-[#E58A8A]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Optional table & note fields */}
              <div className="space-y-3 border-t border-[#1C1917]/10 pt-4 dark:border-[#F5F1E8]/10">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#665E57] dark:text-[#A69D8E]">
                    {t.tableNumberLabel}
                  </label>
                  <input
                    type="text"
                    value={meta.tableNumber}
                    onChange={(e) => onChangeMeta({ ...meta, tableNumber: e.target.value })}
                    placeholder={t.tableNumberPlaceholder}
                    className="w-full rounded-xl border border-[#1C1917]/12 bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#9B9287] focus:border-[#9A7228] focus:outline-none dark:border-[#F5F1E8]/15 dark:bg-[#1E1C19] dark:text-[#F5F1E8] dark:focus:border-[#D4AF6A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#665E57] dark:text-[#A69D8E]">
                    {t.orderNoteLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={meta.note}
                    onChange={(e) => onChangeMeta({ ...meta, note: e.target.value })}
                    placeholder={t.orderNotePlaceholder}
                    className="w-full resize-none rounded-xl border border-[#1C1917]/12 bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#9B9287] focus:border-[#9A7228] focus:outline-none dark:border-[#F5F1E8]/15 dark:bg-[#1E1C19] dark:text-[#F5F1E8] dark:focus:border-[#D4AF6A]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Breakdown & CTA Footer */}
        {enriched.length > 0 && (
          <div className="pinna-glass border-t border-black/8 bg-white/88 px-5 py-4 dark:border-amber-500/20 dark:bg-[#16181D]/90">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#665E57] dark:text-[#A0A5B5]">
                <span>{t.subtotal}</span>
                <span className="tabular-nums">
                  {formatMoney(subtotal)} {activeCurrencyLabel}
                </span>
              </div>
              {settings.serviceChargeRate > 0 && (
                <div className="flex justify-between text-[#665E57] dark:text-[#A0A5B5]">
                  <span>
                    {t.serviceCharge} ({settings.serviceChargeRate}%)
                  </span>
                  <span className="tabular-nums">
                    {formatMoney(serviceAmount)} {activeCurrencyLabel}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#665E57] dark:text-[#A0A5B5]">
                <span>
                  {settings.pricesIncludeVat
                    ? `${t.includedVat} (${settings.vatRate}%)`
                    : `${t.vatShort} (${settings.vatRate}%)`}
                </span>
                <span className="tabular-nums">
                  {settings.pricesIncludeVat ? '' : '+'}
                  {formatMoney(vatAmount)} {activeCurrencyLabel}
                </span>
              </div>
              <div className="flex items-start justify-between border-t border-black/8 pt-2.5 text-base font-bold text-[#1C1917] dark:border-white/10 dark:text-white">
                <span>{t.estimatedTotal}</span>
                <div className="text-right leading-tight">
                  <span className="block tabular-nums text-[var(--pinna-accent)]">
                    {grandTotalPair.primary} {grandTotalPair.primaryUnit}
                  </span>
                  <span className="block text-[11px] font-medium tabular-nums text-[#787067] dark:text-[#A0967F]">
                    {grandTotalPair.secondary}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-2.5 text-[11px] leading-snug text-[#787067] dark:text-[#8E93A2]">
              {t.fiscalNotice} {t.localListNotice}
            </p>

            <div className="mt-3.5 flex items-center gap-2.5">
              {waiterView ? (
                <button
                  type="button"
                  onClick={() => setWaiterView(false)}
                  className="min-h-[46px] flex-1 rounded-full border border-black/15 bg-[#FAF8F4] px-4 text-sm font-semibold text-[#1C1917] transition-colors hover:bg-[#EFEAE0] dark:border-white/15 dark:bg-[#272A33] dark:text-white"
                >
                  {t.exitWaiterView}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onClearList}
                    className="min-h-[46px] shrink-0 rounded-full border border-black/12 px-4 text-xs font-medium text-[#665E57] transition-colors hover:border-[#9F2D2D]/40 hover:text-[#9F2D2D] dark:border-white/15 dark:text-[#A0A5B5] dark:hover:text-[#F09B9B]"
                  >
                    {t.clearList}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaiterView(true)}
                    className="pinna-gold-btn min-h-[46px] flex-1 rounded-full px-4 text-sm font-bold shadow-md transition-all hover:brightness-110 active:scale-[0.98]"
                  >
                    {t.showToWaiter}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { Copy, Minus, Pencil, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import { HotelSettings, Language, MenuCategory, MenuItem } from '../types/menu';
import { pickText, TranslationStrings } from '../data/translations';

import { DisplayCurrency, formatCurrencyPair } from '../utils/currency';

interface MenuBoardPanelProps {
  category: MenuCategory;
  items: MenuItem[];
  settings: HotelSettings;
  displayCurrency: DisplayCurrency;
  usdRate: number;
  lang: Language;
  t: TranslationStrings;
  isAdmin: boolean;
  getQty: (itemId: string) => number;
  onAdd: (item: MenuItem) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onEditDish: (item: MenuItem) => void;
  onDuplicateDish?: (item: MenuItem) => void;
  onDeleteDish: (item: MenuItem) => void;
  onToggleStock: (item: MenuItem) => void;
  onAddDishToCategory: (categoryId: string) => void;
  onEditCategories: () => void;
}

const CATEGORY_MEDALLIONS: Record<string, string> = {
  starters: '/src/assets/images/dish_mixed_salad_1798016212892.jpg',
  soup: '/src/assets/images/dish_gourmet_soup_1798016214005.jpg',
  breakfast: '/src/assets/images/dish_breakfast_eggs_1798016214184.jpg',
  'traditional-breakfast': '/src/assets/images/dish_kitfo_1797933916786.jpg',
  veal: '/src/assets/images/dish_veal_steak_1798016214598.jpg',
  chicken: '/src/assets/images/dish_doro_wat_1797933915691.jpg',
};

function getSecondaryLabel(item: MenuItem, lang: Language): string {
  if (lang === 'en') {
    if (item.categoryId === 'traditional-breakfast' && item.name.am) {
      return item.name.am;
    }
    return '';
  }
  if (lang === 'am') {
    return item.name.en !== item.name.am ? item.name.en : '';
  }
  return item.name.en !== item.name.sid ? item.name.en : '';
}

function getPrimaryLabel(item: MenuItem, lang: Language): string {
  if (lang === 'en' && item.categoryId === 'traditional-breakfast' && item.name.am) {
    return `${item.name.am} (${item.name.en})`;
  }
  return pickText(item.name, lang);
}

export function MenuBoardPanel({
  category,
  items,
  settings,
  displayCurrency,
  usdRate,
  lang,
  t,
  isAdmin,
  getQty,
  onAdd,
  onUpdateQty,
  onEditDish,
  onDuplicateDish,
  onDeleteDish,
  onToggleStock,
  onAddDishToCategory,
  onEditCategories,
}: MenuBoardPanelProps) {
  const medallionImg = CATEGORY_MEDALLIONS[category.id];
  const headerPrimary =
    lang === 'sid'
      ? pickText(category.name, 'sid')
      : `${category.name.en.toUpperCase()} | ${category.name.am}`;

  // Preserve printed sub-section order (e.g., Starters -> Soup, Veal -> Chicken)
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const subGroups: { key: string; label: string; rows: MenuItem[] }[] = [];

  for (const dish of sorted) {
    const label = dish.subgroup ? pickText(dish.subgroup, lang) : '';
    const key = dish.subgroup?.en || '__default__';
    const existing = subGroups.find((g) => g.key === key);
    if (existing) {
      existing.rows.push(dish);
    } else {
      subGroups.push({ key, label, rows: [dish] });
    }
  }

  return (
    <section
      aria-labelledby={`panel-${category.id}`}
      className="relative flex flex-col overflow-hidden rounded-[24px] border border-amber-600/25 bg-white p-1 shadow-sm dark:border-amber-500/20 dark:bg-[#16181D] dark:shadow-black/50"
    >
      {/* Inner double-framed outline matching the Hotel Pinna menu sheet */}
      <div className="flex h-full flex-col rounded-[20px] border border-amber-600/18 bg-[#FFFCF6] dark:border-amber-500/18 dark:bg-[#111216]">
        {/* Category Header Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-amber-600/20 bg-gradient-to-r from-[#F4E9D2] via-[#FAF3E4] to-[#F4E9D2] px-4 py-3 sm:px-5 dark:border-amber-500/20 dark:from-[#17191F] dark:via-[#1E2027] dark:to-[#17191F]">
          <div className="min-w-0">
            <h2
              id={`panel-${category.id}`}
              className="font-crest text-sm font-bold tracking-[0.06em] text-[#7B581E] sm:text-[15.5px] dark:text-[#E8C980]"
            >
              {headerPrimary}
            </h2>
            {lang === 'sid' && (
              <p className="mt-0.5 text-[11px] text-[#786544] dark:text-[#C5B38E]">
                {category.name.en} · {category.name.am}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => onAddDishToCategory(category.id)}
                  title={t.addDish}
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#9A7228] px-2.5 text-[11px] font-semibold text-white hover:bg-[#7B581E] dark:bg-[#D4AF6A] dark:text-[#0D0C0A]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.addDish}</span>
                </button>
                <button
                  type="button"
                  onClick={onEditCategories}
                  aria-label={t.editCategory}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#9A7228]/35 text-[#7B581E] hover:bg-[#9A7228]/10 dark:border-[#D4AF6A]/35 dark:text-[#E8D299]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-[#9A7228]/45 bg-[#EAE0CC] shadow-xs dark:border-[#D4AF6A]/55 dark:bg-[#231D15]">
              {medallionImg ? (
                <img
                  src={medallionImg}
                  alt={pickText(category.name, lang)}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#9A7228] dark:text-[#D4AF6A]">
                  <UtensilsCrossed className="h-4 w-4" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Menu Rows with Authentic Dotted Leaders */}
        <div className="flex-1 px-4 py-3 sm:px-5 sm:py-4">
          {subGroups.map((group, gIdx) => (
            <div key={group.key} className={gIdx > 0 ? 'mt-5 pt-3 border-t border-[#9A7228]/20 dark:border-[#D4AF6A]/20' : ''}>
              {group.label && (
                <h3 className="mb-2 flex items-center gap-2 font-display text-lg font-semibold text-[#8A6421] dark:text-[#D9B972]">
                  <span>{group.label}</span>
                  <span className="h-px flex-1 bg-[#9A7228]/20 dark:bg-[#D4AF6A]/20" />
                </h3>
              )}

              <ul className="space-y-1">
                {group.rows.map((dish) => {
                  const qty = getQty(dish.id);
                  const soldOut = !dish.inStock;
                  const primaryName = getPrimaryLabel(dish, lang);
                  const secondaryName =
                    lang === 'en' && dish.categoryId === 'traditional-breakfast'
                      ? ''
                      : getSecondaryLabel(dish, lang);
                  const desc = pickText(dish.description, lang);

                  return (
                    <li
                      key={dish.id}
                      className={`group rounded-lg px-1.5 py-2 transition-colors hover:bg-[#F3E9D4]/45 dark:hover:bg-white/[0.04] ${
                        soldOut ? 'opacity-55' : ''
                      }`}
                    >
                      <div className="flex items-baseline gap-2">
                        {/* Left: Dish Name */}
                        <div className="flex min-w-0 items-baseline gap-1.5">
                          <span
                            aria-hidden="true"
                            className="shrink-0 text-[#9A7228] dark:text-[#D4AF6A]"
                          >
                            –
                          </span>
                          <span
                            className={`text-[13.5px] font-medium leading-snug sm:text-[14px] ${
                              soldOut
                                ? 'line-through text-[#7A7268] dark:text-[#8E867A]'
                                : 'text-[#1C1917] dark:text-[#F5F0E4]'
                            }`}
                          >
                            {primaryName}
                          </span>
                        </div>

                        {/* Dotted leader line */}
                        <span
                          aria-hidden="true"
                          className="pinna-dotted-leader hidden min-w-[16px] flex-1 self-end pb-1 text-[#9A7228]/45 sm:block dark:text-[#D4AF6A]/35"
                        />

                        {/* Right: Dual ETB/USD Price + Compact Add/Qty control */}
                        <div className="ml-auto flex shrink-0 items-center gap-2">
                          <div className="text-right leading-tight">
                            <span
                              className={`block whitespace-nowrap text-[13px] font-semibold tabular-nums sm:text-[14px] ${
                                soldOut
                                  ? 'text-[#8C837A]'
                                  : 'text-[#7B581E] dark:text-[#F2D99B]'
                              }`}
                            >
                              {(() => {
                                const pair = formatCurrencyPair(
                                  dish.price,
                                  displayCurrency,
                                  usdRate,
                                  settings.currency
                                );
                                return (
                                  <>
                                    {pair.primary}{' '}
                                    <span className="text-[10.5px] font-medium opacity-80">
                                      {pair.primaryUnit}
                                    </span>
                                    <span className="block text-[9.5px] font-medium text-[#8C837A] dark:text-[#A0967F]">
                                      {pair.secondary}
                                    </span>
                                  </>
                                );
                              })()}
                            </span>
                          </div>

                          {soldOut ? (
                            <span className="rounded bg-[#1C1917]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#665E57] dark:bg-white/10 dark:text-[#C5BBA9]">
                              {t.soldOut}
                            </span>
                          ) : qty > 0 ? (
                            <div className="inline-flex items-center rounded-md border border-[#9A7228]/45 bg-[#FBF7EC] dark:border-[#D4AF6A]/55 dark:bg-[#261E13]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(dish.id, -1)}
                                aria-label="Decrease quantity"
                                className="flex h-6 w-6 items-center justify-center text-[#7B581E] hover:bg-[#9A7228]/15 dark:text-[#E8D299]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[18px] text-center text-[11px] font-bold tabular-nums text-[#1C1917] dark:text-[#F5F1E8]">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(dish.id, 1)}
                                aria-label="Increase quantity"
                                className="flex h-6 w-6 items-center justify-center bg-[#9A7228] text-white hover:bg-[#7B581E] dark:bg-[#D4AF6A] dark:text-[#0D0C0A]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onAdd(dish)}
                              aria-label={`${t.addToList} ${primaryName}`}
                              title={t.addToList}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#9A7228]/35 bg-white text-[#7B581E] transition-colors hover:border-[#9A7228] hover:bg-[#9A7228] hover:text-white dark:border-[#D4AF6A]/40 dark:bg-[#211B13] dark:text-[#E8D299] dark:hover:bg-[#D4AF6A] dark:hover:text-[#0D0C0A]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Optional ingredient note or secondary translation */}
                      {(desc || secondaryName) && (
                        <div className="mt-0.5 pl-4 text-[11.5px] leading-snug text-[#6F665B] dark:text-[#A99E8B]">
                          {secondaryName && <span>{secondaryName}</span>}
                          {secondaryName && desc && <span className="mx-1.5 opacity-50">·</span>}
                          {desc && <span className="italic">{desc}</span>}
                        </div>
                      )}

                      {/* Admin inline controls */}
                      {isAdmin && (
                        <div className="mt-1.5 flex items-center justify-between gap-2 pl-4">
                          <button
                            type="button"
                            onClick={() => onToggleStock(dish)}
                            className={`text-[10.5px] font-semibold underline-offset-2 hover:underline ${
                              dish.inStock
                                ? 'text-[#2E6A4C] dark:text-[#82C9A2]'
                                : 'text-[#A03A3A] dark:text-[#E89898]'
                            }`}
                          >
                            {dish.inStock ? t.inStock : t.soldOut}
                          </button>

                          <div className="flex items-center gap-1">
                            {onDuplicateDish && (
                              <button
                                type="button"
                                onClick={() => onDuplicateDish(dish)}
                                title="Duplicate / Add Similar"
                                aria-label={`Duplicate ${primaryName}`}
                                className="inline-flex h-6 items-center gap-1 rounded border border-[#1C1917]/12 px-2 text-[10.5px] font-medium text-[#5A524B] hover:border-[var(--pinna-accent)] hover:text-[var(--pinna-accent)] dark:border-white/12 dark:text-[#C5C9D6]"
                              >
                                <Copy className="h-3 w-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onEditDish(dish)}
                              aria-label={t.editDish}
                              className="inline-flex h-6 items-center gap-1 rounded border border-[#1C1917]/12 px-2 text-[10.5px] font-medium text-[#5A524B] hover:border-[var(--pinna-accent)] hover:text-[var(--pinna-accent)] dark:border-white/12 dark:text-[#C5C9D6]"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteDish(dish)}
                              aria-label={t.deleteDish}
                              className="inline-flex h-6 items-center gap-1 rounded border border-[#9F2D2D]/20 px-2 text-[10.5px] font-medium text-[#9F2D2D] hover:bg-[#9F2D2D]/10 dark:border-[#E58A8A]/25 dark:text-[#E58A8A]"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

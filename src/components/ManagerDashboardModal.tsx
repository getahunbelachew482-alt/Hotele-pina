import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  FolderKanban,
  KeyRound,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  HotelSettings,
  Language,
  MenuCategory,
  MenuDataset,
  MenuItem,
} from '../types/menu';
import { pickText, TranslationStrings } from '../data/translations';
import {
  ManagerSession,
  saveStandaloneGmPasscode,
  verifyStandaloneGmPasscode,
} from '../services/menuRepository';
import { ACCENT_PRESETS, applyAccentVariables, DEFAULT_ACCENT_COLOR } from '../utils/dishMeta';
import { LiveExchangeRateCache } from '../utils/currency';
import { compressImageFile } from '../utils/imageCompress';
import { PlateVisual } from './PlateVisual';
import { inputClass, labelClass } from './AdminModals';

export type DashboardTab = 'items' | 'categories' | 'staff' | 'branding';

interface ManagerDashboardModalProps {
  dataset: MenuDataset;
  managerSession: ManagerSession;
  lang: Language;
  t: TranslationStrings;
  initialTab?: DashboardTab;
  onClose: () => void;
  onAddDish: () => void;
  onEditDish: (item: MenuItem) => void;
  onSaveDish: (item: MenuItem) => void;
  onDuplicateDish: (item: MenuItem) => void;
  onDeleteDish: (item: MenuItem) => void;
  onToggleStock: (item: MenuItem) => void;
  onSaveCategory: (category: MenuCategory) => void;
  onDeleteCategory: (id: string) => void;
  onSaveSettings: (next: HotelSettings) => Promise<boolean> | boolean | void;
  onResetAll: () => Promise<void> | void;
  onSeedFirestore?: () => Promise<void>;
  firestoreHasData?: boolean;
  onOpenFirebaseGuide: () => void;
  onNotify: (msg: string) => void;
  liveRateCache: LiveExchangeRateCache | null;
  onRefreshLiveRate: () => Promise<void>;
  refreshingRate: boolean;
}

export function ManagerDashboardModal({
  dataset,
  managerSession,
  lang,
  t,
  initialTab = 'items',
  onClose,
  onAddDish,
  onEditDish,
  onSaveDish,
  onDuplicateDish,
  onDeleteDish,
  onToggleStock,
  onSaveCategory,
  onDeleteCategory,
  onSaveSettings,
  onResetAll,
  onSeedFirestore,
  firestoreHasData = true,
  onOpenFirebaseGuide,
  onNotify,
  liveRateCache,
  onRefreshLiveRate,
  refreshingRate,
}: ManagerDashboardModalProps) {
  const [tab, setTab] = useState<DashboardTab>(initialTab);

  // Menu items tab state
  const [itemSearch, setItemSearch] = useState('');
  const [itemCategoryFilter, setItemCategoryFilter] = useState('all');
  const [uploadingDishId, setUploadingDishId] = useState<string | null>(null);
  const [seedingCloud, setSeedingCloud] = useState(false);

  // Category tab state
  const [editingCat, setEditingCat] = useState<MenuCategory | null>(null);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);
  const [catError, setCatError] = useState('');

  // Standalone GM Passcode change state
  const [currentPasscode, setCurrentPasscode] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [passcodeSaved, setPasscodeSaved] = useState(false);

  // Branding & Theme tab state
  const [settingsDraft, setSettingsDraft] = useState<HotelSettings>(() =>
    JSON.parse(JSON.stringify(dataset.settings))
  );
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savingBranding, setSavingBranding] = useState(false);
  const [brandingError, setBrandingError] = useState('');
  const [brandingSaved, setBrandingSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setSettingsDraft(JSON.parse(JSON.stringify(dataset.settings)));
  }, [dataset.settings]);

  const isSuperAdmin = Boolean(managerSession.isSuperAdmin);

  const sortedCategories = useMemo(
    () => [...dataset.categories].sort((a, b) => a.order - b.order),
    [dataset.categories]
  );

  const categoryMap = useMemo(() => {
    const map = new Map<string, MenuCategory>();
    dataset.categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [dataset.categories]);

  const stats = useMemo(() => {
    const total = dataset.items.length;
    const inStock = dataset.items.filter((i) => i.inStock).length;
    return { total, inStock, soldOut: total - inStock };
  }, [dataset.items]);

  const filteredDishes = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return [...dataset.items]
      .filter((item) => {
        if (itemCategoryFilter !== 'all' && item.categoryId !== itemCategoryFilter) return false;
        if (!q) return true;
        return [item.name.en, item.name.am, item.name.sid, item.subgroup?.en || '']
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => a.order - b.order);
  }, [dataset.items, itemSearch, itemCategoryFilter]);

  const handleClose = () => {
    // Restore persisted accent color if user previewed without saving
    applyAccentVariables(dataset.settings.accentColor || DEFAULT_ACCENT_COLOR);
    onClose();
  };

  /* ---------------- Category handlers ---------------- */
  const handleStartNewCategory = () => {
    setCatError('');
    setEditingCat({
      id: `cat-${Date.now()}`,
      name: { en: '', am: '', sid: '' },
      order: dataset.categories.length + 1,
    });
  };

  const handleSubmitCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    const enName = editingCat.name.en.trim();
    const amName = editingCat.name.am.trim();
    const sidName = editingCat.name.sid.trim();
    const primaryName = enName || amName || sidName;
    if (!primaryName) {
      setCatError(t.requiredField);
      return;
    }
    onSaveCategory({
      ...editingCat,
      name: {
        en: enName || primaryName,
        am: amName || primaryName,
        sid: sidName || primaryName,
      },
      order: Math.max(1, Number(editingCat.order) || 1),
    });
    setEditingCat(null);
    setCatError('');
  };

  /* ---------------- Standalone GM Passcode handler ---------------- */
  const handleChangePasscode = (e: FormEvent) => {
    e.preventDefault();
    setPasscodeError('');
    setPasscodeSaved(false);

    if (!verifyStandaloneGmPasscode(currentPasscode)) {
      setPasscodeError('የአሁኑ የሚስጥር ኮድ የተሳሳተ ነው · Current passcode is incorrect.');
      return;
    }
    const trimmedNew = newPasscode.trim();
    if (trimmedNew.length < 4) {
      setPasscodeError('አዲሱ ኮድ ቢያንስ 4 ፊደላት/ቁጥሮች መሆን አለበት · Minimum 4 characters.');
      return;
    }
    if (trimmedNew !== confirmPasscode.trim()) {
      setPasscodeError('አዲሱ ኮድ አይመሳሰልም · New passcodes do not match.');
      return;
    }
    const ok = saveStandaloneGmPasscode(trimmedNew);
    if (!ok) {
      setPasscodeError('ኮዱን ማስቀመጥ አልተቻለም · Could not save passcode.');
      return;
    }
    setCurrentPasscode('');
    setNewPasscode('');
    setConfirmPasscode('');
    setPasscodeSaved(true);
    onNotify(lang === 'am' ? 'የGM ሚስጥር ኮድ ተቀይሯል ✓' : 'GM passcode updated ✓');
  };

  /* ---------------- Quick inline Dish Photo upload ---------------- */
  const handleQuickDishPhoto = async (dish: MenuItem, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDishId(dish.id);
    try {
      const compressed = await compressImageFile(file, 480, 0.72);
      if (compressed.length > 145000) {
        onNotify('Photo is too large for Firestore. Please choose a smaller image.');
        return;
      }
      onSaveDish({ ...dish, imageUrl: compressed });
      onNotify(`ፎቶ ተጭኗል — ${dish.name.en}`);
    } catch {
      onNotify('Could not upload photo');
    } finally {
      setUploadingDishId(null);
      e.target.value = '';
    }
  };

  /* ---------------- Branding handlers ---------------- */
  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const compressed = await compressImageFile(file, 260, 0.78);
      if (compressed.length > 115000) {
        onNotify('Logo is too large for Firestore. Try a smaller image.');
        return;
      }
      setSettingsDraft((prev) => ({ ...prev, logoUrl: compressed }));
    } catch {
      onNotify('Could not read logo image');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSubmitBranding = async (e: FormEvent) => {
    e.preventDefault();
    setBrandingError('');
    setBrandingSaved(false);

    const enName = settingsDraft.name.en.trim();
    const amName = settingsDraft.name.am.trim();
    const sidName = settingsDraft.name.sid.trim();
    const primaryName = enName || amName || sidName;

    if (!primaryName) {
      setBrandingError(
        lang === 'am'
          ? 'እባክዎ የሆቴሉን ስም ያስገቡ።'
          : lang === 'sid'
            ? 'Eeggatta hoteelu su\'ma eessi.'
            : t.requiredField
      );
      return;
    }

    const vatNum = Number(settingsDraft.vatRate);
    const serviceNum = Number(settingsDraft.serviceChargeRate);
    const cleanVat = Number.isFinite(vatNum) ? Math.max(0, Math.min(100, vatNum)) : 0;
    const cleanService = Number.isFinite(serviceNum) ? Math.max(0, Math.min(100, serviceNum)) : 0;

    setSavingBranding(true);
    try {
      const result = await onSaveSettings({
        ...settingsDraft,
        name: {
          en: enName || primaryName,
          am: amName || primaryName,
          sid: sidName || primaryName,
        },
        subtitle: {
          en: settingsDraft.subtitle.en.trim(),
          am: settingsDraft.subtitle.am.trim() || settingsDraft.subtitle.en.trim(),
          sid: settingsDraft.subtitle.sid.trim() || settingsDraft.subtitle.en.trim(),
        },
        location: {
          en: settingsDraft.location.en.trim(),
          am: settingsDraft.location.am.trim() || settingsDraft.location.en.trim(),
          sid: settingsDraft.location.sid.trim() || settingsDraft.location.en.trim(),
        },
        logoUrl: settingsDraft.logoUrl.trim(),
        wifiNetwork: settingsDraft.wifiNetwork.trim(),
        wifiPassword: settingsDraft.wifiPassword.trim(),
        vatRate: cleanVat,
        serviceChargeRate: cleanService,
        currency: settingsDraft.currency.trim() || 'ETB',
      });

      if (result === false) {
        setBrandingError(
          lang === 'am'
            ? 'ማከማቻው ሞልቷል — እባክዎ ትንሽ ሎጎ ምስል ይጠቀሙ ወይም እንደገና ይሞክሩ።'
            : 'Could not save to browser storage (storage may be full). Try a smaller logo image.'
        );
      } else {
        setBrandingSaved(true);
      }
    } catch {
      setBrandingError(
        lang === 'am'
          ? 'ቅንብሩን ማስቀመጥ አልተቻለም። እባክዎ እንደገና ይሞክሩ።'
          : 'Could not save settings. Please try again.'
      );
    } finally {
      setSavingBranding(false);
    }
  };

  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode; count?: number }[] = [
    {
      id: 'items',
      label: 'ምግቦች · Menu',
      icon: <UtensilsCrossed className="h-3.5 w-3.5" />,
      count: stats.total,
    },
    {
      id: 'categories',
      label: `ምድቦች · ${t.categories}`,
      icon: <FolderKanban className="h-3.5 w-3.5" />,
      count: dataset.categories.length,
    },
    {
      id: 'staff',
      label: 'Passcode · ሚስጥር ኮድ',
      icon: <KeyRound className="h-3.5 w-3.5" />,
    },
    {
      id: 'branding',
      label: 'ብራንዲንግ · Branding',
      icon: <Palette className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div
      className="pinna-glass fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Only GM Manager Dashboard"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={handleClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="pinna-glass animate-pinna-in relative flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-black/10 bg-[#FAF8F4]/95 text-[#1C1917] shadow-2xl dark:border-white/10 dark:bg-[#16181D]/95 dark:text-[#F7F8FA]">
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-4 border-b border-black/10 px-5 py-4 sm:px-6 dark:border-white/10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl font-semibold leading-tight">
                Only GM
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--pinna-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--pinna-accent)]">
                <ShieldCheck className="h-3 w-3" />
                {managerSession.staffName || 'Manager'}
                {managerSession.staffRole ? ` · ${managerSession.staffRole}` : ''}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#665E57] dark:text-[#969BA8]">
              የምግብ ስም/ዋጋ አስተካክል · አዲስ ምግብ ጨምር · ፎቶ ጫን · ሰርዝ · የሚስጥር ኮድ ቀይር
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Lock and exit"
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-amber-600/25 bg-black/5 px-3 text-[11px] font-semibold text-[#5A524B] transition-colors hover:border-[#D4AF37] hover:text-[#1C1917] dark:border-amber-500/25 dark:bg-white/6 dark:text-[#D5C9B0] dark:hover:text-white"
          >
            <span>{lang === 'am' ? 'ዘግተህ ውጣ' : lang === 'sid' ? 'Cufite Fuli' : 'Exit & Lock'}</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-black/8 bg-black/[0.02] px-4 py-2.5 sm:px-6 dark:border-white/8 dark:bg-[#0F1012]/60">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-all ${
                  active
                    ? 'border-[var(--pinna-accent)] bg-[var(--pinna-accent)] text-[var(--pinna-accent-contrast)] shadow-xs'
                    : 'border-black/8 bg-white text-[#5A524B] hover:border-[var(--pinna-accent-border)] dark:border-white/10 dark:bg-[#16181D] dark:text-[#B8BCC8] dark:hover:text-white'
                }`}
              >
                {item.icon}
                <span className="whitespace-nowrap">{item.label}</span>
                {typeof item.count === 'number' && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                      active
                        ? 'bg-black/15 text-current'
                        : 'bg-black/6 text-[#665E57] dark:bg-white/10 dark:text-[#C5C9D6]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {/* ==================== TAB 1: MENU ITEMS ==================== */}
          {tab === 'items' && (
            <div className="space-y-4">
              {!firestoreHasData && isSuperAdmin && onSeedFirestore && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-[#D4AF37]/12 px-4 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-[#7B581E] dark:text-[#F3DFA4]">
                      Cloud Firestore ባዶ ነው — 82 ምግቦችን ወደ ዳታቤዝ ያስገቡ
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#665E57] dark:text-[#C5BBA6]">
                      Click once to save the official Hotel Pinna 82-dish menu to Firestore.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={seedingCloud}
                    onClick={async () => {
                      setSeedingCloud(true);
                      try {
                        await onSeedFirestore();
                      } finally {
                        setSeedingCloud(false);
                      }
                    }}
                    className="pinna-gold-btn inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-bold disabled:opacity-60"
                  >
                    <Database className="h-3.5 w-3.5" />
                    <span>{seedingCloud ? 'Seeding...' : 'Seed 82 Dishes to Firestore'}</span>
                  </button>
                </div>
              )}

              {/* Summary Strip */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-2xl border border-black/8 bg-white px-3.5 py-2.5 dark:border-white/8 dark:bg-[#0F1012]">
                  <p className="text-[11px] font-medium text-[#787067] dark:text-[#8E93A2]">
                    Total Dishes
                  </p>
                  <p className="mt-0.5 text-xl font-bold tabular-nums">{stats.total}</p>
                </div>
                <div className="rounded-2xl border border-[#10B981]/25 bg-[#10B981]/8 px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-[#0F766E] dark:text-[#6EE7B7]">
                    {t.inStock}
                  </p>
                  <p className="mt-0.5 text-xl font-bold tabular-nums text-[#047857] dark:text-[#6EE7B7]">
                    {stats.inStock}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#EF4444]/25 bg-[#EF4444]/8 px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-[#9F2D2D] dark:text-[#FCA5A5]">
                    {t.soldOut}
                  </p>
                  <p className="mt-0.5 text-xl font-bold tabular-nums text-[#9F2D2D] dark:text-[#FCA5A5]">
                    {stats.soldOut}
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--pinna-accent)]" />
                  <input
                    type="search"
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    placeholder="Search dishes (English, Amharic, Sidamu)..."
                    className={`${inputClass} pl-10`}
                  />
                </div>
                <select
                  value={itemCategoryFilter}
                  onChange={(e) => setItemCategoryFilter(e.target.value)}
                  aria-label="Filter by category"
                  className={`${inputClass} sm:w-52`}
                >
                  <option value="all">{t.allCategories}</option>
                  {sortedCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {pickText(cat.name, lang)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={onAddDish}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--pinna-accent)] px-4 text-xs font-bold text-[var(--pinna-accent-contrast)] transition-all hover:brightness-110"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.addNewDish}</span>
                </button>
              </div>

              {/* Dish List */}
              {filteredDishes.length === 0 ? (
                <div className="rounded-2xl border border-black/8 bg-white py-12 text-center text-sm text-[#787067] dark:border-white/8 dark:bg-[#0F1012] dark:text-[#969BA8]">
                  No matching dishes found.
                </div>
              ) : (
                <div className="divide-y divide-black/6 overflow-hidden rounded-2xl border border-black/8 bg-white dark:divide-white/[0.06] dark:border-white/8 dark:bg-[#0F1012]">
                  {filteredDishes.map((dish) => {
                    const cat = categoryMap.get(dish.categoryId);
                    const priceText = (
                      Number.isFinite(Number(dish.price)) ? Number(dish.price) : 0
                    ).toFixed(2);
                    return (
                      <div
                        key={dish.id}
                        className="flex flex-wrap items-center gap-3 px-3.5 py-3 transition-colors hover:bg-black/[0.02] sm:flex-nowrap sm:px-4 dark:hover:bg-white/[0.03]"
                      >
                        <PlateVisual item={dish} size="sm" soldOut={!dish.inStock} />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#1C1917] dark:text-white">
                            {dish.name.en}
                          </p>
                          <p className="truncate text-xs text-[#787067] dark:text-[#969BA8]">
                            {dish.name.am}
                            {cat ? ` · ${pickText(cat.name, lang)}` : ''}
                          </p>
                          <p className="mt-0.5 text-xs font-bold tabular-nums text-[var(--pinna-accent)]">
                            {priceText} {dataset.settings.currency}
                          </p>
                        </div>

                        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
                          {/* Stock switch */}
                          <button
                            type="button"
                            role="switch"
                            aria-checked={dish.inStock}
                            aria-label={`${dish.name.en} stock status`}
                            title={dish.inStock ? t.inStock : t.soldOut}
                            onClick={() => onToggleStock(dish)}
                            className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                              dish.inStock ? 'bg-[#10B981]' : 'bg-[#6B7280]'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                                dish.inStock ? 'translate-x-5' : 'translate-x-1'
                              }`}
                            />
                          </button>

                          {/* Direct Quick Photo Upload */}
                          <label
                            title="Upload Photo (ፎቶ ጫን)"
                            className={`flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border border-black/10 bg-black/[0.03] px-2 text-[10.5px] font-semibold text-[#5A524B] transition-colors hover:border-[var(--pinna-accent)] hover:text-[var(--pinna-accent)] dark:border-white/10 dark:bg-white/5 dark:text-[#C5C9D6] ${
                              uploadingDishId === dish.id ? 'opacity-60' : ''
                            }`}
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                              {uploadingDishId === dish.id ? '...' : 'ፎቶ'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingDishId === dish.id}
                              onChange={(e) => handleQuickDishPhoto(dish, e)}
                              className="hidden"
                            />
                          </label>

                          {/* Duplicate / Add Similar */}
                          <button
                            type="button"
                            onClick={() => onDuplicateDish(dish)}
                            title="Duplicate / Add Similar (የድሮ ምግብ ጨማሪ)"
                            aria-label={`Duplicate ${dish.name.en}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 bg-black/[0.03] text-[#5A524B] transition-colors hover:border-[var(--pinna-accent)] hover:text-[var(--pinna-accent)] dark:border-white/10 dark:bg-white/5 dark:text-[#C5C9D6]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>

                          {/* Edit Name / Price */}
                          <button
                            type="button"
                            onClick={() => onEditDish(dish)}
                            title="Edit Name & Price (ስም/ዋጋ አስተካክል)"
                            aria-label={`Edit ${dish.name.en}`}
                            className="flex h-8 items-center justify-center gap-1 rounded-lg border border-black/10 bg-black/[0.03] px-2 text-[10.5px] font-semibold text-[#5A524B] transition-colors hover:border-[var(--pinna-accent)] hover:bg-[var(--pinna-accent)] hover:text-[var(--pinna-accent-contrast)] dark:border-white/10 dark:bg-white/5 dark:text-[#C5C9D6]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">ስም/ዋጋ</span>
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => onDeleteDish(dish)}
                            title="Delete (ሰርዝ)"
                            aria-label={`Delete ${dish.name.en}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#9F2D2D]/20 bg-[#9F2D2D]/8 text-[#9F2D2D] transition-colors hover:bg-[#9F2D2D] hover:text-white dark:text-[#FCA5A5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 2: CATEGORIES ==================== */}
          {tab === 'categories' && (
            <div className="mx-auto max-w-2xl space-y-4">
              {editingCat ? (
                <form
                  noValidate
                  onSubmit={handleSubmitCategory}
                  className="space-y-3.5 rounded-2xl border border-[var(--pinna-accent-border)] bg-white p-4 dark:bg-[#0F1012]"
                >
                  <h3 className="font-display text-xl font-semibold">
                    {dataset.categories.some((c) => c.id === editingCat.id)
                      ? t.editCategory
                      : t.addCategory}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className={labelClass}>{t.englishLabel}</label>
                      <input
                        required
                        className={inputClass}
                        value={editingCat.name.en}
                        onChange={(e) =>
                          setEditingCat({
                            ...editingCat,
                            name: { ...editingCat.name, en: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>{t.amharicLabel}</label>
                      <input
                        className={inputClass}
                        value={editingCat.name.am}
                        onChange={(e) =>
                          setEditingCat({
                            ...editingCat,
                            name: { ...editingCat.name, am: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>{t.sidamuLabel}</label>
                      <input
                        className={inputClass}
                        value={editingCat.name.sid}
                        onChange={(e) =>
                          setEditingCat({
                            ...editingCat,
                            name: { ...editingCat.name, sid: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="max-w-[140px]">
                    <label className={labelClass}>{t.categoryOrder}</label>
                    <input
                      type="number"
                      min="1"
                      className={`${inputClass} tabular-nums`}
                      value={editingCat.order}
                      onChange={(e) =>
                        setEditingCat({ ...editingCat, order: Number(e.target.value) })
                      }
                    />
                  </div>
                  {catError && (
                    <p className="text-xs text-[#9F2D2D] dark:text-[#FCA5A5]">{catError}</p>
                  )}
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingCat(null)}
                      className="min-h-[40px] rounded-xl border border-black/15 px-4 text-xs font-semibold dark:border-white/15"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="submit"
                      className="min-h-[40px] rounded-xl bg-[var(--pinna-accent)] px-4 text-xs font-bold text-[var(--pinna-accent-contrast)] hover:brightness-110"
                    >
                      {t.saveChanges}
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={handleStartNewCategory}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--pinna-accent-border)] bg-[var(--pinna-accent-soft)] text-xs font-bold text-[var(--pinna-accent)] transition-all hover:brightness-110"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.addCategory}</span>
                </button>
              )}

              <div className="divide-y divide-black/8 overflow-hidden rounded-2xl border border-black/8 bg-white dark:divide-white/8 dark:border-white/8 dark:bg-[#0F1012]">
                {sortedCategories.map((cat) => {
                  const dishCount = dataset.items.filter((i) => i.categoryId === cat.id).length;
                  return (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-3 px-4 py-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          <span className="mr-2 text-xs font-bold tabular-nums text-[var(--pinna-accent)]">
                            {String(cat.order).padStart(2, '0')}
                          </span>
                          {pickText(cat.name, lang)}
                          <span className="ml-2 rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-medium tabular-nums text-[#665E57] dark:bg-white/8 dark:text-[#969BA8]">
                            {dishCount}
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-[#787067] dark:text-[#969BA8]">
                          {cat.name.en} · {cat.name.am} · {cat.name.sid}
                        </p>
                      </div>

                      {confirmDeleteCatId === cat.id ? (
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCategory(cat.id);
                              setConfirmDeleteCatId(null);
                            }}
                            className="rounded-lg bg-[#9F2D2D] px-2.5 py-1.5 text-[11px] font-semibold text-white"
                          >
                            {t.deleteCategory}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCatId(null)}
                            className="rounded-lg px-2 py-1.5 text-[11px] text-[#665E57] dark:text-[#969BA8]"
                          >
                            {t.cancel}
                          </button>
                        </div>
                      ) : (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingCat(JSON.parse(JSON.stringify(cat)))}
                            aria-label={t.editCategory}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#665E57] hover:bg-black/6 hover:text-[#1C1917] dark:text-[#969BA8] dark:hover:bg-white/10 dark:hover:text-white"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCatId(cat.id)}
                            aria-label={t.deleteCategory}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9F2D2D] hover:bg-[#9F2D2D]/12 dark:text-[#FCA5A5]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 3: GM PASSCODE SECURITY ==================== */}
          {tab === 'staff' && (
            <div className="mx-auto max-w-xl space-y-5">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--pinna-accent-border)] bg-[var(--pinna-accent-soft)] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--pinna-accent)] text-[var(--pinna-accent-contrast)]">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1C1917] dark:text-white">
                      Standalone GM Mode · ራሱን ችሎ የሚሰራ
                    </p>
                    <p className="truncate text-xs text-[#665E57] dark:text-[#C5C9D6]">
                      Works directly on Netlify — no Google login required
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[var(--pinna-accent-border)] bg-white/80 px-3 py-1 text-[11px] font-bold text-[var(--pinna-accent)] dark:bg-[#0F1012]">
                  Active
                </span>
              </div>

              <form
                noValidate
                onSubmit={handleChangePasscode}
                className="space-y-4 rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#0F1012]"
              >
                <div>
                  <h3 className="font-display text-xl font-semibold">
                    Change GM Passcode · የሚስጥር ኮድ መቀየሪያ
                  </h3>
                  <p className="mt-0.5 text-xs text-[#665E57] dark:text-[#969BA8]">
                    For your security, the current passcode is always hidden. Enter it below to set
                    a new passcode on this device.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className={labelClass}>Current Passcode · የአሁኑ ኮድ</label>
                    <input
                      type="password"
                      autoComplete="off"
                      placeholder="••••••••"
                      value={currentPasscode}
                      onChange={(e) => setCurrentPasscode(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>New Passcode · አዲስ ኮድ</label>
                      <input
                        type="password"
                        autoComplete="off"
                        placeholder="Min 4 characters"
                        value={newPasscode}
                        onChange={(e) => setNewPasscode(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Confirm New Passcode · አረጋግጥ</label>
                      <input
                        type="password"
                        autoComplete="off"
                        placeholder="Repeat new passcode"
                        value={confirmPasscode}
                        onChange={(e) => setConfirmPasscode(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {passcodeError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#9F2D2D]/30 bg-[#FBF2F2] px-3.5 py-2 text-xs font-medium text-[#8C2626] dark:border-[#E58A8A]/30 dark:bg-[#2A1818] dark:text-[#FCA5A5]"
                  >
                    {passcodeError}
                  </p>
                )}

                {passcodeSaved && (
                  <div
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                  >
                    <Check className="h-4 w-4 shrink-0" />
                    <span>GM passcode updated successfully.</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="pinna-gold-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-5 text-xs font-bold hover:brightness-110"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>Update Passcode · ኮድ ቀይር</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ==================== TAB 4: BRANDING & THEME ==================== */}
          {tab === 'branding' && (
            <form
              noValidate
              onSubmit={handleSubmitBranding}
              className="mx-auto max-w-2xl space-y-5"
            >
              {/* Hotel Name */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[var(--pinna-accent)]">{t.hotelName}</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>{t.englishLabel}</label>
                    <input
                      className={inputClass}
                      value={settingsDraft.name.en}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          name: { ...settingsDraft.name, en: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t.amharicLabel}</label>
                    <input
                      className={inputClass}
                      value={settingsDraft.name.am}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          name: { ...settingsDraft.name, am: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t.sidamuLabel}</label>
                    <input
                      className={inputClass}
                      value={settingsDraft.name.sid}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          name: { ...settingsDraft.name, sid: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Subtitle */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[var(--pinna-accent)]">
                  {t.hotelSubtitle}
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>{t.englishLabel}</label>
                    <input
                      className={inputClass}
                      value={settingsDraft.subtitle.en}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          subtitle: { ...settingsDraft.subtitle, en: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t.amharicLabel}</label>
                    <input
                      className={inputClass}
                      value={settingsDraft.subtitle.am}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          subtitle: { ...settingsDraft.subtitle, am: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t.sidamuLabel}</label>
                    <input
                      className={inputClass}
                      value={settingsDraft.subtitle.sid}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          subtitle: { ...settingsDraft.subtitle, sid: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Location */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[var(--pinna-accent)]">Location</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>{t.englishLabel}</label>
                    <input
                      className={inputClass}
                      value={settingsDraft.location.en}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          location: { ...settingsDraft.location, en: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t.amharicLabel}</label>
                    <input
                      className={inputClass}
                      value={settingsDraft.location.am}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          location: { ...settingsDraft.location, am: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t.sidamuLabel}</label>
                    <input
                      className={inputClass}
                      value={settingsDraft.location.sid}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          location: { ...settingsDraft.location, sid: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Logo Upload + Preview */}
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-black/10 bg-white p-3.5 dark:border-white/10 dark:bg-[#0F1012]">
                {settingsDraft.logoUrl ? (
                  <img
                    src={settingsDraft.logoUrl}
                    alt="Hotel Logo"
                    className="h-14 w-14 rounded-2xl border border-black/10 object-cover dark:border-white/10"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--pinna-accent-soft)] font-crest text-lg font-bold text-[var(--pinna-accent)]">
                    P
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <label className={labelClass}>{t.logoUrlLabel}</label>
                  <input
                    type="text"
                    placeholder="https://... or upload logo"
                    className={inputClass}
                    value={settingsDraft.logoUrl}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, logoUrl: e.target.value })
                    }
                  />
                </div>
                <label className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-black/15 px-4 text-xs font-semibold transition-colors hover:border-[var(--pinna-accent)] dark:border-white/15">
                  <Upload className="h-3.5 w-3.5 text-[var(--pinna-accent)]" />
                  <span>{uploadingLogo ? 'Compressing...' : t.logoUploadLabel}</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
              </div>

              {/* Wi-Fi & Rates */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{t.wifiNetworkLabel}</label>
                  <input
                    className={inputClass}
                    value={settingsDraft.wifiNetwork}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, wifiNetwork: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>{t.wifiPasswordLabel}</label>
                  <input
                    className={inputClass}
                    value={settingsDraft.wifiPassword}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, wifiPassword: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>{t.vatRateLabel}</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    max="100"
                    className={`${inputClass} tabular-nums`}
                    value={settingsDraft.vatRate}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setSettingsDraft({
                        ...settingsDraft,
                        vatRate: Number.isFinite(next) ? next : 0,
                      });
                    }}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t.serviceRateLabel}</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    max="100"
                    className={`${inputClass} tabular-nums`}
                    value={settingsDraft.serviceChargeRate}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setSettingsDraft({
                        ...settingsDraft,
                        serviceChargeRate: Number.isFinite(next) ? next : 0,
                      });
                    }}
                  />
                </div>
                <div>
                  <label className={labelClass}>{t.currencyLabel}</label>
                  <input
                    className={inputClass}
                    value={settingsDraft.currency}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, currency: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* VAT inclusive toggle */}
              <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#0F1012]">
                <div>
                  <p className="text-sm font-semibold">{t.pricesIncludeVatLabel}</p>
                  <p className="text-xs text-[#665E57] dark:text-[#969BA8]">
                    {settingsDraft.pricesIncludeVat
                      ? t.vatInclusiveNotice
                      : `${t.vatShort} ${settingsDraft.vatRate}%`}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settingsDraft.pricesIncludeVat}
                  onClick={() =>
                    setSettingsDraft({
                      ...settingsDraft,
                      pricesIncludeVat: !settingsDraft.pricesIncludeVat,
                    })
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    settingsDraft.pricesIncludeVat
                      ? 'bg-[var(--pinna-accent)]'
                      : 'bg-[#CFC8BE] dark:bg-[#3A3D47]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settingsDraft.pricesIncludeVat ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* ETB / USD Daily Exchange Rate & Manager Override */}
              <div className="space-y-3 rounded-2xl border border-amber-500/25 bg-white p-4 dark:bg-[#0F1012]">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F7F8FA]">
                      {lang === 'am'
                        ? 'የUSD / ETB የዕለቱ ምንዛሬ'
                        : 'USD / ETB Daily Exchange Rate'}
                    </p>
                    <p className="text-xs text-[#665E57] dark:text-[#969BA8]">
                      {lang === 'am'
                        ? 'Auto ሲሆን የዕለቱን የUSD ምንዛሬ ራሱ ያገኛል፤ ወይም Manual በመምረጥ ማስተካከል ይችላሉ።'
                        : 'Auto syncs today’s live USD rate daily, or switch to Manual to override.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onRefreshLiveRate()}
                    disabled={refreshingRate}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-amber-500/35 bg-[#D4AF37]/12 px-3 text-[11px] font-semibold text-[#7B581E] transition-colors hover:bg-[#D4AF37] hover:text-[#0F1012] disabled:opacity-60 dark:text-[#E8C980]"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${refreshingRate ? 'animate-spin' : ''}`} />
                    <span>{lang === 'am' ? 'የዕለቱን አድስ' : 'Refresh Live'}</span>
                  </button>
                </div>

                {/* Live rate status readout */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/8 bg-black/[0.025] px-3 py-2 text-xs dark:border-white/8 dark:bg-white/[0.03]">
                  <span className="text-[#665E57] dark:text-[#B5AB96]">
                    {lang === 'am' ? 'የዕለቱ ቀጥታ ምንዛሬ' : 'Live Daily Rate'}:
                  </span>
                  <span className="font-mono font-bold tabular-nums text-[var(--pinna-accent)]">
                    1 USD = {liveRateCache ? liveRateCache.rate.toFixed(2) : '—'} ETB
                    {liveRateCache?.source === 'live' ? ` · ${liveRateCache.date}` : ''}
                  </span>
                </div>

                {/* Auto / Manual switcher */}
                <div className="grid grid-cols-2 gap-2">
                  {(['auto', 'manual'] as const).map((mode) => {
                    const active = (settingsDraft.exchangeRateMode || 'auto') === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            exchangeRateMode: mode,
                            manualUsdRate:
                              mode === 'manual' && !prev.manualUsdRate
                                ? liveRateCache?.rate || 130
                                : prev.manualUsdRate,
                          }))
                        }
                        className={`min-h-[40px] rounded-xl border px-3 text-xs font-semibold transition-all ${
                          active
                            ? 'pinna-gold-btn border-[#D4AF37]'
                            : 'border-black/12 bg-transparent text-[#5A524B] hover:border-amber-500/40 dark:border-white/12 dark:text-[#C5C9D6]'
                        }`}
                      >
                        {mode === 'auto'
                          ? lang === 'am'
                            ? 'Auto · የዕለቱ ምንዛሬ'
                            : 'Auto · Live Daily Rate'
                          : lang === 'am'
                            ? 'Manual · በእጅ አስተካክል'
                            : 'Manual · Custom Rate'}
                      </button>
                    );
                  })}
                </div>

                {(settingsDraft.exchangeRateMode || 'auto') === 'manual' && (
                  <div className="max-w-xs">
                    <label className={labelClass}>
                      {lang === 'am' ? '1 USD በስንት ብር (ETB)?' : 'Custom Rate (1 USD = ? ETB)'}
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      className={`${inputClass} tabular-nums`}
                      value={settingsDraft.manualUsdRate ?? liveRateCache?.rate ?? 130}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setSettingsDraft({
                          ...settingsDraft,
                          manualUsdRate: Number.isFinite(next) && next > 0 ? next : undefined,
                        });
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Live Accent Color Picker */}
              <div className="rounded-2xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-[#0F1012]">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">Theme Accent Color</p>
                    <p className="text-xs text-[#665E57] dark:text-[#969BA8]">
                      Updates active pills, prices &amp; CTA buttons live
                    </p>
                  </div>
                  <span className="rounded-full border border-black/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase dark:border-white/15">
                    {settingsDraft.accentColor || DEFAULT_ACCENT_COLOR}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {ACCENT_PRESETS.map((swatch) => {
                    const selected =
                      (settingsDraft.accentColor || DEFAULT_ACCENT_COLOR).toLowerCase() ===
                      swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => {
                          setSettingsDraft({ ...settingsDraft, accentColor: swatch.hex });
                          applyAccentVariables(swatch.hex);
                        }}
                        className={`flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all ${
                          selected
                            ? 'border-[#1C1917] bg-black/[0.04] dark:border-white dark:bg-white/10'
                            : 'border-black/10 hover:border-black/30 dark:border-white/12 dark:hover:border-white/30'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full shadow-xs"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span>{swatch.name}</span>
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })}

                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-black/20 px-3 text-xs font-medium dark:border-white/20">
                    <span>Hex</span>
                    <input
                      type="color"
                      value={settingsDraft.accentColor || DEFAULT_ACCENT_COLOR}
                      onChange={(e) => {
                        const nextHex = e.target.value;
                        setSettingsDraft({ ...settingsDraft, accentColor: nextHex });
                        applyAccentVariables(nextHex);
                      }}
                      className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                  </label>
                </div>
              </div>

              {brandingError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#9F2D2D]/35 bg-[#FBF2F2] px-4 py-2.5 text-xs font-medium text-[#9F2D2D] dark:border-[#E58A8A]/35 dark:bg-[#2A1818] dark:text-[#FCA5A5]"
                >
                  {brandingError}
                </div>
              )}

              {brandingSaved && !brandingError && (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                >
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{t.savedNotice}</span>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-black/10 pt-4 dark:border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenFirebaseGuide}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--pinna-accent-border)] bg-[var(--pinna-accent-soft)] px-3.5 text-xs font-semibold text-[var(--pinna-accent)]"
                  >
                    <Database className="h-3.5 w-3.5" />
                    <span>{t.firebaseSetup}</span>
                  </button>

                  {confirmReset ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAll();
                          setConfirmReset(false);
                        }}
                        className="min-h-[40px] rounded-xl bg-[#9F2D2D] px-3 text-xs font-semibold text-white"
                      >
                        Confirm Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="min-h-[40px] rounded-xl px-2.5 text-xs text-[#665E57] dark:text-[#969BA8]"
                      >
                        {t.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#665E57] hover:bg-black/5 dark:text-[#969BA8] dark:hover:bg-white/8"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.resetDemoData}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-[42px] rounded-xl border border-black/15 px-4 text-xs font-semibold dark:border-white/15"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={savingBranding}
                    className="pinna-gold-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-5 text-xs font-bold hover:brightness-110 disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{savingBranding ? '...' : t.saveChanges}</span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

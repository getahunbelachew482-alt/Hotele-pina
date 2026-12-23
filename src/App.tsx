import { useEffect, useMemo, useState } from 'react';
import {
  Beef,
  Coffee,
  Database,
  Drumstick,
  Flame,
  FolderKanban,
  Heart,
  LayoutDashboard,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Salad,
  Search,
  Settings,
  ShieldCheck,
  Soup,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  DietaryTag,
  HotelSettings,
  Language,
  MenuCategory,
  MenuDataset,
  MenuItem,
  OrderListItem,
} from './types/menu';
import { pickText, TRANSLATIONS } from './data/translations';
import { DEFAULT_MENU_DATA } from './data/sampleData';
import {
  clearStandaloneMenuDataset,
  createIsolatedGuestSessionId,
  GuestOrderMeta,
  loadStandaloneMenuDataset,
  ManagerSession,
  purgeLegacyLocalDiskData,
  saveStandaloneMenuDataset,
} from './services/menuRepository';
import { applyAccentVariables, DEFAULT_ACCENT_COLOR } from './utils/dishMeta';
import {
  DisplayCurrency,
  fetchDailyEtbPerUsd,
  formatCurrencyPair,
  getEffectiveUsdRate,
  LiveExchangeRateCache,
  loadCachedExchangeRate,
} from './utils/currency';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { MenuBoardPanel } from './components/MenuBoardPanel';
import { DarkDishCard } from './components/DarkDishCard';
import { DishDetailSheet } from './components/DishDetailSheet';
import { PlateVisual } from './components/PlateVisual';
import { AppTab, BottomDock } from './components/BottomDock';
import { OrderDrawer } from './components/OrderDrawer';
import { AboutPinnaSection } from './components/AboutPinnaSection';
import {
  AdminLoginModal,
  DishEditorModal,
  FirebaseGuideModal,
} from './components/AdminModals';
import { DashboardTab, ManagerDashboardModal } from './components/ManagerDashboardModal';

type FilterOption = 'all' | DietaryTag;

const FILTER_OPTIONS: FilterOption[] = ['all', 'vegan', 'spicy', 'chefs_special'];

function getCategoryIcon(categoryId: string) {
  if (categoryId.includes('starter')) {
    return <Salad className="h-4 w-4 shrink-0" strokeWidth={1.9} />;
  }
  if (categoryId.includes('soup')) {
    return <Soup className="h-4 w-4 shrink-0" strokeWidth={1.9} />;
  }
  if (categoryId.includes('traditional')) {
    return <Flame className="h-4 w-4 shrink-0" strokeWidth={1.9} />;
  }
  if (categoryId.includes('breakfast')) {
    return <Coffee className="h-4 w-4 shrink-0" strokeWidth={1.9} />;
  }
  if (categoryId.includes('veal')) {
    return <Beef className="h-4 w-4 shrink-0" strokeWidth={1.9} />;
  }
  if (categoryId.includes('chicken')) {
    return <Drumstick className="h-4 w-4 shrink-0" strokeWidth={1.9} />;
  }
  return <UtensilsCrossed className="h-4 w-4 shrink-0" strokeWidth={1.9} />;
}

export default function App() {
  // Unique isolated guest session per QR scan / page load (ZERO localStorage persistence)
  const [guestSessionId] = useState<string>(() => createIsolatedGuestSessionId());
  const [lang, setLang] = useState<Language>('en');
  // Default to deep charcoal-black luxury Dark Mode (#0F1012)
  const [isDark, setIsDark] = useState<boolean>(true);

  const [dataset, setDataset] = useState<MenuDataset>(
    () => loadStandaloneMenuDataset() || DEFAULT_MENU_DATA
  );

  // Strictly isolated in-memory guest selections (never saved to local disk or shared!)
  const [orderList, setOrderList] = useState<OrderListItem[]>([]);
  const [orderMeta, setOrderMeta] = useState<GuestOrderMeta>({ tableNumber: '', note: '' });
  const [favorites, setFavorites] = useState<string[]>([]);

  // Always start locked in Guest Mode — secret passcode required for Only GM
  const [managerSession, setManagerSession] = useState<ManagerSession | null>(null);

  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>('ETB');
  const [liveRateCache, setLiveRateCache] = useState<LiveExchangeRateCache | null>(() =>
    loadCachedExchangeRate()
  );
  const [refreshingRate, setRefreshingRate] = useState(false);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('items');
  const [firebaseGuideOpen, setFirebaseGuideOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<MenuItem | null | undefined>(undefined);
  const [isDuplicateDish, setIsDuplicateDish] = useState(false);
  const [newDishCategoryId, setNewDishCategoryId] = useState<string | undefined>(undefined);
  const [confirmDeleteDish, setConfirmDeleteDish] = useState<MenuItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];
  const isAdmin = Boolean(managerSession);

  // Purge any legacy localStorage entries once on boot so zero data remains on disk
  useEffect(() => {
    purgeLegacyLocalDiskData();
    void guestSessionId;
  }, [guestSessionId]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.style.backgroundColor = '#0F1012';
      root.style.color = '#F7F3E8';
      document.body.style.backgroundColor = '#0F1012';
      document.body.style.color = '#F7F3E8';
    } else {
      root.classList.remove('dark');
      root.style.backgroundColor = '#F8F5EE';
      root.style.color = '#1C1917';
      document.body.style.backgroundColor = '#F8F5EE';
      document.body.style.color = '#1C1917';
    }
  }, [isDark]);

  // Apply live Theme Accent Color across the entire app
  useEffect(() => {
    applyAccentVariables(dataset.settings.accentColor || DEFAULT_ACCENT_COLOR);
  }, [dataset.settings.accentColor]);

  useEffect(() => {
    document.documentElement.lang = lang === 'am' ? 'am' : 'en';
  }, [lang]);

  // Standalone mode runs cleanly on Netlify without blocking on Firebase Auth or internal origins

  // Automatically fetch today's live USD/ETB exchange rate in memory
  useEffect(() => {
    let cancelled = false;
    fetchDailyEtbPerUsd(false).then((entry) => {
      if (!cancelled) setLiveRateCache(entry);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefreshLiveRate = async () => {
    setRefreshingRate(true);
    try {
      const entry = await fetchDailyEtbPerUsd(true);
      setLiveRateCache(entry);
      showToast(
        entry.source === 'live'
          ? `1 USD = ${entry.rate.toFixed(2)} ETB (${entry.date})`
          : lang === 'am'
            ? 'የቀጥታ ምንዛሬ አልተገኘም — የመጠባበቂያ ዋጋ ተጠቅመናል'
            : 'Offline — using saved exchange rate'
      );
    } finally {
      setRefreshingRate(false);
    }
  };

  const effectiveUsdRate = getEffectiveUsdRate(dataset.settings, liveRateCache);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2400);
  };

  const sortedCategories = useMemo(
    () => [...dataset.categories].sort((a, b) => a.order - b.order),
    [dataset.categories]
  );

  // Curated Signature Plates showing distinct categories & photos
  const featuredItems = useMemo(() => {
    const picks = [
      'mozzarella-tomato-salad',
      'spring-rolls',
      'tomato-soup',
      'veal-steak-garlic-butter',
      'bula-with-kitfo',
      'roasted-chicken-half',
    ];
    const byId = new Map(dataset.items.map((item) => [item.id, item]));
    const curated = picks.map((id) => byId.get(id)).filter((i): i is MenuItem => Boolean(i));
    return curated.length >= 4
      ? curated
      : dataset.items.filter((item) => Boolean(item.imageUrl)).slice(0, 6);
  }, [dataset.items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dataset.items.filter((item) => {
      if (activeTab === 'favorites' && !favorites.includes(item.id)) {
        return false;
      }
      if (activeTab !== 'favorites' && activeCategory !== 'all' && item.categoryId !== activeCategory) {
        return false;
      }
      if (activeFilter !== 'all' && !item.tags.includes(activeFilter)) {
        return false;
      }
      if (!q) return true;
      const searchable = [
        item.name.en,
        item.name.am,
        item.name.sid,
        item.description.en,
        item.description.am,
        item.description.sid,
        item.subgroup?.en || '',
        item.subgroup?.am || '',
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [dataset.items, activeTab, favorites, activeCategory, activeFilter, searchQuery]);

  const groupedSections = useMemo(() => {
    return sortedCategories
      .map((category) => ({
        category,
        items: filteredItems
          .filter((item) => item.categoryId === category.id)
          .sort((a, b) => a.order - b.order),
      }))
      .filter((group) => group.items.length > 0);
  }, [sortedCategories, filteredItems]);

  const favoriteItems = useMemo(
    () => dataset.items.filter((item) => favorites.includes(item.id)),
    [dataset.items, favorites]
  );

  const totalListCount = useMemo(
    () => orderList.reduce((sum, entry) => sum + entry.quantity, 0),
    [orderList]
  );

  const getItemQty = (itemId: string) =>
    orderList.find((entry) => entry.itemId === itemId)?.quantity || 0;

  const isFavorite = (itemId: string) => favorites.includes(itemId);

  const handleToggleFavorite = (itemId: string) => {
    setFavorites((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const handleAddItem = (item: MenuItem) => {
    if (!item.inStock) return;
    setOrderList((prev) => {
      const existing = prev.find((e) => e.itemId === item.id);
      if (existing) {
        return prev.map((e) =>
          e.itemId === item.id ? { ...e, quantity: e.quantity + 1 } : e
        );
      }
      return [...prev, { itemId: item.id, quantity: 1 }];
    });
    showToast(`${pickText(item.name, lang)} — ${t.addedToListNotice}`);
  };

  const handleAddMultiple = (item: MenuItem, qty: number) => {
    if (!item.inStock || qty <= 0) return;
    setOrderList((prev) => {
      const existing = prev.find((e) => e.itemId === item.id);
      if (existing) {
        return prev.map((e) =>
          e.itemId === item.id ? { ...e, quantity: e.quantity + qty } : e
        );
      }
      return [...prev, { itemId: item.id, quantity: qty }];
    });
    showToast(`${pickText(item.name, lang)} ×${qty} — ${t.addedToListNotice}`);
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setOrderList((prev) =>
      prev
        .map((e) =>
          e.itemId === itemId ? { ...e, quantity: e.quantity + delta } : e
        )
        .filter((e) => e.quantity > 0)
    );
  };

  const handleRemoveOrderItem = (itemId: string) => {
    setOrderList((prev) => prev.filter((e) => e.itemId !== itemId));
  };

  const handleClearOrderList = () => {
    setOrderList([]);
    setOrderMeta({ tableNumber: '', note: '' });
  };

  const openDashboard = (tab: DashboardTab = 'items') => {
    setDashboardTab(tab);
    setDashboardOpen(true);
  };

  const handleDuplicateDish = (source: MenuItem) => {
    setIsDuplicateDish(true);
    setNewDishCategoryId(source.categoryId);
    setEditingDish({
      ...JSON.parse(JSON.stringify(source)),
      id: `dish-${Date.now()}`,
      name: {
        en: `${source.name.en} (Special)`,
        am: source.name.am ? `${source.name.am} (ልዩ)` : `${source.name.en} (Special)`,
        sid: source.name.sid || source.name.en,
      },
      inStock: true,
      order: source.order + 1,
    });
  };

  // Admin handlers (Standalone local persistence — works 100% on Netlify without Google Sign-In)
  const commitDataset = (updater: (prev: MenuDataset) => MenuDataset): boolean => {
    let ok = true;
    setDataset((prev) => {
      const next = updater(prev);
      ok = saveStandaloneMenuDataset(next);
      return next;
    });
    return ok;
  };

  const handleLoginSuccess = (session: ManagerSession) => {
    setManagerSession(session);
    setLoginOpen(false);
    setDashboardTab('items');
    setDashboardOpen(true);
    showToast(
      session.staffName
        ? `${t.managerModeActive} — ${session.staffName}`
        : t.managerModeActive
    );
  };

  const handleLogout = () => {
    setManagerSession(null);
    setDashboardOpen(false);
    setEditingDish(undefined);
    setIsDuplicateDish(false);
    setNewDishCategoryId(undefined);
    setConfirmDeleteDish(null);
    setFirebaseGuideOpen(false);
  };

  const handleSaveSettings = async (nextSettings: HotelSettings): Promise<boolean> => {
    const saved = commitDataset((prev) => ({
      ...prev,
      settings: { ...nextSettings, updatedAt: new Date().toISOString() },
    }));
    if (!saved) {
      return false;
    }
    applyAccentVariables(nextSettings.accentColor || DEFAULT_ACCENT_COLOR);
    // Automatically lock Only GM after saving settings
    handleLogout();
    showToast(
      lang === 'am'
        ? 'ተቀምጧል · Only GM በራሱ ተዘግቷል ✓'
        : lang === 'sid'
          ? 'Suuqamino · Umisi cufamino ✓'
          : 'Saved & locked automatically ✓'
    );
    return true;
  };

  const handleResetDemoData = async () => {
    clearStandaloneMenuDataset();
    setDataset(DEFAULT_MENU_DATA);
    applyAccentVariables(DEFAULT_MENU_DATA.settings.accentColor || DEFAULT_ACCENT_COLOR);
    setActiveCategory('all');
    handleLogout();
    showToast(t.savedNotice);
  };

  const handleSaveCategory = async (category: MenuCategory) => {
    commitDataset((prev) => {
      const exists = prev.categories.some((c) => c.id === category.id);
      const categories = exists
        ? prev.categories.map((c) => (c.id === category.id ? category : c))
        : [...prev.categories, category];
      return { ...prev, categories };
    });
    showToast(t.savedNotice);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    commitDataset((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
      items: prev.items.filter((item) => item.categoryId !== categoryId),
    }));
    if (activeCategory === categoryId) setActiveCategory('all');
    showToast(t.savedNotice);
  };

  const handleSaveDish = async (dish: MenuItem) => {
    const ok = commitDataset((prev) => {
      const exists = prev.items.some((i) => i.id === dish.id);
      const items = exists
        ? prev.items.map((i) => (i.id === dish.id ? dish : i))
        : [...prev.items, dish];
      return { ...prev, items };
    });
    if (!ok) {
      showToast(
        lang === 'am'
          ? 'ማከማቻው ሞልቷል — እባክዎ ትንሽ ፎቶ ይጠቀሙ።'
          : 'Storage is full — please use a smaller photo or image URL.'
      );
      return;
    }
    setEditingDish(undefined);
    setIsDuplicateDish(false);
    setNewDishCategoryId(undefined);
    showToast(t.savedNotice);
  };

  const handleDeleteDishConfirmed = async () => {
    if (!confirmDeleteDish) return;
    const targetId = confirmDeleteDish.id;
    commitDataset((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== targetId),
    }));
    setOrderList((prev) => prev.filter((e) => e.itemId !== targetId));
    setFavorites((prev) => prev.filter((id) => id !== targetId));
    if (selectedDish?.id === targetId) setSelectedDish(null);
    setConfirmDeleteDish(null);
    showToast(t.savedNotice);
  };

  const handleToggleStock = async (item: MenuItem) => {
    commitDataset((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === item.id ? { ...i, inStock: !i.inStock } : i
      ),
    }));
  };

  const scrollToSection = (sectionId: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleChangeTab = (next: AppTab) => {
    setActiveTab(next);
    if (next === 'home' || next === 'favorites') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (next === 'list') {
      scrollToSection('full-food-list');
      return;
    }
    if (next === 'about') {
      scrollToSection('about-pinna');
    }
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || activeCategory !== 'all' || activeFilter !== 'all';

  const featuredTitle =
    lang === 'am' ? 'ልዩ ምግቦች' : lang === 'sid' ? 'Baxxo Sagale' : 'Signature Plates';
  const fullFoodListTitle =
    lang === 'am'
      ? 'ሙሉ የምግብና የዋጋ ዝርዝር'
      : lang === 'sid'
        ? "Wo'ma Sagaletenna Waagu Tarre"
        : 'Full Food & Price List';
  const fullFoodListSubtitle =
    lang === 'am'
      ? 'ሁሉም የሆቴል ፒና ምግቦች ከትክክለኛ ዋጋና 15% VAT ጋር'
      : lang === 'sid'
        ? 'Hotel Pinna baalanti sagale tirtino waaginna 15% VAT ledo'
        : 'Complete Hotel Pinna menu sheet with exact ETB prices';
  const savedTitle =
    lang === 'am' ? 'የተወደዱ ምግቦች' : lang === 'sid' ? 'Doorino Sagale' : 'Favorites';
  const savedEmptyTitle =
    lang === 'am'
      ? 'ምንም የተመረጠ ምግብ የለም'
      : lang === 'sid'
        ? 'Doorino sagale dino'
        : 'No favorites yet';
  const savedEmptyBody =
    lang === 'am'
      ? 'የሚወዱትን ምግብ እዚህ ለማስቀመጥ የልብ ምልክቱን ይንኩ።'
      : lang === 'sid'
        ? 'Baxatto sagale kawiicho suuqate onne malaate kussi.'
        : 'Tap the heart icon on any dish to save your favorites here.';

  return (
    <div className="min-h-[100dvh] bg-[#F8F5EE] text-[#1C1917] transition-colors duration-200 dark:bg-[#0F1012] dark:text-[#F7F3E8]">
      {/* Manager Mode Active Banner */}
      {isAdmin && managerSession && (
        <div className="border-b border-amber-500/25 bg-[#14161B] text-[#F7F3E8]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--pinna-accent)]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{t.managerModeActive}</span>
              {managerSession.staffName && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10.5px] font-medium text-[#E5E7EE]">
                  {managerSession.staffName}
                  {managerSession.staffRole ? ` · ${managerSession.staffRole}` : ''}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => openDashboard('items')}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[var(--pinna-accent)] px-3.5 text-xs font-bold text-[var(--pinna-accent-contrast)] transition-all hover:brightness-110"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap">Only GM</span>
              </button>
              <button
                type="button"
                onClick={() => openDashboard('branding')}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <Settings className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap">{t.settings}</span>
              </button>
              <button
                type="button"
                onClick={() => openDashboard('categories')}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <FolderKanban className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap">{t.categories}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDuplicateDish(false);
                  setNewDishCategoryId(undefined);
                  setEditingDish(null);
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap">{t.addDish}</span>
              </button>
              <button
                type="button"
                onClick={() => setFirebaseGuideOpen(true)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-medium text-[var(--pinna-accent)] transition-colors hover:bg-white/20"
              >
                <Database className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap">{t.firebaseSetup}</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-white/20 px-3 text-xs font-medium text-white transition-colors hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap">{t.logout}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sleek Sticky Header */}
      <Header
        settings={dataset.settings}
        lang={lang}
        onChangeLang={setLang}
        displayCurrency={displayCurrency}
        onChangeCurrency={setDisplayCurrency}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        isAdmin={isAdmin}
        onOpenManager={() => (isAdmin ? openDashboard('items') : setLoginOpen(true))}
        onNotify={showToast}
        t={t}
      />

      {/* Top Spotlight Banner */}
      {activeTab !== 'favorites' && (
        <HeroBanner
          settings={dataset.settings}
          lang={lang}
          t={t}
          isAdmin={isAdmin}
          compact
          onEditSettings={() => openDashboard('branding')}
          onNotify={showToast}
        />
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-32 sm:px-6 sm:pt-5">
        {/* Search & Category Pills */}
        {activeTab !== 'favorites' && (
          <section className="mb-5 flex flex-col gap-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#D4AF37]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="pinna-glass min-h-[46px] w-full rounded-[20px] border border-amber-600/20 bg-white/85 pr-10 pl-11 text-sm text-[#1C1917] placeholder:text-[#969087] shadow-xs transition-colors focus:border-[#D4AF37] focus:outline-none dark:border-amber-500/20 dark:bg-[#16181D]/85 dark:text-[#F7F3E8] dark:placeholder:text-[#8E8A7F]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.clearSearch}
                    className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#8C837A] hover:bg-black/5 hover:text-[#1C1917] dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Dietary quick filters */}
              <div
                role="group"
                aria-label="Dietary filters"
                className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
              >
                {FILTER_OPTIONS.map((option) => {
                  const active = activeFilter === option;
                  const label = option === 'all' ? t.allFilters : t.filterLabels[option];
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setActiveFilter(option)}
                      aria-pressed={active}
                      className={`min-h-[36px] whitespace-nowrap shrink-0 rounded-full border px-3.5 text-xs font-semibold transition-all ${
                        active
                          ? 'pinna-gold-btn border-[#D4AF37] shadow-xs'
                          : 'border-amber-600/18 bg-white text-[#5E564E] hover:border-[#D4AF37]/50 dark:border-amber-500/20 dark:bg-[#16181D] dark:text-[#C5BBA6] dark:hover:text-[#F6E6BA]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Distinct Luxury Horizontal Food Categories Strip */}
            <div className="relative overflow-hidden rounded-2xl border-y border-amber-600/28 bg-gradient-to-r from-[#F3EAD8]/90 via-[#FCF8F0]/95 to-[#F3EAD8]/90 px-2 shadow-[0_6px_24px_-12px_rgba(181,137,34,0.28)] dark:border-amber-500/28 dark:from-[#121318] dark:via-[#191B22] dark:to-[#121318] dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.8)]">
              <div className="pinna-course-fade no-scrollbar flex items-center gap-1 overflow-x-auto px-2 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`relative inline-flex min-h-[48px] whitespace-nowrap shrink-0 items-center gap-2 px-3.5 font-crest text-[11.5px] font-bold tracking-[0.12em] uppercase transition-all sm:px-4 sm:text-[12.5px] ${
                    activeCategory === 'all'
                      ? 'text-[#7B581E] dark:text-[#F3DFA4]'
                      : 'text-[#6A6053] hover:text-[#1C1917] dark:text-[#A99B7B] dark:hover:text-[#F6E6BA]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" strokeWidth={2} />
                  <span>{t.allCategories}</span>
                  {activeCategory === 'all' && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
                    />
                  )}
                </button>

                <span
                  aria-hidden="true"
                  className="h-4 w-px shrink-0 bg-amber-600/25 dark:bg-amber-500/25"
                />

                {sortedCategories.map((cat) => {
                  const active = activeCategory === cat.id;
                  const count = dataset.items.filter((i) => i.categoryId === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`relative inline-flex min-h-[48px] whitespace-nowrap shrink-0 items-center gap-2 px-3.5 transition-all sm:px-4 ${
                        active
                          ? 'text-[#7B581E] dark:text-[#F3DFA4]'
                          : 'text-[#5E5447] hover:text-[#1C1917] dark:text-[#B5A88C] dark:hover:text-[#F6E6BA]'
                      }`}
                    >
                      <span
                        className={`shrink-0 transition-transform ${
                          active ? 'scale-110 text-[#D4AF37]' : 'text-[#B58922]/75 dark:text-[#D4AF37]/65'
                        }`}
                      >
                        {getCategoryIcon(cat.id)}
                      </span>
                      <span
                        className={`font-crest text-[11.5px] font-bold tracking-[0.11em] sm:text-[12.5px] ${
                          lang === 'am' ? 'tracking-[0.03em] text-[13px] sm:text-[14px]' : 'uppercase'
                        }`}
                      >
                        {pickText(cat.name, lang)}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-bold tabular-nums ${
                          active
                            ? 'bg-[#D4AF37]/20 text-[#7B581E] dark:bg-[#D4AF37]/25 dark:text-[#F3DFA4]'
                            : 'bg-black/[0.05] text-[#8C837A] dark:bg-white/[0.06] dark:text-[#968A70]'
                        }`}
                      >
                        {count}
                      </span>
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#B58922] via-[#F3DFA4] to-[#B58922]"
                        />
                      )}
                    </button>
                  );
                })}

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => openDashboard('categories')}
                    aria-label={t.manageCategories}
                    className="ml-1 inline-flex min-h-[34px] whitespace-nowrap shrink-0 items-center gap-1.5 rounded-full border border-dashed border-[var(--pinna-accent-border)] px-3 text-[11px] font-semibold text-[var(--pinna-accent)] hover:bg-[var(--pinna-accent-soft)]"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>{t.categories}</span>
                  </button>
                )}
              </div>

              {/* Subtle live FX readout ribbon under category bar */}
              <div className="flex items-center justify-between border-t border-amber-600/12 px-3.5 py-1 text-[10px] font-medium text-[#7A6F5E] dark:border-amber-500/12 dark:text-[#9E9279]">
                <span className="truncate font-crest tracking-[0.08em] uppercase">
                  {lang === 'am'
                    ? 'የምግብ ምድቦች · 15% VAT ያካተተ'
                    : lang === 'sid'
                      ? 'Sagalete Gartuwa · 15% VAT ledo'
                      : 'Hotel Pinna Courses · 15% VAT Incl.'}
                </span>
                <span className="shrink-0 font-mono tabular-nums">
                  1 USD = {effectiveUsdRate.rate.toFixed(2)} ETB
                  {effectiveUsdRate.source === 'manual' ? ' · GM' : effectiveUsdRate.source === 'live' ? ' · Live' : ''}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* ================= UNIFIED SINGLE MENU PAGE ================= */}
        {activeTab !== 'favorites' && (
          <div className="space-y-10">
            {!hasActiveFilters && featuredItems.length > 0 && (
              <section>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-white">
                    {featuredTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleChangeTab('list')}
                    className="text-xs font-semibold text-[var(--pinna-accent)] hover:underline"
                  >
                    {lang === 'am'
                      ? 'ሙሉ ዝርዝር ↓'
                      : lang === 'sid'
                        ? "Wo'ma tarre ↓"
                        : 'Full price list ↓'}
                  </button>
                </div>

                <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
                  {featuredItems.map((item) => {
                    const name = pickText(item.name, lang);
                    const pair = formatCurrencyPair(
                      item.price,
                      displayCurrency,
                      effectiveUsdRate.rate,
                      dataset.settings.currency
                    );
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedDish(item)}
                        className="group flex w-[246px] shrink-0 items-center gap-3 rounded-[24px] border border-amber-600/18 bg-white/90 p-2.5 text-left backdrop-blur-md transition-all hover:border-[#D4AF37]/55 hover:shadow-md dark:border-amber-500/20 dark:bg-[#16181D]/85 dark:hover:bg-[#1D2028]"
                      >
                        <PlateVisual item={item} size="sm" soldOut={!item.inStock} />
                        <div className="min-w-0 flex-1">
                          {item.subgroup && (
                            <p className="truncate text-[10px] font-medium text-[#8C837A] dark:text-[#A99B7B]">
                              {pickText(item.subgroup, lang)}
                            </p>
                          )}
                          <p className="line-clamp-2 font-display text-[16px] font-semibold leading-snug text-[#1C1917] dark:text-[#F7F3E8]">
                            {name}
                          </p>
                          <p className="mt-1 text-xs font-bold tabular-nums text-[#8F6B16] dark:text-[#E8C980]">
                            {pair.primary}{' '}
                            <span className="text-[10px] font-medium opacity-80">
                              {pair.primaryUnit}
                            </span>
                            <span className="block text-[9.5px] font-medium text-[#8C837A] dark:text-[#A0967F]">
                              {pair.secondary}
                            </span>
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Visual App-Style Dish Cards Grid */}
            {groupedSections.length === 0 ? (
              <EmptyState
                title={t.noResultsTitle}
                body={t.noResultsBody}
                actionLabel={hasActiveFilters ? t.resetFilters : undefined}
                onAction={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                  setActiveFilter('all');
                }}
              />
            ) : (
              <div className="space-y-8">
                {groupedSections.map(({ category, items }) => (
                  <section key={category.id} aria-labelledby={`grid-cat-${category.id}`}>
                    <div className="mb-3.5 flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <h2
                          id={`grid-cat-${category.id}`}
                          className="font-display text-2xl font-semibold text-[#1C1917] sm:text-[26px] dark:text-white"
                        >
                          {pickText(category.name, lang)}
                        </h2>
                        <p className="text-xs tabular-nums text-[#787067] dark:text-[#8E93A2]">
                          {items.length} {t.dishesCount}
                        </p>
                      </div>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsDuplicateDish(false);
                            setNewDishCategoryId(category.id);
                            setEditingDish(null);
                          }}
                          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-full bg-[var(--pinna-accent)] px-3 text-xs font-bold text-[var(--pinna-accent-contrast)] hover:brightness-110"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{t.addDish}</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                      {items.map((item) => (
                        <DarkDishCard
                          key={item.id}
                          item={item}
                          settings={dataset.settings}
                          displayCurrency={displayCurrency}
                          usdRate={effectiveUsdRate.rate}
                          lang={lang}
                          t={t}
                          quantity={getItemQty(item.id)}
                          isFavorite={isFavorite(item.id)}
                          isAdmin={isAdmin}
                          onOpenDetail={(dish) => setSelectedDish(dish)}
                          onToggleFavorite={handleToggleFavorite}
                          onAdd={handleAddItem}
                          onUpdateQty={handleUpdateQty}
                          onEdit={(dish) => {
                            setIsDuplicateDish(false);
                            setEditingDish(dish);
                          }}
                          onDuplicate={handleDuplicateDish}
                          onDelete={(dish) => setConfirmDeleteDish(dish)}
                          onToggleStock={handleToggleStock}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}

            {/* Complete Official Hotel Pinna Food & Price List (Always inside the same menu) */}
            {groupedSections.length > 0 && (
              <section
                id="full-food-list"
                aria-labelledby="full-food-list-heading"
                className="scroll-mt-24 border-t border-black/8 pt-9 dark:border-white/[0.08]"
              >
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--pinna-accent)] uppercase">
                      {dataset.settings.name.en} · {dataset.settings.name.am}
                    </p>
                    <h2
                      id="full-food-list-heading"
                      className="mt-0.5 font-display text-2xl font-semibold text-[#1C1917] sm:text-3xl dark:text-white"
                    >
                      {fullFoodListTitle}
                    </h2>
                    <p className="mt-1 text-xs text-[#6F665B] dark:text-[#969BA8]">
                      {fullFoodListSubtitle}
                    </p>
                  </div>

                  <span className="inline-flex items-center rounded-full border border-[var(--pinna-accent-border)] bg-[var(--pinna-accent-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--pinna-accent)]">
                    {dataset.settings.pricesIncludeVat
                      ? t.vatInclusiveNotice
                      : `${t.vatShort} ${dataset.settings.vatRate}%`}
                  </span>
                </div>

                <div
                  className={`grid grid-cols-1 gap-5 ${
                    groupedSections.length > 1 ? 'lg:grid-cols-2 lg:gap-6' : 'mx-auto max-w-3xl'
                  }`}
                >
                  {groupedSections.map(({ category, items }) => (
                    <MenuBoardPanel
                      key={`list-${category.id}`}
                      category={category}
                      items={items}
                      settings={dataset.settings}
                      displayCurrency={displayCurrency}
                      usdRate={effectiveUsdRate.rate}
                      lang={lang}
                      t={t}
                      isAdmin={isAdmin}
                      getQty={getItemQty}
                      onAdd={handleAddItem}
                      onUpdateQty={handleUpdateQty}
                      onEditDish={(selected) => {
                        setIsDuplicateDish(false);
                        setEditingDish(selected);
                      }}
                      onDuplicateDish={handleDuplicateDish}
                      onDeleteDish={(selected) => setConfirmDeleteDish(selected)}
                      onToggleStock={handleToggleStock}
                      onAddDishToCategory={(categoryId) => {
                        setIsDuplicateDish(false);
                        setNewDishCategoryId(categoryId);
                        setEditingDish(null);
                      }}
                      onEditCategories={() => openDashboard('categories')}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* About Pinna Section */}
            <AboutPinnaSection
              settings={dataset.settings}
              dishCount={dataset.items.length}
              categoryCount={dataset.categories.length}
              lang={lang}
              t={t}
              isAdmin={isAdmin}
              onEditBranding={() => openDashboard('branding')}
              onNotify={showToast}
            />
          </div>
        )}

        {/* ================= FAVORITES TAB ================= */}
        {activeTab === 'favorites' && (
          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-white">
                  {savedTitle}
                </h1>
                <p className="text-xs tabular-nums text-[#787067] dark:text-[#8E93A2]">
                  {favoriteItems.length} {t.dishesCount}
                </p>
              </div>
            </div>

            {favoriteItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[28px] border border-black/8 bg-white px-6 py-16 text-center dark:border-amber-500/20 dark:bg-[#16181D]">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--pinna-accent-soft)] text-[var(--pinna-accent)]">
                  <Heart className="h-6 w-6" />
                </div>
                <h2 className="font-display text-2xl font-semibold">{savedEmptyTitle}</h2>
                <p className="mx-auto mt-1.5 max-w-xs text-sm text-[#6F665B] dark:text-[#9EA3B2]">
                  {savedEmptyBody}
                </p>
                <button
                  type="button"
                  onClick={() => handleChangeTab('home')}
                  className="pinna-gold-btn mt-6 min-h-[44px] rounded-full px-6 text-xs font-bold hover:brightness-110"
                >
                  {t.browseMenu}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {favoriteItems.map((item) => (
                  <DarkDishCard
                    key={item.id}
                    item={item}
                    settings={dataset.settings}
                    displayCurrency={displayCurrency}
                    usdRate={effectiveUsdRate.rate}
                    lang={lang}
                    t={t}
                    quantity={getItemQty(item.id)}
                    isFavorite={isFavorite(item.id)}
                    isAdmin={isAdmin}
                    onOpenDetail={(dish) => setSelectedDish(dish)}
                    onToggleFavorite={handleToggleFavorite}
                    onAdd={handleAddItem}
                    onUpdateQty={handleUpdateQty}
                    onEdit={(dish) => {
                      setIsDuplicateDish(false);
                      setEditingDish(dish);
                    }}
                    onDuplicate={handleDuplicateDish}
                    onDelete={(dish) => setConfirmDeleteDish(dish)}
                    onToggleStock={handleToggleStock}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Footer with Champagne Gold styling & Only GM button */}
      <footer className="border-t border-amber-600/18 bg-[#F1ECE2]/80 pb-28 dark:border-amber-500/20 dark:bg-[#0B0C0E]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-7 text-center sm:flex-row sm:px-6 sm:text-left">
          <div className="space-y-1">
            <p className="font-crest text-sm font-bold tracking-[0.06em] text-[#7B581E] uppercase dark:text-[var(--pinna-accent)]">
              {dataset.settings.name.en} · {dataset.settings.name.am}
            </p>
            <p className="text-xs text-[#665C4E] dark:text-[#969BA8]">
              {pickText(dataset.settings.location, lang)} ·{' '}
              {dataset.settings.pricesIncludeVat
                ? t.taxesNote
                : `${t.vatShort} ${dataset.settings.vatRate}% · ${t.serviceShort} ${dataset.settings.serviceChargeRate}%`}
            </p>
          </div>

          <div className="flex items-center gap-2.5 text-xs text-[#6F665B] dark:text-[#8E93A2]">
            <span>
              © {new Date().getFullYear()} {t.footerRights}
            </span>
            <button
              type="button"
              onClick={() => (isAdmin ? openDashboard('items') : setLoginOpen(true))}
              aria-label="Only GM"
              title="Only GM — Manager Login"
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--pinna-accent-border)] bg-[var(--pinna-accent-soft)] px-3 text-[11px] font-bold text-[var(--pinna-accent)] transition-all hover:bg-[var(--pinna-accent)] hover:text-[var(--pinna-accent-contrast)]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Only GM</span>
            </button>
          </div>
        </div>
        <div className="pinna-diamond-band h-4 w-full border-t border-[#9A7228]/20 opacity-40 dark:border-white/10" />
      </footer>

      {/* Floating Bottom Navigation Bar */}
      <BottomDock
        activeTab={activeTab}
        onChangeTab={handleChangeTab}
        onOpenList={() => setDrawerOpen(true)}
        listCount={totalListCount}
        favoritesCount={favorites.length}
        lang={lang}
      />

      {/* Toast Notification (z-[90] so it always appears above modals and Manager Dashboard) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pinna-glass animate-pinna-in fixed top-5 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-400/50 bg-[#16181D]/95 px-4 py-2.5 text-xs font-semibold text-[#F7F8FA] shadow-2xl backdrop-blur-md"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#D4AF37]" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}

      {/* Dish Detail Curved Bottom Sheet */}
      {selectedDish && (
        <DishDetailSheet
          key={selectedDish.id}
          item={selectedDish}
          settings={dataset.settings}
          displayCurrency={displayCurrency}
          usdRate={effectiveUsdRate.rate}
          lang={lang}
          t={t}
          isFavorite={isFavorite(selectedDish.id)}
          onToggleFavorite={handleToggleFavorite}
          onClose={() => setSelectedDish(null)}
          onAddMultiple={handleAddMultiple}
        />
      )}

      {/* Guest Order List Drawer */}
      <OrderDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        orderList={orderList}
        items={dataset.items}
        settings={dataset.settings}
        displayCurrency={displayCurrency}
        usdRate={effectiveUsdRate.rate}
        meta={orderMeta}
        onChangeMeta={setOrderMeta}
        lang={lang}
        t={t}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveOrderItem}
        onClearList={handleClearOrderList}
      />

      {/* Admin Login Modal */}
      {loginOpen && (
        <AdminLoginModal
          t={t}
          onClose={() => setLoginOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {/* Unified 4-Tab Manager Admin Dashboard */}
      {dashboardOpen && managerSession && (
        <ManagerDashboardModal
          key={dashboardTab}
          dataset={dataset}
          managerSession={managerSession}
          lang={lang}
          t={t}
          initialTab={dashboardTab}
          onClose={() => {
            // Automatically lock & log out Only GM when exiting the dashboard
            handleLogout();
            showToast(
              lang === 'am'
                ? 'Only GM በራሱ ተዘግቷል 🔒'
                : lang === 'sid'
                  ? 'Only GM umisi cufamino 🔒'
                  : 'Only GM locked automatically 🔒'
            );
          }}
          onAddDish={() => {
            setIsDuplicateDish(false);
            setNewDishCategoryId(undefined);
            setEditingDish(null);
          }}
          onEditDish={(dish) => {
            setIsDuplicateDish(false);
            setEditingDish(dish);
          }}
          onSaveDish={handleSaveDish}
          onDuplicateDish={handleDuplicateDish}
          onDeleteDish={(dish) => setConfirmDeleteDish(dish)}
          onToggleStock={handleToggleStock}
          onSaveCategory={handleSaveCategory}
          onDeleteCategory={handleDeleteCategory}
          onSaveSettings={handleSaveSettings}
          onResetAll={handleResetDemoData}
          firestoreHasData
          onOpenFirebaseGuide={() => setFirebaseGuideOpen(true)}
          onNotify={showToast}
          liveRateCache={liveRateCache}
          onRefreshLiveRate={handleRefreshLiveRate}
          refreshingRate={refreshingRate}
        />
      )}

      {/* Dish Editor Modal (z-[60] so it layers cleanly above Manager Dashboard) */}
      {editingDish !== undefined && (
        <DishEditorModal
          key={editingDish ? `${editingDish.id}-${isDuplicateDish ? 'dup' : 'edit'}` : `new-${newDishCategoryId || 'any'}`}
          item={editingDish}
          isDuplicate={isDuplicateDish}
          defaultCategoryId={newDishCategoryId}
          categories={sortedCategories}
          lang={lang}
          t={t}
          zIndexClass="z-[60]"
          onClose={() => {
            setEditingDish(undefined);
            setIsDuplicateDish(false);
            setNewDishCategoryId(undefined);
          }}
          onSave={handleSaveDish}
        />
      )}

      {/* Firebase Connection Guide Modal */}
      {firebaseGuideOpen && (
        <FirebaseGuideModal
          t={t}
          zIndexClass="z-[60]"
          onClose={() => setFirebaseGuideOpen(false)}
        />
      )}

      {/* Confirm Delete Dish Dialog (z-[70] so it layers cleanly above all modals) */}
      {confirmDeleteDish && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="pinna-glass animate-pinna-in w-full max-w-sm rounded-[28px] border border-black/10 bg-[#FAF8F4]/92 p-6 text-[#1C1917] shadow-2xl dark:border-amber-500/20 dark:bg-[#16181D]/92 dark:text-[#F7F8FA]">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FBF2F2] text-[#9F2D2D] dark:bg-[#2A1818] dark:text-[#E58A8A]">
              <Trash2 className="h-5 w-5" />
            </div>
            <h3 className="font-display text-2xl font-semibold">
              {pickText(confirmDeleteDish.name, lang)}
            </h3>
            <p className="mt-1.5 text-sm text-[#665E57] dark:text-[#A0A5B5]">
              {t.confirmDeleteDish}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteDish(null)}
                className="min-h-[40px] rounded-full border border-black/15 px-4 text-xs font-semibold dark:border-white/15"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleDeleteDishConfirmed}
                className="min-h-[40px] rounded-full bg-[#9F2D2D] px-4 text-xs font-semibold text-white hover:bg-[#7E2121]"
              >
                {t.deleteDish}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({
  title,
  body,
  actionLabel,
  onAction,
}: {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-[28px] border border-black/8 bg-white px-6 py-16 text-center dark:border-amber-500/20 dark:bg-[#16181D]">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm text-[#665E57] dark:text-[#9EA3B2]">{body}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="pinna-gold-btn mt-6 min-h-[42px] rounded-full px-5 text-xs font-bold hover:brightness-110"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

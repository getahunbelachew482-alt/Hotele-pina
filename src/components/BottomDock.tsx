import { BookOpen, Heart, Home, Info, ReceiptText } from 'lucide-react';
import { Language } from '../types/menu';

export type AppTab = 'home' | 'list' | 'about' | 'favorites';

interface BottomDockProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  onOpenList: () => void;
  listCount: number;
  favoritesCount: number;
  lang: Language;
}

const LABELS: Record<
  Language,
  { home: string; foodList: string; about: string; saved: string; list: string }
> = {
  en: {
    home: 'Menu',
    foodList: 'Price List',
    about: 'About',
    saved: 'Saved',
    list: 'My List',
  },
  am: {
    home: 'ሜኑ',
    foodList: 'ዝርዝር',
    about: 'ስለ ፒና',
    saved: 'የተወደዱ',
    list: 'ትዕዛዜ',
  },
  sid: {
    home: 'Meenoo',
    foodList: 'Tarre',
    about: 'Waee',
    saved: 'Baxino',
    list: 'Hajajo',
  },
};

export function BottomDock({
  activeTab,
  onChangeTab,
  onOpenList,
  listCount,
  favoritesCount,
  lang,
}: BottomDockProps) {
  const labels = LABELS[lang];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 sm:bottom-4 sm:px-4">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto flex h-[60px] w-full max-w-lg items-center justify-around rounded-full border border-amber-600/20 bg-white/82 px-2 shadow-[0_14px_38px_-10px_rgba(0,0,0,0.2)] backdrop-blur-md sm:px-3 dark:border-amber-500/22 dark:bg-[#111216]/78 dark:shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9)]"
      >
        <DockButton
          active={activeTab === 'home'}
          onClick={() => onChangeTab('home')}
          label={labels.home}
          icon={<Home className="h-[17px] w-[17px]" strokeWidth={activeTab === 'home' ? 2.2 : 1.7} />}
        />

        <DockButton
          active={activeTab === 'list'}
          onClick={() => onChangeTab('list')}
          label={labels.foodList}
          icon={
            <BookOpen
              className="h-[17px] w-[17px]"
              strokeWidth={activeTab === 'list' ? 2.2 : 1.7}
            />
          }
        />

        <DockButton
          active={activeTab === 'about'}
          onClick={() => onChangeTab('about')}
          label={labels.about}
          icon={
            <Info className="h-[17px] w-[17px]" strokeWidth={activeTab === 'about' ? 2.2 : 1.7} />
          }
        />

        <DockButton
          active={activeTab === 'favorites'}
          onClick={() => onChangeTab('favorites')}
          label={labels.saved}
          badge={favoritesCount > 0 ? favoritesCount : undefined}
          icon={
            <Heart
              className="h-[17px] w-[17px]"
              strokeWidth={activeTab === 'favorites' ? 2.2 : 1.7}
              fill={activeTab === 'favorites' ? 'currentColor' : 'none'}
            />
          }
        />

        <button
          type="button"
          onClick={onOpenList}
          className="relative flex min-w-[58px] flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1 text-[#1C1917] transition-transform active:scale-95 sm:min-w-[66px] sm:px-2.5 dark:text-[#F6E6BA]"
        >
          <div className="pinna-gold-btn relative flex h-8 w-8 items-center justify-center rounded-full shadow-[0_6px_16px_-4px_rgba(212,175,55,0.55)]">
            <ReceiptText className="h-[15px] w-[15px]" strokeWidth={2.2} />
            {listCount > 0 && (
              <span className="absolute -top-1 -right-1.5 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#0F1012] px-1 text-[9.5px] font-bold text-[#F6E6BA] tabular-nums ring-1 ring-[#D4AF37]">
                {listCount}
              </span>
            )}
          </div>
          <span className="whitespace-nowrap text-[9.5px] font-semibold tracking-[0.02em] text-[#3A352F] sm:text-[10px] dark:text-[#E8C980]">
            {labels.list}
          </span>
        </button>
      </nav>
    </div>
  );
}

function DockButton({
  active,
  onClick,
  label,
  icon,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative flex min-w-[52px] flex-col items-center justify-center gap-0.5 rounded-full px-1.5 py-1.5 transition-all active:scale-95 sm:min-w-[62px] sm:px-2 ${
        active
          ? 'text-[#8F6B16] dark:text-[#E8C980]'
          : 'text-[#787067] hover:text-[#1C1917] dark:text-[#8E8A7F] dark:hover:text-[#F6E6BA]'
      }`}
    >
      <div className="relative flex items-center justify-center">
        {icon}
        {badge !== undefined && (
          <span className="pinna-gold-btn absolute -top-1.5 -right-2.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold tabular-nums">
            {badge}
          </span>
        )}
      </div>
      <span className="whitespace-nowrap text-[9.5px] font-semibold tracking-[0.02em] sm:text-[10px]">
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`h-[2px] rounded-full transition-all duration-200 ${
          active
            ? 'w-5 bg-gradient-to-r from-[#F0D693] via-[#D4AF37] to-[#B58922] opacity-100'
            : 'w-0 opacity-0'
        }`}
      />
    </button>
  );
}

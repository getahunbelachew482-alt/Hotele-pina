import { useState } from 'react';
import { Check, Lock, Moon, ShieldCheck, Sun, Wifi } from 'lucide-react';
import { HotelSettings, Language } from '../types/menu';
import { pickText, TranslationStrings } from '../data/translations';

import { DisplayCurrency } from '../utils/currency';

interface HeaderProps {
  settings: HotelSettings;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  displayCurrency: DisplayCurrency;
  onChangeCurrency: (curr: DisplayCurrency) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isAdmin: boolean;
  onOpenManager: () => void;
  onNotify?: (msg: string) => void;
  t: TranslationStrings;
}

const LANGUAGES: { code: Language; label: string; aria: string }[] = [
  { code: 'en', label: 'EN', aria: 'English' },
  { code: 'am', label: 'አማ', aria: 'Amharic' },
  { code: 'sid', label: 'SID', aria: 'Sidamu Afoo' },
];

export function Header({
  settings,
  lang,
  onChangeLang,
  displayCurrency,
  onChangeCurrency,
  isDark,
  onToggleTheme,
  isAdmin,
  onOpenManager,
  onNotify,
  t,
}: HeaderProps) {
  const [logoError, setLogoError] = useState(false);
  const [wifiCopied, setWifiCopied] = useState(false);
  const hotelName = pickText(settings.name, lang);
  const showLogoImg = Boolean(settings.logoUrl) && !logoError;

  const handleCopyWifi = async () => {
    try {
      if (navigator.clipboard && settings.wifiPassword) {
        await navigator.clipboard.writeText(settings.wifiPassword);
      }
      setWifiCopied(true);
      onNotify?.(`${t.wifiCopied}: ${settings.wifiPassword}`);
      window.setTimeout(() => setWifiCopied(false), 2000);
    } catch {
      onNotify?.(`${settings.wifiNetwork} · ${settings.wifiPassword}`);
    }
  };

  return (
    <header className="pinna-glass sticky top-0 z-40 border-b border-amber-600/15 bg-[#F8F5EE]/90 transition-colors dark:border-amber-500/20 dark:bg-[#0F1012]/88">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Main header row: full HOTEL PINNA wordmark + controls without truncation */}
        <div className="flex h-15 items-center justify-between gap-3 sm:h-16 sm:gap-5">
          {/* Brand zone — full title, never truncated */}
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-amber-500/40 bg-gradient-to-br from-[#F0D693]/25 via-[#D4AF37]/15 to-transparent shadow-[0_0_20px_-6px_rgba(212,175,55,0.45)] sm:h-10 sm:w-10">
              {showLogoImg ? (
                <img
                  src={settings.logoUrl}
                  alt={hotelName}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-crest text-base font-bold leading-none text-[#8F6B16] dark:text-[#E8C980]">
                  P
                </span>
              )}
            </div>
            <div className="leading-tight">
              <span className="font-crest block whitespace-nowrap text-[14px] font-bold tracking-[0.1em] text-[#1C1917] uppercase sm:text-[16px] sm:tracking-[0.12em] dark:text-[#F6E6BA]">
                {hotelName}
              </span>
              <span className="hidden whitespace-nowrap text-[10px] font-medium tracking-[0.06em] text-[#787067] sm:block dark:text-[#B8A987]">
                {pickText(settings.location, lang)}
              </span>
            </div>
          </a>

          {/* Right zone: desktop Wi-Fi + language switcher + Only GM + theme */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {settings.wifiPassword && (
              <button
                type="button"
                onClick={handleCopyWifi}
                title={settings.wifiNetwork}
                className="hidden min-h-[34px] items-center gap-1.5 rounded-full border border-amber-600/20 bg-white/75 px-3 text-[11px] font-medium text-[#3A352F] transition-colors hover:border-[#D4AF37]/50 lg:inline-flex dark:border-amber-500/20 dark:bg-[#16181D]/90 dark:text-[#E6DEC8]"
              >
                {wifiCopied ? (
                  <Check className="h-3.5 w-3.5 text-[#D4AF37]" />
                ) : (
                  <Wifi className="h-3.5 w-3.5 text-[#D4AF37]" />
                )}
                <span className="whitespace-nowrap">
                  {t.wifiLabel}: <strong className="font-semibold">{settings.wifiPassword}</strong>
                </span>
              </button>
            )}

            {/* Desktop ETB | USD currency switcher */}
            <div
              role="group"
              aria-label="Currency"
              className="hidden items-center rounded-full border border-amber-600/20 bg-white/80 p-0.5 sm:flex dark:border-amber-500/20 dark:bg-[#16181D]/90"
            >
              {(['ETB', 'USD'] as DisplayCurrency[]).map((curr) => {
                const active = displayCurrency === curr;
                return (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => onChangeCurrency(curr)}
                    aria-pressed={active}
                    className={`min-h-[30px] shrink-0 whitespace-nowrap rounded-full px-2.5 text-[10.5px] font-bold tracking-[0.04em] transition-all ${
                      active
                        ? 'pinna-gold-btn shadow-xs'
                        : 'text-[#665E57] hover:text-[#1C1917] dark:text-[#B5AB96] dark:hover:text-[#F6E6BA]'
                    }`}
                  >
                    {curr === 'USD' ? '$ USD' : 'ETB'}
                  </button>
                );
              })}
            </div>

            {/* Desktop / tablet inline language switcher */}
            <div
              role="group"
              aria-label="Language"
              className="hidden items-center rounded-full border border-amber-600/20 bg-white/80 p-0.5 sm:flex dark:border-amber-500/20 dark:bg-[#16181D]/90"
            >
              {LANGUAGES.map((item) => {
                const active = lang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onChangeLang(item.code)}
                    aria-label={item.aria}
                    aria-pressed={active}
                    className={`min-h-[30px] shrink-0 whitespace-nowrap rounded-full px-3 text-[11px] font-semibold transition-all ${
                      active
                        ? 'pinna-gold-btn shadow-xs'
                        : 'text-[#665E57] hover:text-[#1C1917] dark:text-[#B5AB96] dark:hover:text-[#F6E6BA]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenManager}
              aria-label="Only GM"
              title={isAdmin ? 'Only GM — Open Manager Dashboard' : 'Only GM — Manager Login'}
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold whitespace-nowrap transition-all sm:px-3.5 ${
                isAdmin
                  ? 'border-[#D4AF37] pinna-gold-btn shadow-sm'
                  : 'border-amber-600/35 bg-[#D4AF37]/12 text-[#7B581E] hover:border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#0F1012] dark:border-amber-500/35 dark:bg-[#D4AF37]/14 dark:text-[#E8C980] dark:hover:bg-[#D4AF37] dark:hover:text-[#0F1012]'
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Lock className="h-3 w-3 shrink-0" />
              )}
              <span>Only GM</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? t.dayMode : t.nightMode}
              title={isDark ? t.dayMode : t.nightMode}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-600/20 bg-white/80 text-[#7B581E] transition-colors hover:border-[#D4AF37] hover:text-[#8F6B16] dark:border-amber-500/20 dark:bg-[#16181D]/90 dark:text-[#E8C980] dark:hover:border-[#D4AF37]/60"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Dedicated mobile sub-row: ETB/USD + EN/አማ/SID so HOTEL PINNA never clips */}
        <div className="flex items-center justify-between gap-2 border-t border-amber-600/12 py-2 sm:hidden dark:border-amber-500/15">
          <div
            role="group"
            aria-label="Currency"
            className="flex items-center rounded-full border border-amber-600/20 bg-white/80 p-0.5 dark:border-amber-500/20 dark:bg-[#16181D]/90"
          >
            {(['ETB', 'USD'] as DisplayCurrency[]).map((curr) => {
              const active = displayCurrency === curr;
              return (
                <button
                  key={curr}
                  type="button"
                  onClick={() => onChangeCurrency(curr)}
                  aria-pressed={active}
                  className={`min-h-[26px] shrink-0 whitespace-nowrap rounded-full px-2.5 text-[10px] font-bold tracking-[0.03em] transition-all ${
                    active
                      ? 'pinna-gold-btn shadow-xs'
                      : 'text-[#665E57] hover:text-[#1C1917] dark:text-[#B5AB96] dark:hover:text-[#F6E6BA]'
                  }`}
                >
                  {curr === 'USD' ? '$ USD' : 'ETB'}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Language"
            className="flex items-center rounded-full border border-amber-600/20 bg-white/80 p-0.5 dark:border-amber-500/20 dark:bg-[#16181D]/90"
          >
            {LANGUAGES.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLang(item.code)}
                  aria-label={item.aria}
                  aria-pressed={active}
                  className={`min-h-[26px] shrink-0 whitespace-nowrap rounded-full px-3 text-[10.5px] font-semibold transition-all ${
                    active
                      ? 'pinna-gold-btn shadow-xs'
                      : 'text-[#665E57] hover:text-[#1C1917] dark:text-[#B5AB96] dark:hover:text-[#F6E6BA]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}

import { useState } from 'react';
import { Check, MapPin, Pencil, Wifi } from 'lucide-react';
import { HotelSettings, Language } from '../types/menu';
import { pickText, TranslationStrings } from '../data/translations';
import { RoyalCrest } from './RoyalCrest';
import { FALLBACK_HERO_IMAGE_URL, resolveImageUrl } from '../utils/resolveImageUrl';

interface HeroBannerProps {
  settings: HotelSettings;
  lang: Language;
  t: TranslationStrings;
  isAdmin: boolean;
  compact?: boolean;
  onEditSettings: () => void;
  onNotify: (msg: string) => void;
}

export function HeroBanner({
  settings,
  lang,
  t,
  isAdmin,
  compact = false,
  onEditSettings,
  onNotify,
}: HeroBannerProps) {
  const [copied, setCopied] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [heroError, setHeroError] = useState(false);

  const hotelNameEn = settings.name.en || 'Hotel Pinna';
  const hotelNameAm = settings.name.am || 'ሆቴል ፒና';
  const location = pickText(settings.location, lang);
  const showCustomLogo = Boolean(settings.logoUrl) && !logoError;
  const heroSrc = heroError
    ? FALLBACK_HERO_IMAGE_URL
    : resolveImageUrl(settings.heroImageUrl, FALLBACK_HERO_IMAGE_URL);

  const greeting =
    lang === 'am'
      ? 'እንኳን በደህና መጡ'
      : lang === 'sid'
        ? 'Baga Nagaanni Daggini'
        : 'Fine Dining & Hospitality';

  const vatNotice = settings.pricesIncludeVat
    ? t.vatInclusiveNotice
    : `${t.vatShort} ${settings.vatRate}%${
        settings.serviceChargeRate > 0 ? ` · ${t.serviceShort} ${settings.serviceChargeRate}%` : ''
      }`;

  const handleCopyWifi = async () => {
    try {
      if (navigator.clipboard && settings.wifiPassword) {
        await navigator.clipboard.writeText(settings.wifiPassword);
      }
      setCopied(true);
      onNotify(`${t.wifiCopied}: ${settings.wifiPassword}`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify(`${settings.wifiNetwork} · ${settings.wifiPassword}`);
    }
  };

  if (compact) {
    return (
      <section id="top" className="relative overflow-hidden bg-[#F8F5EE] dark:bg-[#0F1012]">
        <div className="mx-auto max-w-6xl px-4 pt-5 pb-3 sm:px-6 sm:pt-6">
          <div className="relative overflow-hidden rounded-[28px] border border-amber-500/25 bg-[#16181D] text-[#F7F8FA] shadow-xl shadow-black/20 dark:border-amber-500/20 dark:bg-[#16181D] dark:shadow-black/60">
            {/* Subtle atmospheric background photo */}
            {heroSrc && (
              <img
                src={heroSrc}
                alt={hotelNameEn}
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!heroError) setHeroError(true);
                }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-32"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0F1012]/95 via-[#0F1012]/80 to-[#0F1012]/42"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -bottom-12 h-48 w-48 rounded-full bg-[var(--pinna-accent-soft)] blur-3xl"
            />

            <div className="relative flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-[var(--pinna-accent)] uppercase">
                  {greeting}
                </p>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h1 className="font-crest text-2xl font-bold tracking-[0.04em] text-white sm:text-4xl">
                    {hotelNameEn}
                  </h1>
                  <span className="text-base font-semibold text-[#F5DFB0] sm:text-xl">
                    {hotelNameAm}
                  </span>
                </div>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#C7CBD6]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[var(--pinna-accent)]" />
                    {location}
                  </span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span>{vatNotice}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                <button
                  type="button"
                  onClick={handleCopyWifi}
                  className="pinna-glass inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 text-xs font-medium text-white transition-colors hover:border-[var(--pinna-accent-border)] hover:bg-[var(--pinna-accent-soft)]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[var(--pinna-accent)]" />
                  ) : (
                    <Wifi className="h-3.5 w-3.5 text-[var(--pinna-accent)]" />
                  )}
                  <span className="whitespace-nowrap">
                    {t.wifiLabel}: <strong className="font-semibold">{settings.wifiPassword}</strong>
                  </span>
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={onEditSettings}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--pinna-accent-border)] bg-[var(--pinna-accent-soft)] px-3 text-[11px] font-semibold text-[var(--pinna-accent)] transition-colors hover:bg-[var(--pinna-accent)] hover:text-[var(--pinna-accent-contrast)]"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>{t.editHotelSettings}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="top" className="relative overflow-hidden bg-[#F8F5EE] dark:bg-[#0F1012]">
      {/* Subtle geometric gold diamond band along top */}
      <div className="pinna-diamond-band h-5 w-full border-b border-[#9A7228]/30 bg-[#EFE6D4]/80 dark:border-amber-500/20 dark:bg-[#16181D]" />

      {/* Radial spotlight glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-5 bottom-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.14),transparent_68%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.13),transparent_65%)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-6 pb-5 text-center sm:px-6 sm:pt-7 sm:pb-6">
        {isAdmin && (
          <button
            type="button"
            onClick={onEditSettings}
            className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--pinna-accent-border)] bg-white/85 px-3 py-1.5 text-xs font-medium text-[var(--pinna-accent)] transition-colors hover:bg-[var(--pinna-accent)] hover:text-[var(--pinna-accent-contrast)] dark:bg-[#16181D]"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>{t.editHotelSettings}</span>
          </button>
        )}

        {/* Crest / Editable Logo */}
        <div className="mx-auto mb-2 flex items-center justify-center text-[var(--pinna-accent)]">
          {showCustomLogo ? (
            <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-[var(--pinna-accent-border)] shadow-sm">
              <img
                src={settings.logoUrl}
                alt={hotelNameEn}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <RoyalCrest className="h-14 w-24 sm:h-16 sm:w-28" />
          )}
        </div>

        <h1 className="font-crest text-3xl font-bold tracking-[0.08em] text-[#8A6421] uppercase sm:text-4xl dark:text-[#F2B84B]">
          {hotelNameEn}
        </h1>
        <p className="mt-1 text-lg font-semibold tracking-wide text-[#9A7228] sm:text-xl dark:text-[#F2D391]">
          {hotelNameAm}
        </p>

        <p className="mt-1.5 text-xs text-[#665C4E] sm:text-[13px] dark:text-[#B9BCC8]">
          {vatNotice} · 15% VAT ያካተተ መሆኑን እንገልጻለን
        </p>

        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#5E5448] dark:text-[#B0B4C2]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[var(--pinna-accent)]" />
            <span>{location}</span>
          </span>

          <span aria-hidden="true" className="opacity-40">·</span>

          <button
            type="button"
            onClick={handleCopyWifi}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-black/10 bg-white/80 px-3 py-1 font-medium text-[#3A332A] transition-colors hover:border-amber-500/40 dark:border-amber-500/20 dark:bg-[#16181D] dark:text-[#EFECE6]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[var(--pinna-accent)]" />
            ) : (
              <Wifi className="h-3.5 w-3.5 text-[var(--pinna-accent)]" />
            )}
            <span className="whitespace-nowrap">
              {t.wifiLabel}: <strong className="font-semibold">{settings.wifiPassword}</strong>
            </span>
          </button>
        </div>
      </div>

      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#9A7228]/40 to-transparent dark:via-[var(--pinna-accent-border)]" />
    </section>
  );
}

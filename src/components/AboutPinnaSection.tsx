import { Check, Copy, MapPin, Pencil, ShieldCheck, UtensilsCrossed, Wifi } from 'lucide-react';
import { useState } from 'react';
import { HotelSettings, Language } from '../types/menu';
import { pickText, TranslationStrings } from '../data/translations';

interface AboutPinnaSectionProps {
  settings: HotelSettings;
  dishCount: number;
  categoryCount: number;
  lang: Language;
  t: TranslationStrings;
  isAdmin: boolean;
  onEditBranding: () => void;
  onNotify: (msg: string) => void;
}

const ABOUT_COPY: Record<
  Language,
  {
    eyebrow: string;
    heading: string;
    lead: string;
    body: string;
    dishesLabel: string;
    categoriesLabel: string;
    hospitalityLabel: string;
    hospitalityValue: string;
    vatTitle: string;
    wifiTitle: string;
    locationTitle: string;
  }
> = {
  en: {
    eyebrow: 'About Pinna',
    heading: 'Pinna International Hotel',
    lead: 'Warm Ethiopian hospitality and refined dining in the heart of Hawassa.',
    body: 'From authentic traditional breakfast dishes and rich Habesha specialties to fresh starters, hearty soups, veal cuts, and signature chicken plates, every dish on our menu is prepared to order with care.',
    dishesLabel: 'Menu Dishes',
    categoriesLabel: 'Sections',
    hospitalityLabel: 'Service',
    hospitalityValue: 'Made Fresh',
    vatTitle: 'Tax & Pricing',
    wifiTitle: 'Guest Wi-Fi',
    locationTitle: 'Location',
  },
  am: {
    eyebrow: 'ስለ ሆቴል ፒና',
    heading: 'ፒና ኢንተርናሽናል ሆቴል',
    lead: 'በሀዋሳ እምብርት የተመረጠ የኢትዮጵያ መስተንግዶና የላቀ የምግብ አገልግሎት።',
    body: 'ከባህላዊ የቁርስ ምግቦች እና የሀበሻ ልዩ ጣዕሞች እስከ ሰላጣ፣ ሾርባ፣ የጥጃ ሥጋ እና የዶሮ ምግቦች ድረስ እያንዳንዱ ምግብ በጥንቃቄና ትኩስ ሆኖ በትዕዛዝ ይዘጋጃል።',
    dishesLabel: 'የምግብ ዝርዝር',
    categoriesLabel: 'ምድቦች',
    hospitalityLabel: 'አገልግሎት',
    hospitalityValue: 'ትኩስ ዝግጅት',
    vatTitle: 'ታክስና ዋጋ',
    wifiTitle: 'የእንግዳ ዋይ-ፋይ',
    locationTitle: 'አድራሻ',
  },
  sid: {
    eyebrow: 'Waee Hotel Pinna',
    heading: 'Pinna International Hotel',
    lead: 'Hawaasi mereerora dancha Itophiyu wosinimmanna babbaxxino sagale owaante.',
    body: 'Budu xoonunninna Habeshu baxxino sagalenni hanafe salaaxa, shorba, qaaqqu maalinna luukkichu sagale geeshsha baalanti sagale hajajotenni haaro qixxaabanno.',
    dishesLabel: 'Sagalu Kiiro',
    categoriesLabel: 'Gartuwa',
    hospitalityLabel: 'Owaante',
    hospitalityValue: 'Haaro Qixxaawinoho',
    vatTitle: 'Taaksenna Waaga',
    wifiTitle: 'Wosinootu Wi-Fi',
    locationTitle: 'Base',
  },
};

export function AboutPinnaSection({
  settings,
  dishCount,
  categoryCount,
  lang,
  t,
  isAdmin,
  onEditBranding,
  onNotify,
}: AboutPinnaSectionProps) {
  const [copiedWifi, setCopiedWifi] = useState(false);
  const copy = ABOUT_COPY[lang];

  const handleCopyWifi = async () => {
    try {
      await navigator.clipboard.writeText(settings.wifiPassword);
      setCopiedWifi(true);
      onNotify(`${t.wifiCopied}: ${settings.wifiPassword}`);
      window.setTimeout(() => setCopiedWifi(false), 1800);
    } catch {
      onNotify(`${t.wifiLabel}: ${settings.wifiPassword}`);
    }
  };

  return (
    <section
      id="about-pinna"
      aria-labelledby="about-pinna-heading"
      className="scroll-mt-24 pt-4"
    >
      <div className="pinna-glass relative overflow-hidden rounded-[28px] border border-black/8 bg-white/90 p-5 shadow-sm sm:p-8 dark:border-amber-500/20 dark:bg-[#16181D]/90">
        {/* Subtle decorative warm glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: 'var(--pinna-accent)' }}
        />

        <div className="relative flex flex-col gap-6">
          {/* Header Row */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={pickText(settings.name, lang)}
                  className="h-14 w-14 shrink-0 rounded-2xl border border-black/10 object-cover dark:border-white/12"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--pinna-accent-border)] bg-[var(--pinna-accent-soft)] font-crest text-xl font-bold text-[var(--pinna-accent)]">
                  P
                </div>
              )}

              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-[0.14em] text-[var(--pinna-accent)] uppercase">
                  {copy.eyebrow}
                </p>
                <h2
                  id="about-pinna-heading"
                  className="mt-0.5 font-display text-2xl font-semibold leading-tight text-[#1C1917] sm:text-3xl dark:text-white"
                >
                  {pickText(settings.name, lang) || copy.heading}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#787067] dark:text-[#9EA3B2]">
                  {pickText(settings.subtitle, lang)} · {settings.name.am}
                </p>
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={onEditBranding}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--pinna-accent-border)] bg-[var(--pinna-accent-soft)] px-3.5 text-xs font-semibold text-[var(--pinna-accent)] transition-all hover:brightness-110"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>{t.settings}</span>
              </button>
            )}
          </div>

          {/* Story Copy */}
          <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr] lg:items-start">
            <div className="space-y-2.5">
              <p className="text-base font-medium leading-relaxed text-[#1C1917] dark:text-[#F0F2F7]">
                {copy.lead}
              </p>
              <p className="text-sm leading-relaxed text-[#5E564E] dark:text-[#A6ACBA]">
                {copy.body}
              </p>

              {/* Quick numeric highlights */}
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="rounded-2xl border border-black/8 bg-black/[0.02] px-3 py-2.5 dark:border-amber-500/18 dark:bg-[#0F1012]/80">
                  <p className="text-lg font-bold tabular-nums text-[var(--pinna-accent)] sm:text-xl">
                    {dishCount}
                  </p>
                  <p className="text-[11px] text-[#665E57] dark:text-[#969BA8]">
                    {copy.dishesLabel}
                  </p>
                </div>
                <div className="rounded-2xl border border-black/8 bg-black/[0.02] px-3 py-2.5 dark:border-amber-500/18 dark:bg-[#0F1012]/80">
                  <p className="text-lg font-bold tabular-nums text-[#1C1917] sm:text-xl dark:text-white">
                    {categoryCount}
                  </p>
                  <p className="text-[11px] text-[#665E57] dark:text-[#969BA8]">
                    {copy.categoriesLabel}
                  </p>
                </div>
                <div className="rounded-2xl border border-black/8 bg-black/[0.02] px-3 py-2.5 dark:border-amber-500/18 dark:bg-[#0F1012]/80">
                  <p className="flex items-center gap-1 text-sm font-bold text-[#1C1917] sm:text-[15px] dark:text-white">
                    <UtensilsCrossed className="h-3.5 w-3.5 shrink-0 text-[var(--pinna-accent)]" />
                    <span className="truncate">{copy.hospitalityValue}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#665E57] dark:text-[#969BA8]">
                    {copy.hospitalityLabel}
                  </p>
                </div>
              </div>
            </div>

            {/* Guest Info Cards (Location, Wi-Fi, VAT) */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-3 rounded-2xl border border-black/8 bg-black/[0.02] p-3.5 dark:border-amber-500/18 dark:bg-[#0F1012]/80">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--pinna-accent-soft)] text-[var(--pinna-accent)]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold text-[#787067] uppercase dark:text-[#8E93A2]">
                    {copy.locationTitle}
                  </p>
                  <p className="truncate text-sm font-medium text-[#1C1917] dark:text-white">
                    {pickText(settings.location, lang)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyWifi}
                className="flex w-full items-center gap-3 rounded-2xl border border-black/8 bg-black/[0.02] p-3.5 text-left transition-colors hover:border-[var(--pinna-accent-border)] dark:border-amber-500/18 dark:bg-[#0F1012]/80"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--pinna-accent-soft)] text-[var(--pinna-accent)]">
                  <Wifi className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-semibold text-[#787067] uppercase dark:text-[#8E93A2]">
                    {copy.wifiTitle} · {settings.wifiNetwork}
                  </p>
                  <p className="truncate font-mono text-sm font-semibold text-[#1C1917] dark:text-white">
                    {settings.wifiPassword}
                  </p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/5 text-[#5E564E] dark:bg-white/8 dark:text-[#C5C9D6]">
                  {copiedWifi ? (
                    <Check className="h-3.5 w-3.5 text-[#10B981]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              <div className="flex items-center gap-3 rounded-2xl border border-black/8 bg-black/[0.02] p-3.5 dark:border-amber-500/18 dark:bg-[#0F1012]/80">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--pinna-accent-soft)] text-[var(--pinna-accent)]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold text-[#787067] uppercase dark:text-[#8E93A2]">
                    {copy.vatTitle}
                  </p>
                  <p className="text-xs font-medium text-[#1C1917] dark:text-[#E5E7EE]">
                    {settings.pricesIncludeVat
                      ? t.vatInclusiveNotice
                      : `${t.vatShort} ${settings.vatRate}% · ${t.serviceShort} ${settings.serviceChargeRate}%`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { ChangeEvent, FormEvent, useState } from 'react';
import {
  Check,
  Database,
  Eye,
  EyeOff,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DietaryTag,
  DishArtworkTheme,
  HotelSettings,
  Language,
  MenuCategory,
  MenuItem,
} from '../types/menu';
import { pickText, TranslationStrings } from '../data/translations';
import { ACCENT_PRESETS, applyAccentVariables } from '../utils/dishMeta';
import {
  ManagerSession,
  verifyStandaloneGmPasscode,
} from '../services/menuRepository';
import { FIREBASE_COLLECTIONS, getFirebaseSummary } from '../services/firebaseConfig';
import { compressImageFile } from '../utils/imageCompress';
import { FALLBACK_DISH_IMAGE_URL, resolveImageUrl } from '../utils/resolveImageUrl';

export const inputClass =
  'w-full rounded-xl border border-[#1C1917]/14 bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#9B9287] focus:border-[var(--pinna-accent)] focus:outline-none dark:border-white/12 dark:bg-[#0F1012] dark:text-[#F7F8FA] dark:placeholder:text-[#7E8292] dark:focus:border-[var(--pinna-accent)]';

export const labelClass =
  'mb-1 block text-xs font-medium text-[#5A524B] dark:text-[#A6ACBA]';

export function ModalShell({
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-lg',
  zIndexClass = 'z-50',
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  zIndexClass?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`pinna-glass fixed inset-0 ${zIndexClass} flex items-center justify-center bg-black/72 p-3 sm:p-4`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <div
        className={`pinna-glass animate-pinna-in relative flex max-h-[92vh] w-full ${maxWidth} flex-col overflow-hidden rounded-[28px] border border-black/10 bg-[#FAF8F4]/95 text-[#1C1917] shadow-2xl dark:border-white/10 dark:bg-[#16181D]/95 dark:text-[#F7F8FA]`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/10 px-5 py-4 sm:px-6 dark:border-white/10">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold leading-tight">{title}</h2>
            {subtitle && (
              <p className="mt-1 text-xs text-[#665E57] dark:text-[#969BA8]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#665E57] hover:bg-black/6 hover:text-[#1C1917] dark:text-[#969BA8] dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
 * 1. Admin Login Modal (Standalone Passcode — Works Anywhere / Netlify)
 * ------------------------------------------------------------ */
export function AdminLoginModal({
  t,
  onClose,
  onLoginSuccess,
}: {
  t: TranslationStrings;
  onClose: () => void;
  onLoginSuccess: (session: ManagerSession) => void;
}) {
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setChecking(true);

    const trimmed = passcode.trim();
    if (!trimmed) {
      setError('እባክዎ የሚስጥር ኮድ / ፓስወርድ ያስገቡ · Please enter the GM passcode.');
      setChecking(false);
      return;
    }

    if (!verifyStandaloneGmPasscode(trimmed)) {
      setError('የተሳሳተ የሚስጥር ኮድ ነው · Incorrect passcode. Please try again.');
      setPasscode('');
      setChecking(false);
      return;
    }

    onLoginSuccess({
      mode: 'passcode',
      uid: 'local-gm',
      email: '',
      staffName: 'General Manager',
      staffRole: 'GM',
      isSuperAdmin: true,
      signedInAt: new Date().toISOString(),
    });
    setChecking(false);
  };

  return (
    <ModalShell
      title={`Only GM · ${t.adminLoginTitle}`}
      subtitle="Enter GM passcode to manage menu, prices & photos"
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-2xl border border-[var(--pinna-accent-border)] bg-[var(--pinna-accent-soft)] p-4 text-xs leading-relaxed text-[#5A524B] dark:text-[#D5CBB5]">
          <div className="mb-1.5 flex items-center gap-2 font-semibold text-[var(--pinna-accent)]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Protected GM Access · የማናጀር መግቢያ</span>
          </div>
          <p>
            ሚስጥር ኮዱን አስገብተው የምግብ ዝርዝር፣ ዋጋ፣ ፎቶና ቅንብሮችን ማስተካከል ይችላሉ። ከወጡ በኋላ
            በራሱ ይዘጋል።
          </p>
        </div>

        <div>
          <label htmlFor="gm-passcode-input" className={labelClass}>
            GM Passcode · የሚስጥር ኮድ
          </label>
          <div className="relative">
            <input
              id="gm-passcode-input"
              type={showPasscode ? 'text' : 'password'}
              autoFocus
              autoComplete="off"
              placeholder="Enter secret passcode..."
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (error) setError('');
              }}
              className={`${inputClass} pr-11 tracking-wider`}
            />
            <button
              type="button"
              onClick={() => setShowPasscode((prev) => !prev)}
              aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
              className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#787067] hover:bg-black/5 hover:text-[#1C1917] dark:text-[#969BA8] dark:hover:bg-white/10 dark:hover:text-white"
            >
              {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#9F2D2D]/30 bg-[#FBF2F2] px-3.5 py-2.5 text-xs font-medium text-[#8C2626] dark:border-[#E58A8A]/30 dark:bg-[#2A1818] dark:text-[#F0A8A8]"
          >
            {error}
          </div>
        )}

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] flex-1 rounded-xl border border-black/15 px-4 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-black/5 dark:border-white/15 dark:text-[#F7F8FA] dark:hover:bg-white/8"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={checking}
            className="pinna-gold-btn flex min-h-[46px] flex-[2] items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-all hover:brightness-110 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            <span>{checking ? 'Checking...' : 'Unlock · ክፈት'}</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* ------------------------------------------------------------
 * 2. Hotel Settings Modal
 * ------------------------------------------------------------ */
export function HotelSettingsModal({
  settings,
  t,
  onClose,
  onSave,
  onResetAll,
}: {
  settings: HotelSettings;
  t: TranslationStrings;
  onClose: () => void;
  onSave: (next: HotelSettings) => void;
  onResetAll: () => void;
}) {
  const [draft, setDraft] = useState<HotelSettings>(() => JSON.parse(JSON.stringify(settings)));
  const [confirmReset, setConfirmReset] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const compressed = await compressImageFile(file, 260, 0.78);
      if (compressed.length <= 115000) {
        setDraft((prev) => ({ ...prev, logoUrl: compressed }));
      }
    } catch {
      // ignore failed read
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      ...draft,
      vatRate: Math.max(0, Number(draft.vatRate) || 0),
      serviceChargeRate: Math.max(0, Number(draft.serviceChargeRate) || 0),
      currency: draft.currency.trim() || 'ETB',
    });
  };

  return (
    <ModalShell title={t.editHotelSettings} onClose={onClose} maxWidth="max-w-2xl">
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        {/* Hotel Name (3 languages) */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#9A7228] dark:text-[#D4AF6A]">{t.hotelName}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className={labelClass}>{t.englishLabel}</label>
              <input
                className={inputClass}
                value={draft.name.en}
                onChange={(e) =>
                  setDraft({ ...draft, name: { ...draft.name, en: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelClass}>{t.amharicLabel}</label>
              <input
                className={inputClass}
                value={draft.name.am}
                onChange={(e) =>
                  setDraft({ ...draft, name: { ...draft.name, am: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelClass}>{t.sidamuLabel}</label>
              <input
                className={inputClass}
                value={draft.name.sid}
                onChange={(e) =>
                  setDraft({ ...draft, name: { ...draft.name, sid: e.target.value } })
                }
              />
            </div>
          </div>
        </div>

        {/* Subtitle */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#9A7228] dark:text-[#D4AF6A]">
            {t.hotelSubtitle}
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className={labelClass}>{t.englishLabel}</label>
              <input
                className={inputClass}
                value={draft.subtitle.en}
                onChange={(e) =>
                  setDraft({ ...draft, subtitle: { ...draft.subtitle, en: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelClass}>{t.amharicLabel}</label>
              <input
                className={inputClass}
                value={draft.subtitle.am}
                onChange={(e) =>
                  setDraft({ ...draft, subtitle: { ...draft.subtitle, am: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelClass}>{t.sidamuLabel}</label>
              <input
                className={inputClass}
                value={draft.subtitle.sid}
                onChange={(e) =>
                  setDraft({ ...draft, subtitle: { ...draft.subtitle, sid: e.target.value } })
                }
              />
            </div>
          </div>
        </div>

        {/* Logo */}
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label className={labelClass}>{t.logoUrlLabel}</label>
            <input
              type="text"
              placeholder="https://... or upload"
              className={inputClass}
              value={draft.logoUrl}
              onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
            />
          </div>
          <label className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-black/15 bg-white px-4 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[var(--pinna-accent)] dark:border-white/12 dark:bg-[#0F1012] dark:text-[#F7F8FA]">
            <Upload className="h-3.5 w-3.5" />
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
              value={draft.wifiNetwork}
              onChange={(e) => setDraft({ ...draft, wifiNetwork: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>{t.wifiPasswordLabel}</label>
            <input
              className={inputClass}
              value={draft.wifiPassword}
              onChange={(e) => setDraft({ ...draft, wifiPassword: e.target.value })}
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
              value={draft.vatRate}
              onChange={(e) => setDraft({ ...draft, vatRate: Number(e.target.value) })}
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
              value={draft.serviceChargeRate}
              onChange={(e) =>
                setDraft({ ...draft, serviceChargeRate: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className={labelClass}>{t.currencyLabel}</label>
            <input
              className={inputClass}
              value={draft.currency}
              onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#9A7228]/25 bg-[#FBF7EC] px-4 py-3 dark:border-white/10 dark:bg-[#16181D]">
          <div>
            <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F1E8]">
              {t.pricesIncludeVatLabel}
            </p>
            <p className="text-xs text-[#665E57] dark:text-[#A0A5B5]">
              {draft.pricesIncludeVat ? t.vatInclusiveNotice : `${t.vatShort} ${draft.vatRate}%`}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={draft.pricesIncludeVat}
            onClick={() =>
              setDraft({ ...draft, pricesIncludeVat: !draft.pricesIncludeVat })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              draft.pricesIncludeVat ? 'bg-[var(--pinna-accent)]' : 'bg-[#CFC8BE] dark:bg-[#3A3D47]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                draft.pricesIncludeVat ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Live Theme Accent Color Picker */}
        <div className="rounded-2xl border border-black/8 bg-white px-4 py-3.5 dark:border-white/10 dark:bg-[#16181D]">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F7F8FA]">
                Theme Accent Color
              </p>
              <p className="text-xs text-[#665E57] dark:text-[#969BA8]">
                Changes buttons &amp; highlights live across the menu
              </p>
            </div>
            <span className="rounded-full border border-black/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase text-[#1C1917] dark:border-white/15 dark:text-[#E5E7EE]">
              {draft.accentColor || '#D4AF37'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ACCENT_PRESETS.map((swatch) => {
              const selected =
                (draft.accentColor || '#D4AF37').toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  title={swatch.name}
                  onClick={() => {
                    setDraft({ ...draft, accentColor: swatch.hex });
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
                  <span className="text-[#1C1917] dark:text-[#F0F2F7]">{swatch.name}</span>
                </button>
              );
            })}

            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-black/20 px-3 text-xs font-medium text-[#5E564E] hover:border-black/40 dark:border-white/20 dark:text-[#C5C9D6]">
              <span>Custom</span>
              <input
                type="color"
                value={draft.accentColor || '#D4AF37'}
                onChange={(e) => {
                  const nextHex = e.target.value;
                  setDraft({ ...draft, accentColor: nextHex });
                  applyAccentVariables(nextHex);
                }}
                className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
              />
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1C1917]/10 pt-4 dark:border-[#F5F1E8]/10">
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onResetAll}
                className="min-h-[40px] rounded-xl bg-[#9F2D2D] px-3.5 text-xs font-semibold text-white hover:bg-[#7E2121]"
              >
                {t.resetDemoData}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] rounded-xl px-3 text-xs font-medium text-[#665E57] dark:text-[#A69D8E]"
              >
                {t.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#665E57] transition-colors hover:bg-[#1C1917]/5 hover:text-[#1C1917] dark:text-[#A69D8E] dark:hover:text-[#F5F1E8]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.resetDemoData}</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-[#1C1917]/15 px-4 text-xs font-semibold text-[#1C1917] dark:border-[#F5F1E8]/15 dark:text-[#F5F1E8]"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#9A7228] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#7B581E] dark:bg-[#D4AF6A] dark:text-[#0E0E0D]"
            >
              {t.saveChanges}
            </button>
          </div>
        </div>
      </form>
    </ModalShell>
  );
}

/* ------------------------------------------------------------
 * 3. Category Manager Modal
 * ------------------------------------------------------------ */
export function CategoryManagerModal({
  categories,
  lang,
  t,
  onClose,
  onSaveCategory,
  onDeleteCategory,
}: {
  categories: MenuCategory[];
  lang: Language;
  t: TranslationStrings;
  onClose: () => void;
  onSaveCategory: (cat: MenuCategory) => void;
  onDeleteCategory: (id: string) => void;
}) {
  const [editing, setEditing] = useState<MenuCategory | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const startNew = () => {
    setError('');
    setEditing({
      id: `cat-${Date.now()}`,
      name: { en: '', am: '', sid: '' },
      order: categories.length + 1,
    });
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.en.trim()) {
      setError(t.requiredField);
      return;
    }
    onSaveCategory({
      ...editing,
      name: {
        en: editing.name.en.trim(),
        am: editing.name.am.trim() || editing.name.en.trim(),
        sid: editing.name.sid.trim() || editing.name.en.trim(),
      },
      order: Number(editing.order) || 1,
    });
    setEditing(null);
    setError('');
  };

  return (
    <ModalShell title={t.manageCategories} onClose={onClose} maxWidth="max-w-xl">
      <div className="space-y-4">
        {editing ? (
          <form onSubmit={handleSave} className="space-y-3.5 rounded-2xl border border-[#9A7228]/30 bg-white p-4 dark:border-[#D4AF6A]/30 dark:bg-[#1A1916]">
            <h3 className="font-display text-xl font-semibold">
              {categories.some((c) => c.id === editing.id) ? t.editCategory : t.addCategory}
            </h3>
            <div>
              <label className={labelClass}>{t.englishLabel}</label>
              <input
                required
                className={inputClass}
                value={editing.name.en}
                onChange={(e) =>
                  setEditing({ ...editing, name: { ...editing.name, en: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelClass}>{t.amharicLabel}</label>
              <input
                className={inputClass}
                value={editing.name.am}
                onChange={(e) =>
                  setEditing({ ...editing, name: { ...editing.name, am: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelClass}>{t.sidamuLabel}</label>
              <input
                className={inputClass}
                value={editing.name.sid}
                onChange={(e) =>
                  setEditing({ ...editing, name: { ...editing.name, sid: e.target.value } })
                }
              />
            </div>
            <div className="max-w-[140px]">
              <label className={labelClass}>{t.categoryOrder}</label>
              <input
                type="number"
                min="1"
                className={`${inputClass} tabular-nums`}
                value={editing.order}
                onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })}
              />
            </div>
            {error && <p className="text-xs text-[#9F2D2D] dark:text-[#E58A8A]">{error}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[40px] rounded-xl border border-[#1C1917]/15 px-4 text-xs font-semibold dark:border-[#F5F1E8]/15"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="min-h-[40px] rounded-xl bg-[#9A7228] px-4 text-xs font-semibold text-white dark:bg-[#D4AF6A] dark:text-[#0E0E0D]"
              >
                {t.saveChanges}
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={startNew}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#9A7228]/50 bg-[#FBF7EC] text-xs font-semibold text-[#7B581E] transition-colors hover:bg-[#F4E9CC] dark:border-[#D4AF6A]/45 dark:bg-[#211C13] dark:text-[#E8D299]"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addCategory}</span>
          </button>
        )}

        <div className="divide-y divide-[#1C1917]/8 rounded-2xl border border-[#1C1917]/10 bg-white dark:divide-[#F5F1E8]/10 dark:border-[#F5F1E8]/10 dark:bg-[#1A1916]">
          {[...categories]
            .sort((a, b) => a.order - b.order)
            .map((cat) => (
              <div key={cat.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    <span className="mr-2 text-xs font-medium text-[#9A7228] tabular-nums dark:text-[#D4AF6A]">
                      {String(cat.order).padStart(2, '0')}
                    </span>
                    {pickText(cat.name, lang)}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#787067] dark:text-[#9A9083]">
                    {cat.name.en} · {cat.name.am} · {cat.name.sid}
                  </p>
                </div>

                {confirmDeleteId === cat.id ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteCategory(cat.id);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded-lg bg-[#9F2D2D] px-2.5 py-1.5 text-[11px] font-semibold text-white"
                    >
                      {t.deleteCategory}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg px-2 py-1.5 text-[11px] text-[#665E57] dark:text-[#A69D8E]"
                    >
                      {t.cancel}
                    </button>
                  </div>
                ) : (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(JSON.parse(JSON.stringify(cat)))}
                      aria-label={t.editCategory}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#665E57] hover:bg-[#1C1917]/6 hover:text-[#1C1917] dark:text-[#A69D8E] dark:hover:text-[#F5F1E8]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(cat.id)}
                      aria-label={t.deleteCategory}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9F2D2D] hover:bg-[#9F2D2D]/10 dark:text-[#E58A8A]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>
    </ModalShell>
  );
}

/* ------------------------------------------------------------
 * 4. Dish Editor Modal (CRUD + Image URL / Upload Preview)
 * ------------------------------------------------------------ */
const ALL_TAGS: DietaryTag[] = ['vegan', 'spicy', 'chefs_special', 'beverage'];
const ARTWORK_THEMES: DishArtworkTheme[] = [
  'crimson',
  'emerald',
  'amber',
  'slate',
  'rose',
  'espresso',
];

export function DishEditorModal({
  item,
  isDuplicate = false,
  defaultCategoryId,
  categories,
  lang,
  t,
  zIndexClass = 'z-[60]',
  onClose,
  onSave,
}: {
  item: MenuItem | null;
  isDuplicate?: boolean;
  defaultCategoryId?: string;
  categories: MenuCategory[];
  lang: Language;
  t: TranslationStrings;
  zIndexClass?: string;
  onClose: () => void;
  onSave: (dish: MenuItem) => void;
}) {
  const isEditing = Boolean(item) && !isDuplicate;
  const [draft, setDraft] = useState<MenuItem>(() =>
    item
      ? JSON.parse(JSON.stringify(item))
      : {
          id: `dish-${Date.now()}`,
          categoryId: defaultCategoryId || categories[0]?.id || 'traditional',
          name: { en: '', am: '', sid: '' },
          description: { en: '', am: '', sid: '' },
          price: 450,
          imageUrl: '',
          artworkTheme: 'amber',
          tags: [],
          inStock: true,
          prepMinutes: 15,
          order: 10,
        }
  );
  const [error, setError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError('');
    try {
      const compressed = await compressImageFile(file, 480, 0.72);
      if (compressed.length > 145000) {
        setError('Image is too large for Firestore. Please choose a smaller photo.');
        return;
      }
      setDraft((prev) => ({ ...prev, imageUrl: compressed }));
    } catch {
      setError('Could not process that image file.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const toggleTag = (tag: DietaryTag) => {
    setDraft((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((existing) => existing !== tag)
        : [...prev.tags, tag],
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const enName = draft.name.en.trim();
    const amName = draft.name.am.trim();
    const sidName = draft.name.sid.trim();
    const primaryName = enName || amName || sidName;
    if (!primaryName || !draft.categoryId) {
      setError(t.requiredField);
      return;
    }
    onSave({
      ...draft,
      id: isDuplicate ? `dish-${Date.now()}-${Math.floor(Math.random() * 1000)}` : draft.id,
      name: {
        en: enName || primaryName,
        am: amName || primaryName,
        sid: sidName || primaryName,
      },
      description: {
        en: draft.description.en.trim(),
        am: draft.description.am.trim() || draft.description.en.trim(),
        sid: draft.description.sid.trim() || draft.description.en.trim(),
      },
      price: Math.max(0, Number(draft.price) || 0),
      prepMinutes: draft.prepMinutes ? Math.max(1, Number(draft.prepMinutes)) : undefined,
      imageUrl: draft.imageUrl?.trim() || undefined,
    });
  };

  const modalTitle = isDuplicate
    ? 'Duplicate / Add Variation (የድሮ ምግብ ጨማሪ)'
    : isEditing
      ? t.editDish
      : t.addNewDish;

  const modalSubtitle = isDuplicate
    ? 'Adjust the name, price, or photo to save this as a new dish.'
    : undefined;

  return (
    <ModalShell
      title={modalTitle}
      subtitle={modalSubtitle}
      onClose={onClose}
      maxWidth="max-w-2xl"
      zIndexClass={zIndexClass}
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        {/* Category & Price */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>{t.dishCategory}</label>
            <select
              className={inputClass}
              value={draft.categoryId}
              onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {pickText(cat.name, lang)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>{t.dishPrice}</label>
            <input
              type="number"
              min="0"
              step="any"
              className={`${inputClass} tabular-nums`}
              value={draft.price}
              onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
            />
          </div>
        </div>

        {/* Dish Name (3 languages) */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#9A7228] dark:text-[#D4AF6A]">{t.dishName}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className={labelClass}>{t.englishLabel}</label>
              <input
                className={inputClass}
                value={draft.name.en}
                onChange={(e) =>
                  setDraft({ ...draft, name: { ...draft.name, en: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelClass}>{t.amharicLabel}</label>
              <input
                className={inputClass}
                value={draft.name.am}
                onChange={(e) =>
                  setDraft({ ...draft, name: { ...draft.name, am: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelClass}>{t.sidamuLabel}</label>
              <input
                className={inputClass}
                value={draft.name.sid}
                onChange={(e) =>
                  setDraft({ ...draft, name: { ...draft.name, sid: e.target.value } })
                }
              />
            </div>
          </div>
        </div>

        {/* Description (3 languages) */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#9A7228] dark:text-[#D4AF6A]">
            {t.dishDescription}
          </p>
          <div className="grid gap-3">
            <div>
              <label className={labelClass}>{t.englishLabel}</label>
              <textarea
                rows={2}
                className={inputClass}
                value={draft.description.en}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    description: { ...draft.description, en: e.target.value },
                  })
                }
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass}>{t.amharicLabel}</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={draft.description.am}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      description: { ...draft.description, am: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>{t.sidamuLabel}</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={draft.description.sid}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      description: { ...draft.description, sid: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          </div>
        </div>

        {/* Image URL + Upload Preview */}
        <div className="space-y-2.5">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <label className={labelClass}>{t.imageUrlLabel}</label>
              <input
                type="text"
                placeholder="https://... or upload photo"
                className={inputClass}
                value={draft.imageUrl || ''}
                onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
              />
            </div>
            <label className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-black/15 bg-white px-4 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[var(--pinna-accent)] dark:border-white/12 dark:bg-[#0F1012] dark:text-[#F7F8FA]">
              <Upload className="h-3.5 w-3.5 text-[var(--pinna-accent)]" />
              <span>{uploadingImage ? 'Compressing...' : t.uploadImagePreview}</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          {draft.imageUrl ? (
            <div className="relative h-36 w-full overflow-hidden rounded-2xl border border-[#1C1917]/10 dark:border-[#F5F1E8]/10">
              <img
                src={resolveImageUrl(draft.imageUrl, FALLBACK_DISH_IMAGE_URL)}
                alt="Preview"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.src !== FALLBACK_DISH_IMAGE_URL) {
                    target.src = FALLBACK_DISH_IMAGE_URL;
                  }
                }}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setDraft({ ...draft, imageUrl: '' })}
                className="absolute right-2 top-2 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#9F2D2D]"
              >
                {t.removeImage}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#665E57] dark:text-[#A69D8E]">
              <span>Card tone:</span>
              {ARTWORK_THEMES.map((themeName) => (
                <button
                  key={themeName}
                  type="button"
                  onClick={() => setDraft({ ...draft, artworkTheme: themeName })}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] capitalize ${
                    draft.artworkTheme === themeName
                      ? 'border-[#9A7228] bg-[#FBF7EC] text-[#7B581E] dark:border-[#D4AF6A] dark:bg-[#251F16] dark:text-[#E8D299]'
                      : 'border-[#1C1917]/12 dark:border-[#F5F1E8]/12'
                  }`}
                >
                  {themeName}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dietary Tags */}
        <div>
          <p className={labelClass}>{t.dietaryTagsLabel}</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {ALL_TAGS.map((tag) => {
              const active = draft.tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`min-h-[38px] rounded-xl border px-3.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[var(--pinna-accent)] bg-[var(--pinna-accent)] text-[var(--pinna-accent-contrast)]'
                      : 'border-black/14 bg-white text-[#5A524B] hover:border-[var(--pinna-accent-border)] dark:border-white/12 dark:bg-[#0F1012] dark:text-[#C5C9D6]'
                  }`}
                >
                  {t.filterLabels[tag]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Availability Toggle */}
        <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#0F1012]">
          <div>
            <p className="text-sm font-semibold">{t.availabilityLabel}</p>
            <p className="text-xs text-[#665E57] dark:text-[#969BA8]">
              {draft.inStock ? t.inStock : t.soldOut}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={draft.inStock}
            onClick={() => setDraft({ ...draft, inStock: !draft.inStock })}
            className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors ${
              draft.inStock ? 'bg-[#10B981]' : 'bg-[#6B7280]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                draft.inStock ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {error && <p className="text-xs text-[#9F2D2D] dark:text-[#FCA5A5]">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-black/10 pt-4 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl border border-black/15 px-4 text-xs font-semibold dark:border-white/15"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={uploadingImage}
            className="min-h-[42px] rounded-xl bg-[var(--pinna-accent)] px-5 text-xs font-bold text-[var(--pinna-accent-contrast)] transition-all hover:brightness-110 disabled:opacity-60"
          >
            {isDuplicate ? 'Save New Copy' : t.saveDish}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* ------------------------------------------------------------
 * 5. Live Cloud Firestore Connection Info Modal
 * ------------------------------------------------------------ */
export function FirebaseGuideModal({
  t,
  zIndexClass = 'z-[60]',
  onClose,
}: {
  t: TranslationStrings;
  zIndexClass?: string;
  onClose: () => void;
}) {
  const info = getFirebaseSummary();

  return (
    <ModalShell
      title="Cloud Firestore · Connected"
      subtitle="Live shared menu database with per-scan private guest isolation"
      onClose={onClose}
      maxWidth="max-w-xl"
      zIndexClass={zIndexClass}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <Check className="h-4 w-4 shrink-0" />
          <span>Connected to Firebase Cloud Firestore (Zero localStorage persistence)</span>
        </div>

        <div className="rounded-2xl border border-[#1C1917]/10 bg-white p-4 text-xs dark:border-[#F5F1E8]/10 dark:bg-[#1A1916]">
          <div className="mb-2 flex items-center gap-2 font-semibold text-[#9A7228] dark:text-[#D4AF6A]">
            <Database className="h-4 w-4" />
            <span>Provisioned Collections</span>
          </div>
          <ul className="space-y-1.5 font-mono text-[11px] text-[#4A443D] dark:text-[#D1C9BA]">
            <li>
              {FIREBASE_COLLECTIONS.settings}/{FIREBASE_COLLECTIONS.settingsDocId}
            </li>
            <li>{FIREBASE_COLLECTIONS.categories}/{'{categoryId}'}</li>
            <li>{FIREBASE_COLLECTIONS.items}/{'{itemId}'}</li>
            <li>{FIREBASE_COLLECTIONS.admins}/{'{uid}'} (Admin RBAC only)</li>
          </ul>
          <div className="mt-3 border-t border-black/8 pt-3 font-mono text-[10.5px] text-[#665E57] dark:border-white/8 dark:text-[#969BA8]">
            <p>Project: {info.projectId}</p>
            <p className="truncate">Database: {info.databaseId}</p>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#5A524B] dark:text-[#C5BBA9]">
          Every QR code scan creates a brand-new isolated guest session in memory. Even when 100
          guests scan at the exact same time, no guest selections or favorites are stored in local
          disk or visible to anyone else.
        </p>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="pinna-gold-btn min-h-[40px] rounded-xl px-5 text-xs font-bold"
          >
            {t.cancel}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

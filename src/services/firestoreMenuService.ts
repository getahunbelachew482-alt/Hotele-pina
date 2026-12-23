import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { DEFAULT_MENU_DATA } from '../data/sampleData';
import {
  DietaryTag,
  DishArtworkTheme,
  HotelSettings,
  MenuCategory,
  MenuDataset,
  MenuItem,
} from '../types/menu';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  SUPER_ADMIN_EMAIL,
} from './firebase';
import { FIREBASE_COLLECTIONS } from './firebaseConfig';

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
const CURRENCY_PATTERN = /^[A-Z]{2,6}$/;
const ALLOWED_TAGS: DietaryTag[] = ['vegan', 'spicy', 'chefs_special', 'beverage'];
const ALLOWED_THEMES: DishArtworkTheme[] = [
  'crimson',
  'emerald',
  'amber',
  'slate',
  'rose',
  'espresso',
];

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return ID_PATTERN.test(cleaned) ? cleaned : `${fallbackPrefix}-${Date.now()}`;
}

function clampStr(value: string | undefined, maxLen: number): string {
  return String(value ?? '').trim().slice(0, maxLen);
}

function requireNonEmptyStr(value: string | undefined, fallback: string, maxLen: number): string {
  const trimmed = clampStr(value, maxLen);
  return trimmed.length > 0 ? trimmed : clampStr(fallback, maxLen) || 'Item';
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function requireAuthUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Authentication required. Please sign in with Google in Only GM.');
  }
  return uid;
}

/* ------------------------------------------------------------------
 * Firestore ↔ App Model Converters (100% synced with firebase-blueprint.json)
 * ------------------------------------------------------------------ */

function settingsToDoc(settings: HotelSettings, uid: string): Record<string, unknown> {
  const baseName = requireNonEmptyStr(settings.name?.en, 'Hotel Pinna', 120);
  const currency = settings.currency?.trim().toUpperCase() || 'ETB';
  const safeCurrency = CURRENCY_PATTERN.test(currency) ? currency : 'ETB';
  const accent = settings.accentColor?.trim() || '#D4AF37';
  const safeAccent = HEX_COLOR_PATTERN.test(accent) ? accent : '#D4AF37';
  const vatNum = Number(settings.vatRate);
  const svcNum = Number(settings.serviceChargeRate);
  const mode: 'auto' | 'manual' = settings.exchangeRateMode === 'manual' ? 'manual' : 'auto';
  const manualRateNum = Number(settings.manualUsdRate);

  const payload: Record<string, unknown> = {
    nameEn: baseName,
    nameAm: requireNonEmptyStr(settings.name?.am, baseName, 120),
    nameSid: requireNonEmptyStr(settings.name?.sid, baseName, 120),
    subtitleEn: clampStr(settings.subtitle?.en, 160),
    subtitleAm: clampStr(settings.subtitle?.am, 160),
    subtitleSid: clampStr(settings.subtitle?.sid, 160),
    locationEn: clampStr(settings.location?.en, 160),
    locationAm: clampStr(settings.location?.am, 160),
    locationSid: clampStr(settings.location?.sid, 160),
    phone: clampStr(settings.phone, 40),
    logoUrl: clampStr(settings.logoUrl, 120000),
    heroImageUrl: clampStr(settings.heroImageUrl, 120000),
    wifiNetwork: clampStr(settings.wifiNetwork, 80),
    wifiPassword: clampStr(settings.wifiPassword, 80),
    vatRate: Number.isFinite(vatNum) ? Math.max(0, Math.min(100, vatNum)) : 15,
    pricesIncludeVat: Boolean(settings.pricesIncludeVat),
    serviceChargeRate: Number.isFinite(svcNum) ? Math.max(0, Math.min(100, svcNum)) : 0,
    currency: safeCurrency,
    exchangeRateMode: mode,
    accentColor: safeAccent,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  if (Number.isFinite(manualRateNum) && manualRateNum > 1 && manualRateNum <= 100000) {
    payload.manualUsdRate = manualRateNum;
  }

  return payload;
}

function docToSettings(data: Record<string, unknown>): HotelSettings {
  return {
    ...DEFAULT_MENU_DATA.settings,
    name: {
      en: String(data.nameEn || DEFAULT_MENU_DATA.settings.name.en),
      am: String(data.nameAm || DEFAULT_MENU_DATA.settings.name.am),
      sid: String(data.nameSid || DEFAULT_MENU_DATA.settings.name.sid),
    },
    subtitle: {
      en: String(data.subtitleEn ?? DEFAULT_MENU_DATA.settings.subtitle.en),
      am: String(data.subtitleAm ?? DEFAULT_MENU_DATA.settings.subtitle.am),
      sid: String(data.subtitleSid ?? DEFAULT_MENU_DATA.settings.subtitle.sid),
    },
    location: {
      en: String(data.locationEn ?? DEFAULT_MENU_DATA.settings.location.en),
      am: String(data.locationAm ?? DEFAULT_MENU_DATA.settings.location.am),
      sid: String(data.locationSid ?? DEFAULT_MENU_DATA.settings.location.sid),
    },
    phone: typeof data.phone === 'string' ? data.phone : '',
    logoUrl: typeof data.logoUrl === 'string' ? data.logoUrl : '',
    heroImageUrl:
      typeof data.heroImageUrl === 'string' && data.heroImageUrl
        ? data.heroImageUrl
        : DEFAULT_MENU_DATA.settings.heroImageUrl,
    wifiNetwork: typeof data.wifiNetwork === 'string' ? data.wifiNetwork : '',
    wifiPassword: typeof data.wifiPassword === 'string' ? data.wifiPassword : '',
    vatRate: Number.isFinite(Number(data.vatRate)) ? Number(data.vatRate) : 15,
    pricesIncludeVat:
      typeof data.pricesIncludeVat === 'boolean' ? data.pricesIncludeVat : true,
    serviceChargeRate: Number.isFinite(Number(data.serviceChargeRate))
      ? Number(data.serviceChargeRate)
      : 0,
    currency: typeof data.currency === 'string' && data.currency ? data.currency : 'ETB',
    exchangeRateMode: data.exchangeRateMode === 'manual' ? 'manual' : 'auto',
    manualUsdRate:
      typeof data.manualUsdRate === 'number' && Number.isFinite(data.manualUsdRate)
        ? data.manualUsdRate
        : undefined,
    accentColor:
      typeof data.accentColor === 'string' && HEX_COLOR_PATTERN.test(data.accentColor)
        ? data.accentColor
        : '#D4AF37',
    updatedAt: timestampToIso(data.updatedAt),
  };
}

function categoryToDoc(category: MenuCategory, uid: string): Record<string, unknown> {
  const safeId = sanitizeId(category.id, 'cat');
  const baseName = requireNonEmptyStr(category.name?.en, 'Course', 120);
  const orderNum = Number(category.order);

  return {
    id: safeId,
    nameEn: baseName,
    nameAm: requireNonEmptyStr(category.name?.am, baseName, 120),
    nameSid: requireNonEmptyStr(category.name?.sid, baseName, 120),
    order: Number.isFinite(orderNum) ? Math.max(0, Math.min(10000, orderNum)) : 1,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };
}

function docToCategory(id: string, data: Record<string, unknown>): MenuCategory {
  return {
    id: typeof data.id === 'string' ? data.id : id,
    name: {
      en: String(data.nameEn || ''),
      am: String(data.nameAm || data.nameEn || ''),
      sid: String(data.nameSid || data.nameEn || ''),
    },
    order: Number.isFinite(Number(data.order)) ? Number(data.order) : 1,
  };
}

function itemToDoc(item: MenuItem, uid: string): Record<string, unknown> {
  const safeId = sanitizeId(item.id, 'dish');
  const safeCatId = sanitizeId(item.categoryId, 'cat');
  const baseName = requireNonEmptyStr(item.name?.en, 'Dish', 160);
  const priceNum = Number(item.price);
  const orderNum = Number(item.order);
  const validTags = Array.isArray(item.tags)
    ? Array.from(new Set(item.tags.filter((t): t is DietaryTag => ALLOWED_TAGS.includes(t)))).slice(
        0,
        4
      )
    : [];

  const payload: Record<string, unknown> = {
    id: safeId,
    categoryId: safeCatId,
    nameEn: baseName,
    nameAm: requireNonEmptyStr(item.name?.am, baseName, 160),
    nameSid: requireNonEmptyStr(item.name?.sid, baseName, 160),
    descriptionEn: clampStr(item.description?.en, 600),
    descriptionAm: clampStr(item.description?.am, 600),
    descriptionSid: clampStr(item.description?.sid, 600),
    price: Number.isFinite(priceNum) ? Math.max(0, Math.min(1000000, priceNum)) : 0,
    tags: validTags,
    inStock: Boolean(item.inStock),
    order: Number.isFinite(orderNum) ? Math.max(0, Math.min(10000, orderNum)) : 1,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  if (item.subgroup?.en || item.subgroup?.am || item.subgroup?.sid) {
    payload.subgroupEn = clampStr(item.subgroup.en, 120);
    payload.subgroupAm = clampStr(item.subgroup.am, 120);
    payload.subgroupSid = clampStr(item.subgroup.sid, 120);
  }
  if (typeof item.imageUrl === 'string' && item.imageUrl.trim().length > 0) {
    payload.imageUrl = clampStr(item.imageUrl, 150000);
  }
  if (item.artworkTheme && ALLOWED_THEMES.includes(item.artworkTheme)) {
    payload.artworkTheme = item.artworkTheme;
  }
  if (
    typeof item.prepMinutes === 'number' &&
    Number.isFinite(item.prepMinutes) &&
    item.prepMinutes >= 0 &&
    item.prepMinutes <= 600
  ) {
    payload.prepMinutes = item.prepMinutes;
  }
  if (
    typeof item.rating === 'number' &&
    Number.isFinite(item.rating) &&
    item.rating >= 0 &&
    item.rating <= 5
  ) {
    payload.rating = item.rating;
  }
  if (
    typeof item.calories === 'number' &&
    Number.isFinite(item.calories) &&
    item.calories >= 0 &&
    item.calories <= 10000
  ) {
    payload.calories = item.calories;
  }

  return payload;
}

function docToItem(id: string, data: Record<string, unknown>): MenuItem {
  const rawTags = Array.isArray(data.tags) ? data.tags : [];
  const tags = rawTags.filter((t): t is DietaryTag =>
    typeof t === 'string' && ALLOWED_TAGS.includes(t as DietaryTag)
  );
  const subgroupEn = typeof data.subgroupEn === 'string' ? data.subgroupEn : '';
  const subgroupAm = typeof data.subgroupAm === 'string' ? data.subgroupAm : '';
  const subgroupSid = typeof data.subgroupSid === 'string' ? data.subgroupSid : '';

  return {
    id: typeof data.id === 'string' ? data.id : id,
    categoryId: String(data.categoryId || ''),
    subgroup:
      subgroupEn || subgroupAm || subgroupSid
        ? { en: subgroupEn, am: subgroupAm || subgroupEn, sid: subgroupSid || subgroupEn }
        : undefined,
    name: {
      en: String(data.nameEn || ''),
      am: String(data.nameAm || data.nameEn || ''),
      sid: String(data.nameSid || data.nameEn || ''),
    },
    description: {
      en: String(data.descriptionEn || ''),
      am: String(data.descriptionAm || ''),
      sid: String(data.descriptionSid || ''),
    },
    price: Number.isFinite(Number(data.price)) ? Number(data.price) : 0,
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
    artworkTheme:
      typeof data.artworkTheme === 'string' &&
      ALLOWED_THEMES.includes(data.artworkTheme as DishArtworkTheme)
        ? (data.artworkTheme as DishArtworkTheme)
        : undefined,
    tags,
    inStock: typeof data.inStock === 'boolean' ? data.inStock : true,
    prepMinutes: typeof data.prepMinutes === 'number' ? data.prepMinutes : undefined,
    rating: typeof data.rating === 'number' ? data.rating : undefined,
    calories: typeof data.calories === 'number' ? data.calories : undefined,
    order: Number.isFinite(Number(data.order)) ? Number(data.order) : 1,
  };
}

/* ------------------------------------------------------------------
 * Live Public Catalog Subscriptions (bounded & rule-compliant queries)
 * ------------------------------------------------------------------ */

export interface LiveMenuCallbacks {
  onSettings: (settings: HotelSettings, exists: boolean) => void;
  onCategories: (categories: MenuCategory[]) => void;
  onItems: (items: MenuItem[]) => void;
  onError?: (err: unknown) => void;
}

export function subscribeLiveMenuCatalog(callbacks: LiveMenuCallbacks): Unsubscribe {
  const settingsPath = `${FIREBASE_COLLECTIONS.settings}/${FIREBASE_COLLECTIONS.settingsDocId}`;
  const unsubSettings = onSnapshot(
    doc(db, FIREBASE_COLLECTIONS.settings, FIREBASE_COLLECTIONS.settingsDocId),
    (snap) => {
      if (snap.exists()) {
        callbacks.onSettings(docToSettings(snap.data() as Record<string, unknown>), true);
      } else {
        callbacks.onSettings(DEFAULT_MENU_DATA.settings, false);
      }
    },
    (error) => {
      callbacks.onError?.(error);
      handleFirestoreError(error, OperationType.GET, settingsPath);
    }
  );

  // Rule-enforced list query: order >= 0
  const categoriesQuery = query(
    collection(db, FIREBASE_COLLECTIONS.categories),
    where('order', '>=', 0),
    limit(50)
  );
  const unsubCategories = onSnapshot(
    categoriesQuery,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => docToCategory(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.order - b.order);
      callbacks.onCategories(list);
    },
    (error) => {
      callbacks.onError?.(error);
      handleFirestoreError(error, OperationType.LIST, FIREBASE_COLLECTIONS.categories);
    }
  );

  // Rule-enforced list query: price >= 0
  const itemsQuery = query(
    collection(db, FIREBASE_COLLECTIONS.items),
    where('price', '>=', 0),
    limit(300)
  );
  const unsubItems = onSnapshot(
    itemsQuery,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => docToItem(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.order - b.order);
      callbacks.onItems(list);
    },
    (error) => {
      callbacks.onError?.(error);
      handleFirestoreError(error, OperationType.LIST, FIREBASE_COLLECTIONS.items);
    }
  );

  return () => {
    unsubSettings();
    unsubCategories();
    unsubItems();
  };
}

/* ------------------------------------------------------------------
 * Authenticated Admin Mutations (strictly validated before write)
 * ------------------------------------------------------------------ */

export async function saveHotelSettingsRemote(settings: HotelSettings): Promise<void> {
  const uid = requireAuthUid();
  const path = `${FIREBASE_COLLECTIONS.settings}/${FIREBASE_COLLECTIONS.settingsDocId}`;
  try {
    await setDoc(
      doc(db, FIREBASE_COLLECTIONS.settings, FIREBASE_COLLECTIONS.settingsDocId),
      settingsToDoc(settings, uid)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertCategoryRemote(category: MenuCategory): Promise<void> {
  const uid = requireAuthUid();
  const safeId = sanitizeId(category.id, 'cat');
  const path = `${FIREBASE_COLLECTIONS.categories}/${safeId}`;
  try {
    await setDoc(doc(db, FIREBASE_COLLECTIONS.categories, safeId), categoryToDoc({ ...category, id: safeId }, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeCategoryRemote(categoryId: string): Promise<void> {
  requireAuthUid();
  const safeId = sanitizeId(categoryId, 'cat');
  const path = `${FIREBASE_COLLECTIONS.categories}/${safeId}`;
  try {
    // Delete dishes inside this category in a batch along with the category
    const q = query(
      collection(db, FIREBASE_COLLECTIONS.items),
      where('price', '>=', 0),
      limit(300)
    );
    const snap = await getDocs(q);
    const batch = writeBatch(db);
    snap.docs.forEach((docSnap) => {
      if (docSnap.data().categoryId === safeId) {
        batch.delete(docSnap.ref);
      }
    });
    batch.delete(doc(db, FIREBASE_COLLECTIONS.categories, safeId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertMenuItemRemote(item: MenuItem): Promise<void> {
  const uid = requireAuthUid();
  const safeId = sanitizeId(item.id, 'dish');
  const path = `${FIREBASE_COLLECTIONS.items}/${safeId}`;
  try {
    await setDoc(doc(db, FIREBASE_COLLECTIONS.items, safeId), itemToDoc({ ...item, id: safeId }, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeMenuItemRemote(itemId: string): Promise<void> {
  requireAuthUid();
  const safeId = sanitizeId(itemId, 'dish');
  const path = `${FIREBASE_COLLECTIONS.items}/${safeId}`;
  try {
    await deleteDoc(doc(db, FIREBASE_COLLECTIONS.items, safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleMenuItemStockRemote(itemId: string, nextInStock: boolean): Promise<void> {
  const uid = requireAuthUid();
  const safeId = sanitizeId(itemId, 'dish');
  const path = `${FIREBASE_COLLECTIONS.items}/${safeId}`;
  try {
    await updateDoc(doc(db, FIREBASE_COLLECTIONS.items, safeId), {
      inStock: nextInStock,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Explicitly invoked by the authenticated Super Admin / GM to seed the official
 * 82-dish Hotel Pinna menu into Firestore in one atomic batch.
 * Never called automatically on mount or empty snapshot.
 */
export async function seedOfficialMenuToFirestore(
  source: MenuDataset = DEFAULT_MENU_DATA
): Promise<void> {
  const uid = requireAuthUid();
  const batch = writeBatch(db);

  batch.set(
    doc(db, FIREBASE_COLLECTIONS.settings, FIREBASE_COLLECTIONS.settingsDocId),
    settingsToDoc(source.settings, uid)
  );

  for (const cat of source.categories) {
    const safeCatId = sanitizeId(cat.id, 'cat');
    batch.set(
      doc(db, FIREBASE_COLLECTIONS.categories, safeCatId),
      categoryToDoc({ ...cat, id: safeCatId }, uid)
    );
  }

  for (const item of source.items) {
    const safeItemId = sanitizeId(item.id, 'dish');
    batch.set(
      doc(db, FIREBASE_COLLECTIONS.items, safeItemId),
      itemToDoc({ ...item, id: safeItemId }, uid)
    );
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batchSeed/hotelPinnaMenu');
  }
}

/* ------------------------------------------------------------------
 * Authorized Admins RBAC Helpers (/admins/{uid})
 * ------------------------------------------------------------------ */

export interface AdminMemberRecord {
  uid: string;
  displayName: string;
  role: string;
  email: string;
  active: boolean;
  createdAt: string;
  grantedBy: string;
}

export async function checkUserIsAuthorizedAdmin(
  uid: string,
  email: string | null,
  emailVerified: boolean
): Promise<{ authorized: boolean; isSuperAdmin: boolean; role: string; displayName?: string }> {
  if (!emailVerified || !email) {
    return { authorized: false, isSuperAdmin: false, role: '' };
  }
  if (email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
    return { authorized: true, isSuperAdmin: true, role: 'Super Admin' };
  }
  const path = `${FIREBASE_COLLECTIONS.admins}/${uid}`;
  try {
    const snap = await getDoc(doc(db, FIREBASE_COLLECTIONS.admins, uid));
    if (snap.exists() && snap.data().active === true) {
      return {
        authorized: true,
        isSuperAdmin: false,
        role: String(snap.data().role || 'Manager'),
        displayName: String(snap.data().displayName || ''),
      };
    }
    return { authorized: false, isSuperAdmin: false, role: '' };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function loadAdminsRemote(): Promise<AdminMemberRecord[]> {
  requireAuthUid();
  try {
    const q = query(collection(db, FIREBASE_COLLECTIONS.admins), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        uid: String(data.uid || d.id),
        displayName: String(data.displayName || ''),
        role: String(data.role || 'Manager'),
        email: String(data.email || ''),
        active: Boolean(data.active),
        createdAt: timestampToIso(data.createdAt),
        grantedBy: String(data.grantedBy || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, FIREBASE_COLLECTIONS.admins);
  }
}

export async function grantAdminRemote(input: {
  uid: string;
  displayName: string;
  role: string;
  email: string;
}): Promise<void> {
  const grantedBy = requireAuthUid();
  const safeUid = sanitizeId(input.uid, 'admin');
  const path = `${FIREBASE_COLLECTIONS.admins}/${safeUid}`;
  try {
    await setDoc(doc(db, FIREBASE_COLLECTIONS.admins, safeUid), {
      uid: safeUid,
      displayName: requireNonEmptyStr(input.displayName, 'Manager', 100),
      role: requireNonEmptyStr(input.role, 'Manager', 60),
      email: requireNonEmptyStr(input.email, 'manager@pinnahotel.et', 200),
      active: true,
      createdAt: serverTimestamp(),
      grantedBy,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleAdminActiveRemote(
  record: AdminMemberRecord,
  nextActive: boolean
): Promise<void> {
  requireAuthUid();
  const safeUid = sanitizeId(record.uid, 'admin');
  const path = `${FIREBASE_COLLECTIONS.admins}/${safeUid}`;
  try {
    await updateDoc(doc(db, FIREBASE_COLLECTIONS.admins, safeUid), {
      active: nextActive,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function revokeAdminRemote(uid: string): Promise<void> {
  requireAuthUid();
  const safeUid = sanitizeId(uid, 'admin');
  const path = `${FIREBASE_COLLECTIONS.admins}/${safeUid}`;
  try {
    await deleteDoc(doc(db, FIREBASE_COLLECTIONS.admins, safeUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export type Language = 'en' | 'am' | 'sid';

export interface LocalizedText {
  en: string;
  am: string;
  sid: string;
}

export type DietaryTag = 'vegan' | 'spicy' | 'chefs_special' | 'beverage';

export interface HotelSettings {
  name: LocalizedText;
  subtitle: LocalizedText;
  location: LocalizedText;
  phone?: string;
  logoUrl: string;
  heroImageUrl: string;
  wifiNetwork: string;
  wifiPassword: string;
  vatRate: number; // e.g., 15 for 15%
  pricesIncludeVat: boolean; // Hotel Pinna printed menu: All prices include 15% VAT
  serviceChargeRate: number; // e.g., 0 or 10 for 10%
  currency: string; // e.g., "ETB"
  exchangeRateMode?: 'auto' | 'manual'; // auto = today's live USD rate, manual = GM override
  manualUsdRate?: number; // ETB per 1 USD when overridden by manager
  accentColor?: string; // e.g., "#D4AF37"
  updatedAt: string;
}

export interface MenuCategory {
  id: string;
  name: LocalizedText;
  order: number;
}

export type DishArtworkTheme = 'crimson' | 'emerald' | 'amber' | 'slate' | 'rose' | 'espresso';

export interface MenuItem {
  id: string;
  categoryId: string;
  subgroup?: LocalizedText;
  name: LocalizedText;
  description: LocalizedText;
  price: number;
  imageUrl?: string;
  artworkTheme?: DishArtworkTheme;
  tags: DietaryTag[];
  inStock: boolean;
  prepMinutes?: number;
  rating?: number;
  calories?: number;
  order: number;
}

export interface OrderListItem {
  itemId: string;
  quantity: number;
  note?: string;
}

export interface MenuDataset {
  settings: HotelSettings;
  categories: MenuCategory[];
  items: MenuItem[];
}

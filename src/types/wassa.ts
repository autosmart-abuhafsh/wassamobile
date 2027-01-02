export type CityId = 'makkah' | 'madinah' | 'both';
export type AvailabilityStatus = 'tersedia' | 'terbatas' | 'konfirmasi' | 'habis';
export type DeliveryOption =
  | 'antar_hotel'
  | 'ambil_langsung'
  | 'konfirmasi_mitra'
  | 'belum_tersedia';

export interface CityInfo {
  id: 'makkah' | 'madinah';
  name: string;
  arabicName: string;
  tagline: string;
  description: string;
  heroImage: string;
  highlights: string[];
  popularAreas: string[];
}

export interface SubcategoryGroup {
  label: string;
  items: string[];
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  shortLabel: string;
  description: string;
  iconName: string;
  subcategories: string[];
  subcategoryGroups?: SubcategoryGroup[];
  order: number;
  type: 'produk' | 'jasa' | 'keduanya';
  showInQuickMenu: boolean;
}

export interface Partner {
  id: string;
  name: string;
  businessName: string;
  whatsapp: string;
  isDemoContact: boolean;
  city: CityId;
  categoryIds: string[];
  description: string;
  logoUrl?: string;
  isVerified: boolean;
  isFeatured: boolean;
  isActive: boolean;
  joinedAt: string;
  isDemoData: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  subcategory: string;
  city: CityId;
  partnerId: string;
  description: string;
  priceSar?: number;
  priceIdr?: number;
  unit?: string;
  imageUrl?: string;
  visualTheme: 'obsidian' | 'gold' | 'stone' | 'sand';
  availability: AvailabilityStatus;
  deliveryInfo: DeliveryOption;
  deliveryNote?: string;
  isFeatured: boolean;
  popularityScore: number;
  createdAt: string;
  isDemoData: boolean;
}

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  subcategory: string;
  city: CityId;
  partnerId: string;
  description: string;
  operationalArea: string;
  serviceTerms: string;
  priceSar?: number;
  priceIdr?: number;
  priceLabel?: string;
  duration?: string;
  language?: string;
  capacity?: string;
  route?: string;
  distanceInfo?: string;
  facilities?: string[];
  /** Khusus layanan Keuangan / Tukar Riyal: kurs indikatif manual (bukan otomatis palsu). */
  indicativeRate?: {
    currencyPair: string;
    rateIdr: number;
    updatedAt: string;
    disclaimer: string;
  };
  imageUrl?: string;
  visualTheme: 'obsidian' | 'gold' | 'stone' | 'sand';
  availability: AvailabilityStatus;
  isFeatured: boolean;
  popularityScore: number;
  createdAt: string;
  isDemoData: boolean;
}

export interface WebsiteSettings {
  appName: string;
  tagline: string;
  altTagline: string;
  description: string;
  officialWhatsapp: string;
  officialWhatsappIsDemo: boolean;
  email: string;
  instagram: string;
  tiktok: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  footerNote: string;
  disclaimerNote: string;
  indicativeSarRateIdr: number;
  indicativeSarUpdatedAt: string;
}

export interface WhatsAppClickLog {
  id: string;
  entityType: 'product' | 'service' | 'partner' | 'general';
  entityId: string;
  entityName: string;
  city?: string;
  partnerId?: string;
  partnerName?: string;
  clickedAt: string;
  usedFallbackOfficial: boolean;
}

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'admin_demo';
  passwordHash: string;
  mfaPasswordHash: string;
  pinHash: string;
  updatedAt: string;
}

export interface AppsScriptConfig {
  webAppUrl: string;
  autoSyncOnSave: boolean;
  lastSyncedAt?: string;
  lastStatus?: 'connected' | 'error' | 'idle';
  lastMessage?: string;
}

export interface WassaDataset {
  cities: CityInfo[];
  categories: Category[];
  partners: Partner[];
  products: Product[];
  services: ServiceItem[];
  settings: WebsiteSettings;
  whatsappClicks: WhatsAppClickLog[];
  admin: AdminUser;
  appsScript?: AppsScriptConfig;
  schemaVersion: number;
}

export type CatalogItemType = 'semua' | 'produk' | 'jasa';
export type CatalogSortOption = 'populer' | 'terbaru' | 'harga_terendah';

export interface CatalogFilterState {
  query: string;
  city: 'semua' | 'makkah' | 'madinah';
  categoryId: string;
  subcategory: string;
  itemType: CatalogItemType;
  onlyAvailable: boolean;
  sortBy: CatalogSortOption;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'catalog'; preset?: Partial<CatalogFilterState> }
  | { page: 'makkah' }
  | { page: 'madinah' }
  | { page: 'product'; slug: string }
  | { page: 'service'; slug: string }
  | { page: 'about' }
  | { page: 'admin' };

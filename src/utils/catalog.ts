import type {
  AvailabilityStatus,
  CatalogFilterState,
  Category,
  CityId,
  DeliveryOption,
  Partner,
  Product,
  ServiceItem,
} from '../types/wassa';

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function formatPriceDisplay(params: {
  priceSar?: number;
  priceIdr?: number;
  priceLabel?: string;
  unit?: string;
}): { primary: string; secondary?: string; isAskPrice: boolean } {
  if (params.priceLabel && !params.priceSar && !params.priceIdr) {
    return { primary: params.priceLabel, isAskPrice: false };
  }
  const unitSuffix = params.unit ? ` / ${params.unit}` : '';
  if (params.priceSar && params.priceSar > 0) {
    const sar = `SAR ${params.priceSar.toLocaleString('id-ID')}${unitSuffix}`;
    const idr =
      params.priceIdr && params.priceIdr > 0
        ? `± Rp ${params.priceIdr.toLocaleString('id-ID')}`
        : undefined;
    return { primary: sar, secondary: idr, isAskPrice: false };
  }
  if (params.priceIdr && params.priceIdr > 0) {
    return {
      primary: `Rp ${params.priceIdr.toLocaleString('id-ID')}${unitSuffix}`,
      isAskPrice: false,
    };
  }
  return { primary: 'Tanyakan Harga', isAskPrice: true };
}

export function formatAvailabilityLabel(status: AvailabilityStatus): string {
  switch (status) {
    case 'tersedia':
      return 'Tersedia';
    case 'terbatas':
      return 'Stok Terbatas';
    case 'konfirmasi':
      return 'Perlu Konfirmasi';
    case 'habis':
      return 'Sementara Habis';
  }
}

export function formatDeliveryLabel(option: DeliveryOption): string {
  switch (option) {
    case 'antar_hotel':
      return 'Bisa diantar ke hotel';
    case 'ambil_langsung':
      return 'Bisa diambil langsung';
    case 'konfirmasi_mitra':
      return 'Pengantaran berdasarkan konfirmasi mitra';
    case 'belum_tersedia':
      return 'Pengantaran belum tersedia';
  }
}

export function matchesCity(itemCity: CityId, filterCity: 'semua' | 'makkah' | 'madinah'): boolean {
  if (filterCity === 'semua') return true;
  if (itemCity === 'both') return true;
  return itemCity === filterCity;
}

export interface UnifiedCatalogEntry {
  kind: 'product' | 'service';
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  categoryName: string;
  subcategory: string;
  city: CityId;
  partnerId: string;
  partnerName: string;
  partnerVerified: boolean;
  description: string;
  priceSar?: number;
  priceIdr?: number;
  priceLabel?: string;
  unit?: string;
  imageUrl?: string;
  visualTheme: 'obsidian' | 'gold' | 'stone' | 'sand';
  availability: AvailabilityStatus;
  deliveryInfo?: DeliveryOption;
  isFeatured: boolean;
  popularityScore: number;
  createdAt: string;
  isDemoData: boolean;
}

export function buildUnifiedCatalog(params: {
  products: Product[];
  services: ServiceItem[];
  categories: Category[];
  partners: Partner[];
}): UnifiedCatalogEntry[] {
  const categoryMap = new Map(params.categories.map((c) => [c.id, c]));
  const partnerMap = new Map(params.partners.map((p) => [p.id, p]));

  const productEntries: UnifiedCatalogEntry[] = params.products.map((p) => {
    const partner = partnerMap.get(p.partnerId);
    const category = categoryMap.get(p.categoryId);
    return {
      kind: 'product',
      id: p.id,
      slug: p.slug,
      name: p.name,
      categoryId: p.categoryId,
      categoryName: category?.name ?? 'Lainnya',
      subcategory: p.subcategory,
      city: p.city,
      partnerId: p.partnerId,
      partnerName: partner?.businessName ?? partner?.name ?? 'Mitra WASSA',
      partnerVerified: Boolean(partner?.isVerified),
      description: p.description,
      priceSar: p.priceSar,
      priceIdr: p.priceIdr,
      unit: p.unit,
      imageUrl: p.imageUrl,
      visualTheme: p.visualTheme,
      availability: p.availability,
      deliveryInfo: p.deliveryInfo,
      isFeatured: p.isFeatured,
      popularityScore: p.popularityScore,
      createdAt: p.createdAt,
      isDemoData: p.isDemoData,
    };
  });

  const serviceEntries: UnifiedCatalogEntry[] = params.services.map((s) => {
    const partner = partnerMap.get(s.partnerId);
    const category = categoryMap.get(s.categoryId);
    return {
      kind: 'service',
      id: s.id,
      slug: s.slug,
      name: s.name,
      categoryId: s.categoryId,
      categoryName: category?.name ?? 'Layanan',
      subcategory: s.subcategory,
      city: s.city,
      partnerId: s.partnerId,
      partnerName: partner?.businessName ?? partner?.name ?? 'Mitra WASSA',
      partnerVerified: Boolean(partner?.isVerified),
      description: s.description,
      priceSar: s.priceSar,
      priceIdr: s.priceIdr,
      priceLabel: s.priceLabel,
      imageUrl: s.imageUrl,
      visualTheme: s.visualTheme,
      availability: s.availability,
      isFeatured: s.isFeatured,
      popularityScore: s.popularityScore,
      createdAt: s.createdAt,
      isDemoData: s.isDemoData,
    };
  });

  return [...productEntries, ...serviceEntries];
}

export function filterAndSortCatalog(
  entries: UnifiedCatalogEntry[],
  filter: CatalogFilterState,
): UnifiedCatalogEntry[] {
  const q = filter.query.trim().toLowerCase();

  const filtered = entries.filter((item) => {
    if (filter.itemType === 'produk' && item.kind !== 'product') return false;
    if (filter.itemType === 'jasa' && item.kind !== 'service') return false;
    if (!matchesCity(item.city, filter.city)) return false;
    if (filter.categoryId && filter.categoryId !== 'semua' && item.categoryId !== filter.categoryId) {
      return false;
    }
    if (
      filter.subcategory &&
      filter.subcategory !== 'semua' &&
      item.subcategory.toLowerCase() !== filter.subcategory.toLowerCase()
    ) {
      return false;
    }
    if (filter.onlyAvailable && item.availability === 'habis') return false;

    if (q) {
      const haystack = [
        item.name,
        item.categoryName,
        item.subcategory,
        item.partnerName,
        item.description,
        item.city === 'both' ? 'makkah madinah' : item.city,
        item.kind === 'product' ? 'produk barang oleh-oleh' : 'jasa layanan',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    }

    return true;
  });

  return filtered.sort((a, b) => {
    if (filter.sortBy === 'terbaru') {
      return b.createdAt.localeCompare(a.createdAt);
    }
    if (filter.sortBy === 'harga_terendah') {
      const aPrice = a.priceSar ?? (a.priceIdr ? a.priceIdr / 4200 : Number.MAX_SAFE_INTEGER);
      const bPrice = b.priceSar ?? (b.priceIdr ? b.priceIdr / 4200 : Number.MAX_SAFE_INTEGER);
      return aPrice - bPrice;
    }
    return b.popularityScore - a.popularityScore;
  });
}

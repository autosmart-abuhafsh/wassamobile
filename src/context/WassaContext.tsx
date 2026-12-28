import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { localDemoRepository } from '../services/dataStore';
import type {
  AppRoute,
  AppsScriptConfig,
  CatalogFilterState,
  Category,
  Partner,
  Product,
  ServiceItem,
  WassaDataset,
  WebsiteSettings,
  WhatsAppClickLog,
} from '../types/wassa';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'neutral' | 'success' | 'warning';
}

interface AdminProfilePatch {
  username?: string;
  name?: string;
  email?: string;
  passwordHash?: string;
  mfaPasswordHash?: string;
  pinHash?: string;
}

interface WassaContextValue {
  dataset: WassaDataset;
  route: AppRoute;
  catalogFilter: CatalogFilterState;
  setCatalogFilter: React.Dispatch<React.SetStateAction<CatalogFilterState>>;
  navigate: (nextRoute: AppRoute) => void;
  goToCatalog: (preset?: Partial<CatalogFilterState>) => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  // Actions / CRUD
  recordWhatsAppClick: (entry: Omit<WhatsAppClickLog, 'id' | 'clickedAt'>) => void;
  upsertProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  upsertService: (service: ServiceItem) => void;
  deleteService: (id: string) => void;
  upsertPartner: (partner: Partner) => void;
  deletePartner: (id: string) => void;
  upsertCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  updateSettings: (settings: WebsiteSettings) => void;
  updateAdminProfile: (patch: AdminProfilePatch) => void;
  updateAppsScriptConfig: (config: AppsScriptConfig) => void;
  applyRemoteDataset: (remote: Partial<WassaDataset>) => void;
  resetDemoData: () => void;
  exportDatasetJson: () => string;
  importDatasetJson: (raw: string) => void;
  isDemoMode: boolean;
}

const DEFAULT_FILTER: CatalogFilterState = {
  query: '',
  city: 'semua',
  categoryId: 'semua',
  subcategory: 'semua',
  itemType: 'semua',
  onlyAvailable: false,
  sortBy: 'populer',
};

const WassaContext = createContext<WassaContextValue | null>(null);

function parseHashRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'beranda' || clean === 'home') return { page: 'home' };
  if (clean === 'kategori' || clean === 'katalog') return { page: 'catalog' };
  if (clean === 'makkah') return { page: 'makkah' };
  if (clean === 'madinah') return { page: 'madinah' };
  if (clean === 'tentang' || clean === 'about') return { page: 'about' };
  if (clean === 'admin') return { page: 'admin' };
  if (clean.startsWith('produk/')) return { page: 'product', slug: clean.slice('produk/'.length) };
  if (clean.startsWith('jasa/')) return { page: 'service', slug: clean.slice('jasa/'.length) };
  return { page: 'home' };
}

function serializeHashRoute(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'catalog':
      return '#/kategori';
    case 'makkah':
      return '#/makkah';
    case 'madinah':
      return '#/madinah';
    case 'about':
      return '#/tentang';
    case 'admin':
      return '#/admin';
    case 'product':
      return `#/produk/${route.slug}`;
    case 'service':
      return `#/jasa/${route.slug}`;
  }
}

export function WassaProvider({ children }: { children: React.ReactNode }) {
  const [dataset, setDataset] = useState<WassaDataset>(() => localDemoRepository.load());
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { page: 'home' },
  );
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilterState>(DEFAULT_FILTER);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const persist = useCallback((updater: (prev: WassaDataset) => WassaDataset) => {
    setDataset((prev) => {
      const next = updater(prev);
      localDemoRepository.save(next);
      return next;
    });
  }, []);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'neutral') => {
    setToast({ id: `${Date.now()}`, text, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (nextRoute.page === 'catalog' && nextRoute.preset) {
      setCatalogFilter({ ...DEFAULT_FILTER, ...nextRoute.preset });
    }
    if (typeof window !== 'undefined') {
      const nextHash = serializeHashRoute(nextRoute);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const goToCatalog = useCallback(
    (preset?: Partial<CatalogFilterState>) => {
      setCatalogFilter({ ...DEFAULT_FILTER, ...preset });
      navigate({ page: 'catalog' });
    },
    [navigate],
  );

  const recordWhatsAppClick = useCallback(
    (entry: Omit<WhatsAppClickLog, 'id' | 'clickedAt'>) => {
      const log: WhatsAppClickLog = {
        ...entry,
        id: `wa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        clickedAt: new Date().toISOString(),
      };
      persist((prev) => ({
        ...prev,
        whatsappClicks: [log, ...prev.whatsappClicks].slice(0, 200),
      }));
    },
    [persist],
  );

  const upsertProduct = useCallback(
    (product: Product) => {
      persist((prev) => {
        const exists = prev.products.some((p) => p.id === product.id);
        return {
          ...prev,
          products: exists
            ? prev.products.map((p) => (p.id === product.id ? product : p))
            : [product, ...prev.products],
        };
      });
    },
    [persist],
  );

  const deleteProduct = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
      }));
    },
    [persist],
  );

  const upsertService = useCallback(
    (service: ServiceItem) => {
      persist((prev) => {
        const exists = prev.services.some((s) => s.id === service.id);
        return {
          ...prev,
          services: exists
            ? prev.services.map((s) => (s.id === service.id ? service : s))
            : [service, ...prev.services],
        };
      });
    },
    [persist],
  );

  const deleteService = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      }));
    },
    [persist],
  );

  const upsertPartner = useCallback(
    (partner: Partner) => {
      persist((prev) => {
        const exists = prev.partners.some((p) => p.id === partner.id);
        return {
          ...prev,
          partners: exists
            ? prev.partners.map((p) => (p.id === partner.id ? partner : p))
            : [partner, ...prev.partners],
        };
      });
    },
    [persist],
  );

  const deletePartner = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        partners: prev.partners.filter((p) => p.id !== id),
      }));
    },
    [persist],
  );

  const upsertCategory = useCallback(
    (category: Category) => {
      persist((prev) => {
        const exists = prev.categories.some((c) => c.id === category.id);
        const nextCategories = exists
          ? prev.categories.map((c) => (c.id === category.id ? category : c))
          : [...prev.categories, category];
        return {
          ...prev,
          categories: nextCategories.sort((a, b) => a.order - b.order),
        };
      });
    },
    [persist],
  );

  const deleteCategory = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== id),
      }));
    },
    [persist],
  );

  const updateSettings = useCallback(
    (settings: WebsiteSettings) => {
      persist((prev) => ({ ...prev, settings }));
    },
    [persist],
  );

  const updateAdminProfile = useCallback(
    (patch: AdminProfilePatch) => {
      persist((prev) => ({
        ...prev,
        admin: {
          ...prev.admin,
          ...patch,
          updatedAt: new Date().toISOString(),
        },
      }));
    },
    [persist],
  );

  const updateAppsScriptConfig = useCallback(
    (config: AppsScriptConfig) => {
      persist((prev) => ({
        ...prev,
        appsScript: config,
      }));
    },
    [persist],
  );

  const applyRemoteDataset = useCallback(
    (remote: Partial<WassaDataset>) => {
      persist((prev) => ({
        ...prev,
        categories:
          Array.isArray(remote.categories) && remote.categories.length > 0
            ? remote.categories
            : prev.categories,
        partners:
          Array.isArray(remote.partners) && remote.partners.length > 0
            ? remote.partners
            : prev.partners,
        products:
          Array.isArray(remote.products) && remote.products.length > 0
            ? remote.products
            : prev.products,
        services:
          Array.isArray(remote.services) && remote.services.length > 0
            ? remote.services
            : prev.services,
        whatsappClicks: Array.isArray(remote.whatsappClicks)
          ? remote.whatsappClicks
          : prev.whatsappClicks,
        settings: remote.settings ? { ...prev.settings, ...remote.settings } : prev.settings,
        admin:
          remote.admin && remote.admin.username && remote.admin.passwordHash
            ? { ...prev.admin, ...remote.admin }
            : prev.admin,
      }));
    },
    [persist],
  );

  const resetDemoData = useCallback(() => {
    const fresh = localDemoRepository.reset();
    setDataset(fresh);
    showToast('Data demo dikembalikan ke kondisi awal.', 'success');
  }, [showToast]);

  const exportDatasetJson = useCallback(() => localDemoRepository.exportJson(dataset), [dataset]);

  const importDatasetJson = useCallback(
    (raw: string) => {
      const imported = localDemoRepository.importJson(raw);
      setDataset(imported);
      showToast('Data JSON berhasil diimpor ke penyimpanan lokal.', 'success');
    },
    [showToast],
  );

  const isDemoMode = !(
    dataset.appsScript?.webAppUrl && dataset.appsScript?.lastStatus === 'connected'
  );

  const value = useMemo<WassaContextValue>(
    () => ({
      dataset,
      route,
      catalogFilter,
      setCatalogFilter,
      navigate,
      goToCatalog,
      toast,
      showToast,
      dismissToast,
      recordWhatsAppClick,
      upsertProduct,
      deleteProduct,
      upsertService,
      deleteService,
      upsertPartner,
      deletePartner,
      upsertCategory,
      deleteCategory,
      updateSettings,
      updateAdminProfile,
      updateAppsScriptConfig,
      applyRemoteDataset,
      resetDemoData,
      exportDatasetJson,
      importDatasetJson,
      isDemoMode,
    }),
    [
      dataset,
      route,
      catalogFilter,
      navigate,
      goToCatalog,
      toast,
      showToast,
      dismissToast,
      recordWhatsAppClick,
      upsertProduct,
      deleteProduct,
      upsertService,
      deleteService,
      upsertPartner,
      deletePartner,
      upsertCategory,
      deleteCategory,
      updateSettings,
      updateAdminProfile,
      updateAppsScriptConfig,
      applyRemoteDataset,
      resetDemoData,
      exportDatasetJson,
      importDatasetJson,
      isDemoMode,
    ],
  );

  return <WassaContext.Provider value={value}>{children}</WassaContext.Provider>;
}

export function useWassa() {
  const ctx = useContext(WassaContext);
  if (!ctx) throw new Error('useWassa harus digunakan di dalam WassaProvider.');
  return ctx;
}

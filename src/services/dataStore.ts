import { SEED_DATASET } from '../data/seedData';
import type { WassaDataset } from '../types/wassa';

const STORAGE_KEY = 'wassa_haramain_demo_store_v1';

/**
 * Antarmuka repository terpisah agar mudah diganti ke Firebase Firestore,
 * Google Sheets / Apps Script, atau REST API di masa mendatang tanpa mengubah UI.
 */
export interface WassaDataRepository {
  readonly mode: 'demo-local';
  load(): WassaDataset;
  save(dataset: WassaDataset): void;
  reset(): WassaDataset;
  exportJson(dataset: WassaDataset): string;
  importJson(rawJson: string): WassaDataset;
}

function cloneSeed(): WassaDataset {
  return JSON.parse(JSON.stringify(SEED_DATASET)) as WassaDataset;
}

function isValidDatasetShape(candidate: unknown): candidate is WassaDataset {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Partial<WassaDataset>;
  return (
    Array.isArray(obj.cities) &&
    Array.isArray(obj.categories) &&
    Array.isArray(obj.partners) &&
    Array.isArray(obj.products) &&
    Array.isArray(obj.services) &&
    Boolean(obj.settings) &&
    Array.isArray(obj.whatsappClicks) &&
    Boolean(obj.admin)
  );
}

export const localDemoRepository: WassaDataRepository = {
  mode: 'demo-local',

  load(): WassaDataset {
    if (typeof window === 'undefined') return cloneSeed();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneSeed();
      const parsed: unknown = JSON.parse(raw);
      if (isValidDatasetShape(parsed)) {
        const seed = cloneSeed();
        const needsAdminReset = !parsed.admin.username || !parsed.admin.mfaPasswordHash || !parsed.admin.pinHash;
        return {
          ...parsed,
          admin: needsAdminReset ? seed.admin : parsed.admin,
          appsScript: parsed.appsScript ?? seed.appsScript,
        };
      }
      return cloneSeed();
    } catch {
      return cloneSeed();
    }
  },

  save(dataset: WassaDataset): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
    } catch {
      // Abaikan kegagalan kuota penyimpanan agar aplikasi tetap responsif
    }
  },

  reset(): WassaDataset {
    const fresh = cloneSeed();
    this.save(fresh);
    return fresh;
  },

  exportJson(dataset: WassaDataset): string {
    return JSON.stringify(dataset, null, 2);
  },

  importJson(rawJson: string): WassaDataset {
    const parsed: unknown = JSON.parse(rawJson);
    if (!isValidDatasetShape(parsed)) {
      throw new Error('Format file JSON WASSA tidak valid atau tidak lengkap.');
    }
    this.save(parsed);
    return parsed;
  },
};

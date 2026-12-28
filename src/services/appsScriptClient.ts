import type { AppsScriptConfig, WassaDataset } from '../types/wassa';
import { isValidAppsScriptUrl } from '../utils/security';

export interface AppsScriptResponse<T = unknown> {
  ok: boolean;
  message?: string;
  error?: string;
  data?: T;
  syncedAt?: string;
}

export async function pingAppsScript(config: AppsScriptConfig): Promise<AppsScriptResponse> {
  if (!isValidAppsScriptUrl(config.webAppUrl)) {
    return {
      ok: false,
      error: 'URL Web App Google Apps Script tidak valid (harus https://script.google.com/...).',
    };
  }
  const url = `${config.webAppUrl.trim()}?action=ping`;
  const res = await fetch(url, { method: 'GET' });
  if (!res.ok) {
    return { ok: false, error: `HTTP ${res.status} saat menghubungi Google Apps Script.` };
  }
  return (await res.json()) as AppsScriptResponse;
}

export async function pushDatasetToAppsScript(
  config: AppsScriptConfig,
  dataset: WassaDataset,
): Promise<AppsScriptResponse> {
  if (!isValidAppsScriptUrl(config.webAppUrl)) {
    return {
      ok: false,
      error: 'URL Web App Google Apps Script belum diisi atau tidak valid.',
    };
  }

  // Gunakan text/plain agar browser tidak memblokir preflight CORS pada Google Apps Script Web App
  const res = await fetch(config.webAppUrl.trim(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'syncAll',
      apiKey: config.apiKey || '',
      dataset,
    }),
  });

  if (!res.ok) {
    return { ok: false, error: `HTTP ${res.status} saat mengirim data ke Google Sheets.` };
  }
  return (await res.json()) as AppsScriptResponse;
}

export async function pullDatasetFromAppsScript(
  config: AppsScriptConfig,
): Promise<AppsScriptResponse<Partial<WassaDataset>>> {
  if (!isValidAppsScriptUrl(config.webAppUrl)) {
    return {
      ok: false,
      error: 'URL Web App Google Apps Script belum diisi atau tidak valid.',
    };
  }

  const sep = config.webAppUrl.includes('?') ? '&' : '?';
  const query = new URLSearchParams({ action: 'pullAll' });
  if (config.apiKey) query.set('apiKey', config.apiKey);

  const res = await fetch(`${config.webAppUrl.trim()}${sep}${query.toString()}`, {
    method: 'GET',
  });

  if (!res.ok) {
    return { ok: false, error: `HTTP ${res.status} saat menarik data dari Google Sheets.` };
  }
  return (await res.json()) as AppsScriptResponse<Partial<WassaDataset>>;
}

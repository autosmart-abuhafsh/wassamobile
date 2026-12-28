import { useState } from 'react';
import {
  Check,
  CloudDownload,
  CloudUpload,
  Copy,
  Download,
  Link2,
  RefreshCw,
} from 'lucide-react';
import { useWassa } from '../../context/WassaContext';
import { CODE_GS_TEMPLATE, SETUP_GS_TEMPLATE } from '../../data/appsScriptTemplates';
import {
  pingAppsScript,
  pullDatasetFromAppsScript,
  pushDatasetToAppsScript,
} from '../../services/appsScriptClient';
import { isValidAppsScriptUrl } from '../../utils/security';

export function AdminAppsScriptPanel() {
  const { dataset, updateAppsScriptConfig, applyRemoteDataset, showToast } = useWassa();

  const initial = dataset.appsScript ?? {
    webAppUrl: '',
    apiKey: '',
    autoSyncOnSave: false,
    lastStatus: 'idle' as const,
    lastMessage: 'Belum terhubung ke Google Apps Script.',
  };

  const [webAppUrl, setWebAppUrl] = useState(initial.webAppUrl);
  const [apiKey, setApiKey] = useState(initial.apiKey);
  const [autoSyncOnSave, setAutoSyncOnSave] = useState(initial.autoSyncOnSave);
  const [activeFile, setActiveFile] = useState<'setup' | 'code'>('setup');
  const [copiedFile, setCopiedFile] = useState<'setup' | 'code' | null>(null);
  const [busy, setBusy] = useState<'ping' | 'push' | 'pull' | null>(null);

  const saveConfig = () => {
    const trimmedUrl = webAppUrl.trim();
    if (trimmedUrl && !isValidAppsScriptUrl(trimmedUrl)) {
      showToast('URL Web App harus diawali https://script.google.com/...', 'warning');
      return null;
    }
    const next = {
      ...initial,
      webAppUrl: trimmedUrl,
      apiKey: apiKey.trim(),
      autoSyncOnSave,
    };
    updateAppsScriptConfig(next);
    showToast('Konfigurasi Google Apps Script disimpan.', 'success');
    return next;
  };

  const handlePing = async () => {
    const cfg = saveConfig();
    if (!cfg || !cfg.webAppUrl) return;
    setBusy('ping');
    try {
      const res = await pingAppsScript(cfg);
      if (res.ok) {
        updateAppsScriptConfig({
          ...cfg,
          lastStatus: 'connected',
          lastSyncedAt: new Date().toISOString(),
          lastMessage: 'Koneksi berhasil ke Google Apps Script Web App.',
        });
        showToast('Koneksi Apps Script berhasil!', 'success');
      } else {
        updateAppsScriptConfig({
          ...cfg,
          lastStatus: 'error',
          lastMessage: res.error ?? 'Koneksi gagal.',
        });
        showToast(res.error ?? 'Gagal terhubung ke Apps Script.', 'warning');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi server Apps Script.';
      updateAppsScriptConfig({ ...cfg, lastStatus: 'error', lastMessage: msg });
      showToast(msg, 'warning');
    } finally {
      setBusy(null);
    }
  };

  const handlePush = async () => {
    const cfg = saveConfig();
    if (!cfg || !cfg.webAppUrl) return;
    setBusy('push');
    try {
      const res = await pushDatasetToAppsScript(cfg, dataset);
      if (res.ok) {
        updateAppsScriptConfig({
          ...cfg,
          lastStatus: 'connected',
          lastSyncedAt: res.syncedAt ?? new Date().toISOString(),
          lastMessage: res.message ?? 'Data berhasil dikirim ke Google Sheets.',
        });
        showToast('Seluruh data berhasil dikirim ke Google Sheets.', 'success');
      } else {
        updateAppsScriptConfig({
          ...cfg,
          lastStatus: 'error',
          lastMessage: res.error ?? 'Sinkronisasi kirim gagal.',
        });
        showToast(res.error ?? 'Gagal mengirim data ke Google Sheets.', 'warning');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat mengirim data.';
      updateAppsScriptConfig({ ...cfg, lastStatus: 'error', lastMessage: msg });
      showToast(msg, 'warning');
    } finally {
      setBusy(null);
    }
  };

  const handlePull = async () => {
    const cfg = saveConfig();
    if (!cfg || !cfg.webAppUrl) return;
    setBusy('pull');
    try {
      const res = await pullDatasetFromAppsScript(cfg);
      if (res.ok && res.data) {
        applyRemoteDataset(res.data);
        updateAppsScriptConfig({
          ...cfg,
          lastStatus: 'connected',
          lastSyncedAt: res.syncedAt ?? new Date().toISOString(),
          lastMessage: 'Data terbaru berhasil ditarik dari Google Sheets.',
        });
        showToast('Data berhasil ditarik dari Google Sheets.', 'success');
      } else {
        updateAppsScriptConfig({
          ...cfg,
          lastStatus: 'error',
          lastMessage: res.error ?? 'Gagal menarik data.',
        });
        showToast(res.error ?? 'Gagal menarik data dari Google Sheets.', 'warning');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat menarik data.';
      updateAppsScriptConfig({ ...cfg, lastStatus: 'error', lastMessage: msg });
      showToast(msg, 'warning');
    } finally {
      setBusy(null);
    }
  };

  const handleCopy = async (which: 'setup' | 'code') => {
    const content = which === 'setup' ? SETUP_GS_TEMPLATE : CODE_GS_TEMPLATE;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedFile(which);
      showToast(`Kode ${which === 'setup' ? 'Setup.gs' : 'Code.gs'} disalin ke clipboard.`, 'success');
      window.setTimeout(() => setCopiedFile(null), 2000);
    } catch {
      showToast('Gagal menyalin otomatis. Silakan blok dan salin manual.', 'warning');
    }
  };

  const handleDownload = (which: 'setup' | 'code') => {
    const content = which === 'setup' ? SETUP_GS_TEMPLATE : CODE_GS_TEMPLATE;
    const filename = which === 'setup' ? 'Setup.gs' : 'Code.gs';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`File ${filename} berhasil diunduh.`, 'success');
  };

  const currentCode = activeFile === 'setup' ? SETUP_GS_TEMPLATE : CODE_GS_TEMPLATE;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#171717] dark:text-white">
          Server & Database Google Apps Script
        </h2>
        <p className="mt-1 text-sm text-[#666666] dark:text-[#B5B5AE]">
          Hubungkan WASSA ke Google Sheets menggunakan 2 file skrip: <code className="font-mono">Setup.gs</code> dan{' '}
          <code className="font-mono">Code.gs</code>.
        </p>
      </div>

      {/* Form Konfigurasi Web App */}
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2C2C2C] dark:bg-[#171717]">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label
              htmlFor="gas-url"
              className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]"
            >
              URL Web App Google Apps Script (berakhiran /exec)
            </label>
            <input
              id="gas-url"
              type="url"
              value={webAppUrl}
              onChange={(e) => setWebAppUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 font-mono text-xs text-[#171717] focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="gas-key"
              className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]"
            >
              API Key Server (opsional — sesuai ScriptProperties WASSA_API_KEY)
            </label>
            <input
              id="gas-key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Kosongkan jika belum diatur di ScriptProperties"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 font-mono text-xs text-[#171717] focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#171717] dark:text-[#E5E5DF]">
              <input
                type="checkbox"
                checked={autoSyncOnSave}
                onChange={(e) => setAutoSyncOnSave(e.target.checked)}
                className="h-4 w-4 accent-[#F5C400]"
              />
              <span>Tandai siap sinkron otomatis saat rilis produksi</span>
            </label>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={saveConfig}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#171717] px-4 text-xs font-semibold text-white hover:bg-[#2a2a2a] dark:bg-[#F5C400] dark:text-[#171717] dark:hover:bg-[#dfb200]"
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Simpan Konfigurasi</span>
          </button>

          <button
            type="button"
            disabled={busy !== null}
            onClick={handlePing}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#171717] hover:border-[#171717] disabled:opacity-50 dark:border-[#333333] dark:bg-[#222222] dark:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy === 'ping' ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Uji Koneksi</span>
          </button>

          <button
            type="button"
            disabled={busy !== null}
            onClick={handlePush}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5C400] px-4 text-xs font-semibold text-[#171717] hover:bg-[#dfb200] disabled:opacity-50"
          >
            <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kirim Data ke Sheets</span>
          </button>

          <button
            type="button"
            disabled={busy !== null}
            onClick={handlePull}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#171717] px-4 text-xs font-semibold text-[#171717] hover:bg-[#171717] hover:text-white disabled:opacity-50 dark:border-[#F5C400] dark:text-[#F5C400] dark:hover:bg-[#F5C400] dark:hover:text-[#171717]"
          >
            <CloudDownload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tarik Data dari Sheets</span>
          </button>
        </div>

        <p className="mt-4 text-xs text-[#666666] dark:text-[#B5B5AE]">
          Status:{' '}
          <strong className="text-[#171717] dark:text-white">
            {dataset.appsScript?.lastStatus === 'connected'
              ? 'Terhubung'
              : dataset.appsScript?.lastStatus === 'error'
                ? 'Gagal terhubung'
                : 'Belum terhubung'}
          </strong>{' '}
          · {dataset.appsScript?.lastMessage ?? 'Masukkan URL Web App setelah deploy Code.gs.'}
        </p>
      </div>

      {/* Panduan Deploy Singkat */}
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2C2C2C] dark:bg-[#171717]">
        <h3 className="font-display text-sm font-bold text-[#171717] dark:text-white">
          Langkah Pemasangan di Google Sheets
        </h3>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-[#555555] dark:text-[#C8C8C4]">
          <li>Buat Google Spreadsheet baru lalu buka <strong>Extensions → Apps Script</strong>.</li>
          <li>Buat 2 file skrip bernama <strong>Setup.gs</strong> dan <strong>Code.gs</strong>, lalu tempel kode di bawah.</li>
          <li>Jalankan fungsi <code>setupWassaDatabase()</code> di file <strong>Setup.gs</strong> satu kali untuk membuat semua sheet otomatis.</li>
          <li>(Opsional) Jalankan <code>setWassaApiKey(&quot;kunci-rahasia&quot;)</code> untuk mengamankan endpoint sinkronisasi.</li>
          <li>Klik <strong>Deploy → New deployment → Web app</strong> (Execute as: <em>Me</em>, Who has access: <em>Anyone</em>).</li>
          <li>Salin URL <code>/exec</code> yang dihasilkan ke kolom di atas, lalu tekan <strong>Uji Koneksi</strong> dan <strong>Kirim Data ke Sheets</strong>.</li>
        </ol>
      </div>

      {/* Viewer 2 File: Setup.gs & Code.gs */}
      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#111111] text-white dark:border-[#2C2C2C]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
          <div className="inline-flex rounded-lg bg-white/10 p-1">
            <button
              type="button"
              onClick={() => setActiveFile('setup')}
              className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                activeFile === 'setup'
                  ? 'bg-[#F5C400] text-[#171717]'
                  : 'text-[#D6D6CE] hover:text-white'
              }`}
            >
              Setup.gs
            </button>
            <button
              type="button"
              onClick={() => setActiveFile('code')}
              className={`rounded-md px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                activeFile === 'code'
                  ? 'bg-[#F5C400] text-[#171717]'
                  : 'text-[#D6D6CE] hover:text-white'
              }`}
            >
              Code.gs
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(activeFile)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#F5C400] hover:text-[#F5C400]"
            >
              {copiedFile === activeFile ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#F5C400]" aria-hidden="true" />
                  <span>Disalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Salin {activeFile === 'setup' ? 'Setup.gs' : 'Code.gs'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleDownload(activeFile)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5C400] px-3 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#dfb200]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unduh</span>
            </button>
          </div>
        </div>

        <pre className="max-h-[420px] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-[#E5E5DF]">
          <code>{currentCode}</code>
        </pre>
      </div>
    </div>
  );
}

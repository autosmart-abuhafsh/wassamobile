import React, { useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { useWassa } from '../../context/WassaContext';
import { sanitizeWhatsAppNumber } from '../../utils/whatsapp';
import { sha256Hex } from '../../utils/security';

export function AdminWebsiteSettingsPanel() {
  const { dataset, updateSettings, showToast } = useWassa();
  const [form, setForm] = useState(dataset.settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...form,
      officialWhatsapp: sanitizeWhatsAppNumber(form.officialWhatsapp),
    });
    showToast('Pengaturan website berhasil disimpan (Mode Demo).', 'success');
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 rounded-xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2C2C2C] dark:bg-[#171717]">
      <div>
        <h2 className="font-display text-xl font-bold text-[#171717] dark:text-white">Pengaturan Website</h2>
        <p className="text-sm text-[#666666] dark:text-[#B5B5AE]">
          Konfigurasi identitas WASSA, kontak WhatsApp resmi, teks hero, dan catatan kaki.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="ws-name" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
            Nama Aplikasi
          </label>
          <input
            id="ws-name"
            value={form.appName}
            onChange={(e) => setForm({ ...form, appName: e.target.value })}
            className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
          />
        </div>

        <div>
          <label htmlFor="ws-wa" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
            WhatsApp Resmi WASSA (Internasional)
          </label>
          <input
            id="ws-wa"
            value={form.officialWhatsapp}
            onChange={(e) => setForm({ ...form, officialWhatsapp: e.target.value })}
            placeholder="62812..."
            className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 font-mono text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
          />
        </div>

        <div>
          <label htmlFor="ws-email" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
            Email Kontak
          </label>
          <input
            id="ws-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
          />
        </div>

        <div>
          <label htmlFor="ws-ig" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
            Instagram
          </label>
          <input
            id="ws-ig"
            value={form.instagram}
            onChange={(e) => setForm({ ...form, instagram: e.target.value })}
            className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="ws-hero-title" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
            Headline Hero Homepage
          </label>
          <input
            id="ws-hero-title"
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="ws-hero-sub" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
            Subheadline Hero Homepage
          </label>
          <textarea
            id="ws-hero-sub"
            rows={2}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-transparent p-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="ws-footer" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
            Informasi Footer
          </label>
          <input
            id="ws-footer"
            value={form.footerNote}
            onChange={(e) => setForm({ ...form, footerNote: e.target.value })}
            className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#171717] dark:text-[#EAEAE4]">
            <input
              type="checkbox"
              checked={form.officialWhatsappIsDemo}
              onChange={(e) => setForm({ ...form, officialWhatsappIsDemo: e.target.checked })}
              className="h-4 w-4 accent-[#171717] dark:accent-[#F5C400]"
            />
            <span>Tandai nomor WhatsApp resmi sebagai nomor DEMO</span>
          </label>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="rounded-lg bg-[#F5C400] px-6 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#dfb200]"
        >
          Simpan Pengaturan Website
        </button>
      </div>
    </form>
  );
}

export function AdminAccountPanel({ onLogout }: { onLogout: () => void }) {
  const {
    dataset,
    updateAdminProfile,
    exportDatasetJson,
    importDatasetJson,
    resetDemoData,
    showToast,
  } = useWassa();

  const [username, setUsername] = useState(dataset.admin.username || 'adminwassa');
  const [name, setName] = useState(dataset.admin.name);
  const [email, setEmail] = useState(dataset.admin.email);
  const [newPassword, setNewPassword] = useState('');
  const [newMfaPassword, setNewMfaPassword] = useState('');
  const [newPin, setNewPin] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const patch: {
      username?: string;
      name?: string;
      email?: string;
      passwordHash?: string;
      mfaPasswordHash?: string;
      pinHash?: string;
    } = {
      username: username.trim().toLowerCase(),
      name: name.trim(),
      email: email.trim(),
    };
    if (newPassword.trim()) {
      if (newPassword.trim().length < 6) {
        showToast('Password baru minimal 6 karakter.', 'warning');
        return;
      }
      patch.passwordHash = await sha256Hex(newPassword.trim());
    }
    if (newMfaPassword.trim()) {
      if (newMfaPassword.trim().length < 6) {
        showToast('Password MFA minimal 6 karakter.', 'warning');
        return;
      }
      patch.mfaPasswordHash = await sha256Hex(newMfaPassword.trim());
    }
    if (newPin.trim()) {
      if (!/^\d{6}$/.test(newPin.trim())) {
        showToast('Kode PIN harus tepat 6 digit angka.', 'warning');
        return;
      }
      patch.pinHash = await sha256Hex(newPin.trim());
    }
    updateAdminProfile(patch);
    setNewPassword('');
    setNewMfaPassword('');
    setNewPin('');
    showToast('Profil & keamanan admin diperbarui (hash SHA-256).', 'success');
  };

  const handleExport = () => {
    const json = exportDatasetJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wassa-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Cadangan JSON berhasil diunduh.', 'success');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (typeof reader.result === 'string') {
          importDatasetJson(reader.result);
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal membaca file JSON.', 'warning');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSaveProfile}
        className="space-y-4 rounded-xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2C2C2C] dark:bg-[#171717]"
      >
        <h2 className="font-display text-xl font-bold text-[#171717] dark:text-white">
          Pengaturan Akun & Keamanan MFA
        </h2>
        <p className="text-xs leading-relaxed text-[#666666] dark:text-[#B5B5AE]">
          Kredensial disimpan dalam bentuk hash SHA-256 pada browser (Mode Demo). Untuk keamanan produksi, gunakan autentikasi server / Google Apps Script.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="adm-username" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
              ID Login Admin
            </label>
            <input
              id="adm-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 font-mono text-sm dark:border-[#333333] dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="adm-name" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
              Nama Admin
            </label>
            <input
              id="adm-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm dark:border-[#333333] dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="adm-email" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
              Email Admin
            </label>
            <input
              id="adm-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm dark:border-[#333333] dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="adm-pass" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
              Ubah Password Login (opsional)
            </label>
            <input
              id="adm-pass"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Kosongkan jika tidak diganti"
              className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm dark:border-[#333333] dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="adm-mfa" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
              Ubah Password MFA (opsional)
            </label>
            <input
              id="adm-mfa"
              type="password"
              value={newMfaPassword}
              onChange={(e) => setNewMfaPassword(e.target.value)}
              placeholder="Kosongkan jika tidak diganti"
              className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 font-mono text-sm dark:border-[#333333] dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="adm-pin" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
              Ubah Kode PIN 6 Digit (opsional)
            </label>
            <input
              id="adm-pin"
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              placeholder="6 digit angka"
              className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 font-mono text-sm dark:border-[#333333] dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg border border-[#EAEAEA] px-4 py-2 text-sm font-semibold text-[#171717] hover:bg-[#F8F8F5] dark:border-[#333333] dark:text-white dark:hover:bg-[#222222]"
          >
            Logout
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#171717] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2a2a2a] dark:bg-[#F5C400] dark:text-[#171717]"
          >
            Simpan Keamanan Admin
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2C2C2C] dark:bg-[#171717]">
        <h3 className="font-display text-base font-bold text-[#171717] dark:text-white">
          Cadangan & Data Demo Lokal
        </h3>
        <p className="mt-1 text-sm text-[#666666] dark:text-[#B5B5AE]">
          Gunakan fitur ini untuk memindahkan data ke database/Google Sheets atau mereset katalog demo.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#171717] px-4 py-2 text-xs font-semibold text-[#171717] hover:bg-[#171717] hover:text-white dark:border-[#F5C400] dark:text-[#F5C400] dark:hover:bg-[#F5C400] dark:hover:text-[#171717]"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ekspor JSON</span>
          </button>

          <label className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-[#F8F8F5] px-4 py-2 text-xs font-semibold text-[#171717] hover:bg-[#EAEAE4] dark:border-[#333333] dark:bg-[#222222] dark:text-white">
            <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Impor JSON</span>
            <input type="file" accept="application/json" onChange={handleImport} className="sr-only" />
          </label>

          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] px-4 py-2 text-xs font-semibold text-[#A12020] hover:bg-[#FDF2F2] dark:border-[#4A2020] dark:text-[#FCA5A5] dark:hover:bg-[#2A1515]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Reset Data Demo</span>
          </button>
        </div>
      </div>
    </div>
  );
}

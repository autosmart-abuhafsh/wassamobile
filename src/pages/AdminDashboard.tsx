import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Database,
  FolderTree,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Moon,
  Package,
  Settings,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import { useTheme } from '../context/ThemeContext';
import { WASSA_ASSETS } from '../data/assets';
import { sha256Hex } from '../utils/security';
import { AdminProductsPanel, AdminServicesPanel } from './admin/AdminProductsServices';
import { AdminCategoriesPanel, AdminPartnersPanel } from './admin/AdminPartnersCategories';
import { AdminAccountPanel, AdminWebsiteSettingsPanel } from './admin/AdminSettingsPanel';
import { AdminAppsScriptPanel } from './admin/AdminAppsScriptPanel';

type AdminTab =
  | 'overview'
  | 'products'
  | 'services'
  | 'partners'
  | 'categories'
  | 'apps-script'
  | 'website'
  | 'admin';

const MENU_ITEMS: { id: AdminTab; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'products', label: 'Produk', Icon: Package },
  { id: 'services', label: 'Jasa', Icon: Briefcase },
  { id: 'partners', label: 'Mitra', Icon: Users },
  { id: 'categories', label: 'Kategori', Icon: FolderTree },
  { id: 'apps-script', label: 'Apps Script', Icon: Database },
  { id: 'website', label: 'Website', Icon: Settings },
  { id: 'admin', label: 'Akun Admin', Icon: ShieldCheck },
];

const SESSION_KEY = 'wassa_admin_session_v2';

export function AdminDashboard() {
  const { dataset, navigate, showToast, isDemoMode } = useWassa();
  const { isDark, toggleTheme } = useTheme();
  const [authenticated, setAuthenticated] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(SESSION_KEY) === 'verified';
  });

  // 2-step login state: Step 1 (ID + Password) -> Step 2 (MFA Security Password + PIN)
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mfaPassword, setMfaPassword] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [tab, setTab] = useState<AdminTab>('overview');

  const handleStepOne = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const cleanId = username.trim().toLowerCase();
    const hashed = await sha256Hex(password.trim());

    const matchesId =
      cleanId === (dataset.admin.username || '').toLowerCase() ||
      cleanId === dataset.admin.email.toLowerCase();

    if (matchesId && hashed === dataset.admin.passwordHash) {
      setStep(2);
      setPassword('');
    } else {
      setLoginError('ID Login atau password tidak sesuai.');
    }
  };

  const handleStepTwo = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const [mfaHash, pinHash] = await Promise.all([
      sha256Hex(mfaPassword.trim()),
      sha256Hex(pinCode.trim()),
    ]);

    if (mfaHash === dataset.admin.mfaPasswordHash && pinHash === dataset.admin.pinHash) {
      window.sessionStorage.setItem(SESSION_KEY, 'verified');
      setAuthenticated(true);
      setMfaPassword('');
      setPinCode('');
      setStep(1);
      showToast('Verifikasi MFA & PIN berhasil. Selamat datang di Dashboard WASSA.', 'success');
    } else {
      setLoginError('Password MFA atau kode PIN keamanan tidak sesuai.');
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(SESSION_KEY);
    setAuthenticated(false);
    setStep(1);
    setUsername('');
    setPassword('');
    setMfaPassword('');
    setPinCode('');
    showToast('Sesi admin telah diakhiri.', 'neutral');
  };

  if (!authenticated) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8F8F5] px-4 py-12 dark:bg-[#0E0E0E]">
        <div aria-hidden="true" className="wassa-ambient-smoke pointer-events-none fixed inset-0" />

        <div className="relative w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-7 shadow-sm sm:p-8 dark:border-[#2C2C2C] dark:bg-[#171717]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F5C400]">
                <img
                  src={WASSA_ASSETS.logo}
                  alt="Logo WASSA"
                  className="h-full w-full scale-[1.15] object-cover"
                />
              </span>
              <div>
                <h1 className="font-display text-xl font-bold text-[#171717] dark:text-white">
                  Admin WASSA
                </h1>
                <p className="text-xs text-[#666666] dark:text-[#B5B5AE]">
                  {step === 1 ? 'Langkah 1/2 · Login Admin' : 'Langkah 2/2 · MFA & Kode PIN'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#171717] dark:border-[#333333] dark:text-[#F5C400]"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-5 flex items-center gap-2">
            <span className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-[#F5C400]' : 'bg-[#EAEAEA] dark:bg-[#333333]'}`} />
            <span className={`h-1.5 flex-1 rounded-full ${step === 2 ? 'bg-[#F5C400]' : 'bg-[#EAEAEA] dark:bg-[#333333]'}`} />
          </div>

          {step === 1 ? (
            <form onSubmit={handleStepOne} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-id" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                  ID Login
                </label>
                <input
                  id="login-id"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan ID login admin"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3.5 text-sm text-[#171717] focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
                />
              </div>

              <div>
                <label htmlFor="login-pass" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                  Password
                </label>
                <input
                  id="login-pass"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password admin"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3.5 text-sm text-[#171717] focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
                />
              </div>

              {loginError && (
                <p className="rounded-lg bg-[#FDF2F2] px-3 py-2 text-xs font-medium text-[#A12020] dark:bg-[#3A1616] dark:text-[#FCA5A5]" role="alert">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#F5C400] text-sm font-semibold text-[#171717] hover:bg-[#dfb200]"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Lanjut ke Verifikasi MFA</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleStepTwo} className="mt-6 space-y-4">
              <div>
                <label htmlFor="mfa-pass" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                  MFA Security Password
                </label>
                <input
                  id="mfa-pass"
                  type="password"
                  inputMode="numeric"
                  required
                  value={mfaPassword}
                  onChange={(e) => setMfaPassword(e.target.value)}
                  placeholder="Masukkan password MFA"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3.5 font-mono text-sm tracking-widest text-[#171717] focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
                />
              </div>

              <div>
                <label htmlFor="mfa-pin" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                  Kode PIN Keamanan
                </label>
                <input
                  id="mfa-pin"
                  type="password"
                  inputMode="numeric"
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="Masukkan 6 digit kode PIN"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3.5 font-mono text-sm tracking-widest text-[#171717] focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
                />
              </div>

              {loginError && (
                <p className="rounded-lg bg-[#FDF2F2] px-3 py-2 text-xs font-medium text-[#A12020] dark:bg-[#3A1616] dark:text-[#FCA5A5]" role="alert">
                  {loginError}
                </p>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setLoginError('');
                  }}
                  className="h-11 rounded-lg border border-[#EAEAEA] px-4 text-xs font-semibold text-[#171717] dark:border-[#333333] dark:text-white"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#F5C400] text-sm font-semibold text-[#171717] hover:bg-[#dfb200]"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>Verifikasi & Masuk</span>
                </button>
              </div>
            </form>
          )}

          <p className="mt-5 rounded-lg bg-[#F8F8F5] px-3 py-2.5 text-[11px] leading-relaxed text-[#666666] dark:bg-[#222222] dark:text-[#B5B5AE]">
            Verifikasi ini berjalan lokal dengan hash SHA-256 (Mode Demo). Untuk keamanan produksi penuh, pindahkan verifikasi login ke server / Apps Script.
          </p>

          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 text-xs font-medium text-[#666666] hover:text-[#171717] dark:text-[#B5B5AE] dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    );
  }

  const kpis = [
    { label: 'Total Produk', value: dataset.products.length, Icon: Package },
    { label: 'Total Jasa', value: dataset.services.length, Icon: Briefcase },
    { label: 'Total Mitra', value: dataset.partners.length, Icon: Users },
    { label: 'Total Kategori', value: dataset.categories.length, Icon: FolderTree },
    { label: 'Klik WhatsApp', value: dataset.whatsappClicks.length, Icon: MessageCircle },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F5] pb-12 lg:flex lg:pb-0 dark:bg-[#0E0E0E]">
      {/* Sidebar Hitam (Sticky top bar on mobile) */}
      <aside className="sticky top-0 z-30 flex flex-col bg-[#171717] text-white lg:static lg:w-64 lg:shrink-0 dark:border-b dark:border-[#262626] lg:dark:border-r lg:dark:border-b-0 dark:bg-[#101010]">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3 lg:px-5 lg:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F5C400]">
              <img
                src={WASSA_ASSETS.logo}
                alt="Logo WASSA"
                className="h-full w-full scale-[1.15] object-cover"
              />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-white">WASSA Admin</p>
              <p className="truncate text-[11px] text-[#F5C400]">
                {isDemoMode ? 'Mode Demo Lokal' : 'Apps Script Aktif'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              aria-label="Kembali ke Situs"
              title="Kembali ke Situs"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#E5E5DF] hover:bg-white/10 lg:hidden"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout Admin"
              title="Logout"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#E5E5DF] hover:bg-white/10 lg:hidden"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#F5C400] hover:bg-white/10 lg:h-8 lg:w-8"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <nav
          aria-label="Menu Admin"
          className="no-scrollbar flex gap-1 overflow-x-auto px-3 py-2.5 lg:flex-1 lg:flex-col lg:overflow-visible lg:py-3"
        >
          {MENU_ITEMS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex min-h-[38px] shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold whitespace-nowrap transition-colors lg:gap-2.5 lg:px-3.5 lg:py-2.5 ${
                  active
                    ? 'bg-[#F5C400] text-[#171717]'
                    : 'text-[#D0D0CA] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden space-y-2 border-t border-white/10 p-4 lg:block">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="flex w-full items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-[#E5E5DF] hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Situs</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#C8C8C4] hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-[1080px]">
          <div className="mb-5 flex flex-col justify-between gap-2 rounded-xl border border-[#EAEAEA] bg-white px-4 py-3 text-xs text-[#555555] sm:mb-6 sm:flex-row sm:items-center dark:border-[#2C2C2C] dark:bg-[#171717] dark:text-[#C8C8C4]">
            <p className="leading-relaxed">
              <strong className="text-[#171717] dark:text-white">
                {isDemoMode ? 'Mode Demo Lokal:' : 'Terhubung Google Sheets:'}
              </strong>{' '}
              {isDemoMode
                ? 'Atur integrasi Google Apps Script (Setup.gs & Code.gs) di menu Apps Script untuk sinkronisasi permanen.'
                : `Sinkronisasi terakhir ${dataset.appsScript?.lastSyncedAt ? new Date(dataset.appsScript.lastSyncedAt).toLocaleString('id-ID') : '-'}.`}
            </p>
            <button
              type="button"
              onClick={() => setTab('apps-script')}
              className="w-fit shrink-0 font-semibold text-[#171717] underline hover:text-[#8B6F00] dark:text-[#F5C400]"
            >
              Buka Apps Script
            </button>
          </div>

          {tab === 'overview' && (
            <div className="space-y-6 sm:space-y-8">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-white">
                  Overview Dashboard
                </h1>
                <p className="mt-1 text-sm text-[#666666] dark:text-[#B5B5AE]">
                  Ringkasan katalog produk, direktori jasa, mitra, dan aktivitas klik WhatsApp.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                {kpis.map(({ label, value, Icon }, idx) => (
                  <div
                    key={label}
                    className={`rounded-xl border border-[#EAEAEA] bg-white p-4 sm:p-5 dark:border-[#2C2C2C] dark:bg-[#171717] ${
                      idx === kpis.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[#666666] dark:text-[#B5B5AE]">
                      <span className="text-xs font-medium">{label}</span>
                      <Icon className="h-4 w-4 shrink-0 text-[#171717] dark:text-[#F5C400]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 font-display text-2xl font-bold text-[#171717] tabular-nums sm:mt-3 sm:text-3xl dark:text-white">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-[#EAEAEA] bg-white p-5 dark:border-[#2C2C2C] dark:bg-[#171717]">
                  <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
                    Produk Terbaru
                  </h2>
                  <ul className="mt-3 divide-y divide-[#EAEAEA] dark:divide-[#262626]">
                    {dataset.products.slice(0, 5).map((p) => (
                      <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                        <span className="truncate font-medium text-[#171717] dark:text-[#F5F5F2]">
                          {p.name}
                        </span>
                        <span className="ml-3 shrink-0 font-mono text-xs text-[#666666] dark:text-[#A8A8A0]">
                          {p.createdAt}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#EAEAEA] bg-white p-5 dark:border-[#2C2C2C] dark:bg-[#171717]">
                  <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
                    Mitra Terbaru
                  </h2>
                  <ul className="mt-3 divide-y divide-[#EAEAEA] dark:divide-[#262626]">
                    {dataset.partners.slice(0, 5).map((pt) => (
                      <li key={pt.id} className="flex items-center justify-between py-2.5 text-sm">
                        <span className="truncate font-medium text-[#171717] dark:text-[#F5F5F2]">
                          {pt.businessName}
                        </span>
                        <span className="ml-3 shrink-0 text-xs text-[#666666] dark:text-[#A8A8A0]">
                          {pt.isVerified ? 'Terverifikasi' : 'Belum Verifikasi'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-[#EAEAEA] bg-white p-5 dark:border-[#2C2C2C] dark:bg-[#171717]">
                <h2 className="font-display text-base font-bold text-[#171717] dark:text-white">
                  Riwayat Klik WhatsApp Terbaru
                </h2>
                {dataset.whatsappClicks.length === 0 ? (
                  <p className="mt-3 text-sm text-[#666666] dark:text-[#B5B5AE]">
                    Belum ada klik WhatsApp tercatat.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#EAEAEA] dark:divide-[#262626]">
                    {dataset.whatsappClicks.slice(0, 8).map((log) => (
                      <li
                        key={log.id}
                        className="flex flex-col justify-between gap-1 py-2.5 text-sm sm:flex-row sm:items-center"
                      >
                        <div>
                          <span className="font-medium text-[#171717] dark:text-[#F5F5F2]">
                            {log.entityName}
                          </span>
                          <span className="ml-2 text-xs text-[#666666] dark:text-[#B5B5AE]">
                            {log.usedFallbackOfficial
                              ? '· via WA Resmi WASSA'
                              : log.partnerName
                                ? `· ${log.partnerName}`
                                : ''}
                          </span>
                        </div>
                        <span className="font-mono text-xs text-[#777777] tabular-nums dark:text-[#A8A8A0]">
                          {new Date(log.clickedAt).toLocaleString('id-ID')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === 'products' && <AdminProductsPanel />}
          {tab === 'services' && <AdminServicesPanel />}
          {tab === 'partners' && <AdminPartnersPanel />}
          {tab === 'categories' && <AdminCategoriesPanel />}
          {tab === 'apps-script' && <AdminAppsScriptPanel />}
          {tab === 'website' && <AdminWebsiteSettingsPanel />}
          {tab === 'admin' && <AdminAccountPanel onLogout={handleLogout} />}
        </div>
      </div>
    </div>
  );
}

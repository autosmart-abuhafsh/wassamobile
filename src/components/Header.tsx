import { useState } from 'react';
import { Menu, MessageCircle, Moon, Sun, X } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import { useTheme } from '../context/ThemeContext';
import { WASSA_ASSETS } from '../data/assets';
import { buildGeneralMessage, resolveWhatsAppLink } from '../utils/whatsapp';
import type { AppRoute } from '../types/wassa';

const NAV_ITEMS: { label: string; route: AppRoute; matchPages: AppRoute['page'][] }[] = [
  { label: 'Beranda', route: { page: 'home' }, matchPages: ['home'] },
  { label: 'Kategori', route: { page: 'catalog' }, matchPages: ['catalog', 'product', 'service'] },
  { label: 'Makkah', route: { page: 'makkah' }, matchPages: ['makkah'] },
  { label: 'Madinah', route: { page: 'madinah' }, matchPages: ['madinah'] },
  { label: 'Tentang', route: { page: 'about' }, matchPages: ['about'] },
];

export function Header() {
  const { dataset, route, navigate, recordWhatsAppClick, showToast } = useWassa();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const wa = resolveWhatsAppLink({
    officialWhatsapp: dataset.settings.officialWhatsapp,
    message: buildGeneralMessage(),
  });

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    navigate(target);
  };

  const handleContact = () => {
    recordWhatsAppClick({
      entityType: 'general',
      entityId: 'header-cta',
      entityName: 'Tombol Hubungi Kami Header',
      usedFallbackOfficial: true,
    });
    if (dataset.settings.officialWhatsappIsDemo) {
      showToast('Kontak resmi WASSA masih mode DEMO. Ubah nomor di menu Admin.', 'neutral');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAEAEA] bg-white/95 backdrop-blur-md transition-colors dark:border-[#262626] dark:bg-[#121212]/95">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 md:h-16 lg:px-8">
        {/* Zone 1: Brand wordmark + logo */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717] dark:focus-visible:outline-[#F5C400]"
          aria-label="WASSA - Kembali ke Beranda"
        >
          <img
            src={WASSA_ASSETS.logo}
            alt="Logo WASSA"
            className="h-9 w-9 rounded-full object-cover"
          />
          <span className="font-display text-lg font-extrabold tracking-tight text-[#171717] dark:text-white">
            WASSA
          </span>
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = item.matchPages.includes(route.page);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717] dark:focus-visible:outline-[#F5C400] ${
                  active
                    ? 'text-[#171717] dark:text-white'
                    : 'text-[#666666] hover:text-[#171717] dark:text-[#A8A8A0] dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-[21px] left-0 h-[2px] bg-[#F5C400]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary action + theme toggle + mobile menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
            title={isDark ? 'Light Mode' : 'Dark Mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#171717] transition-colors hover:border-[#171717] dark:border-[#333333] dark:text-[#F5C400] dark:hover:border-[#F5C400]"
          >
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          {wa.isAvailable && wa.url ? (
            <a
              href={wa.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleContact}
              className="hidden items-center gap-2 rounded-lg bg-[#171717] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] sm:inline-flex dark:bg-[#F5C400] dark:text-[#171717] dark:hover:bg-[#dfb200]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#F5C400] dark:text-[#171717]" aria-hidden="true" />
              <span>Hubungi Kami</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => handleNav({ page: 'about' })}
              className="hidden rounded-lg bg-[#171717] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 sm:inline-flex dark:bg-[#F5C400] dark:text-[#171717]"
            >
              Hubungi Kami
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#171717] md:hidden dark:border-[#333333] dark:text-white"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="border-t border-[#EAEAEA] bg-white px-4 py-4 md:hidden dark:border-[#262626] dark:bg-[#141414]">
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = item.matchPages.includes(route.page);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`flex items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-medium ${
                    active
                      ? 'bg-[#171717] text-white dark:bg-[#F5C400] dark:text-[#171717]'
                      : 'text-[#171717] hover:bg-[#F8F8F5] dark:text-[#E5E5DF] dark:hover:bg-[#222222]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="text-xs text-[#F5C400] dark:text-[#171717]">Aktif</span>}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav({ page: 'admin' })}
              className="flex items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-medium text-[#666666] hover:bg-[#F8F8F5] dark:text-[#B5B5AE] dark:hover:bg-[#222222]"
            >
              <span>Dashboard Admin</span>
            </button>
          </nav>

          {wa.isAvailable && wa.url && (
            <a
              href={wa.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setMobileOpen(false);
                handleContact();
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#F5C400] px-4 py-3 text-sm font-semibold text-[#171717]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Hubungi Kami via WhatsApp</span>
            </a>
          )}
        </div>
      )}
    </header>
  );
}

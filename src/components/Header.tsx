import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, MessageCircle, Moon, Sun, X } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import { useTheme } from '../context/ThemeContext';
import { WASSA_ASSETS } from '../data/assets';
import { CategoryIcon } from './CategoryIcon';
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
  const { dataset, route, navigate, goToCatalog, recordWhatsAppClick, showToast } = useWassa();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const catMenuRef = useRef<HTMLDivElement>(null);

  const sortedCategories = useMemo(
    () => [...dataset.categories].sort((a, b) => a.order - b.order),
    [dataset.categories],
  );

  useEffect(() => {
    if (!catMenuOpen) return;
    const handlePointer = (e: MouseEvent) => {
      if (catMenuRef.current && !catMenuRef.current.contains(e.target as Node)) {
        setCatMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCatMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [catMenuOpen]);

  const wa = resolveWhatsAppLink({
    officialWhatsapp: dataset.settings.officialWhatsapp,
    message: buildGeneralMessage(),
  });

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    setCatMenuOpen(false);
    navigate(target);
  };

  const handleCategoryPick = (categoryId: string) => {
    setMobileOpen(false);
    setCatMenuOpen(false);
    setMobileCatsOpen(false);
    goToCatalog({ categoryId, subcategory: 'semua' });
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
      <div className="relative mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 md:h-16 lg:px-8">
        {/* Zone 1: Brand wordmark + logo */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717] dark:focus-visible:outline-[#F5C400]"
          aria-label="WASSA - Kembali ke Beranda"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F5C400]">
            <img
              src={WASSA_ASSETS.logo}
              alt="Logo WASSA"
              className="h-full w-full scale-[1.15] object-cover"
            />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-[#171717] dark:text-white">
            WASSA
          </span>
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = item.matchPages.includes(route.page);
            if (item.label === 'Kategori') {
              return (
                <div key={item.label} ref={catMenuRef}>
                  <button
                    type="button"
                    aria-expanded={catMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setCatMenuOpen((prev) => !prev)}
                    className={`relative inline-flex items-center gap-1 py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717] dark:focus-visible:outline-[#F5C400] ${
                      active || catMenuOpen
                        ? 'text-[#171717] dark:text-white'
                        : 'text-[#666666] hover:text-[#171717] dark:text-[#A8A8A0] dark:hover:text-white'
                    }`}
                  >
                    <span>Kategori</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${catMenuOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 -bottom-[21px] left-0 h-[2px] bg-[#F5C400]"
                      />
                    )}
                  </button>

                  {catMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Menu 17 Kategori WASSA"
                      className="absolute left-1/2 top-full z-50 mt-2 w-[min(920px,94vw)] -translate-x-1/2 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.14)] dark:border-[#2C2C2C] dark:bg-[#141414] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
                    >
                      <div className="flex items-center justify-between border-b border-[#EAEAEA] px-5 py-3.5 dark:border-[#262626]">
                        <p className="font-display text-xs font-bold tracking-wide text-[#171717] uppercase dark:text-white">
                          Direktori {sortedCategories.length} Kategori Kebutuhan
                        </p>
                        <button
                          type="button"
                          onClick={() => handleNav({ page: 'catalog' })}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:underline dark:text-[#F5C400]"
                        >
                          <span>Semua katalog</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="grid max-h-[70vh] grid-cols-2 gap-1.5 overflow-y-auto p-3.5 lg:grid-cols-3">
                        {sortedCategories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleCategoryPick(cat.id)}
                            className="group flex items-start gap-2.5 rounded-lg p-2.5 text-left transition-colors hover:bg-[#F8F8F5] dark:hover:bg-[#222222]"
                          >
                            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F8F8F5] text-[#171717] transition-colors group-hover:bg-[#F5C400] dark:bg-[#242424] dark:text-[#F5C400] dark:group-hover:bg-[#F5C400] dark:group-hover:text-[#171717]">
                              <CategoryIcon name={cat.iconName} className="h-4 w-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-baseline gap-1.5 text-xs leading-snug font-semibold text-[#171717] dark:text-white">
                                <span className="font-mono text-[10px] text-[#777777] tabular-nums dark:text-[#F5C400]">
                                  {String(cat.order).padStart(2, '0')}
                                </span>
                                <span>{cat.name}</span>
                              </span>
                              <span className="mt-0.5 block text-[11px] text-[#777777] dark:text-[#9E9E96]">
                                {cat.subcategories.length} pilihan menu
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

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
        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          {wa.isAvailable && wa.url && (
            <a
              href={wa.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleContact}
              aria-label="Hubungi WhatsApp Resmi WASSA"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5C400] text-[#171717] transition-colors hover:bg-[#dfb200] sm:hidden"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
            title={isDark ? 'Light Mode' : 'Dark Mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#171717] transition-colors hover:border-[#171717] sm:h-9 sm:w-9 dark:border-[#333333] dark:text-[#F5C400] dark:hover:border-[#F5C400]"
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#171717] md:hidden dark:border-[#333333] dark:text-white"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-56px)] overflow-y-auto border-t border-[#EAEAEA] bg-white px-4 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:hidden dark:border-[#262626] dark:bg-[#141414]">
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = item.matchPages.includes(route.page);
              if (item.label === 'Kategori') {
                return (
                  <div key={item.label}>
                    <button
                      type="button"
                      onClick={() => setMobileCatsOpen((prev) => !prev)}
                      className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-medium ${
                        active
                          ? 'bg-[#171717] text-white dark:bg-[#F5C400] dark:text-[#171717]'
                          : 'text-[#171717] hover:bg-[#F8F8F5] dark:text-[#E5E5DF] dark:hover:bg-[#222222]'
                      }`}
                    >
                      <span>Kategori ({sortedCategories.length})</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${mobileCatsOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                    {mobileCatsOpen && (
                      <div className="mt-1 mb-2 space-y-0.5 rounded-lg border border-[#EAEAEA] bg-[#F8F8F5] p-2 dark:border-[#2C2C2C] dark:bg-[#1A1A1A]">
                        <button
                          type="button"
                          onClick={() => handleNav({ page: 'catalog' })}
                          className="flex min-h-[40px] w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-semibold text-[#171717] hover:bg-white dark:text-[#F5C400] dark:hover:bg-[#242424]"
                        >
                          <span>Semua Kategori & Katalog</span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </button>
                        {sortedCategories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleCategoryPick(cat.id)}
                            className="flex min-h-[40px] w-full items-start gap-2 rounded-md px-2.5 py-2.5 text-left text-xs leading-snug font-medium text-[#333333] hover:bg-white dark:text-[#E5E5DF] dark:hover:bg-[#242424]"
                          >
                            <span className="mt-0.5 shrink-0 font-mono text-[10px] text-[#777777] tabular-nums dark:text-[#F5C400]">
                              {String(cat.order).padStart(2, '0')}
                            </span>
                            <CategoryIcon name={cat.iconName} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span className="min-w-0 flex-1">{cat.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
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

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Info, MessageCircle, Search } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import { buildUnifiedCatalog } from '../utils/catalog';
import { CatalogCard } from '../components/CatalogCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { SearchBar } from '../components/SearchBar';
import { useScrollParallax, useScrollReveal } from '../hooks/useScrollReveal';

const QUICK_ADVANTAGES = [
  {
    number: '01',
    title: 'Praktis',
    description: 'Kebutuhan produk dan layanan Tanah Suci mudah ditemukan dalam satu direktori.',
    Icon: Search,
  },
  {
    number: '02',
    title: 'Terhubung',
    description: 'Langsung berkomunikasi dengan mitra lokal di Makkah atau Madinah via WhatsApp.',
    Icon: MessageCircle,
  },
  {
    number: '03',
    title: 'Informatif',
    description: 'Rincian produk, area layanan, pengantaran, dan harga indikatif tersaji jelas.',
    Icon: Info,
  },
  {
    number: '04',
    title: 'Efisien',
    description: 'Membantu jamaah menghemat waktu agar lebih fokus menjalankan rangkaian ibadah.',
    Icon: Clock,
  },
];

const HOW_IT_WORKS = [
  {
    step: 'Langkah 1',
    title: 'Cari kebutuhan',
    description: 'Ketik produk, hotel, oleh-oleh, atau layanan sesuai kota tujuan Anda.',
  },
  {
    step: 'Langkah 2',
    title: 'Pilih produk atau layanan',
    description: 'Pelajari rincian, area operasional, pengantaran, serta profil mitra.',
  },
  {
    step: 'Langkah 3',
    title: 'Hubungi mitra via WhatsApp',
    description: 'Pesan otomatis tersusun rapi sehingga komunikasi lebih cepat dan jelas.',
  },
  {
    step: 'Langkah 4',
    title: 'Diskusikan detail & pengantaran',
    description: 'Konfirmasi ketersediaan, harga akhir, jadwal, dan lokasi temu secara langsung.',
  },
];

function RevealSection({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const { ref, visible } = useScrollReveal();
  return (
    <div ref={ref} className={`wassa-reveal ${visible ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  );
}

export function HomePage() {
  const { dataset, navigate, goToCatalog } = useWassa();
  const parallaxY = useScrollParallax(42);

  const quickCategories = [...dataset.categories]
    .filter((c) => c.showInQuickMenu)
    .sort((a, b) => a.order - b.order);

  const [activeMenuCatId, setActiveMenuCatId] = useState<string>(quickCategories[0]?.id ?? 'hotel');
  const activeMenuCat =
    quickCategories.find((c) => c.id === activeMenuCatId) ?? quickCategories[0];

  const unified = buildUnifiedCatalog({
    products: dataset.products,
    services: dataset.services,
    categories: dataset.categories,
    partners: dataset.partners,
  });

  const featuredProducts = unified.filter((i) => i.kind === 'product' && i.isFeatured).slice(0, 6);
  const featuredServices = unified.filter((i) => i.kind === 'service' && i.isFeatured).slice(0, 6);

  return (
    <div className="relative bg-[#F8F8F5] transition-colors dark:bg-[#0E0E0E]">
      {/* Hero Section with Animated Mist / Smoke & Scroll Parallax */}
      <section className="relative bg-[#101010]">
        <div className="relative min-h-[430px] overflow-hidden sm:min-h-[500px] md:min-h-[570px]">
          <img
            src={dataset.settings.heroImage}
            alt="Suasana Masjidil Haram di Makkah saat senja"
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-150 will-change-transform"
            style={{ transform: `translate3d(0, ${parallaxY}px, 0) scale(1.06)` }}
            loading="eager"
          />
          {/* Moving Atmospheric Mist / Smoke Layers */}
          <div aria-hidden="true" className="wassa-mist-layer-a pointer-events-none absolute inset-0" />
          <div aria-hidden="true" className="wassa-mist-layer-b pointer-events-none absolute inset-0" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#101010]/92 via-[#101010]/64 to-[#101010]/22"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#101010]/88 via-transparent to-[#101010]/30"
          />

          <div className="relative mx-auto flex min-h-[430px] max-w-[1280px] flex-col justify-center px-4 pt-10 pb-22 sm:min-h-[500px] sm:px-6 sm:pt-12 sm:pb-28 md:min-h-[570px] lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#F5C400] sm:text-sm">
                Makkah & Madinah · Penghubung Jamaah Indonesia
              </p>
              <h1 className="mt-2.5 font-display text-balance text-[clamp(1.85rem,4.5vw,3.75rem)] leading-[1.1] font-bold tracking-tight text-white sm:mt-3">
                {dataset.settings.heroTitle}
              </h1>
              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#E5E5DF] sm:mt-5 sm:text-base md:text-lg">
                {dataset.settings.heroSubtitle}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'catalog' })}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#F5C400] px-6 text-sm font-semibold text-[#171717] whitespace-nowrap transition-colors hover:bg-[#dfb200] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C400] sm:w-auto"
                >
                  <span>Jelajahi Kebutuhan</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="#pencarian-utama"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-white/30 bg-[#171717]/60 px-6 text-sm font-semibold text-white whitespace-nowrap backdrop-blur-sm transition-colors hover:bg-white hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>Cari Produk & Jasa</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Overlapping Search Bar */}
        <div
          id="pencarian-utama"
          className="relative z-10 mx-auto -mt-12 max-w-[1040px] px-4 pb-6 sm:-mt-14 sm:px-6 sm:pb-8 lg:px-8"
        >
          <SearchBar
            variant="hero"
            onSubmit={(query, city) => goToCatalog({ query, city })}
          />
        </div>
      </section>

      {/* Ambient flowing background mist visible while scrolling */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="wassa-ambient-smoke pointer-events-none fixed inset-0 z-0 opacity-60"
        />

        {/* Quick Category */}
        <section className="relative z-10 mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <RevealSection>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#171717] md:text-3xl dark:text-white">
                  Kategori Kebutuhan
                </h2>
                <p className="mt-1 text-sm text-[#666666] sm:mt-1.5 dark:text-[#B5B5AE]">
                  Pilih kategori untuk menemukan produk dan layanan yang Anda butuhkan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate({ page: 'catalog' })}
                className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#171717] whitespace-nowrap transition-colors hover:underline dark:text-[#F5C400]"
              >
                <span>Lihat semua {dataset.categories.length} kategori</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-6">
              {quickCategories.map((cat, idx) => {
                const isLastOddMobile =
                  quickCategories.length % 2 === 1 && idx === quickCategories.length - 1;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => goToCatalog({ categoryId: cat.id, subcategory: 'semua' })}
                    className={`group flex min-h-[56px] flex-row items-center gap-2 rounded-xl border border-[#EAEAEA] bg-white p-2.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#171717] focus-visible:outline-2 focus-visible:outline-[#171717] sm:min-h-0 sm:flex-col sm:items-start sm:gap-2.5 sm:p-4 dark:border-[#2C2C2C] dark:bg-[#171717] dark:hover:border-[#F5C400] ${
                      isLastOddMobile ? 'col-span-2 sm:col-span-1' : ''
                    }`}
                  >
                    <div className="flex shrink-0 items-center justify-between sm:w-full">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F8F8F5] text-[#171717] transition-colors group-hover:bg-[#F5C400] sm:h-10 sm:w-10 dark:bg-[#242424] dark:text-[#F5C400] dark:group-hover:bg-[#F5C400] dark:group-hover:text-[#171717]">
                        <CategoryIcon name={cat.iconName} className="h-4 w-4 sm:h-5 sm:w-5" />
                      </span>
                      <span className="hidden font-mono text-[11px] font-medium text-[#888888] tabular-nums sm:inline dark:text-[#8E8E86]">
                        {String(cat.order).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[12px] leading-snug font-semibold text-[#171717] sm:text-sm dark:text-white">
                        {cat.shortLabel}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-[#777777] dark:text-[#9E9E96]">
                        <span className="font-mono sm:hidden">
                          {String(cat.order).padStart(2, '0')} ·{' '}
                        </span>
                        {cat.subcategories.length} menu
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interactive 17-Category Complete Breakdown */}
            {activeMenuCat && (
              <div className="mt-8 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white sm:mt-10 dark:border-[#2C2C2C] dark:bg-[#171717]">
                <div className="flex flex-col justify-between gap-2 border-b border-[#EAEAEA] px-4 py-4 sm:flex-row sm:items-center sm:px-5 dark:border-[#262626]">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#171717] dark:text-white">
                      Pembagian Menu {quickCategories.length} Kategori WASSA
                    </h3>
                    <p className="mt-0.5 text-xs text-[#666666] dark:text-[#B5B5AE]">
                      Pilih kategori untuk melihat rincian hotel, transportasi, kuliner, oleh-oleh, dan tempat belanja favorit jamaah.
                    </p>
                  </div>
                </div>

                <div className="grid lg:grid-cols-[290px_1fr]">
                  {/* Mobile Select Picker for instant access to all 17 categories */}
                  <div className="border-b border-[#EAEAEA] bg-[#F8F8F5]/70 p-3 lg:hidden dark:border-[#262626] dark:bg-[#121212]">
                    <label htmlFor="home-menu-cat-select" className="mb-1.5 block text-[11px] font-semibold text-[#555555] dark:text-[#B5B5AE]">
                      Pilih Kategori ({quickCategories.length})
                    </label>
                    <select
                      id="home-menu-cat-select"
                      value={activeMenuCat.id}
                      onChange={(e) => setActiveMenuCatId(e.target.value)}
                      className="h-11 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-base font-semibold text-[#171717] focus:border-[#171717] focus:outline-none sm:text-sm dark:border-[#333333] dark:bg-[#1A1A1A] dark:text-white dark:focus:border-[#F5C400]"
                    >
                      {quickCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {String(cat.order).padStart(2, '0')} · {cat.name} ({cat.subcategories.length})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Desktop Category List Rail */}
                  <div
                    role="tablist"
                    aria-label="Daftar 17 kategori menu WASSA"
                    className="hidden max-h-[420px] flex-col gap-1.5 overflow-y-auto border-r border-[#EAEAEA] bg-[#F8F8F5]/70 p-3 lg:flex dark:border-[#262626] dark:bg-[#121212]"
                  >
                    {quickCategories.map((cat) => {
                      const active = cat.id === activeMenuCat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveMenuCatId(cat.id)}
                          className={`flex w-full shrink-0 items-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs leading-snug font-medium transition-colors ${
                            active
                              ? 'bg-[#171717] text-white dark:bg-[#F5C400] dark:text-[#171717]'
                              : 'text-[#444444] hover:bg-white hover:text-[#171717] dark:text-[#C8C8C4] dark:hover:bg-[#1F1F1F] dark:hover:text-white'
                          }`}
                        >
                          <span
                            className={`mt-0.5 font-mono text-[10px] tabular-nums ${
                              active ? 'text-[#F5C400] dark:text-[#171717]' : 'text-[#888888] dark:text-[#9E9E96]'
                            }`}
                          >
                            {String(cat.order).padStart(2, '0')}
                          </span>
                          <CategoryIcon name={cat.iconName} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span className="min-w-0 flex-1">{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Category Submenu Content */}
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-3 border-b border-[#EAEAEA] pb-4 sm:flex-row sm:items-start dark:border-[#262626]">
                      <div>
                        <p className="font-mono text-xs font-medium text-[#777777] dark:text-[#F5C400]">
                          Kategori {String(activeMenuCat.order).padStart(2, '0')} ·{' '}
                          {activeMenuCat.type === 'produk'
                            ? 'Produk'
                            : activeMenuCat.type === 'jasa'
                              ? 'Jasa & Layanan'
                              : 'Produk & Jasa'}
                        </p>
                        <h4 className="mt-1 font-display text-xl font-bold text-[#171717] dark:text-white">
                          {activeMenuCat.name}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[#666666] dark:text-[#B5B5AE]">
                          {activeMenuCat.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToCatalog({ categoryId: activeMenuCat.id, subcategory: 'semua' })}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#F5C400] px-4 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#dfb200]"
                      >
                        <span>Buka Katalog</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    {activeMenuCat.subcategoryGroups && activeMenuCat.subcategoryGroups.length > 0 ? (
                      <div className="mt-5 grid gap-6 md:grid-cols-2">
                        {activeMenuCat.subcategoryGroups.map((group) => (
                          <div key={group.label}>
                            <p className="mb-2.5 border-b border-[#EAEAEA] pb-1.5 font-display text-xs font-bold tracking-wide text-[#171717] uppercase dark:border-[#2C2C2C] dark:text-[#F5C400]">
                              {group.label}
                            </p>
                            <ul className="divide-y divide-[#F0F0EB] dark:divide-[#242424]">
                              {group.items.map((item) => (
                                <li key={item}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      goToCatalog({
                                        categoryId: activeMenuCat.id,
                                        subcategory: item,
                                        city:
                                          group.label.toLowerCase() === 'makkah'
                                            ? 'makkah'
                                            : group.label.toLowerCase() === 'madinah'
                                              ? 'madinah'
                                              : 'semua',
                                      })
                                    }
                                    className="flex w-full items-center justify-between gap-2 py-2 text-left text-xs text-[#333333] transition-colors hover:text-[#171717] dark:text-[#E5E5DF] dark:hover:text-[#F5C400]"
                                  >
                                    <span>{item}</span>
                                    <ArrowRight className="h-3 w-3 shrink-0 opacity-40" aria-hidden="true" />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-5 grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
                        {activeMenuCat.subcategories.map((sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() =>
                              goToCatalog({
                                categoryId: activeMenuCat.id,
                                subcategory: sub,
                              })
                            }
                            className="flex items-center justify-between gap-2 border-b border-[#F0F0EB] py-2.5 text-left text-xs text-[#333333] transition-colors hover:text-[#171717] dark:border-[#242424] dark:text-[#E5E5DF] dark:hover:text-[#F5C400]"
                          >
                            <span>{sub}</span>
                            <ArrowRight className="h-3 w-3 shrink-0 opacity-40" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </RevealSection>
        </section>

        {/* City Selection: Makkah & Madinah */}
        <section className="relative z-10 mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="mb-8">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#171717] md:text-3xl dark:text-white">
                Jelajahi Berdasarkan Kota
              </h2>
              <p className="mt-1.5 text-sm text-[#666666] dark:text-[#B5B5AE]">
                Ketersediaan produk, hotel, dan layanan dibedakan sesuai kota operasional mitra.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {dataset.cities.map((city) => {
                const count = unified.filter(
                  (item) => item.city === city.id || item.city === 'both',
                ).length;

                return (
                  <div
                    key={city.id}
                    className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-2xl bg-[#101010] p-7 text-white md:p-9"
                  >
                    <img
                      src={city.heroImage}
                      alt={`Suasana kota ${city.name}`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <div aria-hidden="true" className="wassa-mist-layer-b pointer-events-none absolute inset-0" />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#101010]/92 via-[#101010]/45 to-transparent"
                    />

                    <div className="relative">
                      <p className="flex flex-wrap items-center gap-x-1.5 text-xs font-medium text-[#F5C400]">
                        <bdi dir="rtl" lang="ar">{city.arabicName}</bdi>
                        <span aria-hidden="true">·</span>
                        <span>{count} pilihan produk & jasa</span>
                      </p>
                      <h3 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
                        {city.name.toUpperCase()}
                      </h3>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#E5E5DF]">
                        {city.tagline}. {city.highlights[0]} dan {city.highlights[2].toLowerCase()}.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate({ page: city.id })}
                        className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5C400] px-5 text-sm font-semibold text-[#171717] transition-colors hover:bg-[#dfb200] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C400]"
                      >
                        <span>Jelajahi {city.name}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </RevealSection>
        </section>

        {/* Produk Unggulan */}
        <section className="relative z-10 mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#171717] md:text-3xl dark:text-white">
                  Produk Unggulan
                </h2>
                <p className="mt-1.5 text-sm text-[#666666] dark:text-[#B5B5AE]">
                  Kurma, camilan, parfum, dan oleh-oleh pilihan dari katalog demo mitra WASSA.
                </p>
              </div>
              <button
                type="button"
                onClick={() => goToCatalog({ itemType: 'produk' })}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] whitespace-nowrap hover:underline dark:text-[#F5C400]"
              >
                <span>Lihat semua produk</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((item) => (
                <CatalogCard key={item.id} item={item} />
              ))}
            </div>
          </RevealSection>
        </section>

        {/* Layanan Unggulan */}
        <section className="relative z-10 border-y border-[#EAEAEA] bg-white/95 dark:border-[#262626] dark:bg-[#141414]/95">
          <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
            <RevealSection>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#171717] md:text-3xl dark:text-white">
                    Layanan Unggulan
                  </h2>
                  <p className="mt-1.5 text-sm text-[#666666] dark:text-[#B5B5AE]">
                    Akomodasi, transportasi antar kota, mutowif, city tour, laundry, dan bantuan dokumen.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goToCatalog({ itemType: 'jasa' })}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] whitespace-nowrap hover:underline dark:text-[#F5C400]"
                >
                  <span>Lihat semua layanan</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredServices.map((item) => (
                  <CatalogCard key={item.id} item={item} />
                ))}
              </div>
            </RevealSection>
          </div>
        </section>

        {/* Mengapa Memilih WASSA */}
        <section className="relative z-10 mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
          <RevealSection>
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#171717] md:text-3xl dark:text-white">
                Mengapa Memilih WASSA?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#666666] md:text-base dark:text-[#B5B5AE]">
                Dirancang agar jamaah Indonesia dapat mencari kebutuhan secara tenang dan berkomunikasi langsung dengan penyedia di Tanah Suci.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {QUICK_ADVANTAGES.map(({ number, title, description, Icon }) => (
                <div
                  key={title}
                  className="flex flex-col justify-between rounded-xl border border-[#EAEAEA] bg-white p-6 transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#2C2C2C] dark:bg-[#171717]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#171717] text-[#F5C400] dark:bg-[#F5C400] dark:text-[#171717]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-[#777777] tabular-nums dark:text-[#9E9E96]">
                      {number}
                    </span>
                  </div>
                  <div className="mt-6">
                    <h3 className="font-display text-lg font-semibold text-[#171717] dark:text-white">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#666666] dark:text-[#B5B5AE]">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </RevealSection>
        </section>

        {/* Cara Kerja WASSA */}
        <section className="relative z-10 overflow-hidden bg-[#171717] text-white dark:bg-[#101010]">
          <div aria-hidden="true" className="wassa-mist-layer-a pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
            <RevealSection>
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-white md:text-3xl">
                    Cara Kerja WASSA
                  </h2>
                  <p className="mt-2 text-sm text-[#C8C8C4]">
                    Empat langkah sederhana dari pencarian hingga terhubung langsung dengan mitra.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'about' })}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5C400] hover:underline"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Pelajari kemitraan WASSA</span>
                </button>
              </div>

              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {HOW_IT_WORKS.map((item) => (
                  <div key={item.step} className="border-t border-white/15 pt-5">
                    <p className="font-mono text-xs font-medium text-[#F5C400]">{item.step}</p>
                    <h3 className="mt-2 font-display text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#C8C8C4]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </RevealSection>
          </div>
        </section>
      </div>
    </div>
  );
}

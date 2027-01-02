import { useMemo, useState } from 'react';
import { ChevronDown, MessageCircle, RotateCcw, SearchX, SlidersHorizontal } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import { buildUnifiedCatalog, filterAndSortCatalog } from '../utils/catalog';
import { CatalogCard } from '../components/CatalogCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { SearchBar } from '../components/SearchBar';
import { buildGeneralMessage, resolveWhatsAppLink } from '../utils/whatsapp';
import type { CatalogItemType, CatalogSortOption } from '../types/wassa';

export function CatalogPage() {
  const { dataset, catalogFilter, setCatalogFilter, recordWhatsAppClick } = useWassa();
  const [mobileCatDrawerOpen, setMobileCatDrawerOpen] = useState(false);

  const sortedCategories = useMemo(
    () => [...dataset.categories].sort((a, b) => a.order - b.order),
    [dataset.categories],
  );

  const selectedCategory = useMemo(
    () => sortedCategories.find((c) => c.id === catalogFilter.categoryId),
    [sortedCategories, catalogFilter.categoryId],
  );

  const unified = useMemo(
    () =>
      buildUnifiedCatalog({
        products: dataset.products,
        services: dataset.services,
        categories: dataset.categories,
        partners: dataset.partners,
      }),
    [dataset],
  );

  const results = useMemo(() => filterAndSortCatalog(unified, catalogFilter), [unified, catalogFilter]);

  const inquiryLabel =
    catalogFilter.subcategory !== 'semua'
      ? catalogFilter.subcategory
      : selectedCategory?.name ?? catalogFilter.query;

  const inquiryWa = resolveWhatsAppLink({
    officialWhatsapp: dataset.settings.officialWhatsapp,
    message: inquiryLabel
      ? `Halo WASSA, saya ingin menanyakan ketersediaan dan informasi untuk: ${inquiryLabel}${
          catalogFilter.city !== 'semua'
            ? ` (Kota: ${catalogFilter.city === 'makkah' ? 'Makkah' : 'Madinah'})`
            : ''
        }.`
      : buildGeneralMessage(),
  });

  const resetFilters = () => {
    setCatalogFilter({
      query: '',
      city: 'semua',
      categoryId: 'semua',
      subcategory: 'semua',
      itemType: 'semua',
      onlyAvailable: false,
      sortBy: 'populer',
    });
  };

  const hasActiveFilter =
    catalogFilter.query.trim() !== '' ||
    catalogFilter.city !== 'semua' ||
    catalogFilter.categoryId !== 'semua' ||
    catalogFilter.subcategory !== 'semua' ||
    catalogFilter.itemType !== 'semua' ||
    catalogFilter.onlyAvailable;

  return (
    <div className="bg-[#F8F8F5] py-7 transition-colors sm:py-10 md:py-14 dark:bg-[#0B0B0B]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl md:text-4xl dark:text-white">
            Kategori & Katalog Kebutuhan
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#666666] sm:mt-2 md:text-base dark:text-[#B5B5AE]">
            Temukan seluruh produk, oleh-oleh, hotel, transportasi, dan jasa pendamping di Makkah maupun Madinah.
          </p>
        </div>

        {/* Search bar */}
        <div className="mt-5 sm:mt-6">
          <SearchBar
            key={`${catalogFilter.query}-${catalogFilter.city}`}
            initialQuery={catalogFilter.query}
            initialCity={catalogFilter.city}
            variant="page"
            onSubmit={(query, city) => setCatalogFilter((prev) => ({ ...prev, query, city }))}
          />
        </div>

        {/* Filter Bar */}
        <div className="mt-4 flex flex-col gap-2.5 border-b border-[#EAEAEA] pb-5 sm:mt-6 sm:gap-4 sm:pb-6 lg:flex-row lg:items-center lg:justify-between dark:border-[#262626]">
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            {/* Segmented Item Type */}
            <div className="grid grid-cols-3 rounded-lg border border-[#EAEAEA] bg-white p-1 sm:inline-flex dark:border-[#2C2C2C] dark:bg-[#171717]" role="group" aria-label="Filter tipe item">
              {(
                [
                  { id: 'semua', label: 'Semua' },
                  { id: 'produk', label: 'Produk' },
                  { id: 'jasa', label: 'Jasa' },
                ] as { id: CatalogItemType; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCatalogFilter((prev) => ({ ...prev, itemType: tab.id }))}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-center text-xs font-semibold whitespace-nowrap transition-colors ${
                    catalogFilter.itemType === tab.id
                      ? 'bg-[#171717] text-white dark:bg-[#F5C400] dark:text-[#171717]'
                      : 'text-[#666666] hover:text-[#171717] dark:text-[#B5B5AE] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Segmented City */}
            <div className="grid grid-cols-3 rounded-lg border border-[#EAEAEA] bg-white p-1 sm:inline-flex dark:border-[#2C2C2C] dark:bg-[#171717]" role="group" aria-label="Filter kota">
              {(
                [
                  { id: 'semua', label: 'Semua Kota' },
                  { id: 'makkah', label: 'Makkah' },
                  { id: 'madinah', label: 'Madinah' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCatalogFilter((prev) => ({ ...prev, city: tab.id }))}
                  className={`min-h-[36px] rounded-md px-2 py-1.5 text-center text-xs font-semibold whitespace-nowrap transition-colors sm:px-3 ${
                    catalogFilter.city === tab.id
                      ? 'bg-[#F5C400] text-[#171717]'
                      : 'text-[#666666] hover:text-[#171717] dark:text-[#B5B5AE] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start sm:gap-3">
            <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] dark:border-[#2C2C2C] dark:bg-[#171717] dark:text-[#EAEAE4]">
              <input
                type="checkbox"
                checked={catalogFilter.onlyAvailable}
                onChange={(e) =>
                  setCatalogFilter((prev) => ({ ...prev, onlyAvailable: e.target.checked }))
                }
                className="h-3.5 w-3.5 accent-[#171717] dark:accent-[#F5C400]"
              />
              <span className="whitespace-nowrap">Tersedia saja</span>
            </label>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="hidden text-xs font-medium text-[#666666] sm:inline dark:text-[#B5B5AE]">
                Urutkan:
              </label>
              <select
                id="sort-select"
                aria-label="Urutkan hasil katalog"
                value={catalogFilter.sortBy}
                onChange={(e) =>
                  setCatalogFilter((prev) => ({
                    ...prev,
                    sortBy: e.target.value as CatalogSortOption,
                  }))
                }
                className="h-[38px] rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs font-semibold text-[#171717] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] sm:px-3 dark:border-[#2C2C2C] dark:bg-[#171717] dark:text-white dark:focus-visible:ring-[#F5C400]"
              >
                <option value="populer">Paling Populer</option>
                <option value="terbaru">Terbaru</option>
                <option value="harga_terendah">Harga Terendah</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-6 sm:mt-8 sm:gap-8 lg:grid-cols-[290px_1fr]">
          {/* Category Directory Sidebar (Collapsible on mobile so results appear fast!) */}
          <aside aria-label="Daftar kategori" className="space-y-3 lg:space-y-4">
            <button
              type="button"
              aria-expanded={mobileCatDrawerOpen}
              onClick={() => setMobileCatDrawerOpen((prev) => !prev)}
              className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-[#EAEAEA] bg-white px-4 py-2.5 text-left text-xs font-semibold text-[#171717] lg:hidden dark:border-[#2C2C2C] dark:bg-[#171717] dark:text-white"
            >
              <span className="flex min-w-0 items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#171717] dark:text-[#F5C400]" aria-hidden="true" />
                <span className="truncate">
                  {selectedCategory
                    ? `${String(selectedCategory.order).padStart(2, '0')} · ${selectedCategory.name}`
                    : `Pilih Kategori (${sortedCategories.length})`}
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform ${mobileCatDrawerOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            <div className={`${mobileCatDrawerOpen ? 'block' : 'hidden'} rounded-xl border border-[#EAEAEA] bg-white p-3.5 sm:p-4 lg:block dark:border-[#2C2C2C] dark:bg-[#171717]`}>
              <h2 className="hidden font-display text-sm font-semibold text-[#171717] lg:block dark:text-white">
                Direktori Kategori ({sortedCategories.length})
              </h2>
              <div className="flex max-h-[320px] flex-col gap-1 overflow-y-auto pr-1 lg:mt-3 lg:max-h-[480px] lg:gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCatalogFilter((prev) => ({
                      ...prev,
                      categoryId: 'semua',
                      subcategory: 'semua',
                    }));
                    setMobileCatDrawerOpen(false);
                  }}
                  className={`flex min-h-[38px] items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors ${
                    catalogFilter.categoryId === 'semua'
                      ? 'bg-[#171717] text-white dark:bg-[#F5C400] dark:text-[#171717]'
                      : 'text-[#555555] hover:bg-[#F8F8F5] hover:text-[#171717] dark:text-[#B5B5AE] dark:hover:bg-[#222222] dark:hover:text-white'
                  }`}
                >
                  <span>Semua Kategori</span>
                  <span className="ml-2 font-mono opacity-70 tabular-nums">{unified.length}</span>
                </button>

                {sortedCategories.map((cat) => {
                  const active = catalogFilter.categoryId === cat.id;
                  const count = unified.filter((i) => i.categoryId === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCatalogFilter((prev) => ({
                          ...prev,
                          categoryId: cat.id,
                          subcategory: 'semua',
                        }));
                        setMobileCatDrawerOpen(false);
                      }}
                      className={`flex min-h-[38px] items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs leading-snug font-medium transition-colors ${
                        active
                          ? 'bg-[#171717] text-white dark:bg-[#F5C400] dark:text-[#171717]'
                          : 'text-[#555555] hover:bg-[#F8F8F5] hover:text-[#171717] dark:text-[#B5B5AE] dark:hover:bg-[#222222] dark:hover:text-white'
                      }`}
                    >
                      <span className="flex min-w-0 items-start gap-2">
                        <span className="mt-0.5 shrink-0 font-mono text-[10px] opacity-65 tabular-nums">
                          {String(cat.order).padStart(2, '0')}
                        </span>
                        <CategoryIcon name={cat.iconName} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span className="min-w-0 flex-1">{cat.name}</span>
                      </span>
                      <span className="ml-2 shrink-0 font-mono opacity-70 tabular-nums">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedCategory && selectedCategory.subcategories.length > 0 && (
              <div className="rounded-xl border border-[#EAEAEA] bg-white p-3.5 sm:p-4 dark:border-[#2C2C2C] dark:bg-[#171717]">
                <h3 className="font-display text-xs font-semibold text-[#171717] dark:text-white">
                  Subkategori {selectedCategory.shortLabel}
                </h3>
                {/* Mobile select dropdown for subcategories */}
                <select
                  aria-label={`Pilih subkategori ${selectedCategory.name}`}
                  value={catalogFilter.subcategory}
                  onChange={(e) => {
                    const nextSub = e.target.value;
                    const matchedGroup = selectedCategory.subcategoryGroups?.find((g) =>
                      g.items.includes(nextSub),
                    );
                    setCatalogFilter((prev) => ({
                      ...prev,
                      subcategory: nextSub,
                      city:
                        matchedGroup?.label.toLowerCase() === 'makkah'
                          ? 'makkah'
                          : matchedGroup?.label.toLowerCase() === 'madinah'
                            ? 'madinah'
                            : prev.city,
                    }));
                  }}
                  className="mt-2 h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#F8F8F5] px-3 text-sm font-medium text-[#171717] focus:border-[#171717] focus:outline-none lg:hidden dark:border-[#333333] dark:bg-[#222222] dark:text-white"
                >
                  <option value="semua">Semua subkategori</option>
                  {selectedCategory.subcategoryGroups && selectedCategory.subcategoryGroups.length > 0
                    ? selectedCategory.subcategoryGroups.map((group) => (
                        <optgroup key={group.label} label={group.label}>
                          {group.items.map((sub) => (
                            <option key={sub} value={sub}>
                              {sub}
                            </option>
                          ))}
                        </optgroup>
                      ))
                    : selectedCategory.subcategories.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                </select>

                {/* Desktop vertical subcategory list */}
                <div className="mt-2.5 hidden max-h-[380px] flex-col gap-1 overflow-y-auto pr-1 lg:flex">
                  <button
                    type="button"
                    onClick={() => setCatalogFilter((prev) => ({ ...prev, subcategory: 'semua' }))}
                    className={`rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                      catalogFilter.subcategory === 'semua'
                        ? 'bg-[#F5C400] font-semibold text-[#171717]'
                        : 'text-[#666666] hover:bg-[#F8F8F5] dark:text-[#B5B5AE] dark:hover:bg-[#222222]'
                    }`}
                  >
                    Semua subkategori
                  </button>

                  {selectedCategory.subcategoryGroups && selectedCategory.subcategoryGroups.length > 0
                    ? selectedCategory.subcategoryGroups.map((group) => (
                        <div key={group.label} className="mt-2 space-y-1">
                          <p className="px-2.5 pt-1 font-mono text-[10px] font-bold tracking-wide text-[#888888] uppercase dark:text-[#F5C400]">
                            {group.label}
                          </p>
                          {group.items.map((sub) => (
                            <button
                              key={sub}
                              type="button"
                              onClick={() =>
                                setCatalogFilter((prev) => ({
                                  ...prev,
                                  subcategory: sub,
                                  city:
                                    group.label.toLowerCase() === 'makkah'
                                      ? 'makkah'
                                      : group.label.toLowerCase() === 'madinah'
                                        ? 'madinah'
                                        : prev.city,
                                }))
                              }
                              className={`w-full rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                                catalogFilter.subcategory === sub
                                  ? 'bg-[#F5C400] font-semibold text-[#171717]'
                                  : 'text-[#666666] hover:bg-[#F8F8F5] dark:text-[#B5B5AE] dark:hover:bg-[#222222]'
                              }`}
                            >
                              {sub}
                            </button>
                          ))}
                        </div>
                      ))
                    : selectedCategory.subcategories.map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setCatalogFilter((prev) => ({ ...prev, subcategory: sub }))}
                          className={`rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                            catalogFilter.subcategory === sub
                              ? 'bg-[#F5C400] font-semibold text-[#171717]'
                              : 'text-[#666666] hover:bg-[#F8F8F5] dark:text-[#B5B5AE] dark:hover:bg-[#222222]'
                          }`}
                        >
                          {sub}
                        </button>
                      ))}
                </div>
              </div>
            )}
          </aside>

          {/* Results Grid */}
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-[#555555] dark:text-[#B5B5AE]">
                Menampilkan <strong className="font-semibold text-[#171717] dark:text-white tabular-nums">{results.length}</strong> hasil
                {selectedCategory ? ` pada ${selectedCategory.name}` : ''}
                {catalogFilter.city !== 'semua' ? ` di ${catalogFilter.city === 'makkah' ? 'Makkah' : 'Madinah'}` : ''}
                {catalogFilter.query ? ` untuk "${catalogFilter.query}"` : ''}
              </p>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:underline dark:text-[#F5C400]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Filter</span>
                </button>
              )}
            </div>

            {results.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EAEAEA] bg-white px-6 py-16 text-center dark:border-[#2C2C2C] dark:bg-[#171717]">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F8F8F5] text-[#666666] dark:bg-[#222222] dark:text-[#B5B5AE]">
                  <SearchX className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#171717] dark:text-white">
                  {inquiryLabel ? `Belum ada listing untuk "${inquiryLabel}"` : 'Tidak ada hasil yang cocok'}
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-[#666666] dark:text-[#B5B5AE]">
                  {inquiryLabel
                    ? 'Anda dapat langsung menanyakan ketersediaan dan estimasi harga kepada tim WASSA melalui WhatsApp, atau lihat pilihan lain di katalog.'
                    : 'Coba gunakan kata kunci yang lebih umum atau ubah filter kota dan kategori yang dipilih.'}
                </p>
                <div className="mt-6 flex w-full max-w-sm flex-col items-stretch justify-center gap-2.5 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-3">
                  {inquiryWa.isAvailable && inquiryWa.url && (
                    <a
                      href={inquiryWa.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        recordWhatsAppClick({
                          entityType: 'general',
                          entityId: 'catalog-empty-inquiry',
                          entityName: inquiryLabel || 'Permintaan Katalog',
                          city: catalogFilter.city !== 'semua' ? catalogFilter.city : undefined,
                          usedFallbackOfficial: true,
                        })
                      }
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#171717] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2a2a2a] dark:bg-[#F5C400] dark:text-[#171717] dark:hover:bg-[#dfb200]"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0 text-[#F5C400] dark:text-[#171717]" aria-hidden="true" />
                      <span>Tanyakan via WhatsApp</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="min-h-[44px] rounded-lg border border-[#EAEAEA] bg-white px-5 py-2.5 text-sm font-semibold text-[#171717] transition-colors hover:border-[#171717] dark:border-[#333333] dark:bg-[#222222] dark:text-white dark:hover:border-[#F5C400]"
                  >
                    Tampilkan Semua Produk & Jasa
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((item) => (
                  <CatalogCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

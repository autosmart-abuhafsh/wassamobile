import { useMemo } from 'react';
import { RotateCcw, SearchX } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import { buildUnifiedCatalog, filterAndSortCatalog } from '../utils/catalog';
import { CatalogCard } from '../components/CatalogCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { SearchBar } from '../components/SearchBar';
import type { CatalogItemType, CatalogSortOption } from '../types/wassa';

export function CatalogPage() {
  const { dataset, catalogFilter, setCatalogFilter } = useWassa();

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
    <div className="bg-[#F8F8F5] py-10 transition-colors dark:bg-[#0B0B0B] md:py-14">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#171717] dark:text-white md:text-4xl">
            Kategori & Katalog Kebutuhan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#666666] dark:text-[#B5B5AE] md:text-base">
            Temukan seluruh produk, oleh-oleh, hotel, transportasi, dan jasa pendamping di Makkah maupun Madinah.
          </p>
        </div>

        {/* Search bar */}
        <div className="mt-6">
          <SearchBar
            key={`${catalogFilter.query}-${catalogFilter.city}`}
            initialQuery={catalogFilter.query}
            initialCity={catalogFilter.city}
            variant="page"
            onSubmit={(query, city) => setCatalogFilter((prev) => ({ ...prev, query, city }))}
          />
        </div>

        {/* Filter Bar */}
        <div className="mt-6 flex flex-col gap-4 border-b border-[#EAEAEA] pb-6 dark:border-[#262626] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented Item Type */}
            <div className="inline-flex rounded-lg border border-[#EAEAEA] bg-white p-1 dark:border-[#2C2C2C] dark:bg-[#171717]" role="group" aria-label="Filter tipe item">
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
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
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
            <div className="inline-flex rounded-lg border border-[#EAEAEA] bg-white p-1 dark:border-[#2C2C2C] dark:bg-[#171717]" role="group" aria-label="Filter kota">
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
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    catalogFilter.city === tab.id
                      ? 'bg-[#F5C400] text-[#171717]'
                      : 'text-[#666666] hover:text-[#171717] dark:text-[#B5B5AE] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs font-medium text-[#171717] dark:border-[#2C2C2C] dark:bg-[#171717] dark:text-[#EAEAE4]">
              <input
                type="checkbox"
                checked={catalogFilter.onlyAvailable}
                onChange={(e) =>
                  setCatalogFilter((prev) => ({ ...prev, onlyAvailable: e.target.checked }))
                }
                className="h-3.5 w-3.5 accent-[#171717] dark:accent-[#F5C400]"
              />
              <span>Hanya yang tersedia</span>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sort-select" className="text-xs font-medium text-[#666666] dark:text-[#B5B5AE]">
              Urutkan:
            </label>
            <select
              id="sort-select"
              value={catalogFilter.sortBy}
              onChange={(e) =>
                setCatalogFilter((prev) => ({
                  ...prev,
                  sortBy: e.target.value as CatalogSortOption,
                }))
              }
              className="h-9 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#171717] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] dark:border-[#2C2C2C] dark:bg-[#171717] dark:text-white dark:focus-visible:ring-[#F5C400]"
            >
              <option value="populer">Paling Populer</option>
              <option value="terbaru">Terbaru</option>
              <option value="harga_terendah">Harga Terendah</option>
            </select>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Category Directory Sidebar */}
          <aside aria-label="Daftar kategori" className="space-y-4">
            <div className="rounded-xl border border-[#EAEAEA] bg-white p-4 dark:border-[#2C2C2C] dark:bg-[#171717]">
              <h2 className="font-display text-sm font-semibold text-[#171717] dark:text-white">
                Direktori Kategori ({sortedCategories.length})
              </h2>
              <div className="mt-3 flex flex-row gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                <button
                  type="button"
                  onClick={() =>
                    setCatalogFilter((prev) => ({
                      ...prev,
                      categoryId: 'semua',
                      subcategory: 'semua',
                    }))
                  }
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium whitespace-nowrap transition-colors ${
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
                      onClick={() =>
                        setCatalogFilter((prev) => ({
                          ...prev,
                          categoryId: cat.id,
                          subcategory: 'semua',
                        }))
                      }
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#171717] text-white dark:bg-[#F5C400] dark:text-[#171717]'
                          : 'text-[#555555] hover:bg-[#F8F8F5] hover:text-[#171717] dark:text-[#B5B5AE] dark:hover:bg-[#222222] dark:hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <CategoryIcon name={cat.iconName} className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="ml-2 font-mono opacity-70 tabular-nums">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedCategory && selectedCategory.subcategories.length > 0 && (
              <div className="rounded-xl border border-[#EAEAEA] bg-white p-4 dark:border-[#2C2C2C] dark:bg-[#171717]">
                <h3 className="font-display text-xs font-semibold text-[#171717] dark:text-white">
                  Subkategori {selectedCategory.shortLabel}
                </h3>
                <div className="mt-2.5 flex flex-col gap-1">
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
                  {selectedCategory.subcategories.map((sub) => (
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
                  Tidak ada hasil yang cocok
                </h3>
                <p className="mt-1.5 max-w-sm text-sm text-[#666666] dark:text-[#B5B5AE]">
                  Coba gunakan kata kunci yang lebih umum atau ubah filter kota dan kategori yang dipilih.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 rounded-lg bg-[#F5C400] px-5 py-2.5 text-sm font-semibold text-[#171717] transition-colors hover:bg-[#dfb200]"
                >
                  Tampilkan Semua Produk & Jasa
                </button>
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

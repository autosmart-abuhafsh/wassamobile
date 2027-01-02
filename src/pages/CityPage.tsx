import { ArrowRight, BadgeCheck, MapPin } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import { buildUnifiedCatalog } from '../utils/catalog';
import { CatalogCard } from '../components/CatalogCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { buildGeneralMessage, formatCityLabel } from '../utils/whatsapp';

export function CityPage({ cityId }: { cityId: 'makkah' | 'madinah' }) {
  const { dataset, goToCatalog } = useWassa();
  const city = dataset.cities.find((c) => c.id === cityId);

  if (!city) return null;

  const unified = buildUnifiedCatalog({
    products: dataset.products,
    services: dataset.services,
    categories: dataset.categories,
    partners: dataset.partners,
  }).filter((item) => item.city === cityId || item.city === 'both');

  const cityProducts = unified.filter((i) => i.kind === 'product');
  const cityHotels = unified.filter((i) => i.kind === 'service' && i.categoryId === 'hotel');
  const cityTransport = unified.filter((i) => i.kind === 'service' && i.categoryId === 'transportasi');
  const cityOtherServices = unified.filter(
    (i) => i.kind === 'service' && i.categoryId !== 'hotel' && i.categoryId !== 'transportasi',
  );

  const cityPartners = dataset.partners.filter(
    (p) => p.isActive && (p.city === cityId || p.city === 'both'),
  );

  const activeCategoryIds = new Set(unified.map((i) => i.categoryId));
  const cityCategories = dataset.categories
    .filter((c) => activeCategoryIds.has(c.id))
    .sort((a, b) => a.order - b.order);

  return (
    <div className="bg-[#F8F8F5] transition-colors dark:bg-[#0B0B0B]">
      {/* Hero Kota */}
      <section className="relative bg-[#101010]">
        <div className="relative min-h-[380px] overflow-hidden md:min-h-[420px]">
          <img
            src={city.heroImage}
            alt={`Pemandangan ${city.name}`}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#101010]/90 via-[#101010]/60 to-[#101010]/25"
          />
          <div className="relative mx-auto flex min-h-[380px] max-w-[1280px] flex-col justify-end px-4 py-12 sm:px-6 md:min-h-[420px] lg:px-8">
            <p className="flex flex-wrap items-center gap-x-1.5 text-sm font-medium text-[#F5C400]">
              <bdi dir="rtl" lang="ar">{city.arabicName}</bdi>
              <span aria-hidden="true">·</span>
              <span>Direktori Kota</span>
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white md:text-5xl">
              {city.name}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#E5E5DF]">
              {city.description}
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#D2D2CC]">
              <span className="inline-flex items-center gap-1 font-medium text-white">
                <MapPin className="h-3.5 w-3.5 text-[#F5C400]" aria-hidden="true" />
                Area Populer:
              </span>
              {city.popularAreas.join(' · ')}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        {/* Kategori tersedia di kota */}
        <section>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#171717] dark:text-white">
                Layanan & Kategori di {city.name}
              </h2>
              <p className="mt-1 text-sm text-[#666666] dark:text-[#B5B5AE]">
                Filter cepat berdasarkan kategori yang tersedia untuk kota {city.name}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => goToCatalog({ city: cityId })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] hover:underline dark:text-[#F5C400]"
            >
              <span>Buka Katalog {city.name}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="no-scrollbar -mx-4 mt-5 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-6 sm:flex-wrap sm:gap-2.5 sm:overflow-visible sm:px-0">
            {cityCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => goToCatalog({ city: cityId, categoryId: cat.id })}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2 text-xs font-semibold text-[#171717] whitespace-nowrap transition-colors hover:border-[#171717] hover:bg-[#F5C400] sm:px-4 sm:py-2.5 dark:border-[#2C2C2C] dark:bg-[#171717] dark:text-[#EAEAE4] dark:hover:border-[#F5C400] dark:hover:bg-[#F5C400] dark:hover:text-[#171717]"
              >
                <CategoryIcon name={cat.iconName} className="h-4 w-4 shrink-0" />
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Produk Kota */}
        {cityProducts.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold text-[#171717] dark:text-white">
              Produk Tersedia di {city.name}
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cityProducts.map((item) => (
                <CatalogCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Hotel & Akomodasi Kota */}
        {cityHotels.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold text-[#171717] dark:text-white">
              Hotel & Akomodasi {city.name}
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cityHotels.map((item) => (
                <CatalogCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Transportasi & Layanan */}
        {(cityTransport.length > 0 || cityOtherServices.length > 0) && (
          <section>
            <h2 className="font-display text-2xl font-bold text-[#171717] dark:text-white">
              Transportasi & Layanan Jamaah
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...cityTransport, ...cityOtherServices].map((item) => (
                <CatalogCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Mitra di Kota */}
        <section className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2C2C2C] dark:bg-[#171717] md:p-8">
          <h2 className="font-display text-2xl font-bold text-[#171717] dark:text-white">
            Mitra Operasional {city.name}
          </h2>
          <p className="mt-1.5 text-sm text-[#666666] dark:text-[#B5B5AE]">
            Badge Mitra Terverifikasi hanya ditampilkan jika status telah diberikan oleh admin WASSA.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {cityPartners.map((partner) => (
              <div
                key={partner.id}
                className="flex flex-col justify-between rounded-xl border border-[#EAEAEA] bg-[#F8F8F5] p-5 dark:border-[#2C2C2C] dark:bg-[#111111]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-[#171717] dark:text-white">
                      {partner.businessName}
                    </h3>
                    {partner.isVerified && (
                      <BadgeCheck
                        className="h-4 w-4 shrink-0 text-[#171717] dark:text-[#F5C400]"
                        aria-label="Mitra Terverifikasi"
                      />
                    )}
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#666666] dark:text-[#B5B5AE]">
                    {partner.name} · {formatCityLabel(partner.city)}
                    {partner.isVerified ? ' · Mitra Terverifikasi' : ''}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#555555] dark:text-[#D2D2CC]">
                    {partner.description}
                  </p>
                </div>

                <div className="mt-5">
                  <WhatsAppButton
                    partnerWhatsapp={partner.whatsapp}
                    partnerId={partner.id}
                    partnerName={partner.businessName}
                    partnerIsDemo={partner.isDemoContact}
                    entityType="partner"
                    entityId={partner.id}
                    entityName={partner.businessName}
                    city={city.name}
                    message={buildGeneralMessage()}
                    label="Hubungi Mitra"
                    variant="outline"
                    fullWidth
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

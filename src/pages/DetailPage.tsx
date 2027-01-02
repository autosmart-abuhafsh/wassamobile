import { ArrowLeft, BadgeCheck, Clock, Globe, Info, MapPin, Truck, Users } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import {
  buildUnifiedCatalog,
  formatAvailabilityLabel,
  formatDeliveryLabel,
  formatPriceDisplay,
} from '../utils/catalog';
import { buildProductMessage, buildServiceMessage, formatCityLabel } from '../utils/whatsapp';
import { MediaVisual } from '../components/MediaVisual';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { CatalogCard } from '../components/CatalogCard';

export function DetailPage({ kind, slug }: { kind: 'product' | 'service'; slug: string }) {
  const { dataset, navigate, goToCatalog } = useWassa();

  const product = kind === 'product' ? dataset.products.find((p) => p.slug === slug) : undefined;
  const service = kind === 'service' ? dataset.services.find((s) => s.slug === slug) : undefined;
  const item = product ?? service;

  if (!item) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-white">
          Informasi tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-[#666666] dark:text-[#B5B5AE]">
          Item yang Anda cari mungkin telah dihapus atau diperbarui.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'catalog' })}
          className="mt-6 rounded-lg bg-[#F5C400] px-5 py-2.5 text-sm font-semibold text-[#171717]"
        >
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  const category = dataset.categories.find((c) => c.id === item.categoryId);
  const partner = dataset.partners.find((p) => p.id === item.partnerId);

  const price = formatPriceDisplay({
    priceSar: item.priceSar,
    priceIdr: item.priceIdr,
    priceLabel: service?.priceLabel,
    unit: product?.unit,
  });

  const waMessage =
    kind === 'product'
      ? buildProductMessage(item.name, item.city)
      : buildServiceMessage(item.name, service?.operationalArea ?? formatCityLabel(item.city));

  const related = buildUnifiedCatalog({
    products: dataset.products,
    services: dataset.services,
    categories: dataset.categories,
    partners: dataset.partners,
  })
    .filter((entry) => entry.id !== item.id && (entry.categoryId === item.categoryId || entry.city === item.city))
    .slice(0, 3);

  return (
    <div className="bg-[#F8F8F5] py-8 transition-colors dark:bg-[#0B0B0B] md:py-12">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#666666] dark:text-[#B5B5AE]">
          <button
            type="button"
            onClick={() => navigate({ page: 'catalog' })}
            className="inline-flex items-center gap-1.5 font-medium text-[#171717] hover:underline dark:text-[#F5C400]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Katalog</span>
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => goToCatalog({ categoryId: item.categoryId })}
            className="hover:text-[#171717] hover:underline dark:hover:text-white"
          >
            {category?.name ?? 'Kategori'}
          </button>
          <span aria-hidden="true">/</span>
          <span className="truncate text-[#171717] dark:text-white">{item.name}</span>
        </div>

        {/* Main 2-column balanced layout */}
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white dark:border-[#2C2C2C] dark:bg-[#171717]">
            <MediaVisual
              src={item.imageUrl}
              alt={`${item.name} di ${formatCityLabel(item.city)}`}
              title={item.name}
              categoryLabel={category?.name}
              iconName={category?.iconName}
              theme={item.visualTheme}
              aspectClass="aspect-[4/3]"
              loading="eager"
            />
          </div>

          {/* Contiguous Action Panel */}
          <div className="rounded-2xl border border-[#EAEAEA] bg-white p-4 sm:p-6 md:p-8 lg:sticky lg:top-24 dark:border-[#2C2C2C] dark:bg-[#171717]">
            <p className="text-xs font-medium text-[#666666] dark:text-[#B5B5AE]">
              <span>{kind === 'product' ? 'Produk' : 'Layanan'}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{category?.name ?? 'Lainnya'}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{item.subcategory}</span>
            </p>

            <h1 className="mt-2 font-display text-balance text-2xl leading-tight font-bold text-[#171717] md:text-3xl dark:text-white">
              {item.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-2.5 border-b border-[#EAEAEA] pb-4 tabular-nums sm:gap-3 sm:pb-5 dark:border-[#2C2C2C]">
              <span className="font-display text-xl font-bold text-[#171717] sm:text-2xl dark:text-[#F5C400]">
                {price.primary}
              </span>
              {price.secondary && (
                <span className="text-sm text-[#666666] dark:text-[#B5B5AE]">{price.secondary}</span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#444444] sm:mt-5 dark:text-[#D2D2CC]">
              {item.description}
            </p>

            {/* Indicative Currency Disclaimer for Keuangan */}
            {service?.indicativeRate && (
              <div className="mt-5 rounded-xl border border-[#EAEAEA] bg-[#F8F8F5] p-4 dark:border-[#2C2C2C] dark:bg-[#111111]">
                <p className="text-xs font-semibold text-[#171717] dark:text-white">
                  Informasi Kurs Indikatif (Manual)
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-[#171717] tabular-nums dark:text-[#F5C400]">
                  {service.indicativeRate.currencyPair} = Rp {service.indicativeRate.rateIdr.toLocaleString('id-ID')}
                </p>
                <p className="mt-1 text-xs text-[#666666] dark:text-[#B5B5AE]">
                  Diperbarui manual: {service.indicativeRate.updatedAt}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#555555] dark:text-[#D2D2CC]">
                  {service.indicativeRate.disclaimer}
                </p>
              </div>
            )}

            {/* Key Specs */}
            <dl className="mt-5 space-y-3 border-t border-[#EAEAEA] pt-5 text-sm sm:mt-6 dark:border-[#2C2C2C]">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <dt className="flex items-center gap-2 text-xs text-[#666666] sm:text-sm dark:text-[#B5B5AE]">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Kota Ketersediaan</span>
                </dt>
                <dd className="pl-6 font-medium text-[#171717] sm:pl-0 sm:text-right dark:text-white">
                  {formatCityLabel(item.city)}
                </dd>
              </div>

              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <dt className="flex items-center gap-2 text-xs text-[#666666] sm:text-sm dark:text-[#B5B5AE]">
                  <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Status</span>
                </dt>
                <dd className="pl-6 font-medium text-[#171717] sm:pl-0 sm:text-right dark:text-white">
                  {formatAvailabilityLabel(item.availability)}
                </dd>
              </div>

              {product && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <dt className="flex items-center gap-2 text-xs text-[#666666] sm:text-sm dark:text-[#B5B5AE]">
                    <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Pengantaran</span>
                  </dt>
                  <dd className="pl-6 font-medium text-[#171717] sm:pl-0 sm:text-right dark:text-white">
                    {formatDeliveryLabel(product.deliveryInfo)}
                  </dd>
                </div>
              )}

              {service?.operationalArea && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <dt className="text-xs text-[#666666] sm:text-sm dark:text-[#B5B5AE]">Area Operasional</dt>
                  <dd className="font-medium text-[#171717] sm:max-w-[60%] sm:text-right dark:text-white">
                    {service.operationalArea}
                  </dd>
                </div>
              )}

              {service?.distanceInfo && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <dt className="text-xs text-[#666666] sm:text-sm dark:text-[#B5B5AE]">Jarak / Lokasi</dt>
                  <dd className="font-medium text-[#171717] sm:max-w-[60%] sm:text-right dark:text-white">
                    {service.distanceInfo}
                  </dd>
                </div>
              )}

              {service?.route && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <dt className="text-xs text-[#666666] sm:text-sm dark:text-[#B5B5AE]">Rute</dt>
                  <dd className="font-medium text-[#171717] sm:text-right dark:text-white">{service.route}</dd>
                </div>
              )}

              {service?.capacity && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <dt className="flex items-center gap-2 text-xs text-[#666666] sm:text-sm dark:text-[#B5B5AE]">
                    <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Kapasitas</span>
                  </dt>
                  <dd className="pl-6 font-medium text-[#171717] sm:pl-0 sm:text-right dark:text-white">{service.capacity}</dd>
                </div>
              )}

              {service?.duration && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <dt className="flex items-center gap-2 text-xs text-[#666666] sm:text-sm dark:text-[#B5B5AE]">
                    <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Durasi</span>
                  </dt>
                  <dd className="pl-6 font-medium text-[#171717] sm:pl-0 sm:text-right dark:text-white">{service.duration}</dd>
                </div>
              )}

              {service?.language && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <dt className="flex items-center gap-2 text-xs text-[#666666] sm:text-sm dark:text-[#B5B5AE]">
                    <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Bahasa Layanan</span>
                  </dt>
                  <dd className="pl-6 font-medium text-[#171717] sm:pl-0 sm:text-right dark:text-white">{service.language}</dd>
                </div>
              )}
            </dl>

            {product?.deliveryNote && (
              <p className="mt-4 rounded-lg bg-[#F8F8F5] px-3.5 py-2.5 text-xs leading-relaxed text-[#555555] dark:bg-[#111111] dark:text-[#D2D2CC]">
                Catatan pengantaran: {product.deliveryNote}
              </p>
            )}

            {service?.serviceTerms && (
              <p className="mt-4 rounded-lg bg-[#F8F8F5] px-3.5 py-2.5 text-xs leading-relaxed text-[#555555] dark:bg-[#111111] dark:text-[#D2D2CC]">
                Ketentuan pelayanan: {service.serviceTerms}
              </p>
            )}

            {service?.facilities && service.facilities.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-[#171717] dark:text-white">Fasilitas / Termasuk</p>
                <p className="mt-1 text-xs leading-relaxed text-[#555555] dark:text-[#D2D2CC]">
                  {service.facilities.join(' · ')}
                </p>
              </div>
            )}

            {/* Mitra Box */}
            <div className="mt-6 border-t border-[#EAEAEA] pt-5 dark:border-[#2C2C2C]">
              <p className="text-xs text-[#666666] dark:text-[#B5B5AE]">Disediakan oleh Mitra</p>
              <div className="mt-1 flex items-center gap-2">
                <p className="font-display text-base font-semibold text-[#171717] dark:text-white">
                  {partner?.businessName ?? 'Mitra WASSA'}
                </p>
                {partner?.isVerified && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#171717] dark:text-[#F5C400]">
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    Terverifikasi
                  </span>
                )}
              </div>
              {partner && !partner.whatsapp && (
                <p className="mt-1 text-xs text-[#666666] dark:text-[#B5B5AE]">
                  Nomor langsung mitra belum diisi. Tombol di bawah akan menghubungkan ke WhatsApp resmi WASSA jika tersedia.
                </p>
              )}
            </div>

            <div className="mt-6">
              <WhatsAppButton
                partnerWhatsapp={partner?.whatsapp}
                partnerId={partner?.id}
                partnerName={partner?.businessName}
                partnerIsDemo={partner?.isDemoContact}
                entityType={kind}
                entityId={item.id}
                entityName={item.name}
                city={formatCityLabel(item.city)}
                message={waMessage}
                label={
                  kind === 'product'
                    ? 'Hubungi Mitra via WhatsApp'
                    : 'Hubungi Penyedia via WhatsApp'
                }
                variant="yellow"
                fullWidth
              />
              {item.isDemoData && (
                <p className="mt-2.5 text-center text-[11px] text-[#777777] dark:text-[#A3A39C]">
                  Data contoh (DEMO). Harga akhir, ketersediaan, dan pengantaran dikonfirmasi via WhatsApp.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl font-bold text-[#171717] dark:text-white">
              Rekomendasi Terkait
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((entry) => (
                <CatalogCard key={entry.id} item={entry} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

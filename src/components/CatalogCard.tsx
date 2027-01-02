import { BadgeCheck } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import type { UnifiedCatalogEntry } from '../utils/catalog';
import { formatAvailabilityLabel, formatPriceDisplay } from '../utils/catalog';
import { buildProductMessage, buildServiceMessage, formatCityLabel } from '../utils/whatsapp';
import { MediaVisual } from './MediaVisual';
import { WhatsAppButton } from './WhatsAppButton';

export function CatalogCard({ item }: { item: UnifiedCatalogEntry }) {
  const { dataset, navigate } = useWassa();
  const partner = dataset.partners.find((p) => p.id === item.partnerId);
  const category = dataset.categories.find((c) => c.id === item.categoryId);
  const price = formatPriceDisplay({
    priceSar: item.priceSar,
    priceIdr: item.priceIdr,
    priceLabel: item.priceLabel,
    unit: item.unit,
  });

  const openDetail = () => {
    navigate(
      item.kind === 'product'
        ? { page: 'product', slug: item.slug }
        : { page: 'service', slug: item.slug },
    );
  };

  const waMessage =
    item.kind === 'product'
      ? buildProductMessage(item.name, item.city)
      : buildServiceMessage(item.name, formatCityLabel(item.city));

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#EAEAEA] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(23,23,23,0.06)] dark:border-[#2C2C2C] dark:bg-[#171717] dark:hover:border-[#F5C400]/50">
      <button
        type="button"
        onClick={openDetail}
        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#171717]"
        aria-label={`Lihat detail ${item.name}`}
      >
        <MediaVisual
          src={item.imageUrl}
          alt={`${item.name} - ${formatCityLabel(item.city)}`}
          title={item.name}
          categoryLabel={item.kind === 'product' ? 'Produk' : 'Jasa'}
          iconName={category?.iconName}
          theme={item.visualTheme}
          aspectClass="aspect-[4/3]"
        />
      </button>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Metadata tanpa pill enclosure */}
        <p className="text-xs font-medium text-[#666666] dark:text-[#A8A8A0]">
          <span>{item.categoryName}</span>{' '}
          <span aria-hidden="true">·</span>{' '}
          <span>{formatCityLabel(item.city)}</span>
        </p>

        <h3 className="mt-1.5 font-display text-base leading-snug font-semibold text-[#171717] dark:text-white">
          <button
            type="button"
            onClick={openDetail}
            className="text-left transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-[#171717]"
          >
            {item.name}
          </button>
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
          <span
            className={`text-sm font-semibold ${
              price.isAskPrice ? 'text-[#555555] dark:text-[#C8C8C4]' : 'text-[#171717] dark:text-[#F5C400]'
            }`}
          >
            {price.primary}
          </span>
          {price.secondary && (
            <span className="text-xs text-[#666666] dark:text-[#9E9E96]">{price.secondary}</span>
          )}
        </div>

        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#666666] dark:text-[#B5B5AE]">
          <span className="truncate">{item.partnerName}</span>
          {item.partnerVerified && (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#171717] dark:text-[#F5C400]" aria-label="Mitra Terverifikasi Admin" />
          )}
        </p>

        <p className="mt-1 text-xs text-[#777777] dark:text-[#96968E]">
          {formatAvailabilityLabel(item.availability)}
          {item.isDemoData ? ' · Data Demo' : ''}
        </p>

        <div className="mt-auto grid grid-cols-2 items-center gap-2 pt-4 sm:pt-5">
          <button
            type="button"
            onClick={openDetail}
            className="h-10 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#171717] whitespace-nowrap transition-colors hover:border-[#171717] focus-visible:outline-2 focus-visible:outline-[#171717] sm:h-9 dark:border-[#333333] dark:bg-[#222222] dark:text-white dark:hover:border-[#F5C400]"
          >
            Detail
          </button>
          <WhatsAppButton
            partnerWhatsapp={partner?.whatsapp}
            partnerId={partner?.id}
            partnerName={partner?.businessName ?? partner?.name}
            partnerIsDemo={partner?.isDemoContact}
            entityType={item.kind}
            entityId={item.id}
            entityName={item.name}
            city={formatCityLabel(item.city)}
            message={waMessage}
            label="WhatsApp"
            variant="compact"
            className="h-10 sm:h-9"
          />
        </div>
      </div>
    </article>
  );
}

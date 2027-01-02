import { MessageCircle } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import { buildGeneralMessage, resolveWhatsAppLink } from '../utils/whatsapp';

interface WhatsAppButtonProps {
  partnerWhatsapp?: string;
  partnerId?: string;
  partnerName?: string;
  partnerIsDemo?: boolean;
  entityType: 'product' | 'service' | 'partner' | 'general';
  entityId: string;
  entityName: string;
  city?: string;
  message: string;
  label?: string;
  variant?: 'yellow' | 'black' | 'outline' | 'compact';
  className?: string;
  fullWidth?: boolean;
}

export function WhatsAppButton({
  partnerWhatsapp,
  partnerId,
  partnerName,
  partnerIsDemo,
  entityType,
  entityId,
  entityName,
  city,
  message,
  label = 'WhatsApp',
  variant = 'yellow',
  className = '',
  fullWidth = false,
}: WhatsAppButtonProps) {
  const { dataset, recordWhatsAppClick, showToast } = useWassa();

  const resolved = resolveWhatsAppLink({
    partnerWhatsapp,
    officialWhatsapp: dataset.settings.officialWhatsapp,
    message,
  });

  const variantClasses = {
    yellow:
      'bg-[#F5C400] text-[#171717] hover:bg-[#dfb200] font-semibold px-5 py-3 text-sm',
    black:
      'bg-[#171717] text-white hover:bg-[#2a2a2a] font-semibold px-5 py-3 text-sm',
    outline:
      'border border-[#171717] text-[#171717] bg-white hover:bg-[#171717] hover:text-white font-semibold px-4 py-2.5 text-sm',
    compact:
      'bg-[#F5C400] text-[#171717] hover:bg-[#dfb200] font-semibold px-3.5 py-2 text-xs',
  }[variant];

  if (!resolved.isAvailable || !resolved.url) {
    return (
      <span
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-[#F2F2EE] px-4 py-2.5 text-xs font-medium text-[#666666] ${fullWidth ? 'w-full' : ''} ${className}`}
      >
        Kontak belum tersedia
      </span>
    );
  }

  const handleClick = () => {
    recordWhatsAppClick({
      entityType,
      entityId,
      entityName,
      city,
      partnerId,
      partnerName,
      usedFallbackOfficial: resolved.usedFallbackOfficial,
    });

    if (resolved.usedFallbackOfficial) {
      showToast(
        dataset.settings.officialWhatsappIsDemo
          ? 'Mengarah ke WhatsApp resmi WASSA (nomor DEMO — ubah di Pengaturan Admin).'
          : 'Kontak mitra belum diisi. Menghubungkan ke WhatsApp resmi WASSA.',
        'neutral',
      );
    } else if (partnerIsDemo) {
      showToast(
        'Tautan WhatsApp terbuka dengan nomor contoh (DEMO). Perbarui nomor mitra asli di Admin Dashboard.',
        'neutral',
      );
    }
  };

  return (
    <a
      href={resolved.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`inline-flex min-h-[40px] max-w-full items-center justify-center gap-2 rounded-lg text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] ${
        fullWidth ? 'w-full whitespace-normal leading-tight' : 'whitespace-nowrap shrink-0'
      } ${variantClasses} ${className}`}
    >
      <MessageCircle className={`${variant === 'compact' ? 'h-3.5 w-3.5' : 'h-4 w-4'} shrink-0`} aria-hidden="true" />
      <span className="min-w-0">{label}</span>
    </a>
  );
}

export function FloatingWhatsAppButton() {
  const { dataset, recordWhatsAppClick, showToast } = useWassa();
  const message = buildGeneralMessage();
  const resolved = resolveWhatsAppLink({
    officialWhatsapp: dataset.settings.officialWhatsapp,
    message,
  });

  if (!resolved.isAvailable || !resolved.url) return null;

  return (
    <a
      href={resolved.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi WhatsApp Resmi WASSA"
      onClick={() => {
        recordWhatsAppClick({
          entityType: 'general',
          entityId: 'wassa-official',
          entityName: 'Kontak Umum WASSA',
          usedFallbackOfficial: true,
        });
        if (dataset.settings.officialWhatsappIsDemo) {
          showToast(
            'WhatsApp umum WASSA menggunakan nomor DEMO. Ubah di Pengaturan Website Admin.',
            'neutral',
          );
        }
      }}
      className="fixed right-6 bottom-6 z-40 hidden h-13 items-center justify-center gap-2 rounded-full bg-[#F5C400] px-5 text-[#171717] shadow-lg transition-transform duration-150 hover:scale-105 hover:bg-[#dfb200] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] md:inline-flex"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="text-sm font-semibold whitespace-nowrap">
        WhatsApp WASSA
      </span>
    </a>
  );
}

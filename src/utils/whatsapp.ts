import type { CityId } from '../types/wassa';

/**
 * Membersihkan nomor WhatsApp menjadi digit internasional tanpa '+', spasi, atau tanda baca.
 * Mengubah awalan '08' (Indonesia) menjadi '628'.
 */
export function sanitizeWhatsAppNumber(raw: string): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Validasi nomor WhatsApp internasional dasar (minimal 9 digit, maksimal 15 digit sesuai E.164).
 */
export function isValidWhatsAppNumber(raw: string): boolean {
  const clean = sanitizeWhatsAppNumber(raw);
  return clean.length >= 9 && clean.length <= 15;
}

export function formatCityLabel(city: CityId | string): string {
  if (city === 'makkah') return 'Makkah';
  if (city === 'madinah') return 'Madinah';
  if (city === 'both') return 'Makkah & Madinah';
  return city;
}

export function buildProductMessage(productName: string, city: CityId | string): string {
  return [
    "Assalamu'alaikum, saya mendapatkan informasi produk ini melalui WASSA.",
    '',
    `Nama Produk: ${productName}`,
    `Kota: ${formatCityLabel(city)}`,
    '',
    'Mohon informasi harga, ketersediaan, dan cara pemesanannya. Terima kasih.',
  ].join('\n');
}

export function buildServiceMessage(serviceName: string, location: string): string {
  return [
    "Assalamu'alaikum, saya mendapatkan informasi layanan ini melalui WASSA.",
    '',
    `Nama Layanan: ${serviceName}`,
    `Lokasi: ${location}`,
    '',
    'Mohon informasi harga, jadwal, dan ketersediaan layanan. Terima kasih.',
  ].join('\n');
}

export function buildGeneralMessage(topic?: string): string {
  if (topic === 'mitra') {
    return [
      "Assalamu'alaikum Tim WASSA,",
      '',
      'Saya tertarik untuk bergabung menjadi Mitra WASSA dan menawarkan produk/jasa di Makkah/Madinah.',
      'Mohon informasi syarat dan proses pendaftaran mitra. Terima kasih.',
    ].join('\n');
  }
  return [
    "Assalamu'alaikum Tim WASSA,",
    '',
    'Saya ingin bertanya mengenai kebutuhan produk atau layanan di Makkah dan Madinah. Terima kasih.',
  ].join('\n');
}

export interface WhatsAppLinkResolution {
  url: string | null;
  number: string;
  usedFallbackOfficial: boolean;
  isAvailable: boolean;
}

/**
 * Menghasilkan URL WhatsApp (https://wa.me/...) yang valid untuk mitra atau fallback resmi WASSA.
 * Jika keduanya kosong/tidak valid, mengembalikan url: null ("Kontak belum tersedia").
 */
export function resolveWhatsAppLink(params: {
  partnerWhatsapp?: string;
  officialWhatsapp?: string;
  message: string;
}): WhatsAppLinkResolution {
  const partnerClean = sanitizeWhatsAppNumber(params.partnerWhatsapp ?? '');
  if (isValidWhatsAppNumber(partnerClean)) {
    return {
      url: `https://wa.me/${partnerClean}?text=${encodeURIComponent(params.message)}`,
      number: partnerClean,
      usedFallbackOfficial: false,
      isAvailable: true,
    };
  }

  const officialClean = sanitizeWhatsAppNumber(params.officialWhatsapp ?? '');
  if (isValidWhatsAppNumber(officialClean)) {
    return {
      url: `https://wa.me/${officialClean}?text=${encodeURIComponent(params.message)}`,
      number: officialClean,
      usedFallbackOfficial: true,
      isAvailable: true,
    };
  }

  return {
    url: null,
    number: '',
    usedFallbackOfficial: false,
    isAvailable: false,
  };
}

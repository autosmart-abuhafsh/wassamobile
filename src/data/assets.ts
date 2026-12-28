function resolveLocalAsset(relativePath: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export const WASSA_ASSETS = {
  logo: resolveLocalAsset('assets/aistudio/WhatsApp_Image_2026-12-28_at_11.13.52_6e08d554.jpeg'),
  heroMakkah: resolveLocalAsset('src/assets/images/hero_masjidil_haram_1798433781844.jpg'),
  cityMadinah: resolveLocalAsset('src/assets/images/city_masjid_nabawi_1798433782858.jpg'),
  kurmaAjwa: resolveLocalAsset('src/assets/images/product_kurma_ajwa_1798433781906.jpg'),
  cokelatPistachio: resolveLocalAsset('src/assets/images/product_cokelat_pistachio_1798433782817.jpg'),
  parfumOud: resolveLocalAsset('src/assets/images/product_parfum_oud_1798433779521.jpg'),
  transportHaramain: resolveLocalAsset('src/assets/images/service_haramain_transport_1798433783374.jpg'),
} as const;

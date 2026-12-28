import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeWhatsAppNumber,
  isValidWhatsAppNumber,
  buildProductMessage,
  buildServiceMessage,
  resolveWhatsAppLink,
} from './whatsapp';
import {
  slugify,
  formatPriceDisplay,
  filterAndSortCatalog,
  matchesCity,
  type UnifiedCatalogEntry,
} from './catalog';
import { isSafeImageUrl, isValidAppsScriptUrl } from './security';

test('sanitizeWhatsAppNumber removes plus, spaces, dashes and converts leading 0 to 62', () => {
  assert.equal(sanitizeWhatsAppNumber('+62 812-3456-7890'), '6281234567890');
  assert.equal(sanitizeWhatsAppNumber('0812 3456 7890'), '6281234567890');
  assert.equal(sanitizeWhatsAppNumber('+966 50 000 0001'), '966500000001');
  assert.equal(sanitizeWhatsAppNumber(''), '');
});

test('isValidWhatsAppNumber validates international E.164 digit range', () => {
  assert.equal(isValidWhatsAppNumber('628123456789'), true);
  assert.equal(isValidWhatsAppNumber('966500000001'), true);
  assert.equal(isValidWhatsAppNumber('12345'), false);
  assert.equal(isValidWhatsAppNumber(''), false);
});

test('resolveWhatsAppLink prioritizes partner number and falls back cleanly', () => {
  const msg = buildProductMessage('Kurma Ajwa', 'madinah');
  assert.match(msg, /Nama Produk: Kurma Ajwa/);
  assert.match(msg, /Kota: Madinah/);

  const partnerRes = resolveWhatsAppLink({
    partnerWhatsapp: '+966 50 000 0001',
    officialWhatsapp: '6280000000099',
    message: msg,
  });
  assert.equal(partnerRes.isAvailable, true);
  assert.equal(partnerRes.usedFallbackOfficial, false);
  assert.ok(partnerRes.url?.startsWith('https://wa.me/966500000001?text='));

  const fallbackRes = resolveWhatsAppLink({
    partnerWhatsapp: '',
    officialWhatsapp: '6280000000099',
    message: buildServiceMessage('Carter Makkah–Madinah', 'Makkah'),
  });
  assert.equal(fallbackRes.isAvailable, true);
  assert.equal(fallbackRes.usedFallbackOfficial, true);
  assert.ok(fallbackRes.url?.startsWith('https://wa.me/6280000000099?text='));

  const unavailableRes = resolveWhatsAppLink({
    partnerWhatsapp: '',
    officialWhatsapp: '',
    message: msg,
  });
  assert.equal(unavailableRes.isAvailable, false);
  assert.equal(unavailableRes.url, null);
});

test('formatPriceDisplay handles SAR, IDR, label, and ask-price fallback', () => {
  assert.equal(formatPriceDisplay({}).primary, 'Tanyakan Harga');
  assert.equal(formatPriceDisplay({}).isAskPrice, true);
  assert.equal(formatPriceDisplay({ priceSar: 85, unit: 'kg' }).primary, 'SAR 85 / kg');
  assert.equal(formatPriceDisplay({ priceLabel: 'Mulai SAR 150' }).primary, 'Mulai SAR 150');
});

test('filterAndSortCatalog filters by query, city, item type, and sorts accurately', () => {
  const items: UnifiedCatalogEntry[] = [
    {
      kind: 'product',
      id: 'p1',
      slug: 'kurma-ajwa',
      name: 'Kurma Ajwa',
      categoryId: 'oleh-oleh',
      categoryName: 'Oleh-Oleh',
      subcategory: 'Kurma',
      city: 'madinah',
      partnerId: 'm1',
      partnerName: 'Mitra Madinah Demo',
      partnerVerified: true,
      description: 'Kurma ajwa pilihan',
      priceSar: 90,
      visualTheme: 'gold',
      availability: 'tersedia',
      isFeatured: true,
      popularityScore: 95,
      createdAt: '2026-12-01',
      isDemoData: true,
    },
    {
      kind: 'service',
      id: 's1',
      slug: 'carter-makkah-madinah',
      name: 'Carter Makkah–Madinah',
      categoryId: 'transportasi',
      categoryName: 'Transportasi',
      subcategory: 'Carter',
      city: 'both',
      partnerId: 'm2',
      partnerName: 'Mitra Transport Demo',
      partnerVerified: false,
      description: 'Armada nyaman antar kota',
      priceSar: 450,
      visualTheme: 'obsidian',
      availability: 'tersedia',
      isFeatured: true,
      popularityScore: 98,
      createdAt: '2026-12-10',
      isDemoData: true,
    },
    {
      kind: 'product',
      id: 'p2',
      slug: 'parfum-oud',
      name: 'Parfum Oud',
      categoryId: 'parfum',
      categoryName: 'Parfum',
      subcategory: 'Oud',
      city: 'makkah',
      partnerId: 'm1',
      partnerName: 'Mitra Makkah Demo',
      partnerVerified: true,
      description: 'Aroma oud khas Arab',
      priceSar: 120,
      visualTheme: 'obsidian',
      availability: 'habis',
      isFeatured: false,
      popularityScore: 80,
      createdAt: '2026-12-05',
      isDemoData: true,
    },
  ];

  assert.equal(matchesCity('both', 'makkah'), true);
  assert.equal(matchesCity('madinah', 'makkah'), false);

  const byQuery = filterAndSortCatalog(items, {
    query: 'kurma',
    city: 'semua',
    categoryId: 'semua',
    subcategory: 'semua',
    itemType: 'semua',
    onlyAvailable: false,
    sortBy: 'populer',
  });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, 'p1');

  const makkahAvailable = filterAndSortCatalog(items, {
    query: '',
    city: 'makkah',
    categoryId: 'semua',
    subcategory: 'semua',
    itemType: 'semua',
    onlyAvailable: true,
    sortBy: 'populer',
  });
  assert.equal(makkahAvailable.length, 1);
  assert.equal(makkahAvailable[0].id, 's1');

  const byPrice = filterAndSortCatalog(items, {
    query: '',
    city: 'semua',
    categoryId: 'semua',
    subcategory: 'semua',
    itemType: 'semua',
    onlyAvailable: false,
    sortBy: 'harga_terendah',
  });
  assert.deepEqual(
    byPrice.map((i) => i.id),
    ['p1', 'p2', 's1'],
  );
  assert.equal(slugify('Carter Makkah–Madinah!'), 'carter-makkahmadinah');
});

test('isSafeImageUrl allows relative, root-relative, base64 image, and https URLs only', () => {
  assert.equal(isSafeImageUrl(''), true);
  assert.equal(isSafeImageUrl('./assets/logo.png'), true);
  assert.equal(isSafeImageUrl('/src/assets/images/hero.jpg'), true);
  assert.equal(isSafeImageUrl('https://example.com/photo.jpg'), true);
  assert.equal(isSafeImageUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('data:text/html,<script>alert(1)</script>'), false);
});

test('isValidAppsScriptUrl strictly accepts https Google Apps Script hosts', () => {
  assert.equal(
    isValidAppsScriptUrl('https://script.google.com/macros/s/AKfycb123/exec'),
    true,
  );
  assert.equal(
    isValidAppsScriptUrl('https://script.googleusercontent.com/macros/echo?user_content_key=abc'),
    true,
  );
  assert.equal(isValidAppsScriptUrl('http://script.google.com/macros/s/AKfycb123/exec'), false);
  assert.equal(isValidAppsScriptUrl('https://evil.example.com/exec'), false);
  assert.equal(isValidAppsScriptUrl(''), false);
});

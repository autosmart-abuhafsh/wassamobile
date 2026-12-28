import React, { useState } from 'react';
import { Edit2, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import { useWassa } from '../../context/WassaContext';
import type {
  AvailabilityStatus,
  CityId,
  DeliveryOption,
  Product,
  ServiceItem,
} from '../../types/wassa';
import { formatAvailabilityLabel, formatPriceDisplay, slugify } from '../../utils/catalog';
import { formatCityLabel } from '../../utils/whatsapp';
import { isSafeImageUrl, sanitizeTextInput } from '../../utils/security';

export function AdminProductsPanel() {
  const { dataset, upsertProduct, deleteProduct, showToast } = useWassa();
  const [editing, setEditing] = useState<Product | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const openNew = () => {
    setEditing({
      id: `prod-${Date.now()}`,
      slug: '',
      name: '',
      categoryId: dataset.categories[0]?.id ?? 'oleh-oleh',
      subcategory: dataset.categories[0]?.subcategories[0] ?? 'Lainnya',
      city: 'makkah',
      partnerId: dataset.partners[0]?.id ?? '',
      description: '',
      priceSar: undefined,
      priceIdr: undefined,
      unit: 'pcs',
      imageUrl: '',
      visualTheme: 'gold',
      availability: 'tersedia',
      deliveryInfo: 'konfirmasi_mitra',
      deliveryNote: '',
      isFeatured: false,
      popularityScore: 70,
      createdAt: new Date().toISOString().slice(0, 10),
      isDemoData: true,
    });
    setIsOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing({ ...product });
    setIsOpen(true);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    if (file.size > 350 * 1024) {
      showToast('Ukuran gambar maksimal 350KB untuk penyimpanan demo browser.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditing((prev) => (prev ? { ...prev, imageUrl: reader.result as string } : null));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleanName = sanitizeTextInput(editing.name, 120);
    if (!cleanName) {
      showToast('Nama produk wajib diisi.', 'warning');
      return;
    }
    if (!editing.description.trim()) {
      showToast('Deskripsi produk wajib diisi.', 'warning');
      return;
    }
    if (editing.imageUrl && !isSafeImageUrl(editing.imageUrl)) {
      showToast('URL gambar tidak valid.', 'warning');
      return;
    }

    const next: Product = {
      ...editing,
      name: cleanName,
      slug: editing.slug ? slugify(editing.slug) : slugify(cleanName) || editing.id,
      description: sanitizeTextInput(editing.description, 1000),
      deliveryNote: editing.deliveryNote ? sanitizeTextInput(editing.deliveryNote, 300) : undefined,
      imageUrl: editing.imageUrl?.trim() || undefined,
    };

    upsertProduct(next);
    setIsOpen(false);
    setEditing(null);
    showToast(`Produk "${cleanName}" berhasil disimpan (Mode Demo).`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#171717] dark:text-white">Manajemen Produk</h2>
          <p className="text-sm text-[#666666] dark:text-[#B5B5AE]">
            Kelola etalase kurma, makanan, parfum, fashion, dan oleh-oleh ({dataset.products.length} item).
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F5C400] px-4 text-sm font-semibold text-[#171717] hover:bg-[#dfb200]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Produk</span>
        </button>
      </div>

      {isOpen && editing && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#171717] bg-white p-6 dark:border-[#F5C400]/60 dark:bg-[#171717]"
        >
          <div className="mb-5 flex items-center justify-between border-b border-[#EAEAEA] pb-3 dark:border-[#2C2C2C]">
            <h3 className="font-display text-base font-bold text-[#171717] dark:text-white">
              {dataset.products.some((p) => p.id === editing.id) ? 'Edit Produk' : 'Tambah Produk Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup form produk"
              className="rounded-md p-1 text-[#666666] hover:bg-[#F8F8F5] hover:text-[#171717] dark:text-[#B5B5AE] dark:hover:bg-[#222222] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="prod-name" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Nama Produk *
              </label>
              <input
                id="prod-name"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
                placeholder="Contoh: Kurma Sukari 1kg"
              />
            </div>

            <div>
              <label htmlFor="prod-cat" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Kategori
              </label>
              <select
                id="prod-cat"
                value={editing.categoryId}
                onChange={(e) => {
                  const cat = dataset.categories.find((c) => c.id === e.target.value);
                  setEditing({
                    ...editing,
                    categoryId: e.target.value,
                    subcategory: cat?.subcategories[0] ?? 'Lainnya',
                  });
                }}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                {dataset.categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-sub" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Subkategori
              </label>
              <input
                id="prod-sub"
                value={editing.subcategory}
                onChange={(e) => setEditing({ ...editing, subcategory: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="prod-city" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Kota Ketersediaan
              </label>
              <select
                id="prod-city"
                value={editing.city}
                onChange={(e) => setEditing({ ...editing, city: e.target.value as CityId })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                <option value="makkah">Makkah</option>
                <option value="madinah">Madinah</option>
                <option value="both">Makkah & Madinah</option>
              </select>
            </div>

            <div>
              <label htmlFor="prod-partner" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Mitra Penyedia
              </label>
              <select
                id="prod-partner"
                value={editing.partnerId}
                onChange={(e) => setEditing({ ...editing, partnerId: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                {dataset.partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.businessName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-avail" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Status Ketersediaan
              </label>
              <select
                id="prod-avail"
                value={editing.availability}
                onChange={(e) =>
                  setEditing({ ...editing, availability: e.target.value as AvailabilityStatus })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                <option value="tersedia">Tersedia</option>
                <option value="terbatas">Stok Terbatas</option>
                <option value="konfirmasi">Perlu Konfirmasi</option>
                <option value="habis">Sementara Habis</option>
              </select>
            </div>

            <div>
              <label htmlFor="prod-sar" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Harga SAR (kosongkan jika Tanyakan Harga)
              </label>
              <input
                id="prod-sar"
                type="number"
                min={0}
                value={editing.priceSar ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    priceSar: e.target.value === '' ? undefined : Number(e.target.value),
                  })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm tabular-nums focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="prod-idr" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Estimasi Rupiah (opsional)
              </label>
              <input
                id="prod-idr"
                type="number"
                min={0}
                value={editing.priceIdr ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    priceIdr: e.target.value === '' ? undefined : Number(e.target.value),
                  })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm tabular-nums focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="prod-unit" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Satuan (box / kg / pcs)
              </label>
              <input
                id="prod-unit"
                value={editing.unit ?? ''}
                onChange={(e) => setEditing({ ...editing, unit: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="prod-delivery" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Info Pengantaran
              </label>
              <select
                id="prod-delivery"
                value={editing.deliveryInfo}
                onChange={(e) =>
                  setEditing({ ...editing, deliveryInfo: e.target.value as DeliveryOption })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                <option value="antar_hotel">Bisa diantar ke hotel</option>
                <option value="ambil_langsung">Bisa diambil langsung</option>
                <option value="konfirmasi_mitra">Pengantaran berdasarkan konfirmasi mitra</option>
                <option value="belum_tersedia">Pengantaran belum tersedia</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="prod-img" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                URL Foto Produk atau Upload Lokal (Maks. 350KB)
              </label>
              <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                <input
                  id="prod-img"
                  value={editing.imageUrl ?? ''}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  placeholder="https://... atau ./assets/..."
                  className="h-10 flex-1 rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
                />
                <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-[#F8F8F5] px-4 text-xs font-semibold text-[#171717] hover:bg-[#EAEAE4] dark:border-[#333333] dark:bg-[#222222] dark:text-white">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Upload Foto</span>
                  <input type="file" accept="image/*" onChange={handleImageFile} className="sr-only" />
                </label>
              </div>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="prod-desc" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Deskripsi Produk *
              </label>
              <textarea
                id="prod-desc"
                required
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-transparent p-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#171717] dark:text-[#EAEAE4]">
                <input
                  type="checkbox"
                  checked={editing.isFeatured}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  className="h-4 w-4 accent-[#171717] dark:accent-[#F5C400]"
                />
                <span>Tandai sebagai Produk Unggulan di Beranda</span>
              </label>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg border border-[#EAEAEA] px-4 py-2 text-sm font-semibold text-[#171717] hover:bg-[#F8F8F5] dark:border-[#333333] dark:text-white dark:hover:bg-[#222222]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#171717] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2a2a2a] dark:bg-[#F5C400] dark:text-[#171717]"
            >
              Simpan Produk
            </button>
          </div>
        </form>
      )}

      {/* Responsive Card/Table List */}
      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white dark:border-[#2C2C2C] dark:bg-[#171717]">
        <div className="divide-y divide-[#EAEAEA] dark:divide-[#262626]">
          {dataset.products.map((prod) => {
            const partner = dataset.partners.find((p) => p.id === prod.partnerId);
            const price = formatPriceDisplay({
              priceSar: prod.priceSar,
              priceIdr: prod.priceIdr,
              unit: prod.unit,
            });
            return (
              <div
                key={prod.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-sm font-semibold text-[#171717] dark:text-white">{prod.name}</p>
                    {prod.isFeatured && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8B6F00] dark:text-[#F5C400]">
                        <Star className="h-3.5 w-3.5 fill-[#F5C400] text-[#F5C400]" aria-hidden="true" />
                        Unggulan
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#666666] dark:text-[#B5B5AE]">
                    {formatCityLabel(prod.city)} · {price.primary} · {formatAvailabilityLabel(prod.availability)} ·{' '}
                    {partner?.businessName ?? 'Tanpa Mitra'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(prod)}
                    aria-label={`Edit ${prod.name}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#171717] hover:border-[#171717] dark:border-[#333333] dark:text-white dark:hover:border-[#F5C400]"
                  >
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteProduct(prod.id);
                      showToast(`Produk "${prod.name}" dihapus.`, 'neutral');
                    }}
                    aria-label={`Hapus ${prod.name}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#A12020] hover:bg-[#FDF2F2] dark:border-[#4A2020] dark:text-[#FCA5A5] dark:hover:bg-[#2A1515]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function AdminServicesPanel() {
  const { dataset, upsertService, deleteService, showToast } = useWassa();
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const openNew = () => {
    setEditing({
      id: `serv-${Date.now()}`,
      slug: '',
      name: '',
      categoryId: 'transportasi',
      subcategory: 'Carter Makkah–Madinah',
      city: 'both',
      partnerId: dataset.partners[0]?.id ?? '',
      description: '',
      operationalArea: 'Makkah & Madinah',
      serviceTerms: 'Harga dan jadwal dikonfirmasi langsung melalui WhatsApp penyedia.',
      priceSar: undefined,
      priceIdr: undefined,
      priceLabel: '',
      duration: '',
      language: 'Bahasa Indonesia',
      capacity: '',
      route: '',
      visualTheme: 'obsidian',
      availability: 'tersedia',
      isFeatured: false,
      popularityScore: 70,
      createdAt: new Date().toISOString().slice(0, 10),
      isDemoData: true,
    });
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleanName = sanitizeTextInput(editing.name, 120);
    if (!cleanName || !editing.description.trim()) {
      showToast('Nama layanan dan deskripsi wajib diisi.', 'warning');
      return;
    }

    const next: ServiceItem = {
      ...editing,
      name: cleanName,
      slug: editing.slug ? slugify(editing.slug) : slugify(cleanName) || editing.id,
      description: sanitizeTextInput(editing.description, 1000),
      operationalArea: sanitizeTextInput(editing.operationalArea, 200),
      serviceTerms: sanitizeTextInput(editing.serviceTerms, 400),
    };

    upsertService(next);
    setIsOpen(false);
    setEditing(null);
    showToast(`Layanan "${cleanName}" berhasil disimpan (Mode Demo).`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#171717] dark:text-white">Manajemen Jasa</h2>
          <p className="text-sm text-[#666666] dark:text-[#B5B5AE]">
            Kelola direktori hotel, transportasi, mutowif, laundry, dan city tour ({dataset.services.length} layanan).
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F5C400] px-4 text-sm font-semibold text-[#171717] hover:bg-[#dfb200]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Jasa</span>
        </button>
      </div>

      {isOpen && editing && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-[#171717] bg-white p-6 dark:border-[#F5C400]/60 dark:bg-[#171717]">
          <div className="mb-5 flex items-center justify-between border-b border-[#EAEAEA] pb-3 dark:border-[#2C2C2C]">
            <h3 className="font-display text-base font-bold text-[#171717] dark:text-white">
              {dataset.services.some((s) => s.id === editing.id) ? 'Edit Layanan' : 'Tambah Layanan Baru'}
            </h3>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup form layanan"
              className="rounded-md p-1 text-[#666666] hover:bg-[#F8F8F5] dark:text-[#B5B5AE] dark:hover:bg-[#222222]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="serv-name" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Nama Layanan *
              </label>
              <input
                id="serv-name"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="serv-cat" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Kategori
              </label>
              <select
                id="serv-cat"
                value={editing.categoryId}
                onChange={(e) => {
                  const cat = dataset.categories.find((c) => c.id === e.target.value);
                  setEditing({
                    ...editing,
                    categoryId: e.target.value,
                    subcategory: cat?.subcategories[0] ?? 'Lainnya',
                  });
                }}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                {dataset.categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="serv-city" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Kota Pelayanan
              </label>
              <select
                id="serv-city"
                value={editing.city}
                onChange={(e) => setEditing({ ...editing, city: e.target.value as CityId })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                <option value="makkah">Makkah</option>
                <option value="madinah">Madinah</option>
                <option value="both">Makkah & Madinah</option>
              </select>
            </div>

            <div>
              <label htmlFor="serv-partner" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Penyedia / Mitra
              </label>
              <select
                id="serv-partner"
                value={editing.partnerId}
                onChange={(e) => setEditing({ ...editing, partnerId: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                {dataset.partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.businessName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="serv-area" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Area Operasional
              </label>
              <input
                id="serv-area"
                value={editing.operationalArea}
                onChange={(e) => setEditing({ ...editing, operationalArea: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="serv-price-label" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Label Harga (mis. Mulai SAR 450)
              </label>
              <input
                id="serv-price-label"
                value={editing.priceLabel ?? ''}
                onChange={(e) => setEditing({ ...editing, priceLabel: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="serv-avail" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Status Layanan
              </label>
              <select
                id="serv-avail"
                value={editing.availability}
                onChange={(e) =>
                  setEditing({ ...editing, availability: e.target.value as AvailabilityStatus })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                <option value="tersedia">Tersedia</option>
                <option value="terbatas">Terbatas</option>
                <option value="konfirmasi">Perlu Konfirmasi</option>
                <option value="habis">Sementara Tutup</option>
              </select>
            </div>

            <div>
              <label htmlFor="serv-img" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                URL Gambar Pendukung (opsional)
              </label>
              <input
                id="serv-img"
                value={editing.imageUrl ?? ''}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="serv-desc" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Deskripsi Layanan *
              </label>
              <textarea
                id="serv-desc"
                required
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-transparent p-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="serv-terms" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Ketentuan Pelayanan
              </label>
              <input
                id="serv-terms"
                value={editing.serviceTerms}
                onChange={(e) => setEditing({ ...editing, serviceTerms: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#171717] dark:text-[#EAEAE4]">
                <input
                  type="checkbox"
                  checked={editing.isFeatured}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  className="h-4 w-4 accent-[#171717] dark:accent-[#F5C400]"
                />
                <span>Tandai sebagai Layanan Unggulan</span>
              </label>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg border border-[#EAEAEA] px-4 py-2 text-sm font-semibold text-[#171717] hover:bg-[#F8F8F5] dark:border-[#333333] dark:text-white dark:hover:bg-[#222222]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#171717] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2a2a2a] dark:bg-[#F5C400] dark:text-[#171717]"
            >
              Simpan Jasa
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white dark:border-[#2C2C2C] dark:bg-[#171717]">
        <div className="divide-y divide-[#EAEAEA] dark:divide-[#262626]">
          {dataset.services.map((serv) => {
            const partner = dataset.partners.find((p) => p.id === serv.partnerId);
            const price = formatPriceDisplay({
              priceSar: serv.priceSar,
              priceIdr: serv.priceIdr,
              priceLabel: serv.priceLabel,
            });
            return (
              <div
                key={serv.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-[#171717] dark:text-white">{serv.name}</p>
                  <p className="mt-1 text-xs text-[#666666] dark:text-[#B5B5AE]">
                    {formatCityLabel(serv.city)} · {price.primary} · {formatAvailabilityLabel(serv.availability)} ·{' '}
                    {partner?.businessName ?? 'Tanpa Mitra'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing({ ...serv });
                      setIsOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#171717] hover:border-[#171717] dark:border-[#333333] dark:text-white dark:hover:border-[#F5C400]"
                  >
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteService(serv.id);
                      showToast(`Layanan "${serv.name}" dihapus.`, 'neutral');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#A12020] hover:bg-[#FDF2F2] dark:border-[#4A2020] dark:text-[#FCA5A5] dark:hover:bg-[#2A1515]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

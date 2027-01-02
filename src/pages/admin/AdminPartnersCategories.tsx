import React, { useState } from 'react';
import { BadgeCheck, Edit2, Plus, Trash2, X } from 'lucide-react';
import { useWassa } from '../../context/WassaContext';
import type { Category, CityId, Partner } from '../../types/wassa';
import { formatCityLabel, isValidWhatsAppNumber, sanitizeWhatsAppNumber } from '../../utils/whatsapp';
import { slugify } from '../../utils/catalog';
import { sanitizeTextInput } from '../../utils/security';

export function AdminPartnersPanel() {
  const { dataset, upsertPartner, deletePartner, showToast } = useWassa();
  const [editing, setEditing] = useState<Partner | null>(null);

  const openNew = () => {
    setEditing({
      id: `partner-${Date.now()}`,
      name: '',
      businessName: '',
      whatsapp: '',
      isDemoContact: false,
      city: 'makkah',
      categoryIds: [],
      description: '',
      isVerified: false,
      isFeatured: false,
      isActive: true,
      joinedAt: new Date().toISOString().slice(0, 10),
      isDemoData: true,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.businessName.trim() || !editing.name.trim()) {
      showToast('Nama mitra dan nama usaha wajib diisi.', 'warning');
      return;
    }

    const cleanWa = sanitizeWhatsAppNumber(editing.whatsapp);
    if (editing.whatsapp.trim() && !isValidWhatsAppNumber(cleanWa)) {
      showToast('Format nomor WhatsApp tidak valid. Gunakan format internasional seperti 62812... atau 96650...', 'warning');
      return;
    }

    upsertPartner({
      ...editing,
      name: sanitizeTextInput(editing.name, 100),
      businessName: sanitizeTextInput(editing.businessName, 120),
      whatsapp: cleanWa,
      description: sanitizeTextInput(editing.description, 500),
    });
    setEditing(null);
    showToast('Data mitra berhasil disimpan (Mode Demo).', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#171717] dark:text-white">Manajemen Mitra</h2>
          <p className="text-sm text-[#666666] dark:text-[#B5B5AE]">
            Status verifikasi hanya diberikan manual oleh admin setelah proses pemeriksaan.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F5C400] px-4 text-sm font-semibold text-[#171717] hover:bg-[#dfb200]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Mitra</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-[#171717] bg-white p-6 dark:border-[#F5C400]/60 dark:bg-[#171717]">
          <div className="mb-4 flex items-center justify-between border-b border-[#EAEAEA] pb-3 dark:border-[#2C2C2C]">
            <h3 className="font-display text-base font-bold text-[#171717] dark:text-white">Form Data Mitra</h3>
            <button type="button" onClick={() => setEditing(null)} aria-label="Tutup form mitra">
              <X className="h-4 w-4 text-[#666666] dark:text-[#B5B5AE]" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="pt-biz" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Nama Usaha *
              </label>
              <input
                id="pt-biz"
                required
                value={editing.businessName}
                onChange={(e) => setEditing({ ...editing, businessName: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="pt-name" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Nama Penanggung Jawab *
              </label>
              <input
                id="pt-name"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="pt-wa" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Nomor WhatsApp (Format Internasional, mis. 96650... / 62812...)
              </label>
              <input
                id="pt-wa"
                value={editing.whatsapp}
                onChange={(e) => setEditing({ ...editing, whatsapp: e.target.value })}
                placeholder="Kosongkan jika belum tersedia"
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 font-mono text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="pt-city" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Kota Operasional
              </label>
              <select
                id="pt-city"
                value={editing.city}
                onChange={(e) => setEditing({ ...editing, city: e.target.value as CityId })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                <option value="makkah">Makkah</option>
                <option value="madinah">Madinah</option>
                <option value="both">Makkah & Madinah</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="pt-desc" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Deskripsi Mitra
              </label>
              <textarea
                id="pt-desc"
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#EAEAEA] bg-transparent p-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div className="flex flex-wrap gap-5 md:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#171717] dark:text-[#EAEAE4]">
                <input
                  type="checkbox"
                  checked={editing.isVerified}
                  onChange={(e) => setEditing({ ...editing, isVerified: e.target.checked })}
                  className="h-4 w-4 accent-[#171717] dark:accent-[#F5C400]"
                />
                <span>Mitra Terverifikasi</span>
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#171717] dark:text-[#EAEAE4]">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  className="h-4 w-4 accent-[#171717] dark:accent-[#F5C400]"
                />
                <span>Status Aktif</span>
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#171717] dark:text-[#EAEAE4]">
                <input
                  type="checkbox"
                  checked={editing.isDemoContact}
                  onChange={(e) => setEditing({ ...editing, isDemoContact: e.target.checked })}
                  className="h-4 w-4 accent-[#171717] dark:accent-[#F5C400]"
                />
                <span>Tandai nomor sebagai DEMO</span>
              </label>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-[#EAEAEA] px-4 py-2 text-sm font-semibold text-[#171717] dark:border-[#333333] dark:text-white">
              Batal
            </button>
            <button type="submit" className="rounded-lg bg-[#171717] px-5 py-2 text-sm font-semibold text-white dark:bg-[#F5C400] dark:text-[#171717]">
              Simpan Mitra
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white dark:border-[#2C2C2C] dark:bg-[#171717]">
        <div className="divide-y divide-[#EAEAEA] dark:divide-[#262626]">
          {dataset.partners.map((partner) => (
            <div key={partner.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-display text-sm font-semibold text-[#171717] dark:text-white">
                    {partner.businessName}
                  </p>
                  {partner.isVerified && (
                    <BadgeCheck className="h-4 w-4 text-[#171717] dark:text-[#F5C400]" aria-label="Terverifikasi" />
                  )}
                </div>
                <p className="mt-1 text-xs text-[#666666] dark:text-[#B5B5AE]">
                  {partner.name} · {formatCityLabel(partner.city)} · WA:{' '}
                  <span className="font-mono">{partner.whatsapp || 'Belum diisi'}</span>
                  {partner.isActive ? ' · Aktif' : ' · Nonaktif'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing({ ...partner })}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#171717] hover:border-[#171717] dark:border-[#333333] dark:text-white dark:hover:border-[#F5C400]"
                >
                  <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deletePartner(partner.id);
                    showToast(`Mitra "${partner.businessName}" dihapus.`, 'neutral');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#A12020] hover:bg-[#FDF2F2] dark:border-[#4A2020] dark:text-[#FCA5A5] dark:hover:bg-[#2A1515]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminCategoriesPanel() {
  const { dataset, upsertCategory, deleteCategory, showToast } = useWassa();
  const [editing, setEditing] = useState<(Category & { subRaw: string }) | null>(null);

  const openNew = () => {
    setEditing({
      id: `cat-${Date.now()}`,
      slug: '',
      name: '',
      shortLabel: '',
      description: '',
      iconName: 'LayoutGrid',
      subcategories: [],
      subRaw: '',
      order: dataset.categories.length + 1,
      type: 'keduanya',
      showInQuickMenu: false,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) {
      showToast('Nama kategori wajib diisi.', 'warning');
      return;
    }
    const cleanName = sanitizeTextInput(editing.name, 80);
    const { subRaw, ...rest } = editing;
    upsertCategory({
      ...rest,
      name: cleanName,
      shortLabel: sanitizeTextInput(rest.shortLabel || cleanName, 24),
      slug: slugify(cleanName),
      subcategories: subRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setEditing(null);
    showToast(`Kategori "${cleanName}" disimpan.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#171717] dark:text-white">Manajemen Kategori</h2>
          <p className="text-sm text-[#666666] dark:text-[#B5B5AE]">
            Atur kategori utama, subkategori, ikon, dan urutan tampil ({dataset.categories.length} kategori).
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F5C400] px-4 text-sm font-semibold text-[#171717] hover:bg-[#dfb200]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-[#171717] bg-white p-6 dark:border-[#F5C400]/60 dark:bg-[#171717]">
          <div className="mb-4 flex items-center justify-between border-b border-[#EAEAEA] pb-3 dark:border-[#2C2C2C]">
            <h3 className="font-display text-base font-bold text-[#171717] dark:text-white">Form Kategori</h3>
            <button type="button" onClick={() => setEditing(null)} aria-label="Tutup form kategori">
              <X className="h-4 w-4 text-[#666666] dark:text-[#B5B5AE]" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="cat-name" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Nama Kategori *
              </label>
              <input
                id="cat-name"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="cat-short" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Label Singkat (Quick Category)
              </label>
              <input
                id="cat-short"
                value={editing.shortLabel}
                onChange={(e) => setEditing({ ...editing, shortLabel: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="cat-order" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Urutan Tampil
              </label>
              <input
                id="cat-order"
                type="number"
                min={1}
                value={editing.order}
                onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) || 1 })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm tabular-nums focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div>
              <label htmlFor="cat-icon" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Nama Ikon Lucide
              </label>
              <select
                id="cat-icon"
                value={editing.iconName}
                onChange={(e) => setEditing({ ...editing, iconName: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:bg-[#111111] dark:text-white dark:focus:border-[#F5C400]"
              >
                {['Building2', 'Bus', 'Banknote', 'Utensils', 'Cookie', 'Coffee', 'Sparkles', 'ShoppingBag', 'Gift', 'FileCheck2', 'Compass', 'Shirt', 'WashingMachine', 'Home', 'Store', 'UserRound', 'Droplets', 'Flame', 'LayoutGrid'].map(
                  (icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="cat-subs" className="block text-xs font-semibold text-[#171717] dark:text-[#F5F5F2]">
                Subkategori (pisahkan dengan koma)
              </label>
              <input
                id="cat-subs"
                value={editing.subRaw}
                onChange={(e) => setEditing({ ...editing, subRaw: e.target.value })}
                className="mt-1 h-10 w-full rounded-lg border border-[#EAEAEA] bg-transparent px-3 text-sm focus:border-[#171717] focus:outline-none dark:border-[#333333] dark:text-white dark:focus:border-[#F5C400]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#171717] dark:text-[#EAEAE4]">
                <input
                  type="checkbox"
                  checked={editing.showInQuickMenu}
                  onChange={(e) => setEditing({ ...editing, showInQuickMenu: e.target.checked })}
                  className="h-4 w-4 accent-[#171717] dark:accent-[#F5C400]"
                />
                <span>Tampilkan di Quick Category Beranda</span>
              </label>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-[#EAEAEA] px-4 py-2 text-sm font-semibold text-[#171717] dark:border-[#333333] dark:text-white">
              Batal
            </button>
            <button type="submit" className="rounded-lg bg-[#171717] px-5 py-2 text-sm font-semibold text-white dark:bg-[#F5C400] dark:text-[#171717]">
              Simpan Kategori
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white dark:border-[#2C2C2C] dark:bg-[#171717]">
        <div className="divide-y divide-[#EAEAEA] dark:divide-[#262626]">
          {[...dataset.categories]
            .sort((a, b) => a.order - b.order)
            .map((cat) => (
              <div key={cat.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-display text-sm font-semibold text-[#171717] dark:text-white">
                    <span className="mr-2 font-mono text-xs text-[#777777] tabular-nums dark:text-[#F5C400]">
                      #{cat.order}
                    </span>
                    {cat.name}
                  </p>
                  <p className="mt-1 text-xs text-[#666666] dark:text-[#B5B5AE]">
                    {cat.subcategories.slice(0, 4).join(' · ')}
                    {cat.subcategories.length > 4 ? ` (+${cat.subcategories.length - 4})` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...cat, subRaw: cat.subcategories.join(', ') })}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#171717] hover:border-[#171717] dark:border-[#333333] dark:text-white dark:hover:border-[#F5C400]"
                  >
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCategory(cat.id);
                      showToast(`Kategori "${cat.name}" dihapus.`, 'neutral');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] px-3 py-1.5 text-xs font-semibold text-[#A12020] hover:bg-[#FDF2F2] dark:border-[#4A2020] dark:text-[#FCA5A5] dark:hover:bg-[#2A1515]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

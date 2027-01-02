import { CheckCircle2, Handshake, ShieldCheck, Users } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import { WASSA_ASSETS } from '../data/assets';
import { buildGeneralMessage } from '../utils/whatsapp';
import { WhatsAppButton } from '../components/WhatsAppButton';

const MISSIONS = [
  'Mempermudah jamaah menemukan kebutuhan di Makkah dan Madinah.',
  'Menghubungkan pembeli dari Indonesia dengan penyedia produk dan jasa di Arab Saudi.',
  'Menyediakan etalase digital yang informatif dan mudah diakses.',
  'Membantu mitra lokal memperluas jangkauan pelanggan.',
  'Menghemat waktu jamaah agar dapat lebih fokus menjalankan ibadah.',
];

export function AboutPage() {
  const { dataset } = useWassa();

  return (
    <div className="bg-[#F8F8F5] py-12 transition-colors dark:bg-[#0B0B0B] md:py-16">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-8">
        {/* Intro */}
        <section className="grid gap-10 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div>
            <p className="text-sm font-medium text-[#666666] dark:text-[#F5C400]">Tentang WASSA</p>
            <h1 className="mt-2 font-display text-balance text-3xl font-bold tracking-tight text-[#171717] dark:text-white md:text-5xl">
              {dataset.settings.tagline}
            </h1>
            <p className="mt-2 text-sm font-medium text-[#555555] dark:text-[#B5B5AE]">
              {dataset.settings.altTagline}
            </p>
            <p className="mt-5 text-base leading-relaxed text-[#444444] dark:text-[#D2D2CC]">
              {dataset.settings.description} WASSA bekerja sama dengan warga Indonesia yang berdomisili di Arab Saudi serta jaringan penyedia produk dan jasa lokal di Makkah dan Madinah.
            </p>
          </div>

          <div className="flex justify-center md:justify-end">
            <div className="flex flex-col items-center rounded-2xl border border-[#EAEAEA] bg-white p-8 text-center dark:border-[#2C2C2C] dark:bg-[#171717]">
              <span className="inline-flex h-44 w-44 items-center justify-center overflow-hidden rounded-full bg-[#F5C400] shadow-sm">
                <img
                  src={WASSA_ASSETS.logo}
                  alt="Logo resmi WASSA"
                  className="h-full w-full scale-[1.15] object-cover"
                />
              </span>
              <p className="mt-4 font-display text-lg font-bold text-[#171717] dark:text-white">WASSA</p>
              <p className="mt-1 text-xs text-[#666666] dark:text-[#B5B5AE]">Haramain Digital Service & Commerce Hub</p>
            </div>
          </div>
        </section>

        {/* Visi & Misi */}
        <section className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#2C2C2C] bg-[#171717] p-8 text-white">
            <h2 className="font-display text-xl font-bold text-[#F5C400]">Visi Kami</h2>
            <p className="mt-4 text-base leading-relaxed text-[#E5E5DF]">
              Menjadi pusat informasi dan penghubung digital terpercaya bagi masyarakat Indonesia untuk mendapatkan berbagai kebutuhan di Tanah Suci.
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] bg-white p-8 dark:border-[#2C2C2C] dark:bg-[#171717]">
            <h2 className="font-display text-xl font-bold text-[#171717] dark:text-white">Misi Kami</h2>
            <ul className="mt-4 space-y-3">
              {MISSIONS.map((mission) => (
                <li key={mission} className="flex items-start gap-3 text-sm leading-relaxed text-[#444444] dark:text-[#D2D2CC]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#171717] dark:text-[#F5C400]" aria-hidden="true" />
                  <span>{mission}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Manfaat */}
        <section className="mt-14 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2C2C2C] dark:bg-[#171717]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5C400] text-[#171717]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#171717] dark:text-white">
              Manfaat untuk Jamaah
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#666666] dark:text-[#B5B5AE]">
              Informasi terstruktur berdasarkan kota Makkah dan Madinah, lengkap dengan opsi pengantaran serta kontak langsung mitra via WhatsApp.
            </p>
          </div>

          <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2C2C2C] dark:bg-[#171717]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#171717] text-[#F5C400] dark:bg-[#262626]">
              <Handshake className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#171717] dark:text-white">
              Manfaat untuk Mitra
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#666666] dark:text-[#B5B5AE]">
              Etalase digital yang rapi membantu usaha warga Indonesia maupun penyedia lokal menjangkau calon jamaah dan keluarga jamaah lebih luas.
            </p>
          </div>

          <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 dark:border-[#2C2C2C] dark:bg-[#171717]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F8F8F5] text-[#171717] dark:bg-[#262626] dark:text-[#F5C400]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#171717] dark:text-white">
              Transparansi Informasi
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#666666] dark:text-[#B5B5AE]">
              Badge verifikasi hanya diberikan melalui pemeriksaan admin. Layanan berizin seperti visa dan dokumen perjalanan hanya dirujuk ke mitra berwenang.
            </p>
          </div>
        </section>

        {/* CTA Gabung Mitra */}
        <section className="mt-10 flex flex-col items-stretch justify-between gap-5 rounded-2xl bg-[#F5C400] p-6 sm:mt-14 sm:gap-6 sm:p-8 md:flex-row md:items-center md:p-10">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold text-[#171717] md:text-3xl">
              Punya Produk atau Jasa di Makkah & Madinah?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#2D2600] md:text-base">
              Daftarkan usaha Anda untuk tampil di direktori WASSA dan terhubung langsung dengan jamaah Indonesia melalui WhatsApp.
            </p>
          </div>

          <div className="shrink-0">
            <WhatsAppButton
              entityType="general"
              entityId="gabung-mitra"
              entityName="Pendaftaran Mitra WASSA"
              message={buildGeneralMessage('mitra')}
              label="Gabung Menjadi Mitra WASSA"
              variant="black"
              fullWidth
              className="md:w-auto md:whitespace-nowrap"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

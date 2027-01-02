import { Instagram, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import { WASSA_ASSETS } from '../data/assets';
import { buildGeneralMessage, resolveWhatsAppLink } from '../utils/whatsapp';

export function Footer() {
  const { dataset, navigate, goToCatalog, recordWhatsAppClick } = useWassa();
  const wa = resolveWhatsAppLink({
    officialWhatsapp: dataset.settings.officialWhatsapp,
    message: buildGeneralMessage(),
  });

  const featuredCats = dataset.categories.slice(0, 6);

  return (
    <footer className="border-t border-[#262626] bg-[#101010] pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-white md:pb-0">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F5C400]">
                <img
                  src={WASSA_ASSETS.logo}
                  alt="Logo WASSA"
                  className="h-full w-full scale-[1.15] object-cover"
                />
              </span>
              <div>
                <p className="font-display text-xl font-extrabold tracking-tight text-white">
                  {dataset.settings.appName}
                </p>
                <p className="text-xs text-[#F5C400]">Haramain Digital Hub</p>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#C2C2BC]">
              {dataset.settings.footerNote}
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Navigasi</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C2C2BC]">
              <li>
                <button type="button" onClick={() => navigate({ page: 'home' })} className="transition-colors hover:text-[#F5C400]">
                  Beranda
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'catalog' })} className="transition-colors hover:text-[#F5C400]">
                  Semua Kategori
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'makkah' })} className="transition-colors hover:text-[#F5C400]">
                  Kebutuhan Makkah
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'madinah' })} className="transition-colors hover:text-[#F5C400]">
                  Kebutuhan Madinah
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'about' })} className="transition-colors hover:text-[#F5C400]">
                  Tentang WASSA
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Kategori Pilihan</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C2C2BC]">
              {featuredCats.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => goToCatalog({ categoryId: cat.id })}
                    className="transition-colors hover:text-[#F5C400]"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">Kontak & Akses</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#C2C2BC]">
              {wa.isAvailable && wa.url && (
                <li>
                  <a
                    href={wa.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      recordWhatsAppClick({
                        entityType: 'general',
                        entityId: 'footer-wa',
                        entityName: 'WhatsApp Footer WASSA',
                        usedFallbackOfficial: true,
                      })
                    }
                    className="inline-flex items-center gap-2 transition-colors hover:text-[#F5C400]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#F5C400]" aria-hidden="true" />
                    <span>WhatsApp Resmi {dataset.settings.officialWhatsappIsDemo ? '(DEMO)' : ''}</span>
                  </a>
                </li>
              )}
              <li className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#F5C400]" aria-hidden="true" />
                <span>{dataset.settings.email}</span>
              </li>
              <li className="inline-flex items-center gap-2">
                <Instagram className="h-4 w-4 text-[#F5C400]" aria-hidden="true" />
                <span>{dataset.settings.instagram}</span>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'admin' })}
                  className="inline-flex items-center gap-2 rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-[#E5E5DF] transition-colors hover:border-[#F5C400] hover:text-[#F5C400]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Portal Admin (Demo)</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#9E9E98] md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {dataset.settings.appName}. Hak cipta dilindungi.</p>
          <p className="max-w-xl md:text-right">{dataset.settings.disclaimerNote}</p>
        </div>
      </div>
    </footer>
  );
}

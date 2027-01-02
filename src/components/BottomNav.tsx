import { Compass, Home, LayoutGrid, MapPin, ShieldCheck } from 'lucide-react';
import { useWassa } from '../context/WassaContext';
import type { AppRoute } from '../types/wassa';

const ITEMS: { label: string; route: AppRoute; match: AppRoute['page'][]; Icon: typeof Home }[] = [
  { label: 'Beranda', route: { page: 'home' }, match: ['home'], Icon: Home },
  { label: 'Kategori', route: { page: 'catalog' }, match: ['catalog', 'product', 'service'], Icon: LayoutGrid },
  { label: 'Makkah', route: { page: 'makkah' }, match: ['makkah'], Icon: MapPin },
  { label: 'Madinah', route: { page: 'madinah' }, match: ['madinah'], Icon: Compass },
  { label: 'Admin', route: { page: 'admin' }, match: ['admin'], Icon: ShieldCheck },
];

export function BottomNav() {
  const { route, navigate } = useWassa();

  return (
    <nav
      aria-label="Navigasi bawah seluler"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#EAEAEA] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-colors md:hidden dark:border-[#262626] dark:bg-[#121212]/95"
    >
      <div className="grid h-14 grid-cols-5">
        {ITEMS.map(({ label, route: target, match, Icon }) => {
          const active = match.includes(route.page);
          return (
            <button
              key={label}
              type="button"
              onClick={() => navigate(target)}
              className={`flex min-w-0 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors sm:text-[11px] ${
                active ? 'text-[#171717] dark:text-white' : 'text-[#666666] dark:text-[#9E9E96]'
              }`}
            >
              <span
                className={`inline-flex h-6 w-10 items-center justify-center rounded-md transition-colors ${
                  active ? 'bg-[#F5C400] text-[#171717]' : ''
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

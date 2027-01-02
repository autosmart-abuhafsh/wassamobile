import { useState } from 'react';
import { X } from 'lucide-react';
import { WassaProvider, useWassa } from './context/WassaContext';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { BottomNav } from './components/BottomNav';
import { FloatingWhatsAppButton } from './components/WhatsAppButton';
import { SplashLoader } from './components/SplashLoader';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { CityPage } from './pages/CityPage';
import { DetailPage } from './pages/DetailPage';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboard } from './pages/AdminDashboard';

function shouldSkipSplash(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1' || window.location.hash.startsWith('#/admin');
}

function WassaShell() {
  const { route, toast, dismissToast } = useWassa();
  const [showSplash, setShowSplash] = useState<boolean>(() => !shouldSkipSplash());
  const isAdmin = route.page === 'admin';

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#F8F8F5] text-[#171717] transition-colors duration-200 dark:bg-[#0E0E0E] dark:text-[#F5F5F2]">
      {showSplash && <SplashLoader durationMs={3500} onFinish={() => setShowSplash(false)} />}

      {!isAdmin && <Header />}

      <main className="flex-1">
        {route.page === 'home' && <HomePage />}
        {route.page === 'catalog' && <CatalogPage />}
        {route.page === 'makkah' && <CityPage cityId="makkah" />}
        {route.page === 'madinah' && <CityPage cityId="madinah" />}
        {route.page === 'product' && <DetailPage kind="product" slug={route.slug} />}
        {route.page === 'service' && <DetailPage kind="service" slug={route.slug} />}
        {route.page === 'about' && <AboutPage />}
        {route.page === 'admin' && <AdminDashboard />}
      </main>

      {!isAdmin && (
        <>
          <Footer />
          <BottomNav />
          {route.page !== 'product' && route.page !== 'service' && <FloatingWhatsAppButton />}
        </>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed inset-x-3 z-50 flex items-center gap-3 rounded-xl border border-white/15 bg-[#171717] px-4 py-3 text-xs font-medium text-white shadow-xl md:inset-x-auto md:top-5 md:right-6 md:bottom-auto md:max-w-sm dark:border-[#F5C400]/40 ${
            isAdmin ? 'bottom-4' : 'bottom-18'
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              toast.tone === 'success'
                ? 'bg-[#F5C400]'
                : toast.tone === 'warning'
                  ? 'bg-[#F87171]'
                  : 'bg-white'
            }`}
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1 leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Tutup notifikasi"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#C8C8C4] hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <WassaProvider>
        <WassaShell />
      </WassaProvider>
    </ThemeProvider>
  );
}

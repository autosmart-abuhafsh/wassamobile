import { useEffect, useState } from 'react';
import { WASSA_ASSETS } from '../data/assets';

interface SplashLoaderProps {
  /** Durasi tampilan splash dalam milidetik (default 3500ms = 3,5 detik, rentang 3–5 detik). */
  durationMs?: number;
  onFinish: () => void;
}

export function SplashLoader({ durationMs = 3500, onFinish }: SplashLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - start) / durationMs) * 100);
      setProgress(pct);
      if (pct < 100) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setClosing(true);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    const closeTimer = window.setTimeout(() => {
      onFinish();
    }, durationMs + 420);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(closeTimer);
    };
  }, [durationMs, onFinish]);

  const handleSkip = () => {
    setClosing(true);
    window.setTimeout(onFinish, 240);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat aplikasi WASSA"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#0E0E0E] px-6 text-white transition-opacity duration-400 ${
        closing ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Moving atmospheric mist */}
      <div aria-hidden="true" className="wassa-mist-layer-a pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="wassa-mist-layer-b pointer-events-none absolute inset-0" />

      {/* Center Logo Emblem */}
      <div className="relative flex flex-col items-center">
        <div className="relative flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52">
          <div
            aria-hidden="true"
            className="wassa-splash-glow absolute inset-0 rounded-full bg-[#F5C400]/25 blur-2xl"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            className="wassa-splash-ring absolute inset-0 h-full w-full"
          >
            <circle
              cx="100"
              cy="100"
              r="94"
              fill="none"
              stroke="rgba(245,196,0,0.28)"
              strokeWidth="1.5"
              strokeDasharray="18 14"
            />
            <circle
              cx="100"
              cy="100"
              r="84"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
            />
          </svg>

          <span className="wassa-splash-float relative inline-flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-[#F5C400] shadow-[0_18px_50px_rgba(245,196,0,0.28)] sm:h-36 sm:w-36">
            <img
              src={WASSA_ASSETS.logo}
              alt="Logo WASSA"
              className="h-full w-full scale-[1.15] object-cover"
            />
          </span>
        </div>

        <p className="mt-6 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          WASSA
        </p>
        <p className="mt-1.5 text-center text-xs text-[#D6D6CE] sm:text-sm">
          Semua Kebutuhan Tanah Suci, Dalam Genggaman.
        </p>

        {/* Smooth Progress Bar */}
        <div className="mt-7 w-56 overflow-hidden rounded-full bg-white/15 sm:w-64">
          <div
            className="h-1.5 rounded-full bg-[#F5C400] transition-[width] duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2.5 font-mono text-[11px] text-[#A8A8A0] tabular-nums">
          Menyiapkan direktori Haramain… {Math.round(progress)}%
        </p>
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="absolute right-6 bottom-6 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-[#E5E5DF] backdrop-blur-sm transition-colors hover:border-[#F5C400] hover:text-[#F5C400]"
      >
        Lewati
      </button>
    </div>
  );
}

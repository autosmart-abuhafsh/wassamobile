import { useState } from 'react';
import { CategoryIcon } from './CategoryIcon';

interface MediaVisualProps {
  src?: string;
  alt: string;
  title: string;
  categoryLabel?: string;
  iconName?: string;
  theme?: 'obsidian' | 'gold' | 'stone' | 'sand';
  aspectClass?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

const THEME_STYLES = {
  obsidian: {
    bg: 'bg-[#171717]',
    text: 'text-white',
    muted: 'text-[#C8C8C4]',
    accent: 'text-[#F5C400]',
    stroke: 'rgba(245,196,0,0.22)',
  },
  gold: {
    bg: 'bg-[#F5C400]',
    text: 'text-[#171717]',
    muted: 'text-[#3A3000]',
    accent: 'text-[#171717]',
    stroke: 'rgba(23,23,23,0.14)',
  },
  stone: {
    bg: 'bg-[#EAEAE4]',
    text: 'text-[#171717]',
    muted: 'text-[#555550]',
    accent: 'text-[#171717]',
    stroke: 'rgba(23,23,23,0.1)',
  },
  sand: {
    bg: 'bg-[#EFE9DC]',
    text: 'text-[#171717]',
    muted: 'text-[#5C5343]',
    accent: 'text-[#171717]',
    stroke: 'rgba(23,23,23,0.1)',
  },
};

export function MediaVisual({
  src,
  alt,
  title,
  categoryLabel,
  iconName = 'Gift',
  theme = 'stone',
  aspectClass = 'aspect-[4/3]',
  className = '',
  loading = 'lazy',
}: MediaVisualProps) {
  const [failed, setFailed] = useState(false);
  const style = THEME_STYLES[theme] ?? THEME_STYLES.stone;

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#EAEAE4] ${aspectClass} ${className}`}>
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Fallback editorial berkarakter tanpa ikon rusak / placeholder polos
  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden p-5 ${style.bg} ${style.text} ${aspectClass} ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-10 h-44 w-44"
        viewBox="0 0 160 160"
        fill="none"
      >
        <circle cx="80" cy="80" r="68" stroke={style.stroke} strokeWidth="1.5" />
        <circle cx="80" cy="80" r="52" stroke={style.stroke} strokeWidth="1" />
        <rect
          x="52"
          y="52"
          width="56"
          height="56"
          transform="rotate(45 80 80)"
          stroke={style.stroke}
          strokeWidth="1.25"
        />
      </svg>

      <div className="relative flex items-center justify-between gap-2">
        <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border border-current/15 ${style.accent}`}>
          <CategoryIcon name={iconName} className="h-5 w-5" />
        </span>
        {categoryLabel && (
          <span className={`text-xs font-medium tracking-wide ${style.muted}`}>
            {categoryLabel}
          </span>
        )}
      </div>

      <div className="relative max-w-[90%]">
        <p className="font-display text-lg leading-snug font-semibold tracking-tight">
          {title}
        </p>
      </div>
    </div>
  );
}

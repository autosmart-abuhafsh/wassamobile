import React, { useState } from 'react';
import { MapPin, Search } from 'lucide-react';

interface SearchBarProps {
  initialQuery?: string;
  initialCity?: 'semua' | 'makkah' | 'madinah';
  onSubmit: (query: string, city: 'semua' | 'makkah' | 'madinah') => void;
  placeholder?: string;
  variant?: 'hero' | 'page';
}

export function SearchBar({
  initialQuery = '',
  initialCity = 'semua',
  onSubmit,
  placeholder = 'Cari hotel, kurma, transportasi...',
  variant = 'hero',
}: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [city, setCity] = useState<'semua' | 'makkah' | 'madinah'>(initialCity);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(query, city);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col gap-2 rounded-xl border bg-white p-2 transition-colors sm:flex-row sm:items-center dark:bg-[#171717] ${
        variant === 'hero'
          ? 'border-[#EAEAEA] shadow-[0_14px_40px_rgba(0,0,0,0.16)] dark:border-[#303030]'
          : 'border-[#EAEAEA] dark:border-[#2C2C2C]'
      }`}
      role="search"
      aria-label="Pencarian produk dan jasa WASSA"
    >
      <div className="relative flex flex-1 items-center">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-[#666666] dark:text-[#A8A8A0]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label="Kata kunci pencarian"
          className="h-11 w-full rounded-lg bg-transparent pr-3 pl-9 text-base text-[#171717] placeholder:text-[#777777] focus:outline-none sm:text-sm dark:text-white dark:placeholder:text-[#8E8E86]"
        />
      </div>

      <div className="grid grid-cols-[1fr_auto] items-center gap-2 border-t border-[#EAEAEA] pt-2 sm:flex sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2 dark:border-[#2C2C2C]">
        <div className="relative flex min-w-0 items-center">
          <MapPin className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#666666] dark:text-[#A8A8A0]" aria-hidden="true" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value as 'semua' | 'makkah' | 'madinah')}
            aria-label="Filter kota pencarian"
            className="h-10 w-full cursor-pointer rounded-lg bg-[#F8F8F5] pr-7 pl-8 text-xs font-medium text-[#171717] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] sm:w-auto dark:bg-[#242424] dark:text-white"
          >
            <option value="semua">Semua Kota</option>
            <option value="makkah">Makkah</option>
            <option value="madinah">Madinah</option>
          </select>
        </div>

        <button
          type="submit"
          className="h-10 min-w-[84px] rounded-lg bg-[#F5C400] px-5 text-sm font-semibold text-[#171717] whitespace-nowrap shrink-0 transition-colors hover:bg-[#dfb200] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717]"
        >
          Cari
        </button>
      </div>
    </form>
  );
}

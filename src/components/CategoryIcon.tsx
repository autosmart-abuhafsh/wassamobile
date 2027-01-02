import {
  Banknote,
  Building2,
  Bus,
  Coffee,
  Compass,
  Cookie,
  Droplets,
  FileCheck2,
  Flame,
  Gift,
  Home,
  LayoutGrid,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  UserRound,
  Utensils,
  WashingMachine,
} from 'lucide-react';

const ICON_MAP = {
  Building2,
  Bus,
  Banknote,
  Utensils,
  Cookie,
  Coffee,
  Sparkles,
  ShoppingBag,
  Gift,
  FileCheck2,
  Compass,
  Shirt,
  UserRound,
  Droplets,
  Flame,
  Home,
  Store,
  WashingMachine,
  LayoutGrid,
};

export function CategoryIcon({
  name,
  className = 'h-5 w-5',
  strokeWidth = 1.75,
}: {
  name: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? LayoutGrid;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

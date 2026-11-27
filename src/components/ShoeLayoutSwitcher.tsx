import React from 'react';
import { Columns2, LayoutGrid, Rows2 } from 'lucide-react';
import { ShoeLayoutMode, useCart } from '../context/CartContext';

interface ShoeLayoutSwitcherProps {
  compact?: boolean;
  className?: string;
}

export function getShoeGridClassName(
  layout: ShoeLayoutMode,
  variant: 'shop' | 'home' | 'compact' = 'shop'
): string {
  if (layout === 'straight') {
    return 'grid grid-cols-1 gap-4 sm:gap-5';
  }

  if (layout === 'side-by-side') {
    return 'grid grid-cols-2 gap-3 sm:gap-6 lg:gap-8';
  }

  if (variant === 'home') {
    return 'grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 lg:gap-8';
  }

  if (variant === 'compact') {
    return 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-6';
  }

  return 'grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-6 lg:gap-8';
}

export function ShoeLayoutSwitcher({ compact = false, className = '' }: ShoeLayoutSwitcherProps) {
  const { shoeLayout, setShoeLayout } = useCart();

  const baseButtonClass = compact
    ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer'
    : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer';

  const activeClass = 'bg-zinc-900 text-white shadow-sm';
  const inactiveClass = 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100';

  const sideBySideClass =
    shoeLayout === 'side-by-side'
      ? activeClass
      : shoeLayout === 'grid'
        ? 'bg-zinc-900 text-white shadow-sm lg:bg-transparent lg:text-zinc-600 lg:shadow-none lg:hover:text-zinc-900 lg:hover:bg-zinc-100'
        : inactiveClass;

  return (
    <div
      role="group"
      aria-label="Shoe display layout"
      className={`inline-flex items-center gap-1 p-1 bg-white border border-zinc-200 rounded-2xl shadow-sm ${className}`}
    >
      <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-wider text-zinc-400 pl-2 pr-1 whitespace-nowrap shrink-0">
        View
      </span>

      <button
        type="button"
        onClick={() => setShoeLayout('straight')}
        aria-pressed={shoeLayout === 'straight'}
        title="Straight single-column view"
        className={`${baseButtonClass} ${shoeLayout === 'straight' ? activeClass : inactiveClass}`}
      >
        <Rows2 className="w-3.5 h-3.5 shrink-0" />
        <span>Straight</span>
      </button>

      <button
        type="button"
        onClick={() => setShoeLayout('side-by-side')}
        aria-pressed={shoeLayout === 'side-by-side'}
        title="Side by side two-column view"
        className={`${baseButtonClass} ${sideBySideClass}`}
      >
        <Columns2 className="w-3.5 h-3.5 shrink-0" />
        <span>Side by Side</span>
      </button>

      <button
        type="button"
        onClick={() => setShoeLayout('grid')}
        aria-pressed={shoeLayout === 'grid'}
        title="Multi-column gallery grid"
        className={`hidden lg:inline-flex ${baseButtonClass.replace('inline-flex ', '')} ${
          shoeLayout === 'grid' ? activeClass : inactiveClass
        }`}
      >
        <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
        <span>Grid</span>
      </button>
    </div>
  );
}

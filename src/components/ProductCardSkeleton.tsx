import React from 'react';
import { ShoeLayoutMode, useCart } from '../context/CartContext';

interface ProductCardSkeletonProps {
  layout?: ShoeLayoutMode;
}

export function ProductCardSkeleton({ layout }: ProductCardSkeletonProps) {
  const { shoeLayout } = useCart();
  const effectiveLayout = layout ?? shoeLayout;

  if (effectiveLayout === 'straight') {
    return (
      <div
        aria-hidden="true"
        className="flex flex-col sm:flex-row bg-white rounded-2xl overflow-hidden border border-zinc-100 shadow-sm"
      >
        <div className="aspect-[4/3] sm:aspect-square sm:w-56 md:w-64 lg:w-72 shrink-0 jumia-shimmer" />
        <div className="p-4 sm:p-6 flex flex-col flex-grow justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-3 w-16 rounded-md jumia-shimmer" />
              <div className="h-3 w-20 rounded-md jumia-shimmer" />
            </div>
            <div className="h-5 w-3/4 rounded-lg jumia-shimmer" />
            <div className="h-3.5 w-full max-w-md rounded-md jumia-shimmer" />
            <div className="h-3.5 w-2/3 max-w-sm rounded-md jumia-shimmer" />
          </div>
          <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-4">
            <div className="h-6 w-28 rounded-lg jumia-shimmer" />
            <div className="h-9 w-28 rounded-xl jumia-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex flex-col bg-white rounded-2xl overflow-hidden border border-zinc-100 shadow-sm h-full"
    >
      <div className="aspect-[4/5] w-full jumia-shimmer" />
      <div className="p-3 sm:p-4 flex flex-col flex-grow gap-2.5">
        <div className="h-2.5 w-14 rounded-md jumia-shimmer" />
        <div className="h-4 w-4/5 rounded-md jumia-shimmer" />
        <div className="flex gap-1.5 py-0.5">
          <div className="w-3 h-3 rounded-full jumia-shimmer" />
          <div className="w-3 h-3 rounded-full jumia-shimmer" />
          <div className="w-3 h-3 rounded-full jumia-shimmer" />
        </div>
        <div className="mt-auto pt-1 flex items-center justify-between">
          <div className="h-5 w-24 rounded-md jumia-shimmer" />
          <div className="h-3 w-10 rounded-md jumia-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function TopLoadingBar({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div
      role="progressbar"
      aria-label="Loading footwear catalog"
      className="fixed top-0 left-0 right-0 h-1 bg-orange-100 z-[80] overflow-hidden pointer-events-none"
    >
      <div className="h-full w-full bg-gradient-to-r from-orange-400 via-orange-500 to-amber-500 jumia-topbar-fill" />
    </div>
  );
}

import React, { useState } from 'react';
import { Search, Plus, Eye, Package } from 'lucide-react';
import { Product } from '../types/shop';
import { formatCurrencyTHB } from '../utils/shopLogic';

interface ProductGridProps {
  products: Product[];
  categories: string[];
  selectedCategory: string;
  searchQuery: string;
  onSelectCategory: (category: string) => void;
  onSearchChange: (query: string) => void;
  onOpenDetail: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const ProductImageWithFallback: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EFECE6] to-[#E3EBE4] p-4 text-center text-[#556B5B]">
        <Package className="h-10 w-10 mb-2 opacity-60" aria-hidden="true" />
        <span className="text-xs font-medium line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
};

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  categories,
  selectedCategory,
  searchQuery,
  onSelectCategory,
  onSearchChange,
  onOpenDetail,
  onQuickAdd,
}) => {
  return (
    <section id="catalog" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Section Header & Search */}
      <div className="flex flex-col gap-5 border-b border-[#E3DFD7] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#1E2620] sm:text-3xl">หมวดหมู่และสินค้าทั้งหมด</h2>
          <p className="mt-1.5 text-sm text-[#4A554C]">
            เลือกสูตรสบู่ที่เหมาะกับสภาพผิวของคุณ · คละสูตรได้ ราคาเดียวก้อนละ 49 บาท
          </p>
        </div>

        <div className="w-full lg:w-80">
          <label htmlFor="product-search" className="sr-only">
            ค้นหาสูตรสบู่
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B766D]"
              aria-hidden="true"
            />
            <input
              id="product-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหาสูตรสบู่ เช่น มะเขือเทศ, กาแฟ..."
              className="w-full rounded-lg border border-[#D4CFC4] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1E2620] placeholder:text-[#8B948C] focus:border-[#2D4A36] focus:outline-none focus:ring-2 focus:ring-[#2D4A36]/15"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        className="mt-6 flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="กรองตามหมวดหมู่ผิว"
      >
        {categories.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(category)}
              className={`rounded-lg px-4 py-2 text-xs sm:text-sm

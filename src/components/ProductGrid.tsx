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
              className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#2D4A36] text-white shadow-xs'
                  : 'bg-[#F4F1EA] text-[#3B463D] hover:bg-[#E7E2D6]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Product Cards Grid */}
      {products.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-[#D4CFC4] bg-[#FAF8F4] px-6 py-14 text-center">
          <Package className="mx-auto h-10 w-10 text-[#7A857C]" aria-hidden="true" />
          <p className="mt-3 text-base font-medium text-[#1E2620]">ไม่พบสูตรสบู่ที่ตรงกับเงื่อนไข</p>
          <p className="mt-1 text-sm text-[#5B665D]">
            ลองเปลี่ยนคำค้นหาหรือเลือกหมวดหมู่ทั้งหมดดูครับ
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3DFD7] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-[#F4F1EA]">
                <ProductImageWithFallback src={product.image} alt={product.name} />
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <span className="inline-block rounded-md bg-[#EEF3EE] px-2.5 py-0.5 text-xs font-medium text-[#2D4A36]">
                    {product.category}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-[#1E2620] line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5B665D] line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F0ECE3] flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-[#2D4A36]">
                    {formatCurrencyTHB(product.price)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(product)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D4CFC4] px-2.5 py-1.5 text-xs font-medium text-[#3B463D] hover:bg-[#F4F1EA]"
                      aria-label={`ดูรายละเอียด ${product.name}`}
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ดู</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(product)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#2D4A36] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#233A2A]"
                      aria-label={`เพิ่ม ${product.name} ลงตะกร้า`}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>หยิบ</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

import React, { useState, useEffect } from 'react';
import { X, Minus, Plus, ShoppingBag, Check } from 'lucide-react';
import { Product } from '../types/shop';
import { formatCurrencyTHB } from '../utils/shopLogic';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;

  const inStock = product.stock > 0;
  const maxQty = Math.max(1, product.stock);

  const handleConfirmAdd = () => {
    if (!inStock) return;
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้ารายละเอียดสินค้า"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1E2620] shadow-sm hover:bg-[#EFECE6] transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Image */}
          <div className="flex items-center justify-center bg-[#FDF6F8] p-3 md:col-span-5">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="max-h-80 w-full rounded-xl object-contain md:max-h-[420px]"
            />
          </div>

          {/* Right Purchase Module */}
          <div className="flex flex-col p-6 sm:p-7 md:col-span-7">
            <div className="text-xs font-medium text-[#556B5B]">
              {product.category} · {product.weight}
            </div>
            <h2 id="pdp-title" className="mt-1.5 text-2xl font-bold text-[#1E2620]">
              {product.name}
            </h2>
            <p className="text-xs text-[#6B766D]">{product.subtitle}</p>

            <div className="mt-4 flex items-baseline gap-3 border-b border-[#EFECE6] pb-4">
              <span className="text-2xl font-bold text-[#A8385D] tabular-nums">
                {formatCurrencyTHB(product.price)}
              </span>
              <span className="text-xs text-[#556B5B] tabular-nums">
                {inStock ? `มีสินค้าพร้อมส่ง ${product.stock} ก้อน` : 'สินค้าหมดชั่วคราว'}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#4A554C]">{product.description}</p>

            {product.ingredients.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-semibold text-[#1E2620]">ส่วนผสมสำคัญ</h3>
                <ul className="mt-2 space-y-1.5">
                  {product.ingredients.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#4A554C]">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2D4A36]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.benefits.length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs font-semibold text-[#1E2620]">สรรพคุณเด่น</h3>
                <ul className="mt-2 space-y-1.5">
                  {product.benefits.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#4A554C]">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2D4A36]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#EFECE6] pt-5">
              <div className="flex items-center rounded-lg border border-[#D4CFC4] bg-[#FAF8F4]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="ลดจำนวน"
                  className="flex h-10 w-10 items-center justify-center text-[#1E2620] hover:bg-[#EFECE6] transition-colors cursor-pointer"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="min-w-[2.5rem] text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  aria-label="เพิ่มจำนวน"
                  className="flex h-10 w-10 items-center justify-center text-[#1E2620] hover:bg-[#EFECE6] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleConfirmAdd}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-colors ${
                  inStock
                    ? 'bg-[#2D4A36] hover:bg-[#233B2B] cursor-pointer'
                    : 'bg-[#A6B0A8] cursor-not-allowed'
                }`}
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>
                  {inStock
                    ? `เพิ่มลงตะกร้า · ${formatCurrencyTHB(product.price * quantity)}`
                    : 'สินค้าหมดชั่วคราว'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

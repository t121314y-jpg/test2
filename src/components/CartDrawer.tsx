import React from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag, Truck, ArrowRight } from 'lucide-react';
import { CartCalculation, formatCurrencyTHB, FREE_SHIPPING_THRESHOLD_BARS } from '../utils/shopLogic';

interface CartDrawerProps {
  isOpen: boolean;
  calculation: CartCalculation;
  onClose: () => void;
  onUpdateQuantity: (productId: string, newQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  calculation,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  const {
    resolvedItems,
    totalBars,
    subtotal,
    shippingFee,
    grandTotal,
    barsNeededForFreeShipping,
    qualifiesForFreeShipping,
  } = calculation;

  const progressPct = Math.min(100, Math.round((totalBars / FREE_SHIPPING_THRESHOLD_BARS) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="ปิดตะกร้าสินค้า"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] cursor-pointer"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F4] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E3DFD7] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#2D4A36]" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="text-lg font-bold text-[#1E2620]">
              ตะกร้าสินค้า ({totalBars} ก้อน)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดตะกร้าสินค้า"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4A554C] hover:bg-[#EFECE6] hover:text-[#1E2620] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free Shipping Banner */}
        <div className="border-b border-[#E3DFD7] bg-[#EFF4EF] px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#2D4A36]">
            <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
            {totalBars === 0 ? (
              <span>ซื้อครบ {FREE_SHIPPING_THRESHOLD_BARS} ก้อนขึ้นไป รับสิทธิ์จัดส่งฟรีทันที</span>
            ) : qualifiesForFreeShipping ? (
              <span>ยินดีด้วย! ออเดอร์ของคุณได้รับสิทธิ์จัดส่งฟรีแล้ว</span>
            ) : (
              <span>
                ซื้อเพิ่มอีก <strong className="tabular-nums">{barsNeededForFreeShipping}</strong> ก้อน เพื่อรับสิทธิ์ส่งฟรี (ประหยัด 40 บาท)
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#D7E2D8]">
            <div
              className="h-full rounded-full bg-[#2D4A36] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Itemized List */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {resolvedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EFECE6] text-[#6B766D]">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="mt-4 text-base font-semibold text-[#1E2620]">ตะกร้าของคุณยังว่างอยู่</p>
              <p className="mt-1 text-xs text-[#6B766D]">เลือกสบู่สมุนไพร ARAYA สูตรที่ชอบได้เลย</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-lg bg-[#2D4A36] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#233B2B] transition-colors cursor-pointer"
              >
                เลือกดูสินค้า
              </button>
            </div>
          ) : (
            <ul className="space-y-3" data-testid="cart-items-list">
              {resolvedItems.map(({ product, quantity, lineTotal }) => (
                <li
                  key={product.id}
                  className="flex gap-3.5 rounded-xl border border-[#E3DFD7] bg-white p-3.5"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 shrink-0 rounded-lg object-cover bg-[#F5F2EB]"
                  />
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-[#1E2620]">{product.name}</h3>
                        <p className="text-xs text-[#6B766D] tabular-nums">
                          {formatCurrencyTHB(product.price)} / ก้อน
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`ลบ ${product.name} ออกจากตะกร้า`}
                        className="rounded p-1 text-[#8B948C] hover:bg-[#FDECEC] hover:text-[#B91C1C] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-[#D4CFC4] bg-[#FAF8F4]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                          aria-label={`ลดจำนวน ${product.name}`}
                          className="flex h-7 w-7 items-center justify-center text-[#1E2620] hover:bg-[#EFECE6] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[2rem] text-center text-xs font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(product.id, Math.min(product.stock, quantity + 1))
                          }
                          disabled={quantity >= product.stock}
                          aria-label={`เพิ่มจำนวน ${product.name}`}
                          className="flex h-7 w-7 items-center justify-center text-[#1E2620] hover:bg-[#EFECE6] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#1E2620] tabular-nums">
                        {formatCurrencyTHB(lineTotal)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Summary & Checkout Action */}
        {resolvedItems.length > 0 && (
          <div className="border-t border-[#E3DFD7] bg-white p-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-[#4A554C]">
                <dt>ยอดรวมสินค้า ({totalBars} ก้อน)</dt>
                <dd data-testid="cart-subtotal" className="font-medium text-[#1E2620] tabular-nums">
                  {formatCurrencyTHB(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#4A554C]">
                <dt>ค่าจัดส่ง</dt>
                <dd data-testid="cart-shipping" className="font-medium text-[#2D4A36] tabular-nums">
                  {shippingFee === 0 ? 'ฟรี (0 บาท)' : formatCurrencyTHB(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#EFECE6] pt-2.5 text-base font-bold text-[#1E2620]">
                <dt>ยอดชำระสุทธิ</dt>
                <dd data-testid="cart-grand-total" className="text-[#A8385D] tabular-nums">
                  {formatCurrencyTHB(grandTotal)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2D4A36] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#233B2B] transition-colors cursor-pointer"
            >
              <span>ดำเนินการสั่งซื้อ</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

import React, { useState } from 'react';
import { X, Search, PackageCheck } from 'lucide-react';
import { MemberSession, Order } from '../types/shop';
import { formatCurrencyTHB, formatPaymentMethodLabel } from '../utils/shopLogic';

interface OrderTrackingModalProps {
  isOpen: boolean;
  orders: Order[];
  currentMember: MemberSession | null;
  onClose: () => void;
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  isOpen,
  orders,
  currentMember,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const memberOrders = currentMember
    ? orders.filter(
        (o) =>
          o.memberId === currentMember.id ||
          (o.memberEmail && o.memberEmail.toLowerCase() === currentMember.email.toLowerCase())
      )
    : [];

  const matchedOrders = trimmed
    ? orders.filter(
        (order) =>
          order.id.toLowerCase().includes(trimmed) ||
          order.customer.phone.replace(/[\s-]/g, '').includes(trimmed.replace(/[\s-]/g, ''))
      )
    : currentMember && memberOrders.length > 0
      ? memberOrders
      : orders.slice(0, 5);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tracking-modal-title"
    >
      <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#FAF8F4] shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-[#E3DFD7] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="h-5 w-5 text-[#2D4A36]" aria-hidden="true" />
            <h2 id="tracking-modal-title" className="text-lg font-bold text-[#1E2620]">
              ตรวจสอบสถานะคำสั่งซื้อ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าตรวจสอบคำสั่งซื้อ"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4A554C] hover:bg-[#EFECE6] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          <label htmlFor="order-lookup-input" className="block text-xs font-medium text-[#4A554C]">
            ค้นหาด้วยรหัสคำสั่งซื้อ (Order ID) หรือเบอร์โทรศัพท์
          </label>
          <div className="relative mt-2">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B766D]"
              aria-hidden="true"
            />
            <input
              id="order-lookup-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="เช่น ARY-20261209-... หรือ 0812345678"
              className="w-full rounded-lg border border-[#D4CFC4] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
            />
          </div>

          <div className="mt-5 space-y-3">
            {matchedOrders.length === 0 ? (
              <div className="rounded-xl border border-[#E3DFD7] bg-white p-8 text-center text-sm text-[#6B766D]">
                {orders.length === 0
                  ? 'ยังไม่มีประวัติการสั่งซื้อในระบบ'
                  : 'ไม่พบคำสั่งซื้อที่ตรงกับข้อมูลที่ค้นหา'}
              </div>
            ) : (
              matchedOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-[#E3DFD7] bg-white p-4 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE6] pb-3">
                    <div>
                      <span className="font-bold text-[#1E2620] tabular-nums">{order.id}</span>
                      <span className="ml-2 text-xs text-[#6B766D]">
                        {new Date(order.createdAt).toLocaleString('th-TH')}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        order.status === 'จัดส่งสำเร็จ'
                          ? 'text-[#2D4A36]'
                          : order.status === 'ยกเลิก'
                            ? 'text-[#B91C1C]'
                            : 'text-[#A8385D]'
                      }`}
                    >
                      สถานะ: {order.status}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A554C]">
                    <span>
                      ผู้รับ: {order.customer.fullName} · {formatPaymentMethodLabel(order.paymentMethod)}
                    </span>
                    <span className="font-bold text-[#1E2620] tabular-nums">
                      ยอดสุทธิ {formatCurrencyTHB(order.grandTotal)} ({order.totalBars} ก้อน)
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

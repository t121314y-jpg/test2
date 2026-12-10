import React, { useEffect, useState } from 'react';
import {
  X,
  QrCode,
  Banknote,
  CreditCard,
  Upload,
  CheckCircle2,
  Trash2,
  Copy,
  Check,
  UserCheck,
} from 'lucide-react';
import { CardPaymentDetails, CustomerInfo, MemberSession, Order, PaymentMethod } from '../types/shop';
import {
  CartCalculation,
  formatCurrencyTHB,
  formatPaymentMethodLabel,
  validateCheckoutForm,
} from '../utils/shopLogic';

interface CheckoutModalProps {
  isOpen: boolean;
  calculation: CartCalculation;
  confirmedOrder: Order | null;
  currentMember: MemberSession | null;
  onClose: () => void;
  onOpenMemberAuth: () => void;
  onSubmitOrder: (payload: {
    customer: CustomerInfo;
    paymentMethod: PaymentMethod;
    slipDataUrl?: string;
    cardDetails: CardPaymentDetails;
  }) => void;
}

const PromptPayQrSvg: React.FC<{ amount: number }> = ({ amount }) => (
  <div className="flex flex-col items-center rounded-xl border border-[#D9E2DA] bg-white p-4">
    <div className="mb-2 rounded bg-[#003D6B] px-3 py-1 text-[11px] font-bold tracking-wider text-white">
      PROMPTPAY QR
    </div>
    <svg
      viewBox="0 0 120 120"
      className="h-36 w-36 text-[#1E2620]"
      role="img"
      aria-label={`คิวอาร์โค้ด PromptPay สำหรับยอด ${amount} บาท`}
    >
      <rect width="120" height="120" fill="#FFFFFF" />
      {/* Top-left finder */}
      <rect x="8" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
      <rect x="17" y="17" width="14" height="14" fill="currentColor" />
      {/* Top-right finder */}
      <rect x="80" y="8" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
      <rect x="89" y="17" width="14" height="14" fill="currentColor" />
      {/* Bottom-left finder */}
      <rect x="8" y="80" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="6" />
      <rect x="17" y="89" width="14" height="14" fill="currentColor" />
      {/* Deterministic QR data modules */}
      <rect x="48" y="10" width="6" height="6" fill="currentColor" />
      <rect x="60" y="10" width="6" height="6" fill="currentColor" />
      <rect x="48" y="22" width="12" height="6" fill="currentColor" />
      <rect x="66" y="22" width="6" height="12" fill="currentColor" />
      <rect x="48" y="34" width="6" height="6" fill="currentColor" />
      <rect x="10" y="48" width="6" height="12" fill="currentColor" />
      <rect x="22" y="48" width="12" height="6" fill="currentColor" />
      <rect x="40" y="48" width="14" height="14" fill="#003D6B" />
      <rect x="60" y="48" width="6" height="12" fill="currentColor" />
      <rect x="72" y="48" width="18" height="6" fill="currentColor" />
      <rect x="96" y="48" width="14" height="6" fill="currentColor" />
      <rect x="16" y="66" width="14" height="6" fill="currentColor" />
      <rect x="36" y="66" width="12" height="6" fill="currentColor" />
      <rect x="54" y="66" width="12" height="12" fill="currentColor" />
      <rect x="74" y="62" width="6" height="14" fill="currentColor" />
      <rect x="86" y="66" width="18" height="6" fill="currentColor" />
      <rect x="48" y="84" width="12" height="6" fill="currentColor" />
      <rect x="66" y="84" width="6" height="12" fill="currentColor" />
      <rect x="78" y="80" width="14" height="6" fill="currentColor" />
      <rect x="98" y="84" width="12" height="12" fill="currentColor" />
      <rect x="48" y="96" width="6" height="14" fill="currentColor" />
      <rect x="60" y="102" width="18" height="8" fill="currentColor" />
      <rect x="84" y="98" width="8" height="12" fill="currentColor" />
      <rect x="100" y="102" width="10" height="8" fill="currentColor" />
    </svg>
    <p className="mt-2 text-xs font-medium text-[#1E2620] tabular-nums">
      ยอดโอน: {formatCurrencyTHB(amount)}
    </p>
  </div>
);

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  calculation,
  confirmedOrder,
  currentMember,
  onClose,
  onOpenMemberAuth,
  onSubmitOrder,
}) => {
  const [customer, setCustomer] = useState<CustomerInfo>({
    fullName: '',
    phone: '',
    address: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [slipDataUrl, setSlipDataUrl] = useState<string | undefined>(undefined);
  const [cardDetails, setCardDetails] = useState<CardPaymentDetails>({
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copiedAccount, setCopiedAccount] = useState(false);

  useEffect(() => {
    if (isOpen && !confirmedOrder && currentMember) {
      setCustomer((prev) => ({
        fullName: prev.fullName || currentMember.fullName || '',
        phone: prev.phone || currentMember.phone || '',
        address: prev.address || currentMember.address || '',
      }));
    }
  }, [isOpen, confirmedOrder, currentMember]);

  if (!isOpen) return null;

  const handleSlipUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSlipDataUrl(reader.result);
        setErrors((prev) => {
          const next = { ...prev };
          delete next.slip;
          return next;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyAccount = () => {
    navigator.clipboard?.writeText('1428905319').catch(() => {});
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(customer, paymentMethod, slipDataUrl, cardDetails);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    onSubmitOrder({
      customer,
      paymentMethod,
      slipDataUrl,
      cardDetails,
    });
    // Reset form state for future orders
    setCustomer({ fullName: '', phone: '', address: '' });
    setSlipDataUrl(undefined);
    setCardDetails({ cardNumber: '', expiry: '', cvv: '' });
  };

  // Receipt Confirmation View
  if (confirmedOrder) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-title"
      >
        <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E9EFEA] text-[#2D4A36]">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 id="receipt-title" className="mt-4 text-2xl font-bold text-[#1E2620]">
              ยืนยันคำสั่งซื้อสำเร็จ
            </h2>
            <p className="mt-1 text-sm text-[#4A554C]">
              ขอบคุณที่ไว้วางใจสบู่สมุนไพร ARAYA เราได้รับคำสั่งซื้อของคุณแล้ว
            </p>
            <div className="mt-4 rounded-xl border border-[#E3DFD7] bg-[#FAF8F4] px-5 py-3">
              <div className="text-xs text-[#6B766D]">รหัสคำสั่งซื้อ (Order ID)</div>
              <div data-testid="confirmed-order-id" className="mt-0.5 text-lg font-bold text-[#2D4A36] tabular-nums">
                {confirmedOrder.id}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-[#EFECE6] pt-5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6B766D]">ผู้รับสินค้า</span>
              <span className="font-medium text-[#1E2620]">{confirmedOrder.customer.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B766D]">เบอร์โทรศัพท์</span>
              <span className="font-medium text-[#1E2620] tabular-nums">{confirmedOrder.customer.phone}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="shrink-0 text-[#6B766D]">ที่อยู่จัดส่ง</span>
              <span className="text-right text-[#1E2620]">{confirmedOrder.customer.address}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B766D]">วิธีชำระเงิน</span>
              <span className="font-medium text-[#1E2620]">
                {formatPaymentMethodLabel(confirmedOrder.paymentMethod)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B766D]">สถานะ</span>
              <span className="font-semibold text-[#2D4A36]">{confirmedOrder.status}</span>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#EFECE6] bg-[#FAF8F4] p-4">
            <h3 className="text-xs font-semibold text-[#1E2620]">รายการสินค้า ({confirmedOrder.totalBars} ก้อน)</h3>
            <ul className="mt-2.5 space-y-2 text-xs">
              {confirmedOrder.items.map((item) => (
                <li key={item.productId} className="flex justify-between text-[#4A554C]">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium text-[#1E2620] tabular-nums">
                    {formatCurrencyTHB(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 border-t border-[#E3DFD7] pt-3 text-xs">
              <div className="flex justify-between text-[#4A554C]">
                <span>ค่าจัดส่ง</span>
                <span className="tabular-nums">
                  {confirmedOrder.shippingFee === 0 ? 'ฟรี (0 บาท)' : formatCurrencyTHB(confirmedOrder.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#A8385D]">
                <span>ยอดรวมสุทธิ</span>
                <span className="tabular-nums">{formatCurrencyTHB(confirmedOrder.grandTotal)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full rounded-xl bg-[#2D4A36] px-5 py-3 text-sm font-semibold text-white hover:bg-[#233B2B] transition-colors cursor-pointer"
          >
            กลับสู่หน้าร้านค้า
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[#FAF8F4] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E3DFD7] bg-white px-6 py-4">
          <div>
            <h2 id="checkout-title" className="text-lg font-bold text-[#1E2620]">
              ชำระเงินและข้อมูลการจัดส่ง
            </h2>
            <p className="text-xs text-[#6B766D] tabular-nums">
              สินค้าทั้งหมด {calculation.totalBars} ก้อน · ยอดชำระสุทธิ{' '}
              {formatCurrencyTHB(calculation.grandTotal)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าชำระเงิน"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4A554C] hover:bg-[#EFECE6] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12" noValidate>
          {/* Left Form Column */}
          <div className="space-y-6 lg:col-span-7">
            {/* Customer Details */}
            <div className="rounded-xl border border-[#E3DFD7] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#1E2620]">1. ข้อมูลผู้รับสินค้า</h3>
                {currentMember ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2D4A36]">
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>ดึงข้อมูลจากสมาชิก: {currentMember.email}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenMemberAuth}
                    className="text-xs font-medium text-[#2D4A36] hover:underline cursor-pointer"
                  >
                    เข้าสู่ระบบ / สมัครสมาชิก
                  </button>
                )}
              </div>
              <div className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-[#4A554C]">
                    ชื่อ-นามสกุล *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customer.fullName}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                    placeholder="เช่น นางสาวอารยา ใจดี"
                    className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3.5 py-2.5 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                  />
                  {errors.fullName && <p className="mt-1 text-xs text-[#B91C1C]">{errors.fullName}</p>}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#4A554C]">
                    เบอร์โทรศัพท์ *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    placeholder="เช่น 0812345678"
                    className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3.5 py-2.5 text-sm text-[#1E2620] tabular-nums focus:border-[#2D4A36] focus:outline-none"
                  />
                  {errors.phone && <p className="mt-1 text-xs text-[#B91C1C]">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="checkout-address" className="block text-xs font-medium text-[#4A554C]">
                    ที่อยู่จัดส่ง *
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={3}
                    value={customer.address}
                    onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                    placeholder="บ้านเลขที่ หมู่บ้าน/ถนน ตำบล/แขวง อำเภอ/เขต จังหวัด รหัสไปรษณีย์"
                    className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3.5 py-2.5 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                  />
                  {errors.address && <p className="mt-1 text-xs text-[#B91C1C]">{errors.address}</p>}
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-xl border border-[#E3DFD7] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#1E2620]">2. เลือกช่องทางชำระเงิน</h3>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-colors cursor-pointer ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#2D4A36] bg-[#EFF4EF] text-[#2D4A36]'
                      : 'border-[#E3DFD7] bg-white text-[#4A554C] hover:bg-[#FAF8F4]'
                  }`}
                >
                  <QrCode className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-semibold">โอน / PromptPay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-colors cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'border-[#2D4A36] bg-[#EFF4EF] text-[#2D4A36]'
                      : 'border-[#E3DFD7] bg-white text-[#4A554C] hover:bg-[#FAF8F4]'
                  }`}
                >
                  <Banknote className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-semibold">เก็บเงินปลายทาง</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('credit_card')}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-colors cursor-pointer ${
                    paymentMethod === 'credit_card'
                      ? 'border-[#2D4A36] bg-[#EFF4EF] text-[#2D4A36]'
                      : 'border-[#E3DFD7] bg-white text-[#4A554C] hover:bg-[#FAF8F4]'
                  }`}
                >
                  <CreditCard className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-semibold">บัตรเครดิต/เดบิต</span>
                </button>
              </div>

              {/* Dynamic Payment Details */}
              {paymentMethod === 'bank_transfer' && (
                <div className="mt-4 space-y-4 rounded-xl border border-[#DCE4DD] bg-[#F7FAF7] p-4">
                  <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[auto_1fr]">
                    <PromptPayQrSvg amount={calculation.grandTotal} />
                    <div className="space-y-2 text-xs min-w-0">
                      <div className="font-semibold text-[#1E2620]">โอนเข้าบัญชีธนาคาร</div>
                      <p className="text-[#4A554C]">ธนาคารกสิกรไทย (KBank)</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[#2D4A36] tabular-nums whitespace-nowrap">
                          142-8-90531-9
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyAccount}
                          aria-label="คัดลอกเลขบัญชี"
                          className="inline-flex items-center gap-1 rounded border border-[#D4CFC4] bg-white px-2.5 py-1 text-[11px] text-[#4A554C] hover:bg-[#EFECE6] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedAccount ? <Check className="h-3 w-3 text-[#2D4A36]" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedAccount ? 'คัดลอกแล้ว' : 'คัดลอก'}</span>
                        </button>
                      </div>
                      <p className="text-[#4A554C]">ชื่อบัญชี: บจก. อารยา เนเชอรัล โซป</p>
                      <p className="text-[#4A554C] tabular-nums whitespace-nowrap">PromptPay: 081-999-4949</p>
                    </div>
                  </div>

                  {/* Slip Upload */}
                  <div>
                    <label htmlFor="slip-upload" className="block text-xs font-semibold text-[#1E2620]">
                      อัปโหลดสลิปโอนเงิน *
                    </label>
                    {!slipDataUrl ? (
                      <label
                        htmlFor="slip-upload"
                        className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#B9C7BB] bg-white p-5 text-center hover:border-[#2D4A36] transition-colors"
                      >
                        <Upload className="h-6 w-6 text-[#556B5B]" aria-hidden="true" />
                        <span className="mt-2 text-xs font-medium text-[#1E2620]">
                          คลิกเพื่อเลือกรูปภาพสลิปโอนเงิน (JPG, PNG)
                        </span>
                        <input
                          id="slip-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleSlipUpload}
                          className="sr-only"
                        />
                      </label>
                    ) : (
                      <div className="mt-2 flex items-center gap-4 rounded-xl border border-[#DCE4DD] bg-white p-3">
                        <img
                          src={slipDataUrl}
                          alt="ตัวอย่างสลิปการโอนเงิน"
                          className="h-20 w-20 rounded-lg object-cover border border-[#E3DFD7]"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-[#2D4A36]">แนบสลิปเรียบร้อยแล้ว</p>
                          <p className="text-[11px] text-[#6B766D]">แอดมินจะตรวจสอบยอดเงินและอนุมัติการจัดส่ง</p>
                          <button
                            type="button"
                            onClick={() => setSlipDataUrl(undefined)}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#B91C1C] hover:underline cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>ลบรูปสลิป</span>
                          </button>
                        </div>
                      </div>
                    )}
                    {errors.slip && <p className="mt-1.5 text-xs text-[#B91C1C]">{errors.slip}</p>}
                  </div>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="mt-4 rounded-xl border border-[#DCE4DD] bg-[#F7FAF7] p-4 text-xs leading-relaxed text-[#2D4A36]">
                  <p className="font-semibold">ชำระเงินปลายทาง (Cash on Delivery)</p>
                  <p className="mt-1 text-[#4A554C]">
                    กรุณาเตรียมเงินสดจำนวน{' '}
                    <strong className="text-[#1E2620] tabular-nums">
                      {formatCurrencyTHB(calculation.grandTotal)}
                    </strong>{' '}
                    เพื่อชำระกับพนักงานจัดส่งเมื่อได้รับพัสดุ ไม่มีค่าธรรมเนียมเก็บเงินปลายทางเพิ่มเติม
                  </p>
                </div>
              )}

              {paymentMethod === 'credit_card' && (
                <div className="mt-4 space-y-3 rounded-xl border border-[#DCE4DD] bg-[#F7FAF7] p-4">
                  <div>
                    <label htmlFor="card-number" className="block text-xs font-medium text-[#4A554C]">
                      หมายเลขบัตร (16 หลัก) *
                    </label>
                    <input
                      id="card-number"
                      type="text"
                      inputMode="numeric"
                      maxLength={19}
                      value={cardDetails.cardNumber}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
                        const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ');
                        setCardDetails({ ...cardDetails, cardNumber: formatted });
                      }}
                      placeholder="4242 4242 4242 4242"
                      className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2 text-sm tabular-nums focus:border-[#2D4A36] focus:outline-none"
                    />
                    {errors.cardNumber && <p className="mt-1 text-xs text-[#B91C1C]">{errors.cardNumber}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="card-expiry" className="block text-xs font-medium text-[#4A554C]">
                        วันหมดอายุ (MM/YY) *
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        maxLength={5}
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        placeholder="12/28"
                        className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2 text-sm tabular-nums focus:border-[#2D4A36] focus:outline-none"
                      />
                      {errors.expiry && <p className="mt-1 text-xs text-[#B91C1C]">{errors.expiry}</p>}
                    </div>
                    <div>
                      <label htmlFor="card-cvv" className="block text-xs font-medium text-[#4A554C]">
                        รหัส CVV *
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardDetails.cvv}
                        onChange={(e) =>
                          setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '') })
                        }
                        placeholder="123"
                        className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2 text-sm tabular-nums focus:border-[#2D4A36] focus:outline-none"
                      />
                      {errors.cvv && <p className="mt-1 text-xs text-[#B91C1C]">{errors.cvv}</p>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Order Summary Column */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#E3DFD7] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#1E2620]">สรุปรายการสั่งซื้อ</h3>
              <ul className="mt-4 divide-y divide-[#EFECE6]">
                {calculation.resolvedItems.map(({ product, quantity, lineTotal }) => (
                  <li key={product.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-10 w-10 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#1E2620]">{product.name}</p>
                        <p className="text-[#6B766D] tabular-nums">จำนวน {quantity} ก้อน</p>
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold text-[#1E2620] tabular-nums">
                      {formatCurrencyTHB(lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 border-t border-[#E3DFD7] pt-4 text-xs">
                <div className="flex justify-between text-[#4A554C]">
                  <dt>ค่าสินค้า ({calculation.totalBars} ก้อน)</dt>
                  <dd className="font-medium text-[#1E2620] tabular-nums">
                    {formatCurrencyTHB(calculation.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-[#4A554C]">
                  <dt>ค่าจัดส่ง</dt>
                  <dd className="font-medium text-[#2D4A36] tabular-nums">
                    {calculation.shippingFee === 0
                      ? 'ฟรี (0 บาท)'
                      : formatCurrencyTHB(calculation.shippingFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#EFECE6] pt-3 text-base font-bold text-[#1E2620]">
                  <dt>ยอดชำระสุทธิ</dt>
                  <dd className="text-[#A8385D] tabular-nums">
                    {formatCurrencyTHB(calculation.grandTotal)}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                className="mt-5 w-full rounded-xl bg-[#2D4A36] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#233B2B] transition-colors cursor-pointer"
              >
                ยืนยันคำสั่งซื้อ
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

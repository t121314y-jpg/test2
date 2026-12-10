import React from 'react';
import { ShoppingBag, Lock, User, UserCheck } from 'lucide-react';
import { MemberSession } from '../types/shop';

interface NavbarProps {
  totalBars: number;
  isAdminView: boolean;
  canAccessAdmin: boolean;
  currentMember: MemberSession | null;
  onNavigateHome: () => void;
  onOpenCart: () => void;
  onOpenOrderTracking: () => void;
  onOpenAdmin: () => void;
  onOpenMemberAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  totalBars,
  isAdminView,
  canAccessAdmin,
  currentMember,
  onNavigateHome,
  onOpenCart,
  onOpenOrderTracking,
  onOpenAdmin,
  onOpenMemberAuth,
}) => {
  const shortMemberName = currentMember
    ? currentMember.fullName.trim().split(/\s+/)[0] || 'สมาชิก'
    : 'สมาชิก';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3DFD7] bg-[#FAF8F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-2.5 py-2.5 sm:gap-6 sm:px-6 sm:py-3 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="font-brand text-lg sm:text-2xl font-bold tracking-wide text-[#2D4A36] whitespace-nowrap shrink-0 hover:text-[#A8385D] transition-colors cursor-pointer"
        >
          ARAYA
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-[#4A554C]" aria-label="เมนูหลัก">
          <a
            href="#catalog"
            onClick={(e) => {
              if (isAdminView) {
                e.preventDefault();
                onNavigateHome();
              }
            }}
            className="hover:text-[#2D4A36] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            สินค้าทั้งหมด
          </a>
          <a
            href="#herbal-story"
            onClick={(e) => {
              if (isAdminView) {
                e.preventDefault();
                onNavigateHome();
              }
            }}
            className="hover:text-[#2D4A36] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            จุดเด่นสมุนไพร
          </a>
          <button
            type="button"
            onClick={onOpenOrderTracking}
            className="hover:text-[#2D4A36] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            ตรวจสอบคำสั่งซื้อ
          </button>
          {canAccessAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className={`inline-flex items-center gap-1.5 hover:text-[#2D4A36] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isAdminView ? 'text-[#A8385D] font-semibold' : ''
              }`}
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>โหมดแอดมิน</span>
            </button>
          )}
        </nav>

        {/* Zone 3: Member Access + Primary Action (Cart) */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenOrderTracking}
            className="md:hidden px-1 py-1 text-[11px] font-medium text-[#4A554C] hover:text-[#2D4A36] whitespace-nowrap shrink-0 cursor-pointer"
          >
            ออเดอร์
          </button>
          {canAccessAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="โหมดแอดมิน"
              className="md:hidden inline-flex items-center gap-0.5 px-1 py-1 text-[11px] font-medium text-[#4A554C] hover:text-[#2D4A36] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>แอดมิน</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenMemberAuth}
            aria-label={currentMember ? `บัญชีสมาชิก ${currentMember.fullName}` : 'สมัครสมาชิก / เข้าสู่ระบบ'}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentMember
                ? 'border-[#2D4A36]/35 bg-[#EFF4EF] text-[#2D4A36] hover:bg-[#E4EDE4]'
                : 'border-[#D4CFC4] bg-white text-[#4A554C] hover:bg-[#EFECE6]'
            }`}
          >
            {currentMember ? (
              <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline max-w-[130px] truncate">
              {currentMember ? shortMemberName : 'สมัครสมาชิก / เข้าสู่ระบบ'}
            </span>
            <span className="sm:hidden max-w-[52px] truncate">
              {currentMember ? shortMemberName : 'สมาชิก'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`เปิดตะกร้าสินค้า (${totalBars} ก้อน)`}
            className="inline-flex items-center gap-1 sm:gap-2 rounded-lg bg-[#2D4A36] px-2 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-sm font-medium text-white shadow-sm hover:bg-[#233B2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D4A36] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">ตะกร้าสินค้า</span>
            <span className="sm:hidden">ตะกร้า</span>
            <span
              data-testid="cart-badge-count"
              className="inline-flex min-w-[1.15rem] sm:min-w-[1.25rem] items-center justify-center rounded-md bg-white/20 px-1 sm:px-1.5 py-0.5 text-[11px] sm:text-xs font-semibold tabular-nums"
            >
              {totalBars}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

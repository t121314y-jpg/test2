import React from 'react';
import { ArrowDown, Truck, Leaf, ShieldCheck } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/defaultProducts';

interface HeroSectionProps {
  onExploreCatalog: () => void;
  onOpenOrderTracking: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreCatalog,
  onOpenOrderTracking,
}) => {
  return (
    <section className="border-b border-[#E3DFD7] bg-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy Column */}
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-xs font-medium tracking-wider text-[#556B5B]">
              ARAYA Natural Herbal Soap · สูตรสมุนไพรแท้ 100%
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-[#1E2620] sm:text-4xl lg:text-[2.65rem] [text-wrap:balance]">
              สบู่สครับสมุนไพรธรรมชาติ ผิวสวยใสก้อนละ 49 บาท
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#4A554C]">
              ผสานคุณค่าสมุนไพรไทย 4 สูตรเข้มข้น — มะเขือเทศ กาแฟ มะขาม และน้ำนมข้าว
              ช่วยทำความสะอาดล้ำลึก ผลัดเซลล์ผิวอย่างอ่อนโยน และบำรุงผิวให้เนียนนุ่มชุ่มชื้น
            </p>

            <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-y border-[#E3DFD7] py-4">
              <span className="text-3xl font-bold text-[#A8385D] tabular-nums">49 บาท</span>
              <span className="text-sm text-[#4A554C]">/ ก้อน (80 กรัม)</span>
              <span className="text-sm text-[#6B766D]" aria-hidden="true">·</span>
              <span className="text-sm font-medium text-[#2D4A36]">ซื้อ 5 ก้อนขึ้นไป ส่งฟรีทั่วประเทศ</span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2D4A36] px-6 py-3 text-sm font-semibold text-white hover:bg-[#233B2B] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>เลือกซื้อสบู่ทั้ง 4 สูตร</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenOrderTracking}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4CFC4] bg-white px-5 py-3 text-sm font-medium text-[#1E2620] hover:bg-[#F3EFE8] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>ตรวจสอบคำสั่งซื้อ</span>
              </button>
            </div>
          </div>

          {/* Right Media Showcase */}
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-[#E3DFD7] bg-[#F3EFE8] shadow-sm">
              <img
                src={HERO_BANNER_IMAGE}
                alt="สบู่สครับสมุนไพร ARAYA Body Scrub Soap ทั้ง 4 สูตร มะขาม มะเขือเทศ กาแฟ และน้ำนมข้าว"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 3-Column Trust Strip below hero split */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#E3DFD7] pt-6 sm:grid-cols-3 sm:gap-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E9EFEA] text-[#2D4A36]">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#1E2620]">สกัดจากสมุนไพรธรรมชาติ</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#556B5B]">
                เนื้อสครับละเอียดอ่อนโยนต่อผิว ใช้ได้ทุกวันโดยไม่ทำให้ผิวแห้งตึง
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E9EFEA] text-[#2D4A36]">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#1E2620]">ค่าส่ง 40 บาท · 5 ก้อนส่งฟรี</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#556B5B]">
                คละสูตรได้อิสระ เมื่อสั่งครบ 5 ก้อนขึ้นไป ระบบคำนวณส่งฟรีให้อัตโนมัติ
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E9EFEA] text-[#2D4A36]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#1E2620]">ชำระเงินได้หลายช่องทาง</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-[#556B5B]">
                รองรับ PromptPay QR / โอนเงินแนบสลิป เก็บเงินปลายทาง (COD) และบัตรเครดิต
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

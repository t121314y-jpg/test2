import React from 'react';
import { BRAND_STORY_IMAGE } from '../data/defaultProducts';

export const BrandStorySection: React.FC = () => {
  return (
    <section id="herbal-story" className="border-t border-[#E3DFD7] bg-[#F2EFE8]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="h-full min-h-[240px] overflow-hidden rounded-2xl border border-[#E3DFD7] bg-white">
              <img
                src={BRAND_STORY_IMAGE}
                alt="บรรจุภัณฑ์และก้อนสบู่สครับสมุนไพร ARAYA Body Scrub Soap"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-wider text-[#556B5B]">
              จุดเด่นของสบู่สมุนไพร ARAYA
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#1E2620] sm:text-3xl [text-wrap:balance]">
              ฟองนุ่มละมุน ผสานสครับสมุนไพรแท้ เพื่อผิวสวยดูใสอย่างเป็นธรรมชาติ
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#4A554C] sm:text-base">
              สบู่ทุกก้อนของ ARAYA พิถีพิถันในการคัดสรรวัตถุดิบสมุนไพรไทยคุณภาพสูง
              ทั้งมะเขือเทศสด เมล็ดกาแฟคั่วบด มะขามเปียกสกัด และน้ำนมข้าวหอมมะลิ
              เพื่อให้การอาบน้ำทุกวันเป็นการดูแลผิวอย่างอ่อนโยนและเห็นผลจริง
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#DFDBD0] pt-6 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-[#1E2620]">01. อ่อนโยน ใช้ได้ทุกวัน</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#556B5B]">
                  เม็ดสครับสมุนไพรบดละเอียด ไม่บาดผิว พร้อมกลีเซอรีนจากพืชที่ช่วยคงความชุ่มชื้น
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#1E2620]">02. คุ้มค่า ราคาเข้าถึงง่าย</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#556B5B]">
                  ก้อนใหญ่ 80 กรัม ใช้ได้นาน เพียงก้อนละ 49 บาท และส่งฟรีทันทีเมื่อสั่งครบ 5 ก้อน
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

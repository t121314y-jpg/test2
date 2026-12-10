import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  LogOut,
  Package,
  ClipboardList,
  Eye,
  X,
  Users,
  ShieldCheck,
} from 'lucide-react';
import { MemberAccount, Order, OrderStatus, Product } from '../types/shop';
import { formatCurrencyTHB, formatPaymentMethodLabel, isAuthorizedAdminEmail } from '../utils/shopLogic';

interface AdminDashboardProps {
  adminEmail: string;
  products: Product[];
  orders: Order[];
  members: MemberAccount[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onResetDefaultProducts: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onLogout: () => void;
}

const IMAGE_PRESETS = [
  { label: 'สูตรมะเขือเทศ', url: `${import.meta.env.BASE_URL}assets/aistudio/1796819514149_42294793.jpg` },
  { label: 'สูตรกาแฟ', url: `${import.meta.env.BASE_URL}assets/aistudio/1796819513218_9f0b5607.jpg` },
  { label: 'สูตรมะขาม', url: `${import.meta.env.BASE_URL}assets/aistudio/1796819514796_aac58e5f.jpg` },
  { label: 'สูตรน้ำนมข้าว', url: `${import.meta.env.BASE_URL}assets/aistudio/1796819513684_37c2355d.jpg` },
];

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'รอตรวจสอบ',
  'กำลังจัดส่ง',
  'จัดส่งสำเร็จ',
  'ยกเลิก',
];

interface ProductFormState {
  id: string | null;
  name: string;
  subtitle: string;
  category: string;
  price: string;
  weight: string;
  stock: string;
  image: string;
  description: string;
  ingredientsText: string;
  benefitsText: string;
}

const EMPTY_FORM: ProductFormState = {
  id: null,
  name: '',
  subtitle: 'ARAYA Body Scrub Soap',
  category: '',
  price: '49',
  weight: '80 กรัม',
  stock: '30',
  image: `${import.meta.env.BASE_URL}assets/aistudio/1796819514149_42294793.jpg`,
  description: '',
  ingredientsText: '',
  benefitsText: '',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  adminEmail,
  products,
  orders,
  members,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetDefaultProducts,
  onUpdateOrderStatus,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'members'>('products');
  const [formState, setFormState] = useState<ProductFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [slipZoomUrl, setSlipZoomUrl] = useState<string | null>(null);

  const totalRevenue = orders
    .filter((o) => o.status !== 'ยกเลิก')
    .reduce((sum, o) => sum + o.grandTotal, 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'รอตรวจสอบ').length;

  const handleEditClick = (product: Product) => {
    setFormState({
      id: product.id,
      name: product.name,
      subtitle: product.subtitle,
      category: product.category,
      price: String(product.price),
      weight: product.weight,
      stock: String(product.stock),
      image: product.image,
      description: product.description,
      ingredientsText: product.ingredients.join('\n'),
      benefitsText: product.benefits.join('\n'),
    });
    setFormError('');
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(formState.price);
    const parsedStock = Number(formState.stock);

    if (!formState.name.trim() || !formState.category.trim() || !formState.description.trim()) {
      setFormError('กรุณากรอกชื่อสินค้า หมวดหมู่ และรายละเอียดให้ครบถ้วน');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setFormError('กรุณากรอกราคาสินค้าที่มากกว่า 0 บาท');
      return;
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      setFormError('กรุณากรอกจำนวนสต็อกที่ถูกต้อง');
      return;
    }
    if (!formState.image.trim()) {
      setFormError('กรุณาระบุ URL รูปภาพสินค้า หรือเลือกภาพตัวอย่าง');
      return;
    }

    const payload: Product = {
      id: formState.id ?? `araya-${Date.now()}`,
      name: formState.name.trim(),
      subtitle: formState.subtitle.trim() || 'ARAYA Body Scrub Soap',
      category: formState.category.trim(),
      price: Math.round(parsedPrice),
      weight: formState.weight.trim() || '80 กรัม',
      stock: Math.floor(parsedStock),
      image: formState.image.trim(),
      description: formState.description.trim(),
      ingredients: formState.ingredientsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      benefits: formState.benefitsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    if (formState.id) {
      onUpdateProduct(payload);
    } else {
      onAddProduct(payload);
    }

    setFormState(EMPTY_FORM);
    setFormError('');
  };

  const handleProductImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormState((prev) => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const productToDelete = products.find((p) => p.id === confirmDeleteId);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Admin Header */}
      <div className="flex flex-col gap-4 border-b border-[#E3DFD7] pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D4A36]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ARAYA Store Management · ผู้ดูแลระบบ: {adminEmail}</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#1E2620] sm:text-3xl">
            ระบบจัดการหลังบ้าน (Admin Dashboard)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CFC4] bg-white px-4 py-2 text-xs font-medium text-[#1E2620] hover:bg-[#EFECE6] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>รีเซ็ตเป็น 4 สูตรเริ่มต้น</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2D4A36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#233B2B] transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ออกจากระบบแอดมิน</span>
          </button>
        </div>
      </div>

      {/* 3-Card Summary Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E3DFD7] bg-white p-4">
          <div className="text-xs text-[#6B766D]">จำนวนสินค้าทั้งหมด</div>
          <div className="mt-1 text-2xl font-bold text-[#1E2620] tabular-nums">
            {products.length} รายการ
          </div>
        </div>
        <div className="rounded-xl border border-[#E3DFD7] bg-white p-4">
          <div className="text-xs text-[#6B766D]">คำสั่งซื้อรอตรวจสอบ</div>
          <div className="mt-1 text-2xl font-bold text-[#A8385D] tabular-nums">
            {pendingOrdersCount} รายการ
          </div>
        </div>
        <div className="rounded-xl border border-[#E3DFD7] bg-white p-4">
          <div className="text-xs text-[#6B766D]">ยอดขายสะสม (ไม่รวมยกเลิก)</div>
          <div className="mt-1 text-2xl font-bold text-[#2D4A36] tabular-nums">
            {formatCurrencyTHB(totalRevenue)}
          </div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#E3DFD7] pb-4" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'products'}
          onClick={() => setActiveTab('products')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'products'
              ? 'bg-[#2D4A36] text-white'
              : 'bg-[#EFECE6] text-[#4A554C] hover:bg-[#E4E0D6]'
          }`}
        >
          <Package className="h-4 w-4" aria-hidden="true" />
          <span>จัดการสินค้า ({products.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'orders'}
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'orders'
              ? 'bg-[#2D4A36] text-white'
              : 'bg-[#EFECE6] text-[#4A554C] hover:bg-[#E4E0D6]'
          }`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          <span>จัดการคำสั่งซื้อ ({orders.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'members'}
          onClick={() => setActiveTab('members')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'members'
              ? 'bg-[#2D4A36] text-white'
              : 'bg-[#EFECE6] text-[#4A554C] hover:bg-[#E4E0D6]'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>รายชื่อสมาชิก ({members.length})</span>
        </button>
      </div>

      {/* Tab 1: Product Management */}
      {activeTab === 'products' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Add/Edit Form */}
          <form
            onSubmit={handleSaveProduct}
            className="h-fit space-y-4 rounded-2xl border border-[#E3DFD7] bg-white p-5 lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
              <h2 className="text-base font-bold text-[#1E2620]">
                {formState.id ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}
              </h2>
              {formState.id && (
                <button
                  type="button"
                  onClick={() => {
                    setFormState(EMPTY_FORM);
                    setFormError('');
                  }}
                  className="text-xs font-medium text-[#A8385D] hover:underline cursor-pointer"
                >
                  ยกเลิกการแก้ไข
                </button>
              )}
            </div>

            <div>
              <label htmlFor="admin-prod-name" className="block text-xs font-medium text-[#4A554C]">
                ชื่อสินค้า *
              </label>
              <input
                id="admin-prod-name"
                type="text"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                placeholder="เช่น สบู่ขมิ้นชัน (Turmeric)"
                className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-sm focus:border-[#2D4A36] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-prod-category" className="block text-xs font-medium text-[#4A554C]">
                หมวดหมู่ *
              </label>
              <input
                id="admin-prod-category"
                type="text"
                value={formState.category}
                onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                placeholder="เช่น ผิวกระจ่างใสและอมชมพู"
                className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-sm focus:border-[#2D4A36] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="admin-prod-price" className="block text-xs font-medium text-[#4A554C]">
                  ราคา (บาท) *
                </label>
                <input
                  id="admin-prod-price"
                  type="number"
                  min={1}
                  value={formState.price}
                  onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-sm tabular-nums focus:border-[#2D4A36] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="admin-prod-stock" className="block text-xs font-medium text-[#4A554C]">
                  สต็อก (ก้อน) *
                </label>
                <input
                  id="admin-prod-stock"
                  type="number"
                  min={0}
                  value={formState.stock}
                  onChange={(e) => setFormState({ ...formState, stock: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-sm tabular-nums focus:border-[#2D4A36] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="admin-prod-weight" className="block text-xs font-medium text-[#4A554C]">
                  ปริมาณ
                </label>
                <input
                  id="admin-prod-weight"
                  type="text"
                  value={formState.weight}
                  onChange={(e) => setFormState({ ...formState, weight: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-sm focus:border-[#2D4A36] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-prod-image" className="block text-xs font-medium text-[#4A554C]">
                URL รูปภาพสินค้า *
              </label>
              <input
                id="admin-prod-image"
                type="text"
                value={formState.image}
                onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                placeholder="https://... หรือ data:image/..."
                className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-sm focus:border-[#2D4A36] focus:outline-none"
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setFormState({ ...formState, image: preset.url })}
                    className="rounded border border-[#D4CFC4] bg-[#FAF8F4] px-2 py-1 text-[11px] text-[#4A554C] hover:bg-[#EFECE6] cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
                <label className="rounded border border-[#2D4A36]/30 bg-[#EFF4EF] px-2 py-1 text-[11px] font-medium text-[#2D4A36] cursor-pointer">
                  อัปโหลดภาพจากเครื่อง
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProductImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="admin-prod-desc" className="block text-xs font-medium text-[#4A554C]">
                รายละเอียดสินค้า *
              </label>
              <textarea
                id="admin-prod-desc"
                rows={3}
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                placeholder="อธิบายจุดเด่นและคุณสมบัติของสบู่..."
                className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-sm focus:border-[#2D4A36] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="admin-prod-ing" className="block text-xs font-medium text-[#4A554C]">
                  ส่วนผสม (ขึ้นบรรทัดใหม่ทีละข้อ)
                </label>
                <textarea
                  id="admin-prod-ing"
                  rows={2}
                  value={formState.ingredientsText}
                  onChange={(e) => setFormState({ ...formState, ingredientsText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-xs focus:border-[#2D4A36] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="admin-prod-ben" className="block text-xs font-medium text-[#4A554C]">
                  สรรพคุณ (ขึ้นบรรทัดใหม่ทีละข้อ)
                </label>
                <textarea
                  id="admin-prod-ben"
                  rows={2}
                  value={formState.benefitsText}
                  onChange={(e) => setFormState({ ...formState, benefitsText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-xs focus:border-[#2D4A36] focus:outline-none"
                />
              </div>
            </div>

            {formError && <p className="text-xs font-medium text-[#B91C1C]">{formError}</p>}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2D4A36] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#233B2B] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{formState.id ? 'บันทึกการเปลี่ยนแปลง' : 'เพิ่มสินค้าเข้าหน้าร้าน'}</span>
            </button>
          </form>

          {/* Product List */}
          <div className="space-y-3 lg:col-span-7" data-testid="admin-product-list">
            {products.length === 0 ? (
              <div className="rounded-2xl border border-[#E3DFD7] bg-white p-10 text-center text-sm text-[#6B766D]">
                ยังไม่มีสินค้าในระบบ กด "รีเซ็ตเป็น 4 สูตรเริ่มต้น" หรือเพิ่มสินค้าใหม่ด้านซ้าย
              </div>
            ) : (
              products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#E3DFD7] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 shrink-0 rounded-xl object-cover bg-[#F5F2EB]"
                    />
                    <div className="min-w-0">
                      <div className="text-xs text-[#556B5B]">{product.category}</div>
                      <h3 className="truncate text-sm font-bold text-[#1E2620]">{product.name}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#4A554C] tabular-nums">
                        <span className="font-semibold text-[#A8385D]">
                          {formatCurrencyTHB(product.price)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>คงเหลือ {product.stock} ก้อน</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditClick(product)}
                      aria-label={`แก้ไข ${product.name}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CFC4] bg-white px-3 py-2 text-xs font-medium text-[#1E2620] hover:bg-[#FAF8F4] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>แก้ไข</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(product.id)}
                      aria-label={`ลบ ${product.name}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#FDECEC] px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FAD6D6] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ลบ</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Order Management */}
      {activeTab === 'orders' && (
        <div className="mt-6 space-y-4" data-testid="admin-orders-list">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-[#E3DFD7] bg-white p-12 text-center text-sm text-[#6B766D]">
              ยังไม่มีคำสั่งซื้อจากลูกค้า
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[#E3DFD7] bg-white p-5"
              >
                <div className="flex flex-col gap-3 border-b border-[#EFECE6] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[#1E2620] tabular-nums">
                        {order.id}
                      </span>
                      <span className="text-xs text-[#6B766D]">
                        · {new Date(order.createdAt).toLocaleString('th-TH')}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#4A554C]">
                      ลูกค้า: <strong>{order.customer.fullName}</strong> · โทร{' '}
                      <span className="tabular-nums">{order.customer.phone}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B766D]">ที่อยู่: {order.customer.address}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <label htmlFor={`status-${order.id}`} className="text-xs font-medium text-[#4A554C]">
                      สถานะ:
                    </label>
                    <select
                      id={`status-${order.id}`}
                      value={order.status}
                      onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                      className="rounded-lg border border-[#D4CFC4] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                    >
                      {ORDER_STATUS_OPTIONS.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-7">
                    <h4 className="text-xs font-semibold text-[#1E2620]">
                      รายการสินค้า ({order.totalBars} ก้อน)
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#4A554C]">
                      {order.items.map((item) => (
                        <li key={item.productId} className="flex justify-between">
                          <span>
                            {item.name} × {item.quantity}
                          </span>
                          <span className="tabular-nums font-medium text-[#1E2620]">
                            {formatCurrencyTHB(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col justify-between gap-3 rounded-xl bg-[#FAF8F4] p-3.5 text-xs md:col-span-5">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[#4A554C]">
                        <span>ช่องทางชำระเงิน</span>
                        <span className="font-medium text-[#1E2620]">
                          {formatPaymentMethodLabel(order.paymentMethod)}
                        </span>
                      </div>
                      {order.cardLast4 && (
                        <div className="flex justify-between text-[#4A554C]">
                          <span>บัตรลงท้าย</span>
                          <span className="tabular-nums">•••• {order.cardLast4}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#4A554C]">
                        <span>ค่าจัดส่ง</span>
                        <span className="tabular-nums">
                          {order.shippingFee === 0 ? 'ฟรี' : formatCurrencyTHB(order.shippingFee)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-[#E3DFD7] pt-1.5 font-bold text-[#A8385D]">
                        <span>ยอดรวมสุทธิ</span>
                        <span className="tabular-nums">{formatCurrencyTHB(order.grandTotal)}</span>
                      </div>
                    </div>

                    {order.slipDataUrl && (
                      <button
                        type="button"
                        onClick={() => setSlipZoomUrl(order.slipDataUrl ?? null)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D4CFC4] bg-white px-3 py-2 text-xs font-medium text-[#2D4A36] hover:bg-[#EFF4EF] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>ดูภาพสลิปโอนเงิน</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Registered Members */}
      {activeTab === 'members' && (
        <div className="mt-6 space-y-3" data-testid="admin-members-list">
          {members.length === 0 ? (
            <div className="rounded-2xl border border-[#E3DFD7] bg-white p-12 text-center text-sm text-[#6B766D]">
              ยังไม่มีสมาชิกที่ลงทะเบียนในระบบ
            </div>
          ) : (
            members.map((member) => {
              const isAdminEmail = isAuthorizedAdminEmail(member.email);
              return (
                <div
                  key={member.id}
                  className="flex flex-col gap-3 rounded-2xl border border-[#E3DFD7] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#1E2620]">{member.fullName}</span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          isAdminEmail
                            ? 'bg-[#2D4A36] text-white'
                            : 'bg-[#EFF4EF] text-[#2D4A36]'
                        }`}
                      >
                        {isAdminEmail ? 'ผู้ดูแลระบบ (Admin)' : 'สมาชิก'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#4A554C]">
                      อีเมล: <strong>{member.email}</strong> · โทร{' '}
                      <span className="tabular-nums">{member.phone}</span>
                    </p>
                    {member.address && (
                      <p className="mt-0.5 text-xs text-[#6B766D]">ที่อยู่: {member.address}</p>
                    )}
                  </div>
                  <div className="text-xs text-[#6B766D] tabular-nums">
                    สมัครเมื่อ {new Date(member.createdAt).toLocaleDateString('th-TH')}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Delete Product Confirmation Modal */}
      {confirmDeleteId && productToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#1E2620]">ยืนยันการลบสินค้า</h3>
            <p className="mt-2 text-sm text-[#4A554C]">
              คุณต้องการลบ <strong>{productToDelete.name}</strong> ออกจากหน้าร้านใช่หรือไม่?
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 rounded-xl border border-[#D4CFC4] py-2.5 text-sm font-medium text-[#4A554C] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteProduct(confirmDeleteId);
                  if (formState.id === confirmDeleteId) setFormState(EMPTY_FORM);
                  setConfirmDeleteId(null);
                }}
                className="flex-1 rounded-xl bg-[#B91C1C] py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                ยืนยันลบสินค้า
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset 4 Default Formulas Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#1E2620]">รีเซ็ตเป็น 4 สูตรเริ่มต้น</h3>
            <p className="mt-2 text-sm text-[#4A554C]">
              การดำเนินการนี้จะคืนค่ารายการสินค้ากลับเป็นสบู่สมุนไพร ARAYA 4 สูตรมาตรฐาน (มะเขือเทศ กาแฟ มะขาม น้ำนมข้าว) ก้อนละ 49 บาท
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="flex-1 rounded-xl border border-[#D4CFC4] py-2.5 text-sm font-medium text-[#4A554C] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDefaultProducts();
                  setFormState(EMPTY_FORM);
                  setConfirmResetOpen(false);
                }}
                className="flex-1 rounded-xl bg-[#2D4A36] py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                ยืนยันรีเซ็ต
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slip Zoom Modal */}
      {slipZoomUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative max-w-md rounded-2xl bg-white p-4">
            <button
              type="button"
              onClick={() => setSlipZoomUrl(null)}
              aria-label="ปิดภาพสลิป"
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow text-[#1E2620] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img
              src={slipZoomUrl}
              alt="สลิปโอนเงินของลูกค้า"
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </main>
  );
};

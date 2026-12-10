import {
  CardPaymentDetails,
  CartItem,
  CustomerInfo,
  MemberAccount,
  MemberSession,
  Order,
  OrderItemSnapshot,
  PaymentMethod,
  Product,
  RegistrationInput,
} from '../types/shop';

export const SHIPPING_FLAT_FEE = 40;
export const FREE_SHIPPING_THRESHOLD_BARS = 5;
export const ADMIN_EMAILS = [
  'araya42553@gmail.com',
  'tassanaitongyong99@gmail.com',
] as const;

export const STORAGE_KEYS = {
  PRODUCTS: 'araya_soap_products_v1',
  CART: 'araya_soap_cart_v1',
  ORDERS: 'araya_soap_orders_v1',
  MEMBERS: 'araya_soap_members_v1',
  CURRENT_MEMBER: 'araya_soap_current_member_v1',
} as const;

export interface CartCalculation {
  resolvedItems: Array<{
    product: Product;
    quantity: number;
    lineTotal: number;
  }>;
  totalBars: number;
  subtotal: number;
  shippingFee: number;
  grandTotal: number;
  barsNeededForFreeShipping: number;
  qualifiesForFreeShipping: boolean;
}

export function calculateCartTotals(cart: CartItem[], products: Product[]): CartCalculation {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const resolvedItems: CartCalculation['resolvedItems'] = [];

  for (const item of cart) {
    if (item.quantity <= 0) continue;
    const product = productMap.get(item.productId);
    if (!product) continue;
    const safeQty = Math.floor(item.quantity);
    if (safeQty <= 0) continue;
    resolvedItems.push({
      product,
      quantity: safeQty,
      lineTotal: product.price * safeQty,
    });
  }

  const totalBars = resolvedItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = resolvedItems.reduce((sum, entry) => sum + entry.lineTotal, 0);
  const qualifiesForFreeShipping = totalBars >= FREE_SHIPPING_THRESHOLD_BARS;
  const shippingFee = totalBars === 0 ? 0 : qualifiesForFreeShipping ? 0 : SHIPPING_FLAT_FEE;
  const grandTotal = subtotal + shippingFee;
  const barsNeededForFreeShipping =
    totalBars === 0 ? FREE_SHIPPING_THRESHOLD_BARS : Math.max(0, FREE_SHIPPING_THRESHOLD_BARS - totalBars);

  return {
    resolvedItems,
    totalBars,
    subtotal,
    shippingFee,
    grandTotal,
    barsNeededForFreeShipping,
    qualifiesForFreeShipping,
  };
}

export function getUniqueCategories(products: Product[]): string[] {
  const seen = new Set<string>();
  for (const p of products) {
    const trimmed = p.category.trim();
    if (trimmed) seen.add(trimmed);
  }
  return ['ทั้งหมด', ...Array.from(seen)];
}

export function filterProducts(products: Product[], category: string, searchQuery: string): Product[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return products.filter((product) => {
    const matchesCategory = category === 'ทั้งหมด' || product.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = `${product.name} ${product.subtitle} ${product.category} ${product.description}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = normalizeEmail(email);
  return (ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export function hashLocalPassword(password: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const salted = `araya::${password}::herbal`;
  for (let i = 0; i < salted.length; i++) {
    const code = salted.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}-${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function toMemberSession(account: MemberAccount): MemberSession {
  return {
    id: account.id,
    email: account.email,
    fullName: account.fullName,
    phone: account.phone,
    address: account.address,
    // Admin rights are granted ONLY through a verified Google sign-in (see upsertGoogleMember).
    role: 'member',
    provider: 'password',
    createdAt: account.createdAt,
  };
}

export interface RegistrationValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateRegistrationForm(
  input: RegistrationInput,
  existingMembers: MemberAccount[]
): RegistrationValidationResult {
  const errors: Record<string, string> = {};
  const normalizedEmail = normalizeEmail(input.email);

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'กรุณากรอกชื่อ-นามสกุล (อย่างน้อย 2 ตัวอักษร)';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    errors.email = 'กรุณากรอกรูปแบบอีเมลให้ถูกต้อง';
  } else if (isAuthorizedAdminEmail(normalizedEmail)) {
    errors.email = 'อีเมลนี้ต้องเข้าสู่ระบบด้วยปุ่ม "เข้าสู่ระบบด้วย Google" เท่านั้น';
  } else if (existingMembers.some((m) => normalizeEmail(m.email) === normalizedEmail)) {
    errors.email = 'อีเมลนี้สมัครสมาชิกแล้ว กรุณาเข้าสู่ระบบ';
  }

  const digitsOnlyPhone = input.phone.replace(/[\s-]/g, '');
  if (!/^0\d{8,9}$/.test(digitsOnlyPhone)) {
    errors.phone = 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (เช่น 0812345678)';
  }

  if (input.password.length < 6) {
    errors.password = 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร';
  }

  if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function registerMemberAccount(
  input: RegistrationInput,
  existingMembers: MemberAccount[],
  now: Date = new Date()
):
  | { ok: true; member: MemberAccount; session: MemberSession; members: MemberAccount[] }
  | { ok: false; errors: Record<string, string> } {
  const validation = validateRegistrationForm(input, existingMembers);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const email = normalizeEmail(input.email);
  const member: MemberAccount = {
    id: `MEM-${now.getTime().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
    email,
    passwordHash: hashLocalPassword(input.password),
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    address: input.address.trim(),
    role: 'member',
    createdAt: now.toISOString(),
  };

  return {
    ok: true,
    member,
    session: toMemberSession(member),
    members: [member, ...existingMembers],
  };
}

export function authenticateMember(
  email: string,
  password: string,
  existingMembers: MemberAccount[]
): { ok: true; session: MemberSession } | { ok: false; error: string } {
  const normalized = normalizeEmail(email);
  if (!normalized || !password) {
    return { ok: false, error: 'กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน' };
  }

  const matched = existingMembers.find((m) => normalizeEmail(m.email) === normalized);
  if (!matched || !matched.passwordHash || matched.passwordHash !== hashLocalPassword(password)) {
    return { ok: false, error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง' };
  }

  return {
    ok: true,
    session: toMemberSession(matched),
  };
}

export function updateMemberProfileRecord(
  currentMember: MemberSession,
  updates: { fullName: string; phone: string; address: string },
  existingMembers: MemberAccount[]
): { ok: true; session: MemberSession; members: MemberAccount[] } | { ok: false; error: string } {
  if (updates.fullName.trim().length < 2) {
    return { ok: false, error: 'กรุณากรอกชื่อ-นามสกุลให้ถูกต้อง' };
  }
  const digitsOnlyPhone = updates.phone.replace(/[\s-]/g, '');
  if (!/^0\d{8,9}$/.test(digitsOnlyPhone)) {
    return { ok: false, error: 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (เช่น 0812345678)' };
  }

  const updatedSession: MemberSession = {
    ...currentMember,
    fullName: updates.fullName.trim(),
    phone: updates.phone.trim(),
    address: updates.address.trim(),
  };

  const updatedMembers = existingMembers.map((m) =>
    m.id === currentMember.id
      ? {
          ...m,
          fullName: updatedSession.fullName,
          phone: updatedSession.phone,
          address: updatedSession.address,
        }
      : m
  );

  return {
    ok: true,
    session: updatedSession,
    members: updatedMembers,
  };
}

export interface GoogleProfile {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

/**
 * Creates or updates the member record for a verified Google account and returns the session.
 * Admin role is granted only here, only when the Google-verified email is on the allow-list.
 * Google-only accounts have an empty passwordHash, so they can never sign in with a password.
 */
export function upsertGoogleMember(
  profile: GoogleProfile,
  idToken: string,
  existingMembers: MemberAccount[],
  now: Date = new Date()
): { session: MemberSession; members: MemberAccount[] } {
  const email = normalizeEmail(profile.email);
  const isAdmin = isAuthorizedAdminEmail(email);
  const role: MemberSession['role'] = isAdmin ? 'admin' : 'member';
  const existing = existingMembers.find((m) => normalizeEmail(m.email) === email);

  const member: MemberAccount = existing
    ? { ...existing, email, role, fullName: existing.fullName || profile.name || email }
    : {
        id: `GOO-${profile.sub}`,
        email,
        passwordHash: '',
        fullName: profile.name || email.split('@')[0],
        phone: '',
        address: '',
        role,
        createdAt: now.toISOString(),
      };

  const members = existing
    ? existingMembers.map((m) => (m.id === existing.id ? member : m))
    : [member, ...existingMembers];

  const session: MemberSession = {
    id: member.id,
    email: member.email,
    fullName: member.fullName,
    phone: member.phone,
    address: member.address,
    role,
    createdAt: member.createdAt,
    provider: 'google',
    picture: profile.picture,
    googleIdToken: idToken,
  };

  return { session, members };
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateCheckoutForm(
  customer: CustomerInfo,
  paymentMethod: PaymentMethod,
  slipDataUrl: string | undefined,
  cardDetails: CardPaymentDetails
): CheckoutValidationResult {
  const errors: Record<string, string> = {};

  if (customer.fullName.trim().length < 2) {
    errors.fullName = 'กรุณากรอกชื่อ-นามสกุลผู้รับสินค้า';
  }

  const digitsOnlyPhone = customer.phone.replace(/[\s-]/g, '');
  if (!/^0\d{8,9}$/.test(digitsOnlyPhone)) {
    errors.phone = 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (เช่น 0812345678)';
  }

  if (customer.address.trim().length < 10) {
    errors.address = 'กรุณากรอกที่อยู่จัดส่งให้ครบถ้วน (บ้านเลขที่ ถนน แขวง/ตำบล จังหวัด รหัสไปรษณีย์)';
  }

  if (paymentMethod === 'bank_transfer' && !slipDataUrl) {
    errors.slip = 'กรุณาอัปโหลดรูปภาพสลิปการโอนเงินเพื่อยืนยันคำสั่งซื้อ';
  }

  if (paymentMethod === 'credit_card') {
    const cleanCard = cardDetails.cardNumber.replace(/\s+/g, '');
    if (!/^\d{16}$/.test(cleanCard)) {
      errors.cardNumber = 'กรุณากรอกหมายเลขบัตร 16 หลักให้ครบถ้วน';
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardDetails.expiry.trim())) {
      errors.expiry = 'กรุณากรอกวันหมดอายุในรูปแบบ MM/YY';
    }
    if (!/^\d{3,4}$/.test(cardDetails.cvv.trim())) {
      errors.cvv = 'กรุณากรอกรหัส CVV 3-4 หลัก';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateOrderId(now: Date = new Date(), randomSuffix?: number): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand =
    randomSuffix !== undefined
      ? String(randomSuffix).padStart(4, '0')
      : String(Math.floor(1000 + Math.random() * 9000));
  return `ARY-${yyyy}${mm}${dd}-${rand}`;
}

export function createOrderRecord(params: {
  cart: CartItem[];
  products: Product[];
  customer: CustomerInfo;
  paymentMethod: PaymentMethod;
  slipDataUrl?: string;
  cardDetails?: CardPaymentDetails;
  member?: Pick<MemberSession, 'id' | 'email'> | null;
  now?: Date;
  randomSuffix?: number;
}): Order {
  const calc = calculateCartTotals(params.cart, params.products);
  const items: OrderItemSnapshot[] = calc.resolvedItems.map((entry) => ({
    productId: entry.product.id,
    name: entry.product.name,
    price: entry.product.price,
    quantity: entry.quantity,
    image: entry.product.image,
  }));

  const cleanCard = params.cardDetails?.cardNumber.replace(/\s+/g, '') || '';
  const cardLast4 = params.paymentMethod === 'credit_card' && cleanCard.length >= 4 ? cleanCard.slice(-4) : undefined;

  return {
    id: generateOrderId(params.now, params.randomSuffix),
    createdAt: (params.now ?? new Date()).toISOString(),
    memberId: params.member?.id,
    memberEmail: params.member?.email,
    customer: {
      fullName: params.customer.fullName.trim(),
      phone: params.customer.phone.trim(),
      address: params.customer.address.trim(),
    },
    items,
    totalBars: calc.totalBars,
    subtotal: calc.subtotal,
    shippingFee: calc.shippingFee,
    grandTotal: calc.grandTotal,
    paymentMethod: params.paymentMethod,
    slipDataUrl: params.paymentMethod === 'bank_transfer' ? params.slipDataUrl : undefined,
    cardLast4,
    status: 'รอตรวจสอบ',
  };
}

export function applyOrderStockDeduction(products: Product[], items: OrderItemSnapshot[]): Product[] {
  const qtyByProduct = new Map<string, number>();
  for (const item of items) {
    qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
  }
  return products.map((product) => {
    const ordered = qtyByProduct.get(product.id) ?? 0;
    if (ordered <= 0) return product;
    return {
      ...product,
      stock: Math.max(0, product.stock - ordered),
    };
  });
}

export function formatCurrencyTHB(amount: number): string {
  return `${amount.toLocaleString('th-TH')} บาท`;
}

export function formatPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'bank_transfer':
      return 'โอนเงินผ่านธนาคาร / PromptPay QR';
    case 'cod':
      return 'เก็บเงินปลายทาง (COD)';
    case 'credit_card':
      return 'บัตรเครดิต / บัตรเดบิต';
  }
}

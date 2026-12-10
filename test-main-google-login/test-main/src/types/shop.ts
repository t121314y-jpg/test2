export type PaymentMethod = 'bank_transfer' | 'cod' | 'credit_card';

export type OrderStatus = 'รอตรวจสอบ' | 'กำลังจัดส่ง' | 'จัดส่งสำเร็จ' | 'ยกเลิก';

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  price: number;
  weight: string;
  image: string;
  description: string;
  ingredients: string[];
  benefits: string[];
  stock: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CustomerInfo {
  fullName: string;
  phone: string;
  address: string;
}

export interface CardPaymentDetails {
  cardNumber: string;
  expiry: string;
  cvv: string;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export type MemberRole = 'member' | 'admin';

export interface MemberAccount {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string;
  address: string;
  role: MemberRole;
  createdAt: string;
}

export interface MemberSession {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  role: MemberRole;
  createdAt: string;
  provider?: 'password' | 'google';
  picture?: string;
  /** Google ID token (JWT). Re-verified on load before admin mode is allowed. */
  googleIdToken?: string;
}

export interface RegistrationInput {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  password: string;
  confirmPassword: string;
}

export interface Order {
  id: string;
  createdAt: string;
  memberId?: string;
  memberEmail?: string;
  customer: CustomerInfo;
  items: OrderItemSnapshot[];
  totalBars: number;
  subtotal: number;
  shippingFee: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  slipDataUrl?: string;
  cardLast4?: string;
  status: OrderStatus;
}

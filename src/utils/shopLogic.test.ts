import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PRODUCTS } from '../data/defaultProducts';
import {
  ADMIN_EMAILS,
  applyOrderStockDeduction,
  authenticateMember,
  calculateCartTotals,
  createOrderRecord,
  filterProducts,
  getUniqueCategories,
  isAuthorizedAdminEmail,
  registerMemberAccount,
  updateMemberProfileRecord,
  upsertGoogleMember,
  validateCheckoutForm,
} from './shopLogic';

test('calculateCartTotals applies 40 THB shipping under 5 bars and free shipping at 5+ bars', () => {
  const empty = calculateCartTotals([], DEFAULT_PRODUCTS);
  assert.equal(empty.totalBars, 0);
  assert.equal(empty.subtotal, 0);
  assert.equal(empty.shippingFee, 0);
  assert.equal(empty.grandTotal, 0);

  const fourBars = calculateCartTotals(
    [
      { productId: 'araya-tomato', quantity: 2 },
      { productId: 'araya-coffee', quantity: 2 },
    ],
    DEFAULT_PRODUCTS
  );
  assert.equal(fourBars.totalBars, 4);
  assert.equal(fourBars.subtotal, 196);
  assert.equal(fourBars.shippingFee, 40);
  assert.equal(fourBars.grandTotal, 236);
  assert.equal(fourBars.barsNeededForFreeShipping, 1);
  assert.equal(fourBars.qualifiesForFreeShipping, false);

  const fiveBars = calculateCartTotals(
    [
      { productId: 'araya-tomato', quantity: 3 },
      { productId: 'araya-tamarind', quantity: 2 },
    ],
    DEFAULT_PRODUCTS
  );
  assert.equal(fiveBars.totalBars, 5);
  assert.equal(fiveBars.subtotal, 245);
  assert.equal(fiveBars.shippingFee, 0);
  assert.equal(fiveBars.grandTotal, 245);
  assert.equal(fiveBars.barsNeededForFreeShipping, 0);
  assert.equal(fiveBars.qualifiesForFreeShipping, true);
});

test('filterProducts filters by category and Thai/English search query', () => {
  const categories = getUniqueCategories(DEFAULT_PRODUCTS);
  assert.equal(categories[0], 'ทั้งหมด');
  assert.equal(categories.length, 5);

  const coffeeOnly = filterProducts(DEFAULT_PRODUCTS, 'ผลัดเซลล์ผิวและสครับ', '');
  assert.equal(coffeeOnly.length, 1);
  assert.equal(coffeeOnly[0].id, 'araya-coffee');

  const searchTomato = filterProducts(DEFAULT_PRODUCTS, 'ทั้งหมด', 'tomato');
  assert.equal(searchTomato.length, 1);
  assert.equal(searchTomato[0].id, 'araya-tomato');

  const searchThaiRice = filterProducts(DEFAULT_PRODUCTS, 'ทั้งหมด', 'น้ำนมข้าว');
  assert.equal(searchThaiRice.length, 1);
  assert.equal(searchThaiRice[0].id, 'araya-rice-milk');
});

test('only the two allow-listed emails are admin emails', () => {
  assert.deepEqual([...ADMIN_EMAILS], ['araya42553@gmail.com', 'tassanaitongyong99@gmail.com']);
  assert.equal(isAuthorizedAdminEmail('araya42553@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('  ARAYA42553@GMAIL.COM '), true);
  assert.equal(isAuthorizedAdminEmail('tassanaitongyong99@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmail('  TassanaiTongYong99@Gmail.com '), true);
  assert.equal(isAuthorizedAdminEmail('customer@gmail.com'), false);
  assert.equal(isAuthorizedAdminEmail('araya42553@gmail.com.evil.com'), false);
  assert.equal(isAuthorizedAdminEmail(''), false);
  assert.equal(isAuthorizedAdminEmail(null), false);
});

test('Google sign-in grants admin role only to the two allow-listed emails', () => {
  const admin1 = upsertGoogleMember(
    { sub: '111', email: 'Araya42553@gmail.com', name: 'Araya' },
    'token-1',
    []
  );
  assert.equal(admin1.session.role, 'admin');
  assert.equal(admin1.session.provider, 'google');
  assert.equal(admin1.session.email, 'araya42553@gmail.com');
  assert.equal(admin1.members.length, 1);

  const admin2 = upsertGoogleMember(
    { sub: '222', email: 'tassanaitongyong99@gmail.com', name: 'Tassanai' },
    'token-2',
    admin1.members
  );
  assert.equal(admin2.session.role, 'admin');
  assert.equal(admin2.members.length, 2);

  const customer = upsertGoogleMember(
    { sub: '333', email: 'customer@gmail.com', name: 'Customer' },
    'token-3',
    admin2.members
  );
  assert.equal(customer.session.role, 'member');
  assert.equal(customer.members.length, 3);

  // Signing in again with the same Google account does not duplicate the member
  const again = upsertGoogleMember(
    { sub: '333', email: 'customer@gmail.com', name: 'Customer' },
    'token-4',
    customer.members
  );
  assert.equal(again.members.length, 3);
});

test('password sign-in and registration can never produce an admin session', () => {
  const regAdmin = registerMemberAccount(
    {
      fullName: 'ทัศนัย ผู้ดูแลระบบ',
      email: 'tassanaitongyong99@gmail.com',
      phone: '0819994949',
      address: '99 หมู่ 1 เชียงใหม่ 50200',
      password: 'adminSecret88',
      confirmPassword: 'adminSecret88',
    },
    []
  );
  assert.equal(regAdmin.ok, false);
  if (!regAdmin.ok) assert.ok(regAdmin.errors.email);

  // A Google-only account has no password, so password login must fail even with an empty/any password
  const google = upsertGoogleMember(
    { sub: '111', email: 'araya42553@gmail.com', name: 'Araya' },
    'token',
    []
  );
  assert.equal(authenticateMember('araya42553@gmail.com', '', google.members).ok, false);
  assert.equal(authenticateMember('araya42553@gmail.com', 'anything', google.members).ok, false);
});

test('member registration, duplicate rejection, authentication, and profile update work cleanly', () => {
  const regResult = registerMemberAccount(
    {
      fullName: 'กานดา รักสมุนไพร',
      email: 'Kanda@Example.com',
      phone: '0812345678',
      address: '88/9 ถนนนิมมาน เชียงใหม่ 50200',
      password: 'password123',
      confirmPassword: 'password123',
    },
    []
  );

  assert.equal(regResult.ok, true);
  if (!regResult.ok) return;

  assert.equal(regResult.session.email, 'kanda@example.com');
  assert.equal(regResult.session.role, 'member');

  // Duplicate email is blocked
  const dupResult = registerMemberAccount(
    {
      fullName: 'กานดา ซ้ำ',
      email: 'kanda@example.com',
      phone: '0812345678',
      address: '',
      password: 'password123',
      confirmPassword: 'password123',
    },
    regResult.members
  );
  assert.equal(dupResult.ok, false);
  if (!dupResult.ok) {
    assert.ok(dupResult.errors.email);
  }

  // Sign in succeeds with correct password and fails with wrong password
  const goodLogin = authenticateMember('KANDA@example.com', 'password123', regResult.members);
  assert.equal(goodLogin.ok, true);

  const badLogin = authenticateMember('kanda@example.com', 'wrongpass', regResult.members);
  assert.equal(badLogin.ok, false);

  // Profile update preserves member role
  const updated = updateMemberProfileRecord(
    regResult.session,
    {
      fullName: 'กานดา ใจดีมาก',
      phone: '0898765432',
      address: '111 กรุงเทพฯ 10110',
    },
    regResult.members
  );
  assert.equal(updated.ok, true);
  if (updated.ok) {
    assert.equal(updated.session.fullName, 'กานดา ใจดีมาก');
    assert.equal(updated.members[0].phone, '0898765432');
  }
});

test('validateCheckoutForm enforces required customer fields and payment-specific rules', () => {
  const validCustomer = {
    fullName: 'อารยา ใจดี',
    phone: '0812345678',
    address: '99/12 หมู่ 4 ตำบลสุเทพ อำเภอเมือง เชียงใหม่ 50200',
  };

  // Bank transfer requires slip
  const missingSlip = validateCheckoutForm(validCustomer, 'bank_transfer', undefined, {
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  assert.equal(missingSlip.valid, false);
  assert.ok(missingSlip.errors.slip);

  const withSlip = validateCheckoutForm(validCustomer, 'bank_transfer', 'data:image/png;base64,abc', {
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  assert.equal(withSlip.valid, true);

  // COD passes without slip or card
  const codValid = validateCheckoutForm(validCustomer, 'cod', undefined, {
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  assert.equal(codValid.valid, true);

  // Credit card requires valid card number, expiry, CVV
  const invalidCard = validateCheckoutForm(validCustomer, 'credit_card', undefined, {
    cardNumber: '4242',
    expiry: '13/28',
    cvv: '12',
  });
  assert.equal(invalidCard.valid, false);
  assert.ok(invalidCard.errors.cardNumber);
  assert.ok(invalidCard.errors.expiry);
  assert.ok(invalidCard.errors.cvv);
});

test('createOrderRecord and applyOrderStockDeduction create receipt, attach member, and reduce stock cleanly', () => {
  const fixedDate = new Date('2026-12-09T10:00:00.000Z');
  const order = createOrderRecord({
    cart: [{ productId: 'araya-tamarind', quantity: 5 }],
    products: DEFAULT_PRODUCTS,
    customer: {
      fullName: 'กานดา รักผิว',
      phone: '0891112222',
      address: '123 ถนนสุขุมวิท กรุงเทพฯ 10110',
    },
    member: {
      id: 'MEM-TEST-1',
      email: 'kanda@example.com',
    },
    paymentMethod: 'cod',
    now: fixedDate,
    randomSuffix: 4242,
  });

  assert.equal(order.id, 'ARY-20261209-4242');
  assert.equal(order.memberId, 'MEM-TEST-1');
  assert.equal(order.memberEmail, 'kanda@example.com');
  assert.equal(order.totalBars, 5);
  assert.equal(order.subtotal, 245);
  assert.equal(order.shippingFee, 0);
  assert.equal(order.grandTotal, 245);
  assert.equal(order.status, 'รอตรวจสอบ');

  const updatedProducts = applyOrderStockDeduction(DEFAULT_PRODUCTS, order.items);
  const tamarindAfter = updatedProducts.find((p) => p.id === 'araya-tamarind');
  assert.equal(tamarindAfter?.stock, 37);
});

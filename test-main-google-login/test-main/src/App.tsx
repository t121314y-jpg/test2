import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { DEFAULT_PRODUCTS } from './data/defaultProducts';
import {
  CardPaymentDetails,
  CartItem,
  CustomerInfo,
  MemberAccount,
  MemberSession,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
} from './types/shop';
import {
  applyOrderStockDeduction,
  calculateCartTotals,
  createOrderRecord,
  filterProducts,
  getUniqueCategories,
  isAuthorizedAdminEmail,
  STORAGE_KEYS,
  upsertGoogleMember,
} from './utils/shopLogic';
import { googleSignOut, verifyGoogleIdToken } from './utils/googleAuth';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProductGrid } from './components/ProductGrid';
import { BrandStorySection } from './components/BrandStorySection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { AdminDashboard } from './components/AdminDashboard';
import { MemberAuthModal } from './components/MemberAuthModal';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    const stored = readStoredJson<Product[] | null>(STORAGE_KEYS.PRODUCTS, null);
    return Array.isArray(stored) && stored.length > 0 ? stored : DEFAULT_PRODUCTS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const stored = readStoredJson<CartItem[]>(STORAGE_KEYS.CART, []);
    return Array.isArray(stored) ? stored : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const stored = readStoredJson<Order[]>(STORAGE_KEYS.ORDERS, []);
    return Array.isArray(stored) ? stored : [];
  });

  const [members, setMembers] = useState<MemberAccount[]>(() => {
    const stored = readStoredJson<MemberAccount[]>(STORAGE_KEYS.MEMBERS, []);
    return Array.isArray(stored) ? stored : [];
  });

  const [currentMember, setCurrentMember] = useState<MemberSession | null>(() => {
    const stored = readStoredJson<MemberSession | null>(STORAGE_KEYS.CURRENT_MEMBER, null);
    return stored && typeof stored.email === 'string' ? stored : null;
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [isOrderTrackingOpen, setIsOrderTrackingOpen] = useState(false);

  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [memberModalInitialTab, setMemberModalInitialTab] = useState<'login' | 'register'>('register');

  // Admin mode is available ONLY after a Google ID token has been cryptographically verified
  // (signature, audience, expiry) for one of the allow-listed emails. The stored session alone is never trusted.
  const [verifiedAdminEmail, setVerifiedAdminEmail] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState('');
  const canAccessAdmin = verifiedAdminEmail !== null;
  const [isAdminViewOpen, setIsAdminViewOpen] = useState(false);

  const isAdminAuthenticated = canAccessAdmin && isAdminViewOpen;
  const authenticatedAdminEmail = isAdminAuthenticated ? verifiedAdminEmail : null;

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!canAccessAdmin && isAdminViewOpen) {
      setIsAdminViewOpen(false);
    }
  }, [canAccessAdmin, isAdminViewOpen]);

  // Re-verify the stored Google token whenever the session changes (and on page load).
  useEffect(() => {
    let cancelled = false;
    let expiryTimer: number | undefined;

    setVerifiedAdminEmail(null);

    if (
      currentMember?.provider === 'google' &&
      currentMember.googleIdToken &&
      isAuthorizedAdminEmail(currentMember.email)
    ) {
      verifyGoogleIdToken(currentMember.googleIdToken)
        .then(({ profile, expiresAt }) => {
          if (cancelled) return;
          if (
            profile.email.trim().toLowerCase() !== currentMember.email.trim().toLowerCase() ||
            !isAuthorizedAdminEmail(profile.email)
          ) {
            return;
          }
          setVerifiedAdminEmail(profile.email.trim().toLowerCase());
          const msLeft = Math.max(0, expiresAt - Date.now());
          expiryTimer = window.setTimeout(() => setVerifiedAdminEmail(null), Math.min(msLeft, 2 ** 31 - 1));
        })
        .catch(() => {
          // Invalid / expired token: admin mode stays hidden.
        });
    }

    return () => {
      cancelled = true;
      if (expiryTimer) window.clearTimeout(expiryTimer);
    };
  }, [currentMember?.provider, currentMember?.email, currentMember?.googleIdToken]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [members]);

  useEffect(() => {
    try {
      if (currentMember) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_MEMBER, JSON.stringify(currentMember));
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_MEMBER);
      }
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [currentMember]);

  const categories = useMemo(() => getUniqueCategories(products), [products]);
  const filteredProducts = useMemo(
    () => filterProducts(products, selectedCategory, searchQuery),
    [products, selectedCategory, searchQuery]
  );
  const cartCalculation = useMemo(() => calculateCartTotals(cart, products), [cart, products]);

  // Reset selected category if admin removed or renamed a category
  useEffect(() => {
    if (!categories.includes(selectedCategory)) {
      setSelectedCategory('ทั้งหมด');
    }
  }, [categories, selectedCategory]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  const handleAddToCart = (product: Product, quantityToAdd = 1) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantityToAdd);
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { productId: product.id, quantity: Math.min(product.stock, quantityToAdd) }];
    });
    showToast(`เพิ่ม ${product.name} ลงในตะกร้าแล้ว`);
  };

  const handleUpdateCartQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity: newQuantity } : item))
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setConfirmedOrder(null);
    setIsCheckoutOpen(true);
  };

  const handleSubmitOrder = (payload: {
    customer: CustomerInfo;
    paymentMethod: PaymentMethod;
    slipDataUrl?: string;
    cardDetails: CardPaymentDetails;
  }) => {
    const newOrder = createOrderRecord({
      cart,
      products,
      customer: payload.customer,
      paymentMethod: payload.paymentMethod,
      slipDataUrl: payload.slipDataUrl,
      cardDetails: payload.cardDetails,
      member: currentMember ? { id: currentMember.id, email: currentMember.email } : null,
    });

    setOrders((prev) => [newOrder, ...prev]);
    setProducts((prev) => applyOrderStockDeduction(prev, newOrder.items));
    setCart([]);
    setConfirmedOrder(newOrder);
  };

  const handleGoogleCredential = async (credential: string) => {
    try {
      const { profile } = await verifyGoogleIdToken(credential);
      const { session, members: updatedMembers } = upsertGoogleMember(profile, credential, members);
      setGoogleError('');
      setMembers(updatedMembers);
      setCurrentMember(session);
      setIsMemberModalOpen(false);
      showToast(`ยินดีต้อนรับคุณ ${session.fullName}`);
    } catch (err) {
      setGoogleError(err instanceof Error ? err.message : 'เข้าสู่ระบบด้วย Google ไม่สำเร็จ');
    }
  };

  const handleOpenAdmin = () => {
    if (!canAccessAdmin) return;
    setIsAdminViewOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleExitAdmin = () => {
    setIsAdminViewOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenMemberAuth = (defaultTab: 'login' | 'register' = 'register') => {
    setMemberModalInitialTab(defaultTab);
    setGoogleError('');
    setIsMemberModalOpen(true);
  };

  const handleExploreCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1E2620]">
      <Navbar
        totalBars={cartCalculation.totalBars}
        isAdminView={isAdminAuthenticated}
        canAccessAdmin={canAccessAdmin}
        currentMember={currentMember}
        onNavigateHome={handleExitAdmin}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrderTracking={() => setIsOrderTrackingOpen(true)}
        onOpenAdmin={handleOpenAdmin}
        onOpenMemberAuth={() => handleOpenMemberAuth('register')}
      />

      {isAdminAuthenticated && authenticatedAdminEmail ? (
        <div className="flex-1">
          <AdminDashboard
            adminEmail={authenticatedAdminEmail}
            products={products}
            orders={orders}
            members={members}
            onAddProduct={(newProduct) => {
              setProducts((prev) => [newProduct, ...prev]);
              showToast(`เพิ่มสินค้า ${newProduct.name} เรียบร้อยแล้ว`);
            }}
            onUpdateProduct={(updated) => {
              setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
              showToast(`อัปเดตข้อมูล ${updated.name} เรียบร้อยแล้ว`);
            }}
            onDeleteProduct={(productId) => {
              setProducts((prev) => prev.filter((p) => p.id !== productId));
              setCart((prev) => prev.filter((c) => c.productId !== productId));
              showToast('ลบสินค้าออกจากระบบแล้ว');
            }}
            onResetDefaultProducts={() => {
              setProducts(DEFAULT_PRODUCTS);
              showToast('รีเซ็ตสินค้ากลับเป็น 4 สูตรเริ่มต้นแล้ว');
            }}
            onUpdateOrderStatus={(orderId, status: OrderStatus) => {
              setOrders((prev) =>
                prev.map((order) => (order.id === orderId ? { ...order, status } : order))
              );
              showToast(`อัปเดตสถานะคำสั่งซื้อ ${orderId} เป็น "${status}"`);
            }}
            onLogout={handleExitAdmin}
          />
        </div>
      ) : (
        <main className="flex-1">
          <HeroSection
            onExploreCatalog={handleExploreCatalog}
            onOpenOrderTracking={() => setIsOrderTrackingOpen(true)}
          />
          <ProductGrid
            products={filteredProducts}
            categories={categories}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onSelectCategory={setSelectedCategory}
            onSearchChange={setSearchQuery}
            onOpenDetail={(product) => setDetailProduct(product)}
            onQuickAdd={(product) => handleAddToCart(product, 1)}
          />
          <BrandStorySection />
        </main>
      )}

      <footer className="border-t border-[#E3DFD7] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#6B766D] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-brand text-lg font-bold text-[#2D4A36]">ARAYA</span>
            <span>© 2026 ARAYA Natural Herbal Soap · สบู่สครับสมุนไพรธรรมชาติ ก้อนละ 49 บาท</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleOpenMemberAuth('register')}
              className="hover:text-[#2D4A36] cursor-pointer"
            >
              {currentMember ? 'บัญชีสมาชิก' : 'สมัครสมาชิก'}
            </button>
            <button
              type="button"
              onClick={() => setIsOrderTrackingOpen(true)}
              className="hover:text-[#2D4A36] cursor-pointer"
            >
              ตรวจสอบคำสั่งซื้อ
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToCart={(product, qty) => handleAddToCart(product, qty)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        calculation={cartCalculation}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        calculation={cartCalculation}
        confirmedOrder={confirmedOrder}
        currentMember={currentMember}
        onClose={() => {
          setIsCheckoutOpen(false);
          setConfirmedOrder(null);
        }}
        onOpenMemberAuth={() => {
          setIsCheckoutOpen(false);
          handleOpenMemberAuth('register');
        }}
        onSubmitOrder={handleSubmitOrder}
      />

      <OrderTrackingModal
        isOpen={isOrderTrackingOpen}
        orders={orders}
        currentMember={currentMember}
        onClose={() => setIsOrderTrackingOpen(false)}
      />

      <MemberAuthModal
        isOpen={isMemberModalOpen}
        initialTab={memberModalInitialTab}
        currentMember={currentMember}
        members={members}
        orders={orders}
        onClose={() => setIsMemberModalOpen(false)}
        googleError={googleError}
        onGoogleCredential={handleGoogleCredential}
        canAccessAdmin={canAccessAdmin}
        onOpenAdmin={handleOpenAdmin}
        onAuthSuccess={(session, updatedMembers, toast) => {
          setGoogleError('');
          if (updatedMembers) setMembers(updatedMembers);
          setCurrentMember(session);
          setIsMemberModalOpen(false);
          if (toast) showToast(toast);
        }}
        onProfileUpdate={(session, updatedMembers) => {
          setMembers(updatedMembers);
          setCurrentMember(session);
          showToast('บันทึกข้อมูลจัดส่งของสมาชิกแล้ว');
        }}
        onLogout={() => {
          googleSignOut();
          setCurrentMember(null);
          setIsAdminViewOpen(false);
          setIsMemberModalOpen(false);
          showToast('ออกจากระบบสมาชิกแล้ว');
        }}
      />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#2D4A36] px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

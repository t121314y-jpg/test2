import React, { useEffect, useState } from 'react';
import {
  X,
  UserPlus,
  LogIn,
  UserCheck,
  LogOut,
  ShieldCheck,
  Package,
  Save,
  AlertCircle,
} from 'lucide-react';
import { MemberAccount, MemberSession, Order, RegistrationInput } from '../types/shop';
import {
  authenticateMember,
  formatCurrencyTHB,
  registerMemberAccount,
  updateMemberProfileRecord,
} from '../utils/shopLogic';
import { GoogleSignInButton } from './GoogleSignInButton';

interface MemberAuthModalProps {
  isOpen: boolean;
  initialTab?: 'login' | 'register';
  currentMember: MemberSession | null;
  members: MemberAccount[];
  orders: Order[];
  onClose: () => void;
  onAuthSuccess: (session: MemberSession, updatedMembers?: MemberAccount[], toast?: string) => void;
  onProfileUpdate: (session: MemberSession, updatedMembers: MemberAccount[]) => void;
  onLogout: () => void;
  onGoogleCredential: (credential: string) => void;
  googleError?: string;
  /** True only for a verified Google sign-in with an allowed admin email. */
  canAccessAdmin: boolean;
  onOpenAdmin: () => void;
}

const EMPTY_REGISTER: RegistrationInput = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  password: '',
  confirmPassword: '',
};

export const MemberAuthModal: React.FC<MemberAuthModalProps> = ({
  isOpen,
  initialTab = 'register',
  currentMember,
  members,
  orders,
  onClose,
  onAuthSuccess,
  onProfileUpdate,
  onLogout,
  onGoogleCredential,
  googleError,
  canAccessAdmin,
  onOpenAdmin,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [regForm, setRegForm] = useState<RegistrationInput>(EMPTY_REGISTER);
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});

  const [profileFullName, setProfileFullName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setLoginError('');
      setRegErrors({});
      setProfileError('');
      if (currentMember) {
        setProfileFullName(currentMember.fullName);
        setProfilePhone(currentMember.phone);
        setProfileAddress(currentMember.address);
      }
    }
  }, [isOpen, initialTab, currentMember]);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = authenticateMember(loginEmail, loginPassword, members);
    if (!res.ok) {
      setLoginError(res.error);
      return;
    }
    setLoginError('');
    setLoginEmail('');
    setLoginPassword('');
    onAuthSuccess(res.session, undefined, `ยินดีต้อนรับคุณ ${res.session.fullName}`);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerMemberAccount(regForm, members);
    if (!res.ok) {
      setRegErrors(res.errors);
      return;
    }
    setRegErrors({});
    setRegForm(EMPTY_REGISTER);
    onAuthSuccess(
      res.session,
      res.members,
      `สมัครสมาชิกสำเร็จ ยินดีต้อนรับคุณ ${res.session.fullName}`
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMember) return;
    const res = updateMemberProfileRecord(
      currentMember,
      {
        fullName: profileFullName,
        phone: profilePhone,
        address: profileAddress,
      },
      members
    );
    if (!res.ok) {
      setProfileError(res.error);
      return;
    }
    setProfileError('');
    onProfileUpdate(res.session, res.members);
  };

  const myOrders = currentMember
    ? orders.filter(
        (order) =>
          order.memberId === currentMember.id ||
          (order.memberEmail && order.memberEmail.toLowerCase() === currentMember.email.toLowerCase())
      )
    : [];

  const isAdminAccount = canAccessAdmin;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-auth-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[#FAF8F4] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E3DFD7] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            {currentMember ? (
              <UserCheck className="h-5 w-5 text-[#2D4A36]" aria-hidden="true" />
            ) : (
              <UserPlus className="h-5 w-5 text-[#2D4A36]" aria-hidden="true" />
            )}
            <h2 id="member-auth-title" className="text-lg font-bold text-[#1E2620]">
              {currentMember ? 'บัญชีสมาชิก ARAYA' : 'สมาชิก ARAYA Herbal Soap'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างสมาชิก"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4A554C] hover:bg-[#EFECE6] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          {currentMember ? (
            <div className="space-y-5">
              {/* Member Identity Card */}
              <div className="rounded-xl border border-[#DCE4DD] bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-[#1E2620]">{currentMember.fullName}</p>
                    <p className="text-xs text-[#556B5B]">{currentMember.email}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                      isAdminAccount
                        ? 'bg-[#2D4A36] text-white'
                        : 'bg-[#EFF4EF] text-[#2D4A36]'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isAdminAccount ? 'ผู้ดูแลระบบ (Admin)' : 'สมาชิกทั่วไป'}</span>
                  </span>
                </div>

                {isAdminAccount && (
                  <div className="mt-4 rounded-lg border border-[#DCE4DD] bg-[#F7FAF7] p-3">
                    <p className="text-xs text-[#2D4A36]">
                      บัญชี Google <strong>{currentMember.email}</strong> มีสิทธิ์เข้าถึงระบบจัดการหลังบ้าน
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAdmin();
                        onClose();
                      }}
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#2D4A36] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#233B2B] cursor-pointer"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>เข้าสู่โหมดแอดมิน</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Editable Shipping Info */}
              <form
                onSubmit={handleSaveProfile}
                className="space-y-3 rounded-xl border border-[#E3DFD7] bg-white p-4"
              >
                <h3 className="text-sm font-semibold text-[#1E2620]">
                  ข้อมูลสำหรับจัดส่งสินค้า (กรอกอัตโนมัติเมื่อชำระเงิน)
                </h3>
                <div>
                  <label htmlFor="profile-fullname" className="block text-xs font-medium text-[#4A554C]">
                    ชื่อ-นามสกุล
                  </label>
                  <input
                    id="profile-fullname"
                    type="text"
                    value={profileFullName}
                    onChange={(e) => setProfileFullName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="profile-phone" className="block text-xs font-medium text-[#4A554C]">
                    เบอร์โทรศัพท์
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-sm text-[#1E2620] tabular-nums focus:border-[#2D4A36] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="profile-address" className="block text-xs font-medium text-[#4A554C]">
                    ที่อยู่จัดส่งเริ่มต้น
                  </label>
                  <textarea
                    id="profile-address"
                    rows={2}
                    value={profileAddress}
                    onChange={(e) => setProfileAddress(e.target.value)}
                    placeholder="บ้านเลขที่ ถนน ตำบล/แขวง อำเภอ/เขต จังหวัด รหัสไปรษณีย์"
                    className="mt-1 w-full rounded-lg border border-[#D4CFC4] px-3 py-2 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                  />
                </div>
                {profileError && (
                  <p className="text-xs font-medium text-[#B91C1C]" role="alert">
                    {profileError}
                  </p>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2D4A36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#233B2B] cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>บันทึกข้อมูลจัดส่ง</span>
                </button>
              </form>

              {/* Member Order History */}
              <div className="rounded-xl border border-[#E3DFD7] bg-white p-4">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-[#2D4A36]" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-[#1E2620]">
                    ประวัติคำสั่งซื้อของฉัน ({myOrders.length})
                  </h3>
                </div>
                {myOrders.length === 0 ? (
                  <p className="mt-2 text-xs text-[#6B766D]">
                    คุณยังไม่มีประวัติคำสั่งซื้อภายใต้บัญชีนี้
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {myOrders.slice(0, 5).map((order) => (
                      <li
                        key={order.id}
                        className="flex items-center justify-between rounded-lg bg-[#FAF8F4] px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#1E2620] tabular-nums">{order.id}</span>
                          <span className="ml-2 text-[#6B766D] tabular-nums">
                            ({order.totalBars} ก้อน)
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-[#A8385D] tabular-nums">
                            {formatCurrencyTHB(order.grandTotal)}
                          </span>
                          <span className="font-medium text-[#2D4A36]">{order.status}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4CFC4] bg-white px-4 py-2.5 text-sm font-medium text-[#B91C1C] hover:bg-[#FDECEC] transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>ออกจากระบบสมาชิก</span>
              </button>
            </div>
          ) : (
            <div>
              {/* Google Sign-In */}
              <div className="space-y-2">
                <GoogleSignInButton onCredential={onGoogleCredential} text="continue_with" />
                {googleError && (
                  <div
                    className="flex items-center gap-1.5 rounded-lg bg-[#FDECEC] px-3 py-2 text-xs font-medium text-[#B91C1C]"
                    role="alert"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{googleError}</span>
                  </div>
                )}
              </div>

              <div className="my-5 flex items-center gap-3 text-[11px] text-[#6B766D]">
                <span className="h-px flex-1 bg-[#E3DFD7]" />
                <span>หรือใช้อีเมลและรหัสผ่าน</span>
                <span className="h-px flex-1 bg-[#E3DFD7]" />
              </div>

              {/* Tabs: Register / Sign In */}
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#EFECE6] p-1" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'register'}
                  onClick={() => setTab('register')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    tab === 'register'
                      ? 'bg-white text-[#2D4A36] shadow-xs'
                      : 'text-[#4A554C] hover:text-[#1E2620]'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>สมัครสมาชิกใหม่</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'login'}
                  onClick={() => setTab('login')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    tab === 'login'
                      ? 'bg-white text-[#2D4A36] shadow-xs'
                      : 'text-[#4A554C] hover:text-[#1E2620]'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>เข้าสู่ระบบ</span>
                </button>
              </div>

              {tab === 'register' ? (
                <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-3.5" noValidate>
                  <div>
                    <label htmlFor="reg-fullname" className="block text-xs font-medium text-[#4A554C]">
                      ชื่อ-นามสกุล *
                    </label>
                    <input
                      id="reg-fullname"
                      type="text"
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      placeholder="เช่น อารยา รักผิว"
                      className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                    />
                    {regErrors.fullName && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{regErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-medium text-[#4A554C]">
                      อีเมล *
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      placeholder="name@example.com"
                      className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                    />
                    {regErrors.email && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{regErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reg-phone" className="block text-xs font-medium text-[#4A554C]">
                      เบอร์โทรศัพท์ *
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      placeholder="เช่น 0812345678"
                      className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2 text-sm text-[#1E2620] tabular-nums focus:border-[#2D4A36] focus:outline-none"
                    />
                    {regErrors.phone && (
                      <p className="mt-1 text-xs text-[#B91C1C]">{regErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reg-address" className="block text-xs font-medium text-[#4A554C]">
                      ที่อยู่จัดส่ง (ไม่บังคับ — เพื่อกรอกอัตโนมัติตอนสั่งซื้อ)
                    </label>
                    <textarea
                      id="reg-address"
                      rows={2}
                      value={regForm.address}
                      onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                      placeholder="บ้านเลขที่ ถนน ตำบล/แขวง อำเภอ/เขต จังหวัด รหัสไปรษณีย์"
                      className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="reg-password" className="block text-xs font-medium text-[#4A554C]">
                        รหัสผ่าน *
                      </label>
                      <input
                        id="reg-password"
                        type="password"
                        value={regForm.password}
                        onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                        placeholder="อย่างน้อย 6 ตัวอักษร"
                        className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                      />
                      {regErrors.password && (
                        <p className="mt-1 text-xs text-[#B91C1C]">{regErrors.password}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="reg-confirm" className="block text-xs font-medium text-[#4A554C]">
                        ยืนยันรหัสผ่าน *
                      </label>
                      <input
                        id="reg-confirm"
                        type="password"
                        value={regForm.confirmPassword}
                        onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                        placeholder="กรอกรหัสผ่านอีกครั้ง"
                        className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                      />
                      {regErrors.confirmPassword && (
                        <p className="mt-1 text-xs text-[#B91C1C]">{regErrors.confirmPassword}</p>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-2 w-full rounded-xl bg-[#2D4A36] px-4 py-3 text-sm font-semibold text-white hover:bg-[#233B2B] transition-colors cursor-pointer"
                  >
                    สมัครสมาชิกและเข้าสู่ระบบ
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4" noValidate>
                  <div>
                    <label htmlFor="login-email" className="block text-xs font-medium text-[#4A554C]">
                      อีเมลสมาชิก *
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      autoFocus
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        if (loginError) setLoginError('');
                      }}
                      placeholder="name@example.com"
                      className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2.5 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="login-password" className="block text-xs font-medium text-[#4A554C]">
                      รหัสผ่าน *
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (loginError) setLoginError('');
                      }}
                      placeholder="กรอกรหัสผ่านของคุณ"
                      className="mt-1 w-full rounded-lg border border-[#D4CFC4] bg-white px-3.5 py-2.5 text-sm text-[#1E2620] focus:border-[#2D4A36] focus:outline-none"
                    />
                  </div>

                  {loginError && (
                    <div
                      className="flex items-center gap-1.5 rounded-lg bg-[#FDECEC] px-3 py-2 text-xs font-medium text-[#B91C1C]"
                      role="alert"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#2D4A36] px-4 py-3 text-sm font-semibold text-white hover:bg-[#233B2B] transition-colors cursor-pointer"
                  >
                    เข้าสู่ระบบ
                  </button>

                  <p className="text-center text-xs text-[#6B766D]">
                    ยังไม่มีบัญชีสมาชิก?{' '}
                    <button
                      type="button"
                      onClick={() => setTab('register')}
                      className="font-semibold text-[#2D4A36] hover:underline cursor-pointer"
                    >
                      สมัครสมาชิกที่นี่
                    </button>
                  </p>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

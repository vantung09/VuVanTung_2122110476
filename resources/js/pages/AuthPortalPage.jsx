import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { formatVND } from '../utils/format';

const PAYMENT_LABELS = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  bank_transfer: 'Chuyển khoản VietQR',
  momo: 'Ví MoMo',
  vnpay: 'VNPay QR',
};

export default function AuthPortalPage({
  routeMode, // 'login' | 'register' | 'forgot' | 'account' | 'orders'
  user,
  onUserChanged,
  onNavigate,
  onToast,
}) {
  // Redirect logged-in member away from login/register to /tai-khoan
  useEffect(() => {
    if (user && (routeMode === 'login' || routeMode === 'register')) {
      onNavigate('/tai-khoan', { skipScroll: true });
    }
  }, [user, routeMode, onNavigate]);

  if (routeMode === 'login') {
    return <LoginView onUserChanged={onUserChanged} onNavigate={onNavigate} onToast={onToast} />;
  }
  if (routeMode === 'register') {
    return <RegisterView onUserChanged={onUserChanged} onNavigate={onNavigate} onToast={onToast} />;
  }
  if (routeMode === 'forgot') {
    return <ForgotPasswordView onNavigate={onNavigate} onToast={onToast} />;
  }

  // Protected Member Portal (/tai-khoan & /don-hang)
  if (!user) {
    return (
      <section className="ec-page">
        <div className="ec-container">
          <div className="ec-auth-box">
            <p className="eyebrow">Khu vực thành viên</p>
            <h1 className="h2">Vui lòng <em>đăng nhập</em></h1>
            <p className="ec-muted" style={{ margin: '0.8rem 0 1.6rem' }}>
              Đăng nhập tài khoản để cập nhật thông tin cá nhân, theo dõi tiến trình bó hoa và quản lý lịch sử đơn hàng.
            </p>
            <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--gold" onClick={() => onNavigate('/dang-nhap')}>
                Đăng nhập ngay
              </button>
              <button type="button" className="btn btn--line-cream" onClick={() => onNavigate('/dang-ky')}>
                Đăng ký thành viên mới
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <MemberDashboard
      activeTab={routeMode === 'orders' ? 'orders' : 'profile'}
      user={user}
      onUserChanged={onUserChanged}
      onNavigate={onNavigate}
      onToast={onToast}
    />
  );
}

function LoginView({ onUserChanged, onNavigate, onToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { email, password, remember: true },
      });
      onUserChanged(res.user);
      onToast(res.message);
      onNavigate('/tai-khoan');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-auth-box">
          <p className="eyebrow">Thành viên Tùng Flower</p>
          <h1 className="h2">Đăng nhập <em>tài khoản</em></h1>

          <div className="ec-demo-box">
            <span>Tài khoản mẫu để kiểm thử nhanh:</span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
              <button
                type="button"
                className="ec-mini-tag"
                onClick={() => {
                  setEmail('khachhang@tungflower.vn');
                  setPassword('Member@123');
                }}
              >
                Điền TK Thành viên (khachhang@tungflower.vn)
              </button>
              <a href="/admin/login" className="ec-mini-tag">
                Đến trang Quản trị Admin →
              </a>
            </div>
          </div>

          {error && <div className="ec-err-banner">{error}</div>}

          <form className="ec-form" onSubmit={handleSubmit}>
            <label className="ec-field">
              <span>Email đăng nhập *</span>
              <input
                type="email"
                required
                className="ec-input"
                placeholder="khachhang@tungflower.vn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="ec-field">
              <span>Mật khẩu *</span>
              <input
                type="password"
                required
                className="ec-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <button type="submit" className="btn btn--gold ec-w-full" disabled={busy}>
              {busy ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          <div className="ec-auth-links">
            <a
              href="/quen-mat-khau"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/quen-mat-khau');
              }}
            >
              Quên mật khẩu?
            </a>
            <a
              href="/dang-ky"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/dang-ky');
              }}
            >
              Chưa có tài khoản? Đăng ký ngay →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function RegisterView({ onUserChanged, onNavigate, onToast }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: form,
      });
      onUserChanged(res.user);
      onToast(res.message);
      onNavigate('/tai-khoan');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-auth-box">
          <p className="eyebrow">Gia nhập Tùng Flower</p>
          <h1 className="h2">Đăng ký <em>thành viên</em></h1>

          {error && <div className="ec-err-banner">{error}</div>}

          <form className="ec-form" onSubmit={handleSubmit}>
            <div className="ec-form-row">
              <label className="ec-field">
                <span>Họ và tên *</span>
                <input
                  type="text"
                  required
                  className="ec-input"
                  placeholder="Nguyễn Thu Hà"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="ec-field">
                <span>Số điện thoại *</span>
                <input
                  type="tel"
                  required
                  className="ec-input"
                  placeholder="0912345678"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
            </div>

            <label className="ec-field">
              <span>Địa chỉ Email *</span>
              <input
                type="email"
                required
                className="ec-input"
                placeholder="ban@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>

            <label className="ec-field">
              <span>Địa chỉ nhận hoa mặc định</span>
              <input
                type="text"
                className="ec-input"
                placeholder="Số nhà, phố, quận, Hà Nội"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </label>

            <div className="ec-form-row">
              <label className="ec-field">
                <span>Mật khẩu (tối thiểu 6 ký tự) *</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="ec-input"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </label>
              <label className="ec-field">
                <span>Xác nhận mật khẩu *</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="ec-input"
                  value={form.password_confirmation}
                  onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                />
              </label>
            </div>

            <button type="submit" className="btn btn--gold ec-w-full" disabled={busy}>
              {busy ? 'Đang tạo tài khoản...' : 'Tạo tài khoản thành viên'}
            </button>
          </form>

          <div className="ec-auth-links">
            <a
              href="/dang-nhap"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/dang-nhap');
              }}
            >
              Đã có tài khoản? Đăng nhập →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function ForgotPasswordView({ onNavigate, onToast }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('khachhang@tungflower.vn');
  const [token, setToken] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiFetch('/api/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
      if (res.dev_otp) {
        setDevOtp(res.dev_otp);
        setToken(res.dev_otp);
      }
      setStep(2);
      onToast(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: {
          email,
          token,
          password,
          password_confirmation: passwordConfirmation,
        },
      });
      onToast(res.message);
      onNavigate('/dang-nhap');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-auth-box">
          <p className="eyebrow">Khôi phục tài khoản</p>
          <h1 className="h2">Quên <em>mật khẩu</em></h1>

          {error && <div className="ec-err-banner">{error}</div>}

          {step === 1 ? (
            <form className="ec-form" onSubmit={handleRequestOtp}>
              <p className="ec-muted">
                Nhập địa chỉ email đã đăng ký để nhận mã xác thực khôi phục mật khẩu 6 chữ số.
              </p>
              <label className="ec-field">
                <span>Email tài khoản *</span>
                <input
                  type="email"
                  required
                  className="ec-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <button type="submit" className="btn btn--gold ec-w-full" disabled={busy}>
                {busy ? 'Đang gửi mã...' : 'Gửi mã khôi phục OTP'}
              </button>
            </form>
          ) : (
            <form className="ec-form" onSubmit={handleReset}>
              {devOtp && (
                <div className="ec-alert-gold">
                  [Môi trường Local/Test] Mã OTP khôi phục của bạn là: <b>{devOtp}</b> (đã tự động điền).
                </div>
              )}
              <label className="ec-field">
                <span>Mã xác thực OTP (6 chữ số) *</span>
                <input
                  type="text"
                  required
                  className="ec-input"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                />
              </label>
              <label className="ec-field">
                <span>Mật khẩu mới *</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="ec-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <label className="ec-field">
                <span>Xác nhận mật khẩu mới *</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="ec-input"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                />
              </label>
              <button type="submit" className="btn btn--gold ec-w-full" disabled={busy}>
                {busy ? 'Đang đặt lại...' : 'Xác nhận đổi mật khẩu mới'}
              </button>
            </form>
          )}

          <div className="ec-auth-links">
            <a
              href="/dang-nhap"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/dang-nhap');
              }}
            >
              ← Quay lại đăng nhập
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function MemberDashboard({ activeTab, user, onUserChanged, onNavigate, onToast }) {
  const [profileForm, setProfileForm] = useState({
    name: user.name || '',
    phone: user.phone || '',
    address: user.address || '',
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [orders, setOrders] = useState([]);
  const [ordersMeta, setOrdersMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [ordersPage, setOrdersPage] = useState(1);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancellingCode, setCancellingCode] = useState('');

  const loadOrders = useCallback(async (page = 1) => {
    setLoadingOrders(true);
    try {
      const res = await apiFetch(`/api/member/orders?page=${page}`);
      setOrders(res.data || []);
      setOrdersMeta(res.meta || { current_page: 1, last_page: 1, total: 0 });
    } catch (err) {
      onToast(err.message);
    } finally {
      setLoadingOrders(false);
    }
  }, [onToast]);

  useEffect(() => {
    if (activeTab === 'orders') {
      loadOrders(ordersPage);
    }
  }, [activeTab, ordersPage, loadOrders]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = {
        name: profileForm.name,
        phone: profileForm.phone,
        address: profileForm.address,
      };
      if (profileForm.new_password) {
        payload.current_password = profileForm.current_password;
        payload.new_password = profileForm.new_password;
        payload.new_password_confirmation = profileForm.new_password_confirmation;
      }
      const res = await apiFetch('/api/member/profile', {
        method: 'PUT',
        body: payload,
      });
      onUserChanged(res.user);
      setProfileForm((prev) => ({
        ...prev,
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
      }));
      onToast(res.message);
    } catch (err) {
      onToast(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    onUserChanged(null);
    onToast('Đã đăng xuất tài khoản.');
    onNavigate('/');
  };

  const openOrderDetail = async (code) => {
    try {
      const res = await apiFetch(`/api/member/orders/${encodeURIComponent(code)}`);
      setSelectedOrder(res.order);
      setCancelReason('');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCancelOrder = async (code) => {
    if (!window.confirm(`Xác nhận hủy đơn hàng ${code}? Tồn kho sản phẩm sẽ được hoàn lại ngay.`)) {
      return;
    }
    setCancellingCode(code);
    try {
      const res = await apiFetch(`/api/member/orders/${encodeURIComponent(code)}/cancel`, {
        method: 'POST',
        body: { reason: cancelReason || 'Thành viên yêu cầu hủy đơn khi chờ xác nhận.' },
      });
      onToast(res.message);
      setSelectedOrder(res.order);
      loadOrders(ordersPage);
    } catch (err) {
      onToast(err.message);
    } finally {
      setCancellingCode('');
    }
  };

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-page-header">
          <div>
            <p className="eyebrow">Xin chào, {user.name}</p>
            <h1 className="h2">
              Tài khoản <em>thành viên</em>
            </h1>
          </div>

          <div className="ec-tabs">
            <button
              type="button"
              className={`ec-tab ${activeTab === 'profile' ? 'is-active' : ''}`}
              onClick={() => onNavigate('/tai-khoan', { skipScroll: true })}
            >
              Hồ sơ &amp; Bảo mật
            </button>
            <button
              type="button"
              className={`ec-tab ${activeTab === 'orders' ? 'is-active' : ''}`}
              onClick={() => onNavigate('/don-hang', { skipScroll: true })}
            >
              Lịch sử đơn hàng
            </button>
            {user.role === 'admin' && (
              <a href="/admin" className="ec-tab ec-tab--ghost">
                Trang Quản trị →
              </a>
            )}
            <button type="button" className="ec-tab ec-tab--danger" onClick={handleLogout}>
              Đăng xuất
            </button>
          </div>
        </div>

        {activeTab === 'profile' ? (
          <div className="ec-card-panel" style={{ maxWidth: 740 }}>
            <h3>Thông tin cá nhân</h3>
            <form className="ec-form" onSubmit={handleProfileSubmit}>
              <div className="ec-form-row">
                <label className="ec-field">
                  <span>Họ và tên *</span>
                  <input
                    type="text"
                    required
                    className="ec-input"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </label>
                <label className="ec-field">
                  <span>Email đăng nhập (cố định)</span>
                  <input type="email" disabled className="ec-input" value={user.email} />
                </label>
              </div>

              <div className="ec-form-row">
                <label className="ec-field">
                  <span>Số điện thoại *</span>
                  <input
                    type="tel"
                    required
                    className="ec-input"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </label>
                <label className="ec-field">
                  <span>Địa chỉ giao hoa mặc định</span>
                  <input
                    type="text"
                    className="ec-input"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  />
                </label>
              </div>

              <hr className="ec-divider" />
              <h3>Đổi mật khẩu (để trống nếu không đổi)</h3>

              <div className="ec-form-row">
                <label className="ec-field">
                  <span>Mật khẩu hiện tại</span>
                  <input
                    type="password"
                    className="ec-input"
                    value={profileForm.current_password}
                    onChange={(e) => setProfileForm({ ...profileForm, current_password: e.target.value })}
                  />
                </label>
                <label className="ec-field">
                  <span>Mật khẩu mới</span>
                  <input
                    type="password"
                    className="ec-input"
                    value={profileForm.new_password}
                    onChange={(e) => setProfileForm({ ...profileForm, new_password: e.target.value })}
                  />
                </label>
              </div>

              <label className="ec-field" style={{ maxWidth: 350 }}>
                <span>Xác nhận mật khẩu mới</span>
                <input
                  type="password"
                  className="ec-input"
                  value={profileForm.new_password_confirmation}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, new_password_confirmation: e.target.value })
                  }
                />
              </label>

              <div>
                <button type="submit" className="btn btn--gold" disabled={savingProfile}>
                  {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi hồ sơ'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="ec-card-panel">
            <div className="ec-panel-head">
              <h3>Đơn đặt hoa của bạn ({ordersMeta.total})</h3>
              <button type="button" className="btn btn--gold" onClick={() => onNavigate('/cua-hang')}>
                + Đặt bó hoa mới
              </button>
            </div>

            {loadingOrders ? (
              <p className="ec-muted">Đang tải danh sách đơn hàng...</p>
            ) : orders.length === 0 ? (
              <div className="ec-empty">
                <p>Bạn chưa có đơn hàng nào trong lịch sử.</p>
                <button type="button" className="btn btn--gold" onClick={() => onNavigate('/cua-hang')}>
                  Mua sắm ngay
                </button>
              </div>
            ) : (
              <>
                <div className="ec-table-wrap">
                  <table className="ec-table">
                    <thead>
                      <tr>
                        <th>Mã đơn</th>
                        <th>Sản phẩm</th>
                        <th>Ngày đặt</th>
                        <th>Lịch giao</th>
                        <th>Tổng tiền</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td><b>{o.code}</b></td>
                          <td>{o.title}</td>
                          <td>{o.created_at}</td>
                          <td>{o.delivery_date} · {o.delivery_slot}</td>
                          <td><b>{formatVND(o.total)}</b></td>
                          <td>
                            <span className={`ec-status ec-status--${o.status}`}>
                              {o.status_label}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="ec-mini-tag"
                                onClick={() => openOrderDetail(o.code)}
                              >
                                Chi tiết
                              </button>
                              {o.can_cancel && (
                                <button
                                  type="button"
                                  className="ec-mini-tag is-danger"
                                  disabled={cancellingCode === o.code}
                                  onClick={() => handleCancelOrder(o.code)}
                                >
                                  Hủy đơn
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {ordersMeta.last_page > 1 && (
                  <nav className="ec-pagination">
                    {Array.from({ length: ordersMeta.last_page }, (_, idx) => idx + 1).map((pg) => (
                      <button
                        key={pg}
                        type="button"
                        className={pg === ordersMeta.current_page ? 'is-active' : ''}
                        onClick={() => setOrdersPage(pg)}
                      >
                        {pg}
                      </button>
                    ))}
                  </nav>
                )}
              </>
            )}

            {/* ORDER DETAIL MODAL */}
            {selectedOrder && (
              <div className="ec-modal-backdrop" onClick={() => setSelectedOrder(null)}>
                <div className="ec-modal" onClick={(e) => e.stopPropagation()}>
                  <div className="ec-panel-head">
                    <div>
                      <p className="eyebrow" style={{ marginBottom: '0.2rem' }}>Chi tiết đơn hàng</p>
                      <h3 style={{ margin: 0 }}>
                        Mã đơn {selectedOrder.code} ·{' '}
                        <span className={`ec-status ec-status--${selectedOrder.status}`}>
                          {selectedOrder.status_label}
                        </span>
                      </h3>
                    </div>
                    <button type="button" className="ec-close-btn" onClick={() => setSelectedOrder(null)}>
                      ✕
                    </button>
                  </div>

                  <div className="ec-order-meta-grid">
                    <div>
                      <small>Người nhận</small>
                      <b>{selectedOrder.customer_name} · {selectedOrder.customer_phone}</b>
                      <p>{selectedOrder.address}</p>
                    </div>
                    <div>
                      <small>Giao hoa &amp; Thanh toán</small>
                      <b>{selectedOrder.delivery_date} ({selectedOrder.delivery_slot})</b>
                      <p>{PAYMENT_LABELS[selectedOrder.payment_method] || selectedOrder.payment_method}</p>
                    </div>
                  </div>

                  {selectedOrder.card_message && (
                    <div className="ec-alert-gold" style={{ marginBottom: '1rem' }}>
                      Lời nhắn thiệp: “{selectedOrder.card_message}”
                    </div>
                  )}

                  <h4>Danh sách sản phẩm</h4>
                  <div className="ec-order-items">
                    {(selectedOrder.order_items?.length ? selectedOrder.order_items : selectedOrder.items || []).map(
                      (it, idx) => (
                        <div key={it.id || idx} className="ec-order-item-row">
                          <span>
                            <b>{it.quantity ?? it.qty ?? 1}×</b> {it.product_name || it.name}
                          </span>
                          <b>{formatVND(it.line_total ?? it.price)}</b>
                        </div>
                      )
                    )}
                  </div>

                  <div className="ec-sum-rows" style={{ marginTop: '1rem' }}>
                    <div className="ec-sum-row">
                      <span>Tạm tính</span>
                      <b>{formatVND(selectedOrder.subtotal)}</b>
                    </div>
                    {selectedOrder.discount_amount > 0 && (
                      <div className="ec-sum-row is-discount">
                        <span>Khuyến mãi ({selectedOrder.promo_code})</span>
                        <b>-{formatVND(selectedOrder.discount_amount)}</b>
                      </div>
                    )}
                    <div className="ec-sum-row is-total">
                      <span>Tổng thanh toán</span>
                      <strong>{formatVND(selectedOrder.total)}</strong>
                    </div>
                  </div>

                  {selectedOrder.histories?.length > 0 && (
                    <div style={{ marginTop: '1.25rem' }}>
                      <h4>Lịch sử trạng thái</h4>
                      <ul className="ec-timeline">
                        {selectedOrder.histories.map((h) => (
                          <li key={h.id}>
                            <b>{h.to_label}</b> · <small>{h.created_at}</small>
                            {h.note && <p>{h.note}</p>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedOrder.can_cancel && (
                    <div className="ec-cancel-box">
                      <input
                        type="text"
                        className="ec-input"
                        placeholder="Lý do hủy đơn (tùy chọn)..."
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn--danger"
                        disabled={cancellingCode === selectedOrder.code}
                        onClick={() => handleCancelOrder(selectedOrder.code)}
                      >
                        Xác nhận hủy đơn hàng
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}


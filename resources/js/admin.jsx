import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { apiFetch } from './utils/api';
import {
  DashboardModule,
  SiteConfigModule,
  CategoriesModule,
  BrandsModule,
  ProductsModule,
} from './admin/CatalogModules';
import {
  OrdersModule,
  StockModule,
  PromotionsModule,
  MembersModule,
  ContactsModule,
} from './admin/OperationsModules';
import {
  PostsAndTopicsModule,
  CmsElementsModule,
} from './admin/ContentModules';

const NAV_GROUPS = [
  {
    label: 'Tổng quan & Cấu hình',
    items: [
      { id: 'dashboard', title: 'Bảng điều khiển' },
      { id: 'settings', title: 'Cấu hình Website' },
    ],
  },
  {
    label: 'Sản phẩm & Kho hàng',
    items: [
      { id: 'categories', title: 'Danh mục sản phẩm' },
      { id: 'brands', title: 'Thương hiệu / Nguồn hoa' },
      { id: 'products', title: 'Sản phẩm hoa tươi' },
      { id: 'stock', title: 'Quản lý Kho (Nhập/Xuất)' },
    ],
  },
  {
    label: 'Kinh doanh & Khách hàng',
    items: [
      { id: 'orders', title: 'Đơn đặt hàng' },
      { id: 'promotions', title: 'Mã khuyến mãi' },
      { id: 'members', title: 'Thành viên' },
      { id: 'contacts', title: 'Liên hệ khách hàng' },
    ],
  },
  {
    label: 'Nội dung & Giao diện',
    items: [
      { id: 'posts', title: 'Chủ đề & Bài viết' },
      { id: 'cms', title: 'Banner, Menu & Trang đơn' },
    ],
  },
];

function AdminLoginScreen({ onLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiFetch('/api/admin/login', {
        method: 'POST',
        body: { email, password, remember },
      });
      onLoggedIn(res.admin);
      window.history.replaceState({}, '', '/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-login-wrap">
      <aside className="adm-login-visual" aria-hidden="true">
        <img src="/assets/img/hero-rose-desk.webp" alt="" decoding="async" />
        <div className="adm-login-visual-copy">
          <span className="adm-login-mark">TF</span>
          <p>“Mỗi bó hoa là một lời nhắn được gói ghém cẩn thận.”</p>
          <small>Tùng Flower · Flower Atelier</small>
        </div>
      </aside>

      <main className="adm-login-panel">
        <div className="adm-login-card">
          <div className="adm-login-brand">
            <small>Khu vực quản trị</small>
            <h1>Chào mừng trở lại</h1>
            <p>Đăng nhập để quản lý sản phẩm, đơn hàng và nội dung cửa hàng.</p>
          </div>

          {error && <div className="adm-err" role="alert">{error}</div>}

          <form className="adm-form" onSubmit={handleSubmit}>
            <label className="adm-field">
              <span>Email quản trị</span>
              <input
                type="email"
                required
                autoFocus
                autoComplete="username"
                placeholder="ban@tungflower.vn"
                className="adm-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="adm-field">
              <span>Mật khẩu</span>
              <div className="adm-pass-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="adm-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="adm-pass-toggle"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'Ẩn' : 'Hiện'}
                </button>
              </div>
            </label>
            <label className="adm-check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <span>Ghi nhớ đăng nhập trên thiết bị này</span>
            </label>
            <button type="submit" className="adm-btn adm-btn--gold adm-login-submit" disabled={busy}>
              {busy ? 'Đang xác thực...' : 'Đăng nhập'}
            </button>
          </form>

          <a href="/" className="adm-login-back">← Quay về cửa hàng</a>
        </div>
      </main>
    </div>
  );
}

function AdminApp() {
  const isLoginPath = window.location.pathname.startsWith('/admin/login');
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(!isLoginPath);
  const [moduleId, setModuleId] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3400);
  }, []);

  useEffect(() => {
    apiFetch('/api/admin/me')
      .then((res) => {
        if (res.admin) {
          setAdmin(res.admin);
          if (window.location.pathname.startsWith('/admin/login')) {
            window.history.replaceState({}, '', '/admin');
          }
        }
      })
      .catch(() => {
        setAdmin(null);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = async () => {
    await apiFetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    setAdmin(null);
    window.location.href = '/admin/login';
  };

  if (checking) {
    return <div className="adm-login-wrap" style={{ color: '#f4e8d8' }}>Đang kiểm tra phiên quản trị...</div>;
  }

  if (!admin) {
    return <AdminLoginScreen onLoggedIn={setAdmin} />;
  }

  const activeTitle =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === moduleId)?.title || 'Bảng điều khiển';

  return (
    <div className="adm-shell">
      <aside className={`adm-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="adm-brand">
          <strong>Tùng Flower</strong>
          <span>Admin Back-Office</span>
        </div>

        {NAV_GROUPS.map((grp) => (
          <div key={grp.label} className="adm-nav-group">
            <div className="adm-nav-label">{grp.label}</div>
            {grp.items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`adm-nav-btn ${moduleId === item.id ? 'is-active' : ''}`}
                onClick={() => {
                  setModuleId(item.id);
                  setSidebarOpen(false);
                }}
              >
                <span>{item.title}</span>
              </button>
            ))}
          </div>
        ))}
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <button
              type="button"
              className="adm-btn adm-btn--outline adm-btn--sm adm-mobile-toggle"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              ☰ Menu
            </button>
            <h1 className="adm-topbar-title">{activeTitle}</h1>
          </div>

          <div className="adm-topbar-right">
            <a href="/" target="_blank" rel="noreferrer" className="adm-btn adm-btn--outline adm-btn--sm">
              Xem Storefront ↗
            </a>
            <span style={{ fontSize: '0.82rem', color: 'var(--adm-muted)' }}>
              Xin chào, <b>{admin.name}</b>
            </span>
            <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={handleLogout}>
              Đăng xuất
            </button>
          </div>
        </header>

        <main className="adm-content">
          {moduleId === 'dashboard' && <DashboardModule onJumpModule={setModuleId} />}
          {moduleId === 'settings' && <SiteConfigModule onToast={showToast} />}
          {moduleId === 'categories' && <CategoriesModule onToast={showToast} />}
          {moduleId === 'brands' && <BrandsModule onToast={showToast} />}
          {moduleId === 'products' && <ProductsModule onToast={showToast} />}
          {moduleId === 'orders' && <OrdersModule onToast={showToast} />}
          {moduleId === 'stock' && <StockModule onToast={showToast} />}
          {moduleId === 'promotions' && <PromotionsModule onToast={showToast} />}
          {moduleId === 'members' && <MembersModule onToast={showToast} />}
          {moduleId === 'contacts' && <ContactsModule onToast={showToast} />}
          {moduleId === 'posts' && <PostsAndTopicsModule onToast={showToast} />}
          {moduleId === 'cms' && <CmsElementsModule onToast={showToast} />}
        </main>
      </div>

      {toast && <div className="adm-toast">{toast}</div>}
    </div>
  );
}

const adminRoot = document.getElementById('admin-root');
if (adminRoot) {
  createRoot(adminRoot).render(<AdminApp />);
}


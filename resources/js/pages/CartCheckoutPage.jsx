import React, { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../utils/api';
import { buildDeliveryDays, formatVND } from '../utils/format';

const SLOTS = [
  '08:00 – 10:00',
  '10:00 – 12:00',
  '14:00 – 16:00',
  '16:00 – 18:00',
  '18:00 – 20:00',
];

const PAYMENT_METHODS = [
  { id: 'cod', label: 'Thanh toán khi nhận hoa (COD)', sub: 'Kiểm tra hoa tươi tại chỗ rồi thanh toán' },
  { id: 'bank_transfer', label: 'Chuyển khoản ngân hàng (VietQR)', sub: 'Xác nhận tự động qua mã đơn hàng' },
  { id: 'momo', label: 'Ví điện tử MoMo', sub: 'Thanh toán nhanh không tiền mặt' },
  { id: 'vnpay', label: 'Cổng thanh toán VNPay QR', sub: 'Hỗ trợ thẻ ATM nội địa & Quốc tế' },
];

// Cart lines the customer unticked. Kept for the browser tab so a reload between
// the cart and the payment step does not silently select everything again.
const UNSELECTED_KEY = 'tf_cart_unselected';

function readUnselected() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(UNSELECTED_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function CartCheckoutPage({
  mode = 'cart', // 'cart' | 'checkout'
  cart,
  user,
  shop,
  onCartUpdated,
  onNavigate,
  onToast,
  onPetalBurst,
}) {
  const days = useMemo(() => buildDeliveryDays(shop?.same_day_cutoff || 18), [shop?.same_day_cutoff]);

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [checkingPromo, setCheckingPromo] = useState(false);

  const [form, setForm] = useState({
    customer_name: user?.name || '',
    customer_phone: user?.phone || '',
    customer_email: user?.email || '',
    address: user?.address || '',
    payment_method: 'cod',
    delivery_day: days[0]?.offset ?? 1,
    delivery_slot: SLOTS[1],
    card_message: '',
    note: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [orderDone, setOrderDone] = useState(null);

  // Pre-fill member info when user logs in
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      customer_name: prev.customer_name || user.name || '',
      customer_phone: prev.customer_phone || user.phone || '',
      customer_email: prev.customer_email || user.email || '',
      address: prev.address || user.address || '',
    }));
  }, [user]);

  const [unselected, setUnselected] = useState(readUnselected);

  useEffect(() => {
    try {
      sessionStorage.setItem(UNSELECTED_KEY, JSON.stringify(unselected));
    } catch {
      // Storage blocked: the selection still works until the page is reloaded.
    }
  }, [unselected]);

  const items = cart?.items || [];
  const selectedItems = items.filter((it) => !unselected.includes(it.key));
  const selectedQty = selectedItems.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = selectedItems.reduce((sum, it) => sum + it.line_total, 0);
  const allSelected = selectedItems.length === items.length;

  const toggleItem = (key) =>
    setUnselected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const toggleAll = () => setUnselected(allSelected ? items.map((it) => it.key) : []);

  // Re-validate promo if the selected subtotal changes
  useEffect(() => {
    if (!appliedPromo || subtotal <= 0) {
      if (subtotal <= 0) setAppliedPromo(null);
      return;
    }
    apiFetch('/api/promotions/check', {
      method: 'POST',
      body: { code: appliedPromo.code, subtotal },
    })
      .then((res) => setAppliedPromo(res))
      .catch(() => setAppliedPromo(null));
  }, [subtotal]); // eslint-disable-line react-hooks/exhaustive-deps

  const discountAmount = appliedPromo?.discount_amount || 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleUpdateQty = async (key, nextQty) => {
    if (nextQty < 1) return;
    try {
      const res = await apiFetch(`/api/cart/items/${encodeURIComponent(key)}`, {
        method: 'PATCH',
        body: { quantity: nextQty },
      });
      onCartUpdated(res.cart);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleRemoveItem = async (key) => {
    try {
      const res = await apiFetch(`/api/cart/items/${encodeURIComponent(key)}`, {
        method: 'DELETE',
      });
      onCartUpdated(res.cart);
      setUnselected((prev) => prev.filter((k) => k !== key));
      onToast(res.message);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleClearCart = async () => {
    if (!window.confirm('Bạn muốn xóa toàn bộ sản phẩm trong giỏ hàng?')) return;
    try {
      const res = await apiFetch('/api/cart', { method: 'DELETE' });
      onCartUpdated(res.cart);
      setUnselected([]);
      setAppliedPromo(null);
      onToast(res.message);
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleApplyPromo = async (codeOverride) => {
    const code = (codeOverride ?? promoInput).trim().toUpperCase();
    if (!code) {
      setPromoError('Vui lòng nhập mã khuyến mãi.');
      return;
    }
    setCheckingPromo(true);
    setPromoError('');
    try {
      const res = await apiFetch('/api/promotions/check', {
        method: 'POST',
        body: { code, subtotal },
      });
      setAppliedPromo(res);
      setPromoInput(code);
      onToast(res.message);
    } catch (err) {
      setAppliedPromo(null);
      setPromoError(err.message);
    } finally {
      setCheckingPromo(false);
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      onToast('Giỏ hàng đang trống.');
      return;
    }
    if (selectedItems.length === 0) {
      onToast('Vui lòng chọn ít nhất một sản phẩm để thanh toán.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/checkout', {
        method: 'POST',
        body: {
          ...form,
          promo_code: appliedPromo?.code || undefined,
          item_keys: selectedItems.map((it) => it.key),
        },
      });
      setOrderDone(res);
      onCartUpdated(res.cart);
      setAppliedPromo(null);
      onPetalBurst?.(26);
      onToast(`Đặt hàng thành công · Mã đơn ${res.code}`);
    } catch (err) {
      onToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (orderDone) {
    return (
      <section className="ec-page">
        <div className="ec-container">
          <div className="ec-receipt-card">
            <p className="eyebrow">Đặt hoa thành công</p>
            <h1 className="h2">
              Cảm ơn bạn! Mã đơn <em>{orderDone.code}</em>
            </h1>
            <p className="ec-muted" style={{ marginTop: '0.6rem' }}>
              Trạng thái hiện tại: <b style={{ color: 'var(--gold-300)' }}>{orderDone.status_label}</b> · Xưởng hoa Tùng Flower sẽ liên hệ xác nhận trong ít phút.
            </p>

            <pre className="ec-receipt-pre">{orderDone.summary}</pre>

            <div className="ec-receipt-actions">
              {user ? (
                <button
                  type="button"
                  className="btn btn--gold"
                  onClick={() => onNavigate('/don-hang')}
                >
                  Xem lịch sử &amp; Theo dõi đơn hàng
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn--gold"
                  onClick={() => onNavigate('/dang-nhap')}
                >
                  Đăng nhập để quản lý đơn hàng
                </button>
              )}
              <button
                type="button"
                className="btn btn--line-cream"
                onClick={() => {
                  setOrderDone(null);
                  onNavigate('/cua-hang');
                }}
              >
                Tiếp tục mua hoa
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-breadcrumb">
          <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>Trang chủ</a>
          <span>/</span>
          <span>{mode === 'checkout' ? 'Thanh toán đơn hàng' : 'Giỏ hàng của bạn'}</span>
        </div>

        <div className="ec-page-header">
          <div>
            <p className="eyebrow">Giỏ hoa &amp; Thanh toán</p>
            <h1 className="h2">
              {mode === 'checkout' ? (
                <>Hoàn tất <em>đặt hoa</em></>
              ) : (
                <>Giỏ hoa <em>của bạn</em></>
              )}
            </h1>
          </div>

          <div className="ec-tabs">
            <button
              type="button"
              className={`ec-tab ${mode === 'cart' ? 'is-active' : ''}`}
              onClick={() => onNavigate('/gio-hang', { skipScroll: true })}
            >
              1. Giỏ hàng ({cart?.total_qty || 0})
            </button>
            <button
              type="button"
              className={`ec-tab ${mode === 'checkout' ? 'is-active' : ''}`}
              disabled={selectedItems.length === 0}
              onClick={() => onNavigate('/thanh-toan', { skipScroll: true })}
            >
              2. Thông tin giao &amp; Thanh toán
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="ec-empty">
            <p>Giỏ hàng của bạn hiện đang trống.</p>
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--gold" onClick={() => onNavigate('/cua-hang')}>
                Khám phá cửa hàng hoa
              </button>
              <button type="button" className="btn btn--line-cream" onClick={() => onNavigate('/#build')}>
                Tự phối bó hoa riêng
              </button>
            </div>
          </div>
        ) : (
          <div className="ec-cart-grid">
            {/* LEFT COLUMN: CART ITEMS OR SHIPPING FORM */}
            <div className="ec-cart-main">
              {mode === 'cart' ? (
                <div className="ec-card-panel">
                  <div className="ec-panel-head">
                    <label className="ec-cart-all">
                      <input
                        type="checkbox"
                        className="ec-cart-check"
                        checked={allSelected}
                        ref={(el) => {
                          if (el) el.indeterminate = !allSelected && selectedItems.length > 0;
                        }}
                        onChange={toggleAll}
                      />
                      <span>Chọn tất cả ({selectedItems.length}/{items.length} mẫu)</span>
                    </label>
                    <button type="button" className="ec-text-danger" onClick={handleClearCart}>
                      Xóa toàn bộ giỏ
                    </button>
                  </div>

                  <div className="ec-cart-list">
                    {items.map((it) => (
                      <div key={it.key} className="ec-cart-row">
                        <input
                          type="checkbox"
                          className="ec-cart-check"
                          aria-label={`Chọn ${it.name} để thanh toán`}
                          checked={!unselected.includes(it.key)}
                          onChange={() => toggleItem(it.key)}
                        />
                        <img src={it.image} alt={it.name} className="ec-cart-thumb" loading="lazy" decoding="async" />
                        <div className="ec-cart-info">
                          {it.slug ? (
                            <a
                              href={`/san-pham/${it.slug}`}
                              className="ec-cart-name"
                              onClick={(e) => {
                                e.preventDefault();
                                onNavigate(`/san-pham/${it.slug}`);
                              }}
                            >
                              {it.name}
                            </a>
                          ) : (
                            <span className="ec-cart-name">{it.name}</span>
                          )}
                          <p className="ec-cart-sub">{it.flowers}</p>
                          <div className="ec-cart-unit">
                            Đơn giá: <b>{formatVND(it.unit_price)}</b>
                            {it.type === 'bouquet' && (
                              <span> · Tồn kho: {it.stock}</span>
                            )}
                          </div>
                        </div>

                        <div className="ec-qty-box">
                          <button
                            type="button"
                            aria-label="Giảm"
                            onClick={() => handleUpdateQty(it.key, it.quantity - 1)}
                            disabled={it.quantity <= 1}
                          >
                            −
                          </button>
                          <span>{it.quantity}</span>
                          <button
                            type="button"
                            aria-label="Tăng"
                            onClick={() => handleUpdateQty(it.key, it.quantity + 1)}
                          >
                            +
                          </button>
                        </div>

                        <div className="ec-cart-line-right">
                          <strong>{formatVND(it.line_total)}</strong>
                          <button
                            type="button"
                            className="ec-remove-btn"
                            onClick={() => handleRemoveItem(it.key)}
                          >
                            Xóa
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <form id="checkoutForm" className="ec-card-panel ec-form" onSubmit={handleCheckoutSubmit}>
                  <div className="ec-panel-head">
                    <h3>Thông tin người nhận &amp; Lịch giao hoa</h3>
                    <button
                      type="button"
                      className="ec-link-arrow"
                      onClick={() => onNavigate('/gio-hang', { skipScroll: true })}
                    >
                      ← Sửa giỏ hàng
                    </button>
                  </div>

                  {!user && (
                    <div className="ec-alert-gold">
                      Bạn có thể đặt hàng nhanh không cần tài khoản, hoặc{' '}
                      <a
                        href="/dang-nhap"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate('/dang-nhap');
                        }}
                        style={{ textDecoration: 'underline', fontWeight: 600 }}
                      >
                        Đăng nhập thành viên
                      </a>{' '}
                      để lưu lịch sử &amp; tự hủy đơn khi cần.
                    </div>
                  )}

                  <div className="ec-form-row">
                    <label className="ec-field">
                      <span>Họ và tên người nhận *</span>
                      <input
                        type="text"
                        required
                        className="ec-input"
                        placeholder="Ví dụ: Nguyễn Minh Anh"
                        value={form.customer_name}
                        onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                      />
                    </label>
                    <label className="ec-field">
                      <span>Số điện thoại nhận hoa *</span>
                      <input
                        type="tel"
                        required
                        className="ec-input"
                        placeholder="0912345678"
                        value={form.customer_phone}
                        onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                      />
                    </label>
                  </div>

                  <div className="ec-form-row">
                    <label className="ec-field">
                      <span>Email nhận hóa đơn (tùy chọn)</span>
                      <input
                        type="email"
                        className="ec-input"
                        placeholder="ban@email.com"
                        value={form.customer_email}
                        onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                      />
                    </label>
                    <label className="ec-field">
                      <span>Địa chỉ giao hoa chi tiết *</span>
                      <input
                        type="text"
                        required
                        className="ec-input"
                        placeholder="Số nhà, đường/phố, phường/quận, Hà Nội"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                      />
                    </label>
                  </div>

                  <div className="ec-form-row">
                    <label className="ec-field">
                      <span>Ngày giao hoa</span>
                      <select
                        className="ec-input"
                        value={form.delivery_day}
                        onChange={(e) => setForm({ ...form, delivery_day: Number(e.target.value) })}
                      >
                        {days.map((d) => (
                          <option key={d.offset} value={d.offset}>
                            {d.label} ({d.sub})
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="ec-field">
                      <span>Khung giờ giao</span>
                      <select
                        className="ec-input"
                        value={form.delivery_slot}
                        onChange={(e) => setForm({ ...form, delivery_slot: e.target.value })}
                      >
                        {SLOTS.map((sl) => (
                          <option key={sl} value={sl}>{sl}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="ec-field">
                    <span>Lời nhắn viết tay lên thiệp (miễn phí)</span>
                    <textarea
                      rows={2}
                      maxLength={200}
                      className="ec-input"
                      placeholder="Nhập lời chúc để nghệ nhân Tùng Flower nắn nót viết tay lên thiệp..."
                      value={form.card_message}
                      onChange={(e) => setForm({ ...form, card_message: e.target.value })}
                    />
                  </label>

                  <label className="ec-field">
                    <span>Ghi chú cho xưởng / shipper</span>
                    <input
                      type="text"
                      className="ec-input"
                      placeholder="Ví dụ: Gọi trước 15 phút, giấu tên người tặng..."
                      value={form.note}
                      onChange={(e) => setForm({ ...form, note: e.target.value })}
                    />
                  </label>

                  <div className="ec-field">
                    <span>Phương thức thanh toán *</span>
                    <div className="ec-pay-grid">
                      {PAYMENT_METHODS.map((pm) => (
                        <label
                          key={pm.id}
                          className={`ec-pay-option ${form.payment_method === pm.id ? 'is-selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name="payment_method"
                            value={pm.id}
                            checked={form.payment_method === pm.id}
                            onChange={() => setForm({ ...form, payment_method: pm.id })}
                          />
                          <div>
                            <b>{pm.label}</b>
                            <small>{pm.sub}</small>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* RIGHT COLUMN: PROMO + ORDER SUMMARY */}
            <aside className="ec-cart-side">
              <div className="ec-card-panel">
                <h3>Mã khuyến mãi</h3>
                <div className="ec-promo-box">
                  <input
                    type="text"
                    className="ec-input"
                    placeholder="Nhập mã (VD: CHAOHE10)"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  />
                  <button
                    type="button"
                    className="btn btn--gold"
                    disabled={checkingPromo}
                    onClick={() => handleApplyPromo()}
                  >
                    Áp dụng
                  </button>
                </div>

                <div className="ec-promo-samples">
                  <span>Gợi ý:</span>
                  {['CHAOHE10', 'TUNG100K', 'VIP200K'].map((code) => (
                    <button
                      key={code}
                      type="button"
                      className="ec-mini-tag"
                      onClick={() => handleApplyPromo(code)}
                    >
                      {code}
                    </button>
                  ))}
                </div>

                {promoError && <p className="ec-err-msg">{promoError}</p>}
                {appliedPromo && (
                  <div className="ec-promo-ok">
                    <span>
                      ✓ Đang dùng <b>{appliedPromo.code}</b> (-{formatVND(appliedPromo.discount_amount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoInput('');
                      }}
                    >
                      Gỡ
                    </button>
                  </div>
                )}

                <hr className="ec-divider" />

                <h3>Tóm tắt thanh toán</h3>
                <div className="ec-sum-rows">
                  <div className="ec-sum-row">
                    <span>Tạm tính ({selectedQty} sản phẩm đã chọn)</span>
                    <b>{formatVND(subtotal)}</b>
                  </div>
                  <div className="ec-sum-row">
                    <span>Phí giao nội thành</span>
                    <b>Miễn phí</b>
                  </div>
                  {discountAmount > 0 && (
                    <div className="ec-sum-row is-discount">
                      <span>Giảm giá ({appliedPromo?.code})</span>
                      <b>-{formatVND(discountAmount)}</b>
                    </div>
                  )}
                  <div className="ec-sum-row is-total">
                    <span>Tổng cộng</span>
                    <strong>{formatVND(finalTotal)}</strong>
                  </div>
                </div>

                {mode === 'cart' ? (
                  <button
                    type="button"
                    className="btn btn--gold ec-w-full"
                    disabled={selectedItems.length === 0}
                    onClick={() => onNavigate('/thanh-toan')}
                  >
                    {selectedItems.length === 0 ? 'Chưa chọn sản phẩm' : `Thanh toán (${selectedQty}) →`}
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="checkoutForm"
                    className="btn btn--gold ec-w-full"
                    disabled={submitting || selectedItems.length === 0}
                  >
                    {submitting ? 'Đang xử lý đơn hàng...' : `Xác nhận đặt hoa · ${formatVND(finalTotal)}`}
                  </button>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}


import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react';
import { buildDeliveryDays, formatVND } from '../utils/format';

const OrderDrawer = forwardRef(function OrderDrawer(
  { open, draft, sizes = [], addons = [], shop = {}, onClose, onToast, onPetalBurst },
  ref
) {
  const safeSizes = useMemo(() => (Array.isArray(sizes) ? sizes : []), [sizes]);
  const safeAddons = useMemo(() => (Array.isArray(addons) ? addons : []), [addons]);
  const days = useMemo(() => buildDeliveryDays(shop.same_day_cutoff ?? 18), [shop.same_day_cutoff]);
  const slots = shop.slots || [
    '8:00 – 10:00',
    '10:00 – 12:00',
    '14:00 – 16:00',
    '16:00 – 18:00',
    '18:00 – 20:00',
  ];

  const [sizeIdx, setSizeIdx] = useState(0);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [dayIdx, setDayIdx] = useState(0);
  const [slotIdx, setSlotIdx] = useState(1);
  const [cardMsg, setCardMsg] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    if (open) {
      setSizeIdx(0);
      setSelectedAddons([]);
      setErrorMsg('');
      setCreatedOrder(null);
    }
  }, [open, draft]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && open) onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useImperativeHandle(ref, () => ({
    setSizeIndex: (i) => setSizeIdx(i),
    toggleAddonIndex: (i) => {
      const item = safeAddons[i];
      if (!item) return;
      setSelectedAddons((prev) =>
        prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
      );
    },
    setDayIndex: (i) => setDayIdx(i),
    setSlotIndex: (i) => setSlotIdx(i),
    setCardMessage: (txt) => setCardMsg(txt),
  }));

  const isCustom = draft?.type === 'custom';
  const activeSize = safeSizes[sizeIdx] || safeSizes[0] || { multiplier: 1 };

  const basePrice = useMemo(() => {
    if (!draft) return 0;
    if (isCustom) return draft.price || 0;
    const raw = (draft.price || 0) * (activeSize.multiplier || 1);
    return Math.round(raw / 1000) * 1000;
  }, [draft, isCustom, activeSize]);

  const addonsTotal = useMemo(
    () =>
      safeAddons
        .filter((a) => selectedAddons.includes(a.id))
        .reduce((sum, a) => sum + a.price, 0),
    [safeAddons, selectedAddons]
  );

  const grandTotal = basePrice + addonsTotal;

  const toggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!draft || submitting) return;
    setErrorMsg('');
    setSubmitting(true);

    try {
      const selectedDay = days[dayIdx] || days[0];
      const payload = {
        type: isCustom ? 'custom' : 'bouquet',
        bouquet_id: isCustom ? null : draft.id,
        size_id: isCustom ? null : activeSize?.id,
        stems: isCustom ? draft.stems.map((s) => ({ id: s.id, qty: s.qty })) : undefined,
        wrap_id: isCustom ? draft.wrap?.id : null,
        addon_ids: selectedAddons,
        delivery_day: selectedDay.offset,
        delivery_slot: slots[slotIdx] || slots[0],
        card_message: cardMsg.trim() || null,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        address: address.trim(),
      };

      const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      const res = await fetch('/api/orders', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        const firstErr =
          data?.errors && Object.values(data.errors)[0]?.[0]
            ? Object.values(data.errors)[0][0]
            : data?.message || 'Không thể gửi đơn lúc này, vui lòng kiểm tra lại thông tin.';
        setErrorMsg(firstErr);
        setSubmitting(false);
        return;
      }

      setCreatedOrder(data);
      onPetalBurst?.(24);
      onToast?.(`Đã tạo đơn ${data.code} thành công!`);
    } catch {
      setErrorMsg('Lỗi kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const copySummary = async () => {
    if (!createdOrder?.summary) return;
    try {
      await navigator.clipboard.writeText(createdOrder.summary);
      onToast?.('Đã sao chép chi tiết đơn hoa vào bộ nhớ tạm!');
    } catch {
      onToast?.(`Mã đơn của bạn: ${createdOrder.code}`);
    }
  };

  return (
    <aside
      className={`order ${open ? 'is-open' : ''}`}
      id="order"
      aria-hidden={!open}
      data-lenis-prevent
    >
      <div className="order__scrim" onClick={onClose} />

      <div className="order__card" aria-hidden="true">
        <span className="order__mono">
          T<i>&amp;</i>F
        </span>
        <p className={cardMsg ? '' : 'is-empty'}>
          {cardMsg || 'Viết vài dòng thương mến cho người nhận…'}
        </p>
        <i className="order__sign">— {shop.name || 'Tùng Flower'} gửi kèm bó hoa</i>
      </div>

      <form
        className="order__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="odName"
        onSubmit={handleSubmit}
      >
        <header className="order__head">
          <p className="eyebrow">Đặt hoa · {shop.name || 'Tùng Flower'}</p>
          <button
            className="order__x"
            type="button"
            onClick={onClose}
            aria-label="Đóng ngăn đặt hoa"
          >
            ×
          </button>
        </header>

        {draft && (
          <div className="order__item">
            <span className="order__thumb">
              {draft.image && <img src={draft.image} alt={draft.name || draft.title} loading="lazy" decoding="async" />}
            </span>
            <div>
              <h3 id="odName">{draft.name || draft.title}</h3>
              <p>{draft.flowers}</p>
            </div>
          </div>
        )}

        {createdOrder ? (
          <div className="order__success">
            <h4>Đặt hoa thành công · Mã {createdOrder.code}</h4>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#274e29' }}>
              Đơn của bạn đã được lưu vào hệ thống Tùng Flower. Nghệ nhân sẽ liên hệ xác nhận và gửi ảnh bó hoa trước khi giao.
            </p>
            <pre>{createdOrder.summary}</pre>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--gold" onClick={copySummary}>
                Sao chép mã &amp; chi tiết đơn
              </button>
              <a
                href={createdOrder.zalo}
                target="_blank"
                rel="noreferrer"
                className="btn btn--line"
                style={{ borderColor: 'rgba(44,27,19,0.3)', color: 'var(--ink-dark)' }}
              >
                Nhắn Zalo tiệm
              </a>
            </div>
          </div>
        ) : (
          <>
            {!isCustom && safeSizes.length > 0 && (
              <div className="order__grp">
                <span className="order__lbl">Kích cỡ bó hoa</span>
                <div className="seg">
                  {safeSizes.map((sz, i) => (
                    <button
                      key={sz.id}
                      type="button"
                      className={`seg__btn ${i === sizeIdx ? 'is-active' : ''}`}
                      onClick={() => setSizeIdx(i)}
                    >
                      <b>{sz.name}</b>
                      <small>{sz.note}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="order__grp">
              <span className="order__lbl">Quà tặng kèm</span>
              <div className="chips">
                {safeAddons.map((ad) => {
                  const active = selectedAddons.includes(ad.id);
                  return (
                    <button
                      key={ad.id}
                      type="button"
                      className={`chip ${active ? 'is-active' : ''}`}
                      onClick={() => toggleAddon(ad.id)}
                    >
                      + {ad.name} ({formatVND(ad.price)})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="order__grp">
              <span className="order__lbl">Ngày &amp; khung giờ giao</span>
              <div className="seg seg--days">
                {days.map((d, i) => (
                  <button
                    key={d.offset}
                    type="button"
                    className={`seg__btn ${i === dayIdx ? 'is-active' : ''}`}
                    onClick={() => setDayIdx(i)}
                  >
                    <b>{d.label}</b>
                    <small>{d.sub}</small>
                  </button>
                ))}
              </div>
              <div className="chips" style={{ marginTop: '0.35rem' }}>
                {slots.map((sl, i) => (
                  <button
                    key={sl}
                    type="button"
                    className={`chip ${i === slotIdx ? 'is-active' : ''}`}
                    onClick={() => setSlotIdx(i)}
                  >
                    {sl}
                  </button>
                ))}
              </div>
              <p className="order__note">
                Đặt trước {shop.same_day_cutoff ?? 18}:00 để giao ngay trong ngày · Nội thành {shop.city || 'Hà Nội'}
              </p>
            </div>

            <div className="order__grp">
              <label className="order__lbl" htmlFor="odMsg">
                Lời nhắn viết tay trên thiệp
              </label>
              <textarea
                id="odMsg"
                className="order__textarea"
                maxLength={140}
                rows={2}
                value={cardMsg}
                onChange={(e) => setCardMsg(e.target.value)}
                placeholder="Viết vài dòng thương mến cho người nhận…"
              />
            </div>

            <div className="order__grp">
              <span className="order__lbl">Thông tin người nhận</span>
              <div className="order__fields">
                <input
                  type="text"
                  className="order__input"
                  placeholder="Tên người đặt / nhận *"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
                <input
                  type="tel"
                  className="order__input"
                  placeholder="Số điện thoại (VD: 0912345678) *"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
                <input
                  type="text"
                  className="order__input order__input--full"
                  placeholder="Địa chỉ giao hoa tại Hà Nội *"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            {errorMsg && <p className="order__err">{errorMsg}</p>}

            <footer className="order__foot">
              <div>
                <small>Tạm tính</small>
                <b id="odTotal">{formatVND(grandTotal)}</b>
              </div>
              <button
                className="btn btn--gold"
                id="odSend"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Đang tạo đơn…' : 'Xác nhận đặt hoa'}
              </button>
            </footer>
          </>
        )}
      </form>
    </aside>
  );
});

export default OrderDrawer;

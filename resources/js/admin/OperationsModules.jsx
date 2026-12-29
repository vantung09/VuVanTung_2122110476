import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { formatVND } from '../utils/format';
import { emailProps, phoneProps } from '../utils/validation';
import { AdminPagination } from './CatalogModules';

const NEXT_STATUSES = {
  pending: [
    { to: 'confirmed', label: 'Xác nhận đơn' },
    { to: 'shipping', label: 'Chuyển sang Đang giao' },
  ],
  confirmed: [
    { to: 'shipping', label: 'Giao cho Shipper (Đang giao)' },
    { to: 'completed', label: 'Đánh dấu Hoàn tất' },
  ],
  shipping: [
    { to: 'completed', label: 'Hoàn tất đơn hàng' },
  ],
  completed: [],
  cancelled: [],
};

/* ==================== 6. ORDERS MANAGEMENT ==================== */
export function OrdersModule({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [cancelNote, setCancelNote] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, status, page: String(page) });
    if (fromDate) sp.set('from_date', fromDate);
    if (toDate) sp.set('to_date', toDate);
    apiFetch(`/api/admin/orders?${sp}`).then((res) => {
      setRows(res.data || []);
      setMeta(res.meta);
    });
  }, [q, status, fromDate, toDate, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openDetail = async (id) => {
    try {
      const res = await apiFetch(`/api/admin/orders/${id}`);
      setDetail(res.order);
      setCancelNote('');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleTransition = async (orderId, nextStatus) => {
    try {
      const res = await apiFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      onToast(res.message);
      setDetail(res.order);
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm('Xác nhận HỦY đơn hàng này và hoàn lại số lượng tồn kho sản phẩm?')) return;
    try {
      const res = await apiFetch(`/api/admin/orders/${orderId}/cancel`, {
        method: 'POST',
        body: { reason: cancelNote || 'Quản trị viên hủy đơn hàng.' },
      });
      onToast(res.message);
      setDetail(res.order);
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Đơn hàng</h2>
      </div>

      <div className="adm-toolbar">
        <input
          type="search"
          className="adm-input"
          placeholder="Tìm theo mã đơn TF..., tên hoặc SĐT khách hàng..."
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
        />
        <select className="adm-select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">Tất cả trạng thái</option>
          <option value="pending">Chờ xác nhận</option>
          <option value="confirmed">Đã xác nhận</option>
          <option value="shipping">Đang giao</option>
          <option value="completed">Hoàn tất</option>
          <option value="cancelled">Đã hủy</option>
        </select>
        <input
          type="date"
          className="adm-input"
          style={{ maxWidth: 165 }}
          title="Từ ngày"
          value={fromDate}
          onChange={(e) => { setFromDate(e.target.value); setPage(1); }}
        />
        <input
          type="date"
          className="adm-input"
          style={{ maxWidth: 165 }}
          title="Đến ngày"
          value={toDate}
          onChange={(e) => { setToDate(e.target.value); setPage(1); }}
        />
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Sản phẩm</th>
              <th>Lịch giao</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.code}</b><br /><small>{r.created_at}</small></td>
                <td>{r.customer_name}<br /><small>{r.customer_phone}</small></td>
                <td>{r.title}</td>
                <td>{r.delivery_date}<br /><small>{r.delivery_slot}</small></td>
                <td><b>{formatVND(r.total)}</b></td>
                <td><span className={`adm-badge adm-badge--${r.status}`}>{r.status_label}</span></td>
                <td>
                  <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => openDetail(r.id)}>
                    Xem &amp; Xử lý
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminPagination meta={meta} onPage={setPage} />

      {detail && (
        <div className="adm-modal-bg" onClick={() => setDetail(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>
                Đơn hàng {detail.code} ·{' '}
                <span className={`adm-badge adm-badge--${detail.status}`}>{detail.status_label}</span>
              </h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setDetail(null)}>✕</button>
            </div>

            <div className="adm-grid-2" style={{ marginBottom: '1rem', fontSize: '0.85rem' }}>
              <div>
                <b>Người nhận:</b> {detail.customer_name} ({detail.customer_phone})<br />
                <b>Địa chỉ:</b> {detail.address}<br />
                {detail.card_message && <><b>Thiệp:</b> “{detail.card_message}”</>}
              </div>
              <div>
                <b>Lịch giao:</b> {detail.delivery_date} · {detail.delivery_slot}<br />
                <b>Thanh toán:</b> {detail.payment_method?.toUpperCase()}<br />
                <b>Tạm tính:</b> {formatVND(detail.subtotal)}
                {detail.discount_amount > 0 && <> · <b>Giảm ({detail.promo_code}):</b> -{formatVND(detail.discount_amount)}</>}
                <br />
                <b>Tổng cộng: {formatVND(detail.total)}</b>
              </div>
            </div>

            <h4>Chi tiết sản phẩm</h4>
            <table className="adm-table" style={{ marginBottom: '1rem' }}>
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>SL</th>
                  <th>Đơn giá</th>
                  <th>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {(detail.order_items?.length ? detail.order_items : detail.items || []).map((it, idx) => (
                  <tr key={it.id || idx}>
                    <td>{it.product_name || it.name}</td>
                    <td>{it.quantity ?? it.qty ?? 1}</td>
                    <td>{formatVND(it.unit_price ?? it.price)}</td>
                    <td><b>{formatVND(it.line_total ?? it.price)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* WORKFLOW ACTIONS */}
            {detail.status !== 'completed' && detail.status !== 'cancelled' && (
              <div className="adm-card" style={{ background: '#faf7f3' }}>
                <h4 style={{ marginTop: 0 }}>Cập nhật quy trình đơn hàng</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
                  {(NEXT_STATUSES[detail.status] || []).map((act) => (
                    <button
                      key={act.to}
                      type="button"
                      className="adm-btn adm-btn--gold"
                      onClick={() => handleTransition(detail.id, act.to)}
                    >
                      ✓ {act.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    className="adm-input"
                    style={{ flex: 1 }}
                    placeholder="Lý do hủy đơn hàng..."
                    value={cancelNote}
                    onChange={(e) => setCancelNote(e.target.value)}
                  />
                  <button
                    type="button"
                    className="adm-btn adm-btn--danger"
                    onClick={() => handleCancel(detail.id)}
                  >
                    Hủy đơn &amp; Hoàn kho
                  </button>
                </div>
              </div>
            )}

            {detail.histories?.length > 0 && (
              <div>
                <h4>Lịch sử trạng thái</h4>
                <ul style={{ paddingLeft: '1.1rem', margin: 0, fontSize: '0.83rem' }}>
                  {detail.histories.map((h) => (
                    <li key={h.id} style={{ marginBottom: '0.35rem' }}>
                      <b>{h.to_label}</b> ({h.created_at}){h.actor ? ` · bởi ${h.actor}` : ''} — {h.note}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 7. STOCK / INVENTORY MANAGEMENT ==================== */
export function StockModule({ onToast }) {
  const [rows, setRows] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // null | { type: 'in'|'out', ... }
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, page: String(page) });
    if (type !== 'all') sp.set('type', type);
    apiFetch(`/api/admin/stock-movements?${sp}`).then((res) => {
      setRows(res.data || []);
      setInventory(res.inventory || []);
      setMeta(res.meta);
    });
  }, [q, type, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openSlip = (slipType) => {
    setErr('');
    const firstProd = inventory[0];
    setModal({
      type: slipType,
      partner_name: slipType === 'in' ? 'Nông trại hoa Đà Lạt Hasfarm' : 'Xuất hủy / Điều chuyển xưởng',
      reason: slipType === 'in' ? 'Nhập hoa tươi đầu ngày' : 'Xuất hao hụt / sự kiện nội bộ',
      note: '',
      items: firstProd
        ? [{ bouquet_id: firstProd.id, quantity: 10, unit_cost: Math.round(firstProd.price * 0.55) }]
        : [],
    });
  };

  const addLine = () => {
    if (!inventory.length) return;
    const prod = inventory[0];
    setModal((m) => ({
      ...m,
      items: [...m.items, { bouquet_id: prod.id, quantity: 5, unit_cost: Math.round(prod.price * 0.55) }],
    }));
  };

  const updateLine = (idx, patch) => {
    setModal((m) => ({
      ...m,
      items: m.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));
  };

  const removeLine = (idx) => {
    setModal((m) => ({
      ...m,
      items: m.items.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmitSlip = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const res = await apiFetch('/api/admin/stock-movements', {
        method: 'POST',
        body: {
          ...modal,
          items: modal.items.map((it) => ({
            bouquet_id: Number(it.bouquet_id),
            quantity: Number(it.quantity),
            unit_cost: Number(it.unit_cost || 0),
          })),
        },
      });
      onToast(res.message);
      setModal(null);
      load();
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div>
      {/* CURRENT INVENTORY LEVELS */}
      <div className="adm-card">
        <div className="adm-card-head">
          <h2>Tồn kho hiện tại ({inventory.length} sản phẩm)</h2>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="adm-btn adm-btn--gold" onClick={() => openSlip('in')}>
              + Lập phiếu Nhập kho (NK)
            </button>
            <button type="button" className="adm-btn adm-btn--outline" onClick={() => openSlip('out')}>
              − Lập phiếu Xuất kho (XK)
            </button>
          </div>
        </div>

        <div className="adm-table-wrap" style={{ maxHeight: 240, overflowY: 'auto' }}>
          <table className="adm-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Tên sản phẩm</th>
                <th>Giá bán</th>
                <th>Số lượng tồn</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item.id}>
                  <td><code>{item.sku}</code></td>
                  <td><b>{item.name}</b></td>
                  <td>{formatVND(item.price)}</td>
                  <td>
                    <span className={`adm-badge ${item.stock <= 5 ? 'adm-badge--off' : 'adm-badge--ok'}`}>
                      {item.stock} bó
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* STOCK MOVEMENTS HISTORY */}
      <div className="adm-card">
        <div className="adm-card-head">
          <h3>Lịch sử phiếu Nhập / Xuất kho</h3>
        </div>

        <div className="adm-toolbar">
          <input
            type="search"
            className="adm-input"
            placeholder="Tìm theo mã phiếu NK/XK, đối tác, lý do..."
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
          <select className="adm-select" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
            <option value="all">Tất cả loại phiếu</option>
            <option value="in">Phiếu Nhập kho (NK)</option>
            <option value="out">Phiếu Xuất kho (XK)</option>
          </select>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Mã phiếu</th>
                <th>Loại</th>
                <th>Đối tác &amp; Lý do</th>
                <th>Chi tiết mặt hàng</th>
                <th>Tổng SL / Giá trị</th>
                <th>Thời gian</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id}>
                  <td><b>{m.code}</b></td>
                  <td>
                    <span className={`adm-badge ${m.type === 'in' ? 'adm-badge--ok' : 'adm-badge--warn'}`}>
                      {m.type === 'in' ? 'Nhập kho' : 'Xuất kho'}
                    </span>
                  </td>
                  <td>
                    <b>{m.partner_name}</b>
                    <br />
                    <small>{m.reason}</small>
                  </td>
                  <td>
                    {m.items?.map((it) => (
                      <div key={it.id} style={{ fontSize: '0.78rem' }}>
                        • {it.product_name}: <b>{m.type === 'in' ? '+' : '-'}{it.quantity}</b> (tồn sau: {it.stock_after})
                      </div>
                    ))}
                  </td>
                  <td>
                    <b>{m.total_qty} bó</b>
                    <br />
                    <small>{formatVND(m.total_value)}</small>
                  </td>
                  <td>{m.created_at}<br /><small>{m.creator}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <AdminPagination meta={meta} onPage={setPage} />
      </div>

      {modal && (
        <div className="adm-modal-bg" onClick={() => setModal(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>{modal.type === 'in' ? 'Lập phiếu Nhập hàng vào kho' : 'Lập phiếu Xuất hàng khỏi kho'}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setModal(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}
            <form className="adm-form" onSubmit={handleSubmitSlip}>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>{modal.type === 'in' ? 'Nhà cung cấp / Nguồn nhập *' : 'Đơn vị nhận / Bộ phận *'}</span>
                  <input
                    type="text"
                    required
                    className="adm-input"
                    value={modal.partner_name}
                    onChange={(e) => setModal({ ...modal, partner_name: e.target.value })}
                  />
                </label>
                <label className="adm-field">
                  <span>Lý do {modal.type === 'in' ? 'nhập kho' : 'xuất kho'} *</span>
                  <input
                    type="text"
                    required
                    className="adm-input"
                    value={modal.reason}
                    onChange={(e) => setModal({ ...modal, reason: e.target.value })}
                  />
                </label>
              </div>

              <div className="adm-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Danh sách sản phẩm trong phiếu *</span>
                  <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={addLine}>
                    + Thêm dòng SP
                  </button>
                </div>

                {modal.items.map((line, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.6fr 0.7fr 0.9fr auto', gap: '0.5rem', marginTop: '0.4rem' }}>
                    <select
                      className="adm-select"
                      value={line.bouquet_id}
                      onChange={(e) => updateLine(idx, { bouquet_id: Number(e.target.value) })}
                    >
                      {inventory.map((inv) => (
                        <option key={inv.id} value={inv.id}>
                          {inv.name} (Tồn: {inv.stock})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      required
                      className="adm-input"
                      placeholder="Số lượng"
                      value={line.quantity}
                      onChange={(e) => updateLine(idx, { quantity: e.target.value })}
                    />
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      className="adm-input"
                      placeholder="Đơn giá vốn"
                      value={line.unit_cost}
                      onChange={(e) => updateLine(idx, { unit_cost: e.target.value })}
                    />
                    {modal.items.length > 1 && (
                      <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => removeLine(idx)}>
                        Xóa
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <label className="adm-field">
                <span>Ghi chú phiếu</span>
                <input
                  type="text"
                  className="adm-input"
                  value={modal.note}
                  onChange={(e) => setModal({ ...modal, note: e.target.value })}
                />
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setModal(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold">
                  Xác nhận {modal.type === 'in' ? 'Nhập kho' : 'Xuất kho'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 8. PROMOTIONS CRUD ==================== */
export function PromotionsModule({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [active, setActive] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, active, page: String(page) });
    apiFetch(`/api/admin/promotions?${sp}`).then((res) => {
      setRows(res.data || []);
      setMeta(res.meta);
    });
  }, [q, active, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setErr('');
    setEditing({
      code: '',
      name: '',
      type: 'percent',
      value: 10,
      min_order_amount: 500000,
      max_discount: 150000,
      usage_limit: 100,
      starts_at: '',
      expires_at: '',
      active: true,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const isEdit = Boolean(editing.id);
      const payload = {
        ...editing,
        value: Number(editing.value),
        min_order_amount: Number(editing.min_order_amount || 0),
        max_discount: editing.max_discount ? Number(editing.max_discount) : null,
        usage_limit: editing.usage_limit ? Number(editing.usage_limit) : null,
        starts_at: editing.starts_at || null,
        expires_at: editing.expires_at || null,
      };
      const res = await apiFetch(isEdit ? `/api/admin/promotions/${editing.id}` : '/api/admin/promotions', {
        method: isEdit ? 'PUT' : 'POST',
        body: payload,
      });
      onToast(res.message);
      setEditing(null);
      load();
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xác nhận xóa mã khuyến mãi "${row.code}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/promotions/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (error) {
      onToast(error.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Mã khuyến mãi</h2>
        <button type="button" className="adm-btn adm-btn--gold" onClick={openNew}>
          + Tạo mã khuyến mãi
        </button>
      </div>

      <div className="adm-toolbar">
        <input
          type="search"
          className="adm-input"
          placeholder="Tìm theo mã CODE hoặc tên chương trình..."
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
        />
        <select className="adm-select" value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
          <option value="all">Tất cả trạng thái</option>
          <option value="1">Đang kích hoạt</option>
          <option value="0">Ngừng kích hoạt</option>
        </select>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Mã CODE</th>
              <th>Chương trình</th>
              <th>Mức giảm</th>
              <th>Đơn tối thiểu</th>
              <th>Lượt dùng</th>
              <th>Hiệu lực</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.code}</b></td>
                <td>{r.name}</td>
                <td>
                  {r.type === 'percent' ? `${r.value}%` : formatVND(r.value)}
                  {r.max_discount ? <><br /><small>Tối đa {formatVND(r.max_discount)}</small></> : null}
                </td>
                <td>{formatVND(r.min_order_amount)}</td>
                <td>{r.used_count} / {r.usage_limit || '∞'}</td>
                <td><small>{r.starts_at || '—'} → {r.expires_at || '—'}</small></td>
                <td>
                  <span className={`adm-badge ${r.active ? 'adm-badge--ok' : 'adm-badge--off'}`}>
                    {r.active ? 'Đang bật' : 'Đã tắt'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="adm-btn adm-btn--outline adm-btn--sm"
                      onClick={() => {
                        setErr('');
                        setEditing({
                          ...r,
                          max_discount: r.max_discount || '',
                          usage_limit: r.usage_limit || '',
                          starts_at: r.starts_at || '',
                          expires_at: r.expires_at || '',
                        });
                      }}
                    >
                      Sửa
                    </button>
                    <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => handleDelete(r)}>
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminPagination meta={meta} onPage={setPage} />

      {editing && (
        <div className="adm-modal-bg" onClick={() => setEditing(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>{editing.id ? 'Cập nhật mã khuyến mãi' : 'Thêm mã khuyến mãi'}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setEditing(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}
            <form className="adm-form" onSubmit={handleSave}>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Mã CODE *</span>
                  <input type="text" required className="adm-input" placeholder="VD: TUNG50K" value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })} />
                </label>
                <label className="adm-field">
                  <span>Tên chương trình *</span>
                  <input type="text" required className="adm-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </label>
              </div>
              <div className="adm-grid-3">
                <label className="adm-field">
                  <span>Loại giảm giá *</span>
                  <select className="adm-select" value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })}>
                    <option value="percent">Theo phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định (VNĐ)</option>
                  </select>
                </label>
                <label className="adm-field">
                  <span>Giá trị giảm *</span>
                  <input type="number" min={1} required className="adm-input" value={editing.value} onChange={(e) => setEditing({ ...editing, value: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Đơn tối thiểu (VNĐ)</span>
                  <input type="number" min={0} className="adm-input" value={editing.min_order_amount} onChange={(e) => setEditing({ ...editing, min_order_amount: e.target.value })} />
                </label>
              </div>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Giảm tối đa (VNĐ, tùy chọn)</span>
                  <input type="number" min={0} className="adm-input" value={editing.max_discount} onChange={(e) => setEditing({ ...editing, max_discount: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Giới hạn lượt sử dụng</span>
                  <input type="number" min={1} className="adm-input" value={editing.usage_limit} onChange={(e) => setEditing({ ...editing, usage_limit: e.target.value })} />
                </label>
              </div>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Ngày bắt đầu</span>
                  <input type="date" className="adm-input" value={editing.starts_at} onChange={(e) => setEditing({ ...editing, starts_at: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Ngày kết thúc</span>
                  <input type="date" className="adm-input" value={editing.expires_at} onChange={(e) => setEditing({ ...editing, expires_at: e.target.value })} />
                </label>
              </div>
              <div className="adm-checks">
                <label>
                  <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                  Kích hoạt áp dụng
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setEditing(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold">Lưu mã khuyến mãi</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 9. MEMBERS MANAGEMENT ==================== */
export function MembersModule({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, status, page: String(page) });
    apiFetch(`/api/admin/members?${sp}`).then((res) => {
      setRows(res.data || []);
      setMeta(res.meta);
    });
  }, [q, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openDetail = async (id) => {
    try {
      const res = await apiFetch(`/api/admin/members/${id}`);
      setDetail(res);
    } catch (err) {
      onToast(err.message);
    }
  };

  const openEdit = (row) => {
    setErr('');
    setEditing({
      id: row.id,
      name: row.name || '',
      email: row.email || '',
      phone: row.phone || '',
      address: row.address || '',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    setSaving(true);
    try {
      const { id, ...body } = editing;
      const res = await apiFetch(`/api/admin/members/${id}`, { method: 'PUT', body });
      onToast(res.message);
      setEditing(null);
      load();
    } catch (error) {
      setErr(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleLock = async (row) => {
    const actionLabel = row.status === 'locked' ? 'Mở khóa' : 'Khóa';
    if (!window.confirm(`${actionLabel} tài khoản thành viên "${row.name}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/members/${row.id}/toggle-lock`, { method: 'PATCH' });
      onToast(res.message);
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xác nhận xóa thành viên "${row.name}" khỏi hệ thống?`)) return;
    try {
      const res = await apiFetch(`/api/admin/members/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Thành viên</h2>
      </div>

      <div className="adm-toolbar">
        <input
          type="search"
          className="adm-input"
          placeholder="Tìm theo họ tên, email hoặc số điện thoại..."
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
        />
        <select className="adm-select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">Tất cả trạng thái</option>
          <option value="active">Đang hoạt động</option>
          <option value="locked">Đang bị khóa</option>
        </select>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Họ và tên</th>
              <th>Email / SĐT</th>
              <th>Số đơn hàng</th>
              <th>Ngày tham gia</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.name}</b><br /><small>{r.address || '—'}</small></td>
                <td>{r.email}<br /><small>{r.phone}</small></td>
                <td><b>{r.orders_count}</b> đơn</td>
                <td>{r.created_at}</td>
                <td>
                  <span className={`adm-badge ${r.status === 'active' ? 'adm-badge--ok' : 'adm-badge--locked'}`}>
                    {r.status === 'active' ? 'Hoạt động' : 'Bị khóa'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => openDetail(r.id)}>
                      Chi tiết
                    </button>
                    <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => openEdit(r)}>
                      Sửa
                    </button>
                    <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => handleToggleLock(r)}>
                      {r.status === 'locked' ? 'Mở khóa' : 'Khóa TK'}
                    </button>
                    <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => handleDelete(r)}>
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminPagination meta={meta} onPage={setPage} />

      {editing && (
        <div className="adm-modal-bg" onClick={() => setEditing(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>Sửa thông tin thành viên</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setEditing(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}
            <form className="adm-form" onSubmit={handleSave}>
              <label className="adm-field">
                <span>Họ và tên *</span>
                <input type="text" required maxLength={100} className="adm-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </label>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Email đăng nhập *</span>
                  <input type="email" required maxLength={120} className="adm-input" {...emailProps} value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Số điện thoại *</span>
                  <input type="tel" required className="adm-input" {...phoneProps} value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
                </label>
              </div>
              <label className="adm-field">
                <span>Địa chỉ</span>
                <input type="text" maxLength={220} className="adm-input" value={editing.address} onChange={(e) => setEditing({ ...editing, address: e.target.value })} />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setEditing(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detail && (
        <div className="adm-modal-bg" onClick={() => setDetail(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>Hồ sơ thành viên: {detail.member.name}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setDetail(null)}>✕</button>
            </div>
            <p>
              <b>Email:</b> {detail.member.email} · <b>SĐT:</b> {detail.member.phone}<br />
              <b>Địa chỉ:</b> {detail.member.address || 'Chưa cập nhật'} · <b>Đăng ký lúc:</b> {detail.member.created_at}
            </p>
            <h4>Lịch sử đơn hàng của thành viên ({detail.orders.length})</h4>
            {detail.orders.length === 0 ? (
              <p style={{ color: 'var(--adm-muted)' }}>Thành viên này chưa phát sinh đơn hàng nào.</p>
            ) : (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Sản phẩm</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                    <th>Ngày đặt</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.orders.map((o) => (
                    <tr key={o.id}>
                      <td><b>{o.code}</b></td>
                      <td>{o.title}</td>
                      <td>{formatVND(o.total)}</td>
                      <td><span className={`adm-badge adm-badge--${o.status}`}>{o.status_label}</span></td>
                      <td>{o.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 12. CONTACTS MANAGEMENT ==================== */
export function ContactsModule({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState('replied');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, status, page: String(page) });
    apiFetch(`/api/admin/contacts?${sp}`).then((res) => {
      setRows(res.data || []);
      setMeta(res.meta);
    });
  }, [q, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openReply = (row) => {
    setSelected(row);
    setReplyText(row.admin_reply || '');
    setReplyStatus(row.status === 'new' ? 'replied' : row.status);
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch(`/api/admin/contacts/${selected.id}/reply`, {
        method: 'PATCH',
        body: { status: replyStatus, admin_reply: replyText },
      });
      onToast(res.message);
      setSelected(null);
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xác nhận xóa liên hệ của "${row.name}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/contacts/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Liên hệ khách hàng</h2>
      </div>

      <div className="adm-toolbar">
        <input
          type="search"
          className="adm-input"
          placeholder="Tìm theo tên khách, SĐT, chủ đề..."
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
        />
        <select className="adm-select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">Tất cả trạng thái</option>
          <option value="new">Mới tiếp nhận</option>
          <option value="replied">Đã phản hồi</option>
          <option value="resolved">Đã hoàn tất</option>
        </select>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Khách hàng</th>
              <th>Chủ đề &amp; Nội dung</th>
              <th>Ngày gửi</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.name}</b><br /><small>{r.phone} {r.email ? `· ${r.email}` : ''}</small></td>
                <td><b>{r.subject}</b><br /><small>{r.message}</small></td>
                <td>{r.created_at}</td>
                <td>
                  <span className={`adm-badge adm-badge--${r.status}`}>
                    {r.status === 'new' ? 'Mới' : r.status === 'replied' ? 'Đã phản hồi' : 'Hoàn tất'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => openReply(r)}>
                      Phản hồi
                    </button>
                    <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => handleDelete(r)}>
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminPagination meta={meta} onPage={setPage} />

      {selected && (
        <div className="adm-modal-bg" onClick={() => setSelected(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>Xử lý liên hệ: {selected.subject}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setSelected(null)}>✕</button>
            </div>
            <p style={{ background: '#faf7f3', padding: '0.8rem', borderRadius: 8 }}>
              <b>{selected.name}</b> ({selected.phone}):<br />
              {selected.message}
            </p>
            <form className="adm-form" onSubmit={handleReplySubmit}>
              <label className="adm-field">
                <span>Trạng thái xử lý</span>
                <select className="adm-select" value={replyStatus} onChange={(e) => setReplyStatus(e.target.value)}>
                  <option value="replied">Đã phản hồi khách hàng</option>
                  <option value="resolved">Đã giải quyết hoàn tất</option>
                </select>
              </label>
              <label className="adm-field">
                <span>Nội dung ghi chú / phản hồi *</span>
                <textarea rows={3} required className="adm-textarea" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Nhập nội dung đã tư vấn hoặc phản hồi cho khách..." />
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setSelected(null)}>Đóng</button>
                <button type="submit" className="adm-btn adm-btn--gold">Lưu phản hồi</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


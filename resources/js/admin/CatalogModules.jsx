import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { formatVND } from '../utils/format';

export function AdminPagination({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <div className="adm-pagination">
      <button
        type="button"
        className="adm-btn adm-btn--outline adm-btn--sm"
        disabled={meta.current_page <= 1}
        onClick={() => onPage(meta.current_page - 1)}
      >
        ← Trước
      </button>
      {Array.from({ length: meta.last_page }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          type="button"
          className={`adm-btn adm-btn--sm ${p === meta.current_page ? 'adm-btn--gold' : 'adm-btn--outline'}`}
          onClick={() => onPage(p)}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        className="adm-btn adm-btn--outline adm-btn--sm"
        disabled={meta.current_page >= meta.last_page}
        onClick={() => onPage(meta.current_page + 1)}
      >
        Sau →
      </button>
    </div>
  );
}

export function ImageUploadField({ label, value, onChange, onToast }) {
  const [uploading, setUploading] = useState(false);
  const [broken, setBroken] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      const res = await apiFetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      setBroken(false);
      onChange(res.url);
      onToast?.(res.message);
    } catch (err) {
      onToast?.(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const trimmed = (value || '').trim();
  const isValidFormat = !trimmed || /^(\/|https?:\/\/)/i.test(trimmed);

  useEffect(() => {
    setBroken(false);
  }, [trimmed]);

  return (
    <div className="adm-field">
      <span>{label}</span>
      <div className="adm-upload-row">
        <input
          type="text"
          inputMode="url"
          className="adm-input"
          placeholder="Dán link ảnh https://... hoặc bấm Tải ảnh"
          value={value || ''}
          onChange={(e) => {
            setBroken(false);
            onChange(e.target.value.trim());
          }}
        />
        <label className="adm-btn adm-btn--outline" style={{ whiteSpace: 'nowrap' }}>
          {uploading ? 'Đang tải...' : 'Tải ảnh'}
          <input type="file" accept="image/*" hidden onChange={handleFile} disabled={uploading} />
        </label>
        {trimmed && isValidFormat && !broken && (
          <img src={trimmed} alt="" className="adm-thumb" onError={() => setBroken(true)} loading="lazy" decoding="async" />
        )}
      </div>
      {!isValidFormat && <small className="adm-hint adm-hint--error">Link phải bắt đầu bằng https:// (hoặc / với ảnh trong web).</small>}
      {isValidFormat && broken && (
        <small className="adm-hint adm-hint--error">Không xem trước được ảnh từ link này. Hãy dùng link trực tiếp tới file ảnh (chuột phải vào ảnh → Sao chép địa chỉ hình ảnh).</small>
      )}
    </div>
  );
}

/* ==================== FLOWER COMPOSITION ==================== */
const foldVietnamese = (text) =>
  String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd');

export function compositionTotals(rows, stemsById) {
  return rows.reduce(
    (acc, row) => {
      const stem = stemsById.get(Number(row.id));
      const qty = Number(row.qty) || 0;
      acc.count += qty;
      acc.price += (stem?.price || 0) * qty;
      return acc;
    },
    { count: 0, price: 0 },
  );
}

export function compositionSummary(rows, stemsById) {
  return rows
    .map((row) => {
      const stem = stemsById.get(Number(row.id));
      return stem ? `${row.qty} ${stem.name}` : null;
    })
    .filter(Boolean)
    .join(', ');
}

/**
 * Type a flower name, pick it from the suggestions, then set how many stems go into the product.
 */
export function StemComposer({ stems, rows, onChange }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const stemsById = new Map(stems.map((s) => [s.id, s]));

  const folded = foldVietnamese(query.trim());
  const matches = stems
    .filter((s) => !folded || foldVietnamese(s.name).includes(folded))
    .slice(0, 8);

  const qtyOf = (id) => rows.find((r) => Number(r.id) === id)?.qty || 0;

  const pick = (stem) => {
    if (!stem) return;
    const exists = rows.some((r) => Number(r.id) === stem.id);
    onChange(
      exists
        ? rows.map((r) => (Number(r.id) === stem.id ? { ...r, qty: Number(r.qty) + 1 } : r))
        : [...rows, { id: stem.id, qty: 1 }],
    );
    setQuery('');
    setCursor(0);
    setOpen(false);
  };

  const setQty = (id, qty) => {
    onChange(rows.map((r) => (Number(r.id) === id ? { ...r, qty } : r)));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setCursor((c) => Math.min(c + 1, matches.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open || query.trim()) {
        pick(matches[cursor]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const totals = compositionTotals(rows, stemsById);

  return (
    <div className="adm-field">
      <span>Thành phần bông hoa *</span>
      <div className="adm-stem-search">
        <input
          type="search"
          className="adm-input"
          placeholder="Gõ tên bông để chọn, ví dụ: hồng, tulip, baby..."
          value={query}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setCursor(0); }}
          onClick={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={handleKeyDown}
        />
        {open && (
          <ul className="adm-stem-suggest" role="listbox">
            {matches.length === 0 && <li className="is-empty">Không tìm thấy bông nào tên "{query}"</li>}
            {matches.map((s, i) => (
              <li
                key={s.id}
                role="option"
                aria-selected={i === cursor}
                className={i === cursor ? 'is-active' : ''}
                onMouseEnter={() => setCursor(i)}
                onMouseDown={(e) => { e.preventDefault(); pick(s); }}
              >
                {s.image && <img src={s.image} alt="" loading="lazy" decoding="async" />}
                <span className="adm-stem-name">
                  {s.name}
                  {s.filler && <small>Hoa / lá phụ</small>}
                </span>
                {qtyOf(s.id) > 0 && <small className="adm-stem-picked">Đã chọn {qtyOf(s.id)}</small>}
                <b>{formatVND(s.price)}<small>/bông</small></b>
              </li>
            ))}
          </ul>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="adm-stem-empty">Chưa có bông nào. Gõ tên bông ở trên rồi chọn để thêm vào sản phẩm.</p>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table adm-stem-table">
            <thead>
              <tr>
                <th>Bông hoa</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
                <th aria-label="Xóa" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const stem = stemsById.get(Number(row.id));
                if (!stem) return null;
                const qty = Number(row.qty) || 0;
                return (
                  <tr key={stem.id}>
                    <td>
                      <div className="adm-stem-cell">
                        {stem.image && <img src={stem.image} alt="" loading="lazy" decoding="async" />}
                        <b>{stem.name}</b>
                      </div>
                    </td>
                    <td>{formatVND(stem.price)}</td>
                    <td>
                      <div className="adm-qty">
                        <button type="button" aria-label={`Bớt ${stem.name}`} onClick={() => setQty(stem.id, Math.max(1, qty - 1))}>−</button>
                        <input
                          type="number"
                          min={1}
                          max={500}
                          required
                          value={row.qty}
                          aria-label={`Số bông ${stem.name}`}
                          onChange={(e) => setQty(stem.id, e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
                        />
                        <button type="button" aria-label={`Thêm ${stem.name}`} onClick={() => setQty(stem.id, qty + 1)}>+</button>
                      </div>
                    </td>
                    <td><b>{formatVND(stem.price * qty)}</b></td>
                    <td>
                      <button
                        type="button"
                        className="adm-btn adm-btn--outline adm-btn--sm"
                        aria-label={`Bỏ ${stem.name}`}
                        onClick={() => onChange(rows.filter((r) => Number(r.id) !== stem.id))}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}>Tổng cộng</td>
                <td><b>{totals.count} bông</b></td>
                <td colSpan={2}><b>{formatVND(totals.price)}</b></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}

export function CompositionList({ composition }) {
  if (!composition?.length) {
    return <p className="adm-stem-empty">Sản phẩm này chưa khai báo thành phần bông hoa. Bấm Sửa để chọn bông.</p>;
  }
  const count = composition.reduce((sum, r) => sum + r.qty, 0);
  const total = composition.reduce((sum, r) => sum + r.subtotal, 0);
  return (
    <div className="adm-table-wrap">
      <table className="adm-table adm-stem-table">
        <thead>
          <tr>
            <th>Bông hoa</th>
            <th>Đơn giá</th>
            <th>Số lượng</th>
            <th>Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {composition.map((r) => (
            <tr key={r.id}>
              <td>
                <div className="adm-stem-cell">
                  {r.image && <img src={r.image} alt="" loading="lazy" decoding="async" />}
                  <b>{r.name}</b>
                </div>
              </td>
              <td>{formatVND(r.price)}</td>
              <td>{r.qty} bông</td>
              <td><b>{formatVND(r.subtotal)}</b></td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2}>Tổng cộng</td>
            <td><b>{count} bông</b></td>
            <td><b>{formatVND(total)}</b></td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/* ==================== 1. DASHBOARD ==================== */
export function DashboardModule({ onJumpModule }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    apiFetch('/api/admin/dashboard').then(setData).catch(() => {});
  }, []);

  if (!data) {
    return (
      <div className="adm-kpi-grid" aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className="adm-kpi adm-skeleton" />)}
      </div>
    );
  }

  const {
    stats,
    low_stock_products: lowStock = [],
    recent_orders: recentOrders = [],
    revenue_by_day: revenueByDay = [],
    top_products: topProducts = [],
  } = data;
  const weekRevenue = revenueByDay.reduce((sum, d) => sum + d.revenue, 0);
  const weekOrders = revenueByDay.reduce((sum, d) => sum + d.orders, 0);
  const maxDay = Math.max(1, ...revenueByDay.map((d) => d.revenue));
  const bestDay = revenueByDay.reduce((best, d) => (d.revenue > (best?.revenue || 0) ? d : best), null);
  const hour = new Date().getHours();
  const greeting = hour < 11 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';

  const kpis = [
    { label: 'Tổng doanh thu', note: 'không tính đơn hủy', value: formatVND(stats.revenue), tone: 'gold', jump: 'orders' },
    { label: 'Đơn chờ xác nhận', note: 'cần xử lý ngay', value: stats.pending_orders, tone: stats.pending_orders > 0 ? 'alert' : '', jump: 'orders' },
    { label: 'Tổng đơn đặt hoa', note: `${weekOrders} đơn trong 7 ngày`, value: stats.total_orders, jump: 'orders' },
    { label: 'Sản phẩm', note: `${stats.low_stock_count} sắp hết kho`, value: stats.total_products, tone: stats.low_stock_count > 0 ? 'warn' : '', jump: 'products' },
    { label: 'Thành viên', note: 'tài khoản đăng ký', value: stats.total_members, jump: 'members' },
    { label: 'Liên hệ mới', note: 'chưa phản hồi', value: stats.new_contacts, tone: stats.new_contacts > 0 ? 'alert' : '', jump: 'contacts' },
  ];

  return (
    <div className="adm-dash">
      <section className="adm-dash-hero">
        <div>
          <small>{new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}</small>
          <h2>{greeting}, chúc xưởng hoa một ngày đắt hàng</h2>
          <p>
            7 ngày qua: <b>{formatVND(weekRevenue)}</b> từ <b>{weekOrders}</b> đơn
            {bestDay && bestDay.revenue > 0 && <> · ngày cao nhất <b>{bestDay.date}</b></>}
          </p>
        </div>
        <div className="adm-dash-actions">
          <button type="button" className="adm-btn adm-btn--gold" onClick={() => onJumpModule('products')}>+ Thêm sản phẩm</button>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={() => onJumpModule('orders')}>Xem đơn hàng</button>
        </div>
      </section>

      <div className="adm-kpi-grid">
        {kpis.map((k) => (
          <button key={k.label} type="button" className={`adm-kpi ${k.tone ? `is-${k.tone}` : ''}`} onClick={() => onJumpModule(k.jump)}>
            <span>{k.label}</span>
            <strong>{k.value}</strong>
            <small>{k.note}</small>
          </button>
        ))}
      </div>

      <div className="adm-grid-dash">
        <div className="adm-card">
          <div className="adm-card-head">
            <h3>Doanh thu 7 ngày gần nhất</h3>
            <span className="adm-muted">{formatVND(weekRevenue)}</span>
          </div>
          <div className="adm-bars" role="img" aria-label={`Doanh thu 7 ngày: ${revenueByDay.map((d) => `${d.date} ${formatVND(d.revenue)}`).join(', ')}`}>
            {revenueByDay.map((d) => (
              <div key={d.date} className="adm-bar-col" tabIndex={0}>
                <div className="adm-bar-tip">
                  <b>{formatVND(d.revenue)}</b>
                  <span>{d.orders} đơn · {d.date}</span>
                </div>
                <div className="adm-bar-track">
                  <div className="adm-bar" style={{ height: `${Math.max(d.revenue > 0 ? 3 : 0, (d.revenue / maxDay) * 100)}%` }} />
                </div>
                <span className="adm-bar-label">{d.date}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="adm-card">
          <div className="adm-card-head">
            <h3>Bán chạy nhất</h3>
            <button type="button" className="adm-link-btn" onClick={() => onJumpModule('products')}>Tất cả sản phẩm →</button>
          </div>
          {topProducts.length === 0 ? (
            <p className="adm-muted">Chưa có dữ liệu bán hàng.</p>
          ) : (
            <ol className="adm-top-list">
              {topProducts.map((p, i) => (
                <li key={p.id}>
                  <span className="adm-top-rank">{i + 1}</span>
                  <img src={p.image} alt="" loading="lazy" decoding="async" />
                  <div>
                    <b>{p.name}</b>
                    <small>{formatVND(p.price)} · còn {p.stock} bó</small>
                  </div>
                  <strong>{p.sold_count}<small> đã bán</small></strong>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div className="adm-grid-2">
        <div className="adm-card">
          <div className="adm-card-head">
            <h3>Đơn hàng gần đây</h3>
            <button
              type="button"
              className="adm-btn adm-btn--outline adm-btn--sm"
              onClick={() => onJumpModule('orders')}
            >
              Quản lý tất cả đơn →
            </button>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td><b>{o.code}</b></td>
                    <td>{o.customer_name}<br /><small>{o.customer_phone}</small></td>
                    <td>{formatVND(o.total)}</td>
                    <td><span className={`adm-badge adm-badge--${o.status}`}>{o.status_label}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="adm-card">
          <div className="adm-card-head">
            <h3>Cảnh báo tồn kho thấp</h3>
            <button
              type="button"
              className="adm-btn adm-btn--gold adm-btn--sm"
              onClick={() => onJumpModule('stock')}
            >
              Nhập thêm hàng →
            </button>
          </div>
          {lowStock.length === 0 ? (
            <p style={{ color: 'var(--adm-muted)' }}>Tất cả sản phẩm đều còn tồn kho dồi dào.</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Tồn hiện tại</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStock.map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>
                        <span className="adm-badge adm-badge--off">Còn {p.stock} bó</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== 2. SITE CONFIGURATION ==================== */
export function SiteConfigModule({ onToast }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/api/admin/settings')
      .then((res) => setForm(res.settings || {}))
      .catch((err) => setError(err.message));
  }, []);

  if (!form) return <div className="adm-card">Đang tải cấu hình website...</div>;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await apiFetch('/api/admin/settings', {
        method: 'PUT',
        body: form,
      });
      setForm(res.settings);
      onToast(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Cấu hình thông tin Website (FUNC-ADM-CONFIG-01)</h2>
      </div>
      {error && <div className="adm-err">{error}</div>}

      <form className="adm-form" onSubmit={handleSave}>
        <div className="adm-grid-2">
          <label className="adm-field">
            <span>Tên Website *</span>
            <input
              type="text"
              required
              className="adm-input"
              value={form.site_name || ''}
              onChange={(e) => setForm({ ...form, site_name: e.target.value })}
            />
          </label>
          <label className="adm-field">
            <span>Khẩu hiệu (Tagline)</span>
            <input
              type="text"
              className="adm-input"
              value={form.tagline || ''}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </label>
        </div>

        <div className="adm-grid-2">
          <ImageUploadField
            label="Logo Website"
            value={form.logo}
            onChange={(v) => setForm({ ...form, logo: v })}
            onToast={onToast}
          />
          <ImageUploadField
            label="Favicon"
            value={form.favicon}
            onChange={(v) => setForm({ ...form, favicon: v })}
            onToast={onToast}
          />
        </div>

        <div className="adm-grid-3">
          <label className="adm-field">
            <span>Số điện thoại Hotline *</span>
            <input
              type="text"
              required
              className="adm-input"
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </label>
          <label className="adm-field">
            <span>Số Zalo nhận đơn</span>
            <input
              type="text"
              className="adm-input"
              value={form.zalo || ''}
              onChange={(e) => setForm({ ...form, zalo: e.target.value })}
            />
          </label>
          <label className="adm-field">
            <span>Email liên hệ</span>
            <input
              type="email"
              className="adm-input"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
        </div>

        <div className="adm-grid-2">
          <label className="adm-field">
            <span>Địa chỉ cửa hàng / xưởng hoa *</span>
            <input
              type="text"
              required
              className="adm-input"
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </label>
          <label className="adm-field">
            <span>Giờ mở cửa</span>
            <input
              type="text"
              className="adm-input"
              value={form.hours || ''}
              onChange={(e) => setForm({ ...form, hours: e.target.value })}
            />
          </label>
        </div>

        <div className="adm-grid-3">
          <label className="adm-field">
            <span>Facebook URL</span>
            <input
              type="text"
              className="adm-input"
              value={form.facebook_url || ''}
              onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
            />
          </label>
          <label className="adm-field">
            <span>Instagram URL</span>
            <input
              type="text"
              className="adm-input"
              value={form.instagram_url || ''}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
            />
          </label>
          <label className="adm-field">
            <span>TikTok URL</span>
            <input
              type="text"
              className="adm-input"
              value={form.tiktok_url || ''}
              onChange={(e) => setForm({ ...form, tiktok_url: e.target.value })}
            />
          </label>
        </div>

        <div className="adm-grid-2">
          <label className="adm-field">
            <span>Tiêu đề SEO mặc định</span>
            <input
              type="text"
              className="adm-input"
              value={form.seo_title || ''}
              onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
            />
          </label>
          <label className="adm-field">
            <span>Từ khóa SEO</span>
            <input
              type="text"
              className="adm-input"
              value={form.seo_keywords || ''}
              onChange={(e) => setForm({ ...form, seo_keywords: e.target.value })}
            />
          </label>
        </div>

        <label className="adm-field">
          <span>Mô tả SEO mặc định</span>
          <textarea
            rows={2}
            className="adm-textarea"
            value={form.seo_description || ''}
            onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
          />
        </label>

        <div>
          <button type="submit" className="adm-btn adm-btn--gold" disabled={saving}>
            {saving ? 'Đang lưu...' : 'Lưu cấu hình Website'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ==================== 3. CATEGORIES CRUD ==================== */
export function CategoriesModule({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [active, setActive] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, active, page: String(page) });
    apiFetch(`/api/admin/categories?${sp}`).then((res) => {
      setRows(res.data || []);
      setMeta(res.meta);
    });
  }, [q, active, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setErr('');
    setEditing({ name: '', slug: '', description: '', image: '/assets/img/b01-rose-peony.webp', featured: true, sort: 0, active: true });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const isEdit = Boolean(editing.id);
      const res = await apiFetch(isEdit ? `/api/admin/categories/${editing.id}` : '/api/admin/categories', {
        method: isEdit ? 'PUT' : 'POST',
        body: editing,
      });
      onToast(res.message);
      setEditing(null);
      load();
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xác nhận xóa danh mục "${row.name}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/categories/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (error) {
      onToast(error.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Danh mục sản phẩm</h2>
        <button type="button" className="adm-btn adm-btn--gold" onClick={openNew}>
          + Thêm danh mục
        </button>
      </div>

      <div className="adm-toolbar">
        <input
          type="search"
          className="adm-input"
          placeholder="Tìm theo tên hoặc slug danh mục..."
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
        />
        <select className="adm-select" value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
          <option value="all">Tất cả trạng thái</option>
          <option value="1">Đang hiển thị</option>
          <option value="0">Đang ẩn</option>
        </select>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Tên danh mục</th>
              <th>Slug</th>
              <th>Số SP</th>
              <th>Nổi bật</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.image && <img src={r.image} alt="" className="adm-thumb" loading="lazy" decoding="async" />}</td>
                <td><b>{r.name}</b></td>
                <td><code>{r.slug}</code></td>
                <td>{r.bouquets_count}</td>
                <td>{r.featured ? '★ Có' : '—'}</td>
                <td>
                  <span className={`adm-badge ${r.active ? 'adm-badge--ok' : 'adm-badge--off'}`}>
                    {r.active ? 'Hiển thị' : 'Đang ẩn'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => { setErr(''); setEditing({ ...r }); }}>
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
              <h3>{editing.id ? 'Cập nhật danh mục' : 'Thêm danh mục mới'}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setEditing(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}
            <form className="adm-form" onSubmit={handleSave}>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Tên danh mục *</span>
                  <input type="text" required className="adm-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Slug (để trống tự tạo)</span>
                  <input type="text" className="adm-input" value={editing.slug || ''} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
                </label>
              </div>
              <ImageUploadField label="Ảnh đại diện danh mục" value={editing.image} onChange={(v) => setEditing({ ...editing, image: v })} onToast={onToast} />
              <label className="adm-field">
                <span>Mô tả ngắn</span>
                <textarea rows={2} className="adm-textarea" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </label>
              <div className="adm-checks">
                <label>
                  <input type="checkbox" checked={Boolean(editing.featured)} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />
                  Hiển thị nổi bật trang chủ
                </label>
                <label>
                  <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                  Kích hoạt hiển thị
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setEditing(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold">Lưu danh mục</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 4. BRANDS CRUD ==================== */
export function BrandsModule({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [active, setActive] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, active, page: String(page) });
    apiFetch(`/api/admin/brands?${sp}`).then((res) => {
      setRows(res.data || []);
      setMeta(res.meta);
    });
  }, [q, active, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const isEdit = Boolean(editing.id);
      const res = await apiFetch(isEdit ? `/api/admin/brands/${editing.id}` : '/api/admin/brands', {
        method: isEdit ? 'PUT' : 'POST',
        body: editing,
      });
      onToast(res.message);
      setEditing(null);
      load();
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xác nhận xóa thương hiệu "${row.name}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/brands/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (error) {
      onToast(error.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Thương hiệu / Nguồn hoa</h2>
        <button
          type="button"
          className="adm-btn adm-btn--gold"
          onClick={() => { setErr(''); setEditing({ name: '', slug: '', origin: '', description: '', sort: 0, active: true }); }}
        >
          + Thêm thương hiệu
        </button>
      </div>

      <div className="adm-toolbar">
        <input
          type="search"
          className="adm-input"
          placeholder="Tìm theo tên thương hiệu hoặc xuất xứ..."
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
        />
        <select className="adm-select" value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
          <option value="all">Tất cả trạng thái</option>
          <option value="1">Đang hoạt động</option>
          <option value="0">Tạm ẩn</option>
        </select>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Tên thương hiệu / nông trại</th>
              <th>Xuất xứ</th>
              <th>Số sản phẩm</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><b>{r.name}</b></td>
                <td>{r.origin || '—'}</td>
                <td>{r.bouquets_count}</td>
                <td>
                  <span className={`adm-badge ${r.active ? 'adm-badge--ok' : 'adm-badge--off'}`}>
                    {r.active ? 'Hoạt động' : 'Tạm ẩn'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => { setErr(''); setEditing({ ...r }); }}>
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
              <h3>{editing.id ? 'Cập nhật thương hiệu' : 'Thêm thương hiệu mới'}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setEditing(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}
            <form className="adm-form" onSubmit={handleSave}>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Tên thương hiệu / vườn hoa *</span>
                  <input type="text" required className="adm-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Xuất xứ</span>
                  <input type="text" className="adm-input" placeholder="Lâm Đồng / Nhật Bản / Hà Lan..." value={editing.origin || ''} onChange={(e) => setEditing({ ...editing, origin: e.target.value })} />
                </label>
              </div>
              <label className="adm-field">
                <span>Mô tả</span>
                <textarea rows={2} className="adm-textarea" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </label>
              <div className="adm-checks">
                <label>
                  <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                  Kích hoạt hiển thị
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setEditing(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold">Lưu thương hiệu</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== 5. PRODUCTS CRUD ==================== */
export function ProductsModule({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [options, setOptions] = useState({ categories: [], brands: [], stems: [] });
  const [q, setQ] = useState('');
  const [catId, setCatId] = useState('all');
  const [brandId, setBrandId] = useState('all');
  const [active, setActive] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [err, setErr] = useState('');
  const stemsById = new Map((options.stems || []).map((s) => [s.id, s]));

  /**
   * Picking flowers keeps the price and the short summary in step with the composition,
   * until the admin types their own value into those fields.
   */
  const updateComposition = (rows) => {
    setEditing((prev) => {
      const next = { ...prev, stems: rows };
      if (!prev.priceTouched) next.price = compositionTotals(rows, stemsById).price || '';
      if (!prev.flowersTouched) next.flowers = compositionSummary(rows, stemsById);
      return next;
    });
  };

  const openEdit = (row) => {
    setErr('');
    const stems = (row.composition || []).map((c) => ({ id: c.id, qty: c.qty }));
    const total = (row.composition || []).reduce((sum, c) => sum + c.subtotal, 0);
    setEditing({
      ...row,
      sale_price: row.sale_price || '',
      stems,
      priceTouched: stems.length === 0 || Number(row.price) !== total,
      flowersTouched: stems.length === 0 || row.flowers !== compositionSummary(stems, stemsById),
    });
  };

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, category_id: catId, brand_id: brandId, active, page: String(page) });
    apiFetch(`/api/admin/products?${sp}`).then((res) => {
      setRows(res.data || []);
      setMeta(res.meta);
      if (res.options) setOptions(res.options);
    });
  }, [q, catId, brandId, active, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setErr('');
    setEditing({
      name: '',
      sku: '',
      category_id: options.categories[0]?.id || '',
      brand_id: options.brands[0]?.id || '',
      flowers: '',
      description: '',
      price: '',
      sale_price: '',
      stock: 15,
      image: '/assets/img/b01-rose-peony.webp',
      on_rack: false,
      is_new: true,
      active: true,
      stems: [],
      priceTouched: false,
      flowersTouched: false,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const isEdit = Boolean(editing.id);
      if (editing.stems.length === 0 && !String(editing.flowers || '').trim()) {
        setErr('Vui lòng chọn ít nhất một loại bông cho sản phẩm.');
        return;
      }
      const { priceTouched, flowersTouched, composition, ...fields } = editing;
      const payload = {
        ...fields,
        stems: editing.stems.map((r) => ({ id: Number(r.id), qty: Number(r.qty) })),
        category_id: Number(editing.category_id),
        brand_id: Number(editing.brand_id),
        price: Number(editing.price),
        sale_price: editing.sale_price ? Number(editing.sale_price) : null,
        stock: Number(editing.stock),
      };
      const res = await apiFetch(isEdit ? `/api/admin/products/${editing.id}` : '/api/admin/products', {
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
    if (!window.confirm(`Xác nhận xóa sản phẩm "${row.name}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/products/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (error) {
      onToast(error.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Sản phẩm hoa tươi</h2>
        <button type="button" className="adm-btn adm-btn--gold" onClick={openNew}>
          + Thêm sản phẩm mới
        </button>
      </div>

      <div className="adm-toolbar">
        <input
          type="search"
          className="adm-input"
          placeholder="Tìm theo tên bó hoa, SKU, thành phần hoa..."
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
        />
        <select className="adm-select" value={catId} onChange={(e) => { setCatId(e.target.value); setPage(1); }}>
          <option value="all">Mọi danh mục</option>
          {options.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="adm-select" value={brandId} onChange={(e) => { setBrandId(e.target.value); setPage(1); }}>
          <option value="all">Mọi thương hiệu</option>
          {options.brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select className="adm-select" value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
          <option value="all">Mọi trạng thái</option>
          <option value="1">Đang bán</option>
          <option value="0">Đang ẩn</option>
        </select>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Sản phẩm</th>
              <th>Danh mục / Nguồn</th>
              <th>Giá bán</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><img src={r.image_url || r.image} alt="" className="adm-thumb" loading="lazy" decoding="async" /></td>
                <td>
                  <b>{r.name}</b>
                  <br />
                  <small style={{ color: 'var(--adm-muted)' }}>{r.sku} · {r.flowers}</small>
                  <br />
                  <button type="button" className="adm-link-btn" onClick={() => setViewing(r)}>
                    {r.composition?.length
                      ? `Xem thành phần (${r.composition.reduce((sum, c) => sum + c.qty, 0)} bông)`
                      : 'Chưa có thành phần'}
                  </button>
                </td>
                <td>
                  {r.category_name || '—'}
                  <br />
                  <small style={{ color: 'var(--adm-muted)' }}>{r.brand_name || '—'}</small>
                </td>
                <td>
                  {r.sale_price ? (
                    <>
                      <b>{formatVND(r.sale_price)}</b>
                      <br />
                      <del style={{ fontSize: '0.75rem', color: 'var(--adm-muted)' }}>{formatVND(r.price)}</del>
                    </>
                  ) : (
                    <b>{formatVND(r.price)}</b>
                  )}
                </td>
                <td>
                  <span className={`adm-badge ${r.stock <= 5 ? 'adm-badge--warn' : 'adm-badge--ok'}`}>
                    {r.stock} bó
                  </span>
                </td>
                <td>
                  <span className={`adm-badge ${r.active ? 'adm-badge--ok' : 'adm-badge--off'}`}>
                    {r.active ? 'Đang bán' : 'Đang ẩn'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="adm-btn adm-btn--outline adm-btn--sm"
                      onClick={() => openEdit(r)}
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

      {viewing && (
        <div className="adm-modal-bg" onClick={() => setViewing(null)}>
          <div className="adm-modal" role="dialog" aria-label={`Thành phần ${viewing.name}`} onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <div className="adm-stem-cell">
                <img src={viewing.image_url || viewing.image} alt="" className="adm-thumb" loading="lazy" decoding="async" />
                <div>
                  <h3 style={{ margin: 0 }}>{viewing.name}</h3>
                  <small style={{ color: 'var(--adm-muted)' }}>Giá bán {formatVND(viewing.sale_price || viewing.price)}</small>
                </div>
              </div>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setViewing(null)}>✕</button>
            </div>
            <CompositionList composition={viewing.composition} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button type="button" className="adm-btn adm-btn--gold" onClick={() => { const row = viewing; setViewing(null); openEdit(row); }}>
                Sửa thành phần
              </button>
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div className="adm-modal-bg" onClick={() => setEditing(null)}>
          <div className="adm-modal adm-modal--wide" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>{editing.id ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setEditing(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}

            <form className="adm-form" onSubmit={handleSave}>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Tên tác phẩm hoa *</span>
                  <input type="text" required className="adm-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Mã SKU (để trống tự sinh)</span>
                  <input type="text" className="adm-input" value={editing.sku || ''} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} />
                </label>
              </div>

              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Danh mục *</span>
                  <select required className="adm-select" value={editing.category_id || ''} onChange={(e) => setEditing({ ...editing, category_id: e.target.value })}>
                    <option value="">-- Chọn danh mục --</option>
                    {options.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
                <label className="adm-field">
                  <span>Thương hiệu / Nguồn hoa *</span>
                  <select required className="adm-select" value={editing.brand_id || ''} onChange={(e) => setEditing({ ...editing, brand_id: e.target.value })}>
                    <option value="">-- Chọn thương hiệu --</option>
                    {options.brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </label>
              </div>

              <StemComposer stems={options.stems || []} rows={editing.stems} onChange={updateComposition} />

              <div className="adm-grid-3">
                <label className="adm-field">
                  <span>Giá gốc (VNĐ) *</span>
                  <input type="number" min={10000} step={1000} required className="adm-input" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value, priceTouched: true })} />
                  {editing.stems.length > 0 && (() => {
                    const flowerTotal = compositionTotals(editing.stems, stemsById).price;
                    return Number(editing.price) === flowerTotal ? (
                      <small className="adm-hint">Đang bằng tổng tiền bông</small>
                    ) : (
                      <small className="adm-hint">
                        Tổng tiền bông: {formatVND(flowerTotal)}{' '}
                        <button
                          type="button"
                          className="adm-link-btn"
                          onClick={() => setEditing({ ...editing, price: flowerTotal, priceTouched: false })}
                        >
                          Dùng giá này
                        </button>
                      </small>
                    );
                  })()}
                </label>
                <label className="adm-field">
                  <span>Giá khuyến mãi (VNĐ)</span>
                  <input type="number" min={0} step={1000} className="adm-input" placeholder="Để trống nếu không giảm" value={editing.sale_price} onChange={(e) => setEditing({ ...editing, sale_price: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Tồn kho hiện tại *</span>
                  <input type="number" min={0} required className="adm-input" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: e.target.value })} />
                </label>
              </div>

              <label className="adm-field">
                <span>Mô tả ngắn thành phần (tự điền từ bông đã chọn, có thể sửa)</span>
                <input type="text" maxLength={220} className="adm-input" placeholder="Ví dụ: 10 Hồng đỏ Ecuador, 5 Baby trắng" value={editing.flowers || ''} onChange={(e) => setEditing({ ...editing, flowers: e.target.value, flowersTouched: e.target.value.trim() !== '' })} />
              </label>

              <ImageUploadField label="Ảnh sản phẩm *" value={editing.image} onChange={(v) => setEditing({ ...editing, image: v })} onToast={onToast} />

              <label className="adm-field">
                <span>Mô tả chi tiết</span>
                <textarea rows={3} className="adm-textarea" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </label>

              <div className="adm-checks">
                <label>
                  <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                  Đang mở bán
                </label>
                <label>
                  <input type="checkbox" checked={Boolean(editing.is_new)} onChange={(e) => setEditing({ ...editing, is_new: e.target.checked })} />
                  Gắn nhãn Mới
                </label>
                <label>
                  <input type="checkbox" checked={Boolean(editing.on_rack)} onChange={(e) => setEditing({ ...editing, on_rack: e.target.checked })} />
                  Treo trên kệ 3D Trang chủ
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setEditing(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold">Lưu sản phẩm</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


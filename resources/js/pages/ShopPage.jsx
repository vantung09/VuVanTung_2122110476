import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { formatVND } from '../utils/format';

const PRICE_PRESETS = [
  { label: 'Mọi mức giá', min: '', max: '' },
  { label: 'Dưới 600.000₫', min: '', max: '600000' },
  { label: '600.000₫ – 1.200.000₫', min: '600000', max: '1200000' },
  { label: 'Trên 1.200.000₫', min: '1200000', max: '' },
];

export default function ShopPage({ searchQuery = '', onNavigate, onAddToCart }) {
  const parseParams = useCallback(() => {
    const sp = new URLSearchParams(searchQuery || window.location.search);
    return {
      q: sp.get('q') || '',
      category: sp.get('category') || '',
      brand: sp.get('brand') || '',
      min_price: sp.get('min_price') || '',
      max_price: sp.get('max_price') || '',
      sort: sp.get('sort') || 'newest',
      page: Number(sp.get('page') || 1),
    };
  }, [searchQuery]);

  const [filters, setFilters] = useState(parseParams);
  const [kwInput, setKwInput] = useState(() => parseParams().q);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [options, setOptions] = useState({ categories: [], brands: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const next = parseParams();
    setFilters(next);
    setKwInput(next.q);
  }, [parseParams]);

  const syncUrlAndFilters = (patch) => {
    const merged = { ...filters, ...patch };
    if (!('page' in patch)) merged.page = 1;
    const sp = new URLSearchParams();
    Object.entries(merged).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined && !(k === 'page' && Number(v) === 1) && !(k === 'sort' && v === 'newest')) {
        sp.set(k, String(v));
      }
    });
    const qs = sp.toString();
    onNavigate(qs ? `/cua-hang?${qs}` : '/cua-hang', { skipScroll: true });
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const sp = new URLSearchParams();
    if (filters.q) sp.set('q', filters.q);
    if (filters.category) sp.set('category', filters.category);
    if (filters.brand) sp.set('brand', filters.brand);
    if (filters.min_price) sp.set('min_price', filters.min_price);
    if (filters.max_price) sp.set('max_price', filters.max_price);
    if (filters.sort) sp.set('sort', filters.sort);
    sp.set('page', String(filters.page || 1));
    sp.set('per_page', '9');

    apiFetch(`/api/products?${sp.toString()}`)
      .then((res) => {
        if (cancelled) return;
        setProducts(res.data || []);
        setMeta(res.meta || { current_page: 1, last_page: 1, total: 0 });
        if (res.filters) setOptions(res.filters);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    syncUrlAndFilters({ q: kwInput.trim() });
  };

  const resetAll = () => {
    setKwInput('');
    onNavigate('/cua-hang', { skipScroll: true });
  };

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-breadcrumb">
          <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>Trang chủ</a>
          <span>/</span>
          <span>Cửa hàng hoa tươi</span>
        </div>

        <div className="ec-page-header">
          <div>
            <p className="eyebrow">Tùng Flower · Flower Atelier</p>
            <h1 className="h2">Cửa hàng <em>hoa tươi</em></h1>
          </div>
          <p className="ec-muted">
            Tìm thấy <b>{meta.total}</b> tác phẩm hoa thủ công sẵn sàng giao trong 2 giờ.
          </p>
        </div>

        {/* FILTER & SEARCH BAR */}
        <div className="ec-filter-panel">
          <form className="ec-search-row" onSubmit={handleSearchSubmit}>
            <input
              type="search"
              className="ec-input"
              placeholder="Tìm theo tên bó hoa, loài hoa (mẫu đơn, hồng Juliet, lan hồ điệp...) hoặc mã SKU"
              value={kwInput}
              onChange={(e) => setKwInput(e.target.value)}
            />
            <button type="submit" className="btn btn--gold">Tìm kiếm</button>
            {(filters.q || filters.category || filters.brand || filters.min_price || filters.max_price || filters.sort !== 'newest') && (
              <button type="button" className="btn btn--line-cream" onClick={resetAll}>
                Xóa bộ lọc
              </button>
            )}
          </form>

          <div className="ec-filter-controls">
            <label className="ec-field-inline">
              <span>Danh mục</span>
              <select
                value={filters.category}
                onChange={(e) => syncUrlAndFilters({ category: e.target.value })}
              >
                <option value="">Tất cả danh mục</option>
                {options.categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </label>

            <label className="ec-field-inline">
              <span>Nguồn hoa / Thương hiệu</span>
              <select
                value={filters.brand}
                onChange={(e) => syncUrlAndFilters({ brand: e.target.value })}
              >
                <option value="">Tất cả nguồn hoa</option>
                {options.brands.map((b) => (
                  <option key={b.id} value={b.slug}>
                    {b.name} {b.origin ? `(${b.origin})` : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="ec-field-inline">
              <span>Khoảng giá</span>
              <select
                value={`${filters.min_price}-${filters.max_price}`}
                onChange={(e) => {
                  const [min, max] = e.target.value.split('-');
                  syncUrlAndFilters({ min_price: min || '', max_price: max || '' });
                }}
              >
                {PRICE_PRESETS.map((pr) => (
                  <option key={pr.label} value={`${pr.min}-${pr.max}`}>
                    {pr.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="ec-field-inline">
              <span>Sắp xếp theo</span>
              <select
                value={filters.sort}
                onChange={(e) => syncUrlAndFilters({ sort: e.target.value })}
              >
                <option value="newest">Mới nhất</option>
                <option value="bestseller">Bán chạy nhất</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
              </select>
            </label>
          </div>
        </div>

        {/* PRODUCT GRID */}
        {loading ? (
          <div className="ec-empty">Đang tải danh sách tác phẩm hoa...</div>
        ) : products.length === 0 ? (
          <div className="ec-empty">
            <p>Không tìm thấy mẫu hoa nào phù hợp với điều kiện lọc hiện tại.</p>
            <button type="button" className="btn btn--gold" onClick={resetAll}>
              Xem lại tất cả mẫu hoa
            </button>
          </div>
        ) : (
          <>
            <div className="ec-prod-grid ec-prod-grid--shop">
              {products.map((p) => {
                const hasSale = p.sale_price && p.sale_price < p.price;
                const discountPct = hasSale
                  ? Math.round(((p.price - p.sale_price) / p.price) * 100)
                  : 0;
                const outOfStock = (p.stock ?? 0) <= 0;

                return (
                  <article key={p.id} className="ec-prod-card">
                    <a
                      href={`/san-pham/${p.slug}`}
                      className="ec-prod-media"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/san-pham/${p.slug}`);
                      }}
                    >
                      <img src={p.image} alt={p.name} loading="lazy" />
                      <div className="ec-badges">
                        {hasSale && <span className="ec-badge ec-badge--sale">-{discountPct}%</span>}
                        {p.is_new && <span className="ec-badge ec-badge--new">Mới</span>}
                        {outOfStock && <span className="ec-badge ec-badge--out">Hết hàng</span>}
                      </div>
                    </a>

                    <div className="ec-prod-body">
                      <div className="ec-prod-meta">
                        <span>{p.category?.name || 'Tùng Flower'}</span>
                        <span>{outOfStock ? 'Hết hàng' : `Kho: ${p.stock}`}</span>
                      </div>

                      <h3 className="ec-prod-title">
                        <a
                          href={`/san-pham/${p.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/san-pham/${p.slug}`);
                          }}
                        >
                          {p.name}
                        </a>
                      </h3>

                      <p className="ec-prod-flowers">{p.flowers}</p>
                      {p.brand && (
                        <p className="ec-prod-brand">
                          Nguồn hoa: {p.brand.name}
                        </p>
                      )}

                      <div className="ec-prod-foot">
                        <div className="ec-price-wrap">
                          <strong className="ec-price">{formatVND(p.effective_price)}</strong>
                          {hasSale && <del className="ec-price-old">{formatVND(p.price)}</del>}
                        </div>

                        <div className="ec-prod-btns">
                          <a
                            href={`/san-pham/${p.slug}`}
                            className="ec-btn-ghost"
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(`/san-pham/${p.slug}`);
                            }}
                          >
                            Chi tiết
                          </a>
                          <button
                            type="button"
                            className="ec-btn-cart"
                            disabled={outOfStock}
                            onClick={() => onAddToCart(p.id, 1)}
                          >
                            {outOfStock ? 'Hết hàng' : '+ Giỏ'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* PAGINATION */}
            {meta.last_page > 1 && (
              <nav className="ec-pagination" aria-label="Phân trang sản phẩm">
                <button
                  type="button"
                  disabled={meta.current_page <= 1}
                  onClick={() => syncUrlAndFilters({ page: meta.current_page - 1 })}
                >
                  ← Trước
                </button>
                {Array.from({ length: meta.last_page }, (_, idx) => idx + 1).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    className={pg === meta.current_page ? 'is-active' : ''}
                    onClick={() => syncUrlAndFilters({ page: pg })}
                  >
                    {pg}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={meta.current_page >= meta.last_page}
                  onClick={() => syncUrlAndFilters({ page: meta.current_page + 1 })}
                >
                  Sau →
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
}


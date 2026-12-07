import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { formatVND } from '../utils/format';

export default function ProductDetailPage({ slug, onNavigate, onAddToCart, onOpenQuickOrder }) {
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setQty(1);

    apiFetch(`/api/products/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (cancelled) return;
        setProduct(res.product);
        setRelated(res.related || []);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 404) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <section className="ec-page">
        <div className="ec-container">
          <div className="ec-empty">Đang tải thông tin tác phẩm hoa...</div>
        </div>
      </section>
    );
  }

  if (notFound || !product) {
    return (
      <section className="ec-page">
        <div className="ec-container">
          <div className="ec-empty">
            <p className="eyebrow">404 · Không tìm thấy sản phẩm</p>
            <h1 className="h2">Sản phẩm không tồn tại hoặc tạm ngừng kinh doanh</h1>
            <p className="ec-muted" style={{ margin: '1rem auto 1.8rem', maxWidth: 460 }}>
              Mẫu hoa bạn đang tìm kiếm có thể đã đổi đường dẫn hoặc đang tạm ẩn để chờ mùa hoa mới.
            </p>
            <button type="button" className="btn btn--gold" onClick={() => onNavigate('/cua-hang')}>
              Quay lại cửa hàng hoa
            </button>
          </div>
        </div>
      </section>
    );
  }

  const hasSale = product.sale_price && product.sale_price < product.price;
  const discountPct = hasSale
    ? Math.round(((product.price - product.sale_price) / product.price) * 100)
    : 0;
  const outOfStock = (product.stock ?? 0) <= 0;

  const handleBuyNow = async () => {
    const ok = await onAddToCart(product.id, qty);
    if (ok) onNavigate('/thanh-toan');
  };

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-breadcrumb">
          <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>Trang chủ</a>
          <span>/</span>
          <a href="/cua-hang" onClick={(e) => { e.preventDefault(); onNavigate('/cua-hang'); }}>Cửa hàng</a>
          {product.category && (
            <>
              <span>/</span>
              <a
                href={`/cua-hang?category=${product.category.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/cua-hang?category=${product.category.slug}`);
                }}
              >
                {product.category.name}
              </a>
            </>
          )}
          <span>/</span>
          <span>{product.name}</span>
        </div>

        <div className="ec-detail-layout">
          <div className="ec-detail-gallery">
            <div className="ec-detail-frame">
              <img src={product.image} alt={product.name} decoding="async" />
              {hasSale && <span className="ec-badge ec-badge--sale">Tiết kiệm {discountPct}%</span>}
            </div>
          </div>

          <div className="ec-detail-info">
            <div className="ec-detail-tags">
              {product.sku && <span className="ec-chip">SKU: {product.sku}</span>}
              {product.category && <span className="ec-chip">{product.category.name}</span>}
              {product.brand && (
                <span className="ec-chip">
                  {product.brand.name} {product.brand.origin ? `· ${product.brand.origin}` : ''}
                </span>
              )}
            </div>

            <h1 className="ec-detail-title">{product.name}</h1>
            <p className="ec-detail-flowers">Thành phần chính: {product.flowers}</p>

            {product.composition?.length > 0 && (
              <div className="ec-composition">
                <h3>
                  Bó hoa gồm {product.composition.reduce((sum, row) => sum + row.qty, 0)} bông
                </h3>
                <ul>
                  {product.composition.map((row) => (
                    <li key={row.name}>
                      {row.image && <img src={row.image} alt="" loading="lazy" />}
                      <span>{row.name}</span>
                      <b>× {row.qty}</b>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="ec-detail-pricebox">
              <strong className="ec-detail-price">{formatVND(product.effective_price)}</strong>
              {hasSale && <del className="ec-detail-old">{formatVND(product.price)}</del>}
              <span className={`ec-stock-pill ${outOfStock ? 'is-out' : 'is-in'}`}>
                {outOfStock ? 'Tạm hết hàng' : `Còn ${product.stock} bó tại xưởng`}
              </span>
            </div>

            <div className="ec-detail-desc">
              <h3>Mô tả tác phẩm</h3>
              <p>
                {product.description ||
                  `${product.name} được tuyển chọn từ cành hoa tươi cắt sáng sớm, xử lý ngậm nước lạnh chuyên sâu tại xưởng Tùng Flower và phối giấy lụa thủ công tinh tế.`}
              </p>
              <ul className="ec-perks">
                <li>✦ Tặng kèm thiệp viết tay nghệ thuật &amp; túi dưỡng hoa tươi lâu</li>
                <li>✦ Gửi ảnh chụp thực tế tại xưởng trước khi shipper xuất phát</li>
                <li>✦ Giao nhanh trong 2 giờ khắp nội thành Hà Nội</li>
              </ul>
            </div>

            {!outOfStock && (
              <div className="ec-detail-buy">
                <div className="ec-qty-box">
                  <button
                    type="button"
                    aria-label="Giảm số lượng"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    aria-label="Tăng số lượng"
                    onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn--gold"
                  onClick={() => onAddToCart(product.id, qty)}
                >
                  Thêm vào giỏ hàng
                </button>

                <button
                  type="button"
                  className="btn btn--line-cream"
                  onClick={handleBuyNow}
                >
                  Mua ngay
                </button>

                {onOpenQuickOrder && (
                  <button
                    type="button"
                    className="ec-btn-ghost"
                    onClick={() => onOpenQuickOrder(product)}
                  >
                    Chọn cỡ &amp; phụ kiện
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RELATED PRODUCTS */}
        {related.length > 0 && (
          <div className="ec-related">
            <div className="ec-head">
              <div>
                <p className="eyebrow">Gợi ý đồng điệu</p>
                <h2 className="h2">Sản phẩm <em>liên quan</em></h2>
              </div>
            </div>
            <div className="ec-prod-grid">
              {related.map((item) => (
                <article key={item.id} className="ec-prod-card">
                  <a
                    href={`/san-pham/${item.slug}`}
                    className="ec-prod-media"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/san-pham/${item.slug}`);
                    }}
                  >
                    <img src={item.image} alt={item.name} loading="lazy" />
                  </a>
                  <div className="ec-prod-body">
                    <h3 className="ec-prod-title">
                      <a
                        href={`/san-pham/${item.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/san-pham/${item.slug}`);
                        }}
                      >
                        {item.name}
                      </a>
                    </h3>
                    <p className="ec-prod-flowers">{item.flowers}</p>
                    <div className="ec-prod-foot">
                      <strong className="ec-price">{formatVND(item.effective_price)}</strong>
                      <button
                        type="button"
                        className="ec-btn-cart"
                        disabled={(item.stock ?? 0) <= 0}
                        onClick={() => onAddToCart(item.id, 1)}
                      >
                        {(item.stock ?? 0) <= 0 ? 'Hết hàng' : '+ Giỏ'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}


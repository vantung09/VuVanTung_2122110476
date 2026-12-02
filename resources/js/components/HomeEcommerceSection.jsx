import React, { useEffect, useState } from 'react';
import { formatVND } from '../utils/format';

export default function HomeEcommerceSection({ catalog, onNavigate, onAddToCart }) {
  const [bannerIdx, setBannerIdx] = useState(0);
  const [prodTab, setProdTab] = useState('new'); // 'new' | 'best'

  const banners = Array.isArray(catalog?.banners) ? catalog.banners : [];
  const categories = Array.isArray(catalog?.featured_categories) ? catalog.featured_categories : [];
  const newProducts = Array.isArray(catalog?.new_products) ? catalog.new_products : [];
  const bestSellers = Array.isArray(catalog?.best_sellers) ? catalog.best_sellers : [];
  const latestPosts = Array.isArray(catalog?.latest_posts) ? catalog.latest_posts : [];

  useEffect(() => {
    if (banners.length <= 1) return undefined;
    const timer = setInterval(() => {
      setBannerIdx((i) => (i + 1) % banners.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [banners.length]);

  const shownProducts = prodTab === 'new' ? newProducts : bestSellers;

  return (
    <div className="ec-home">
      {/* 1. PROMOTIONAL BANNER SLIDER */}
      {banners.length > 0 && (
        <section className="ec-section ec-banners" aria-label="Chương trình nổi bật">
          <div className="ec-container">
            <div className="ec-banner-card">
              {banners.map((b, idx) => (
                <div
                  key={b.id}
                  className={`ec-banner-slide ${idx === bannerIdx ? 'is-active' : ''}`}
                >
                  <div className="ec-banner-copy">
                    <p className="eyebrow">Ưu đãi &amp; Bộ sưu tập mùa mới</p>
                    <h2 className="ec-banner-title">{b.title}</h2>
                    {b.subtitle && <p className="ec-banner-sub">{b.subtitle}</p>}
                    <div className="ec-banner-actions">
                      <a
                        href={b.link_url || '/cua-hang'}
                        className="btn btn--gold"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(b.link_url || '/cua-hang');
                        }}
                      >
                        {b.button_text || 'Khám phá ngay'}
                      </a>
                      <span className="ec-promo-pill">
                        Mã ưu đãi: <b>CHAOHE10</b> · <b>TUNG100K</b>
                      </span>
                    </div>
                  </div>
                  <div className="ec-banner-media">
                    <img src={b.image} alt={b.title} loading="lazy" />
                  </div>
                </div>
              ))}

              {banners.length > 1 && (
                <div className="ec-banner-dots">
                  {banners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-label={`Chuyển đến banner ${idx + 1}`}
                      className={`ec-dot ${idx === bannerIdx ? 'is-active' : ''}`}
                      onClick={() => setBannerIdx(idx)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 2. FEATURED CATEGORIES */}
      {categories.length > 0 && (
        <section className="ec-section" id="categories">
          <div className="ec-container">
            <div className="ec-head">
              <div>
                <p className="eyebrow">Danh mục tuyển chọn</p>
                <h2 className="h2">
                  Khám phá <em>dáng hoa</em>
                </h2>
              </div>
              <a
                href="/cua-hang"
                className="ec-link-arrow"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/cua-hang');
                }}
              >
                Xem toàn bộ cửa hàng →
              </a>
            </div>

            <div className="ec-cat-grid">
              {categories.map((cat) => (
                <a
                  key={cat.id}
                  href={`/cua-hang?category=${cat.slug}`}
                  className="ec-cat-card"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/cua-hang?category=${cat.slug}`);
                  }}
                >
                  <div className="ec-cat-thumb">
                    <img src={cat.image} alt={cat.name} loading="lazy" />
                  </div>
                  <div className="ec-cat-body">
                    <h3>{cat.name}</h3>
                    <p>{cat.description}</p>
                    <span className="ec-cat-count">{cat.products_count} tác phẩm</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. NEW & BEST-SELLING PRODUCTS */}
      <section className="ec-section" id="featured-products">
        <div className="ec-container">
          <div className="ec-head">
            <div>
              <p className="eyebrow">Kệ hoa trực tuyến</p>
              <h2 className="h2">
                Tác phẩm <em>nổi bật</em>
              </h2>
            </div>

            <div className="ec-tabs">
              <button
                type="button"
                className={`ec-tab ${prodTab === 'new' ? 'is-active' : ''}`}
                onClick={() => setProdTab('new')}
              >
                Mẫu mới lên kệ
              </button>
              <button
                type="button"
                className={`ec-tab ${prodTab === 'best' ? 'is-active' : ''}`}
                onClick={() => setProdTab('best')}
              >
                Bán chạy nhất
              </button>
              <a
                href="/cua-hang"
                className="ec-tab ec-tab--ghost"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/cua-hang');
                }}
              >
                Bộ lọc nâng cao →
              </a>
            </div>
          </div>

          <div className="ec-prod-grid">
            {shownProducts.map((p) => {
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
                      {outOfStock && <span className="ec-badge ec-badge--out">Tạm hết</span>}
                    </div>
                  </a>

                  <div className="ec-prod-body">
                    <div className="ec-prod-meta">
                      <span>{p.category?.name || 'Bó hoa tươi'}</span>
                      <span>Đã bán {p.sold_count || 0}</span>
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

                    <div className="ec-prod-foot">
                      <div className="ec-price-wrap">
                        <strong className="ec-price">{formatVND(p.effective_price)}</strong>
                        {hasSale && <del className="ec-price-old">{formatVND(p.price)}</del>}
                      </div>

                      <div className="ec-prod-btns">
                        <button
                          type="button"
                          className="ec-btn-cart"
                          disabled={outOfStock}
                          onClick={() => onAddToCart(p.id, 1)}
                        >
                          {outOfStock ? 'Hết hàng' : '+ Thêm giỏ'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. LATEST BLOG POSTS */}
      {latestPosts.length > 0 && (
        <section className="ec-section ec-posts-home">
          <div className="ec-container">
            <div className="ec-head">
              <div>
                <p className="eyebrow">Tạp chí &amp; Cẩm nang hoa</p>
                <h2 className="h2">
                  Chuyện từ <em>xưởng hoa</em>
                </h2>
              </div>
              <a
                href="/bai-viet"
                className="ec-link-arrow"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/bai-viet');
                }}
              >
                Đọc tất cả bài viết →
              </a>
            </div>

            <div className="ec-post-grid">
              {latestPosts.map((post) => (
                <article key={post.id} className="ec-post-card">
                  <a
                    href={`/bai-viet/${post.slug}`}
                    className="ec-post-thumb"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/bai-viet/${post.slug}`);
                    }}
                  >
                    <img src={post.thumbnail} alt={post.title} loading="lazy" />
                  </a>
                  <div className="ec-post-body">
                    <div className="ec-post-meta">
                      <span>{post.category?.name || 'Cẩm nang'}</span>
                      <span>{post.created_at}</span>
                    </div>
                    <h3>
                      <a
                        href={`/bai-viet/${post.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/bai-viet/${post.slug}`);
                        }}
                      >
                        {post.title}
                      </a>
                    </h3>
                    <p>{post.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}


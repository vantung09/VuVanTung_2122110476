import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

export function BlogListPage({ searchQuery = '', onNavigate }) {
  const spInit = new URLSearchParams(searchQuery || window.location.search);
  const [topic, setTopic] = useState(spInit.get('category') || '');
  const [kw, setKw] = useState(spInit.get('q') || '');
  const [page, setPage] = useState(Number(spInit.get('page') || 1));
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const sp = new URLSearchParams();
    if (topic) sp.set('category', topic);
    if (kw) sp.set('q', kw);
    sp.set('page', String(page));

    apiFetch(`/api/posts?${sp.toString()}`)
      .then((res) => {
        if (cancelled) return;
        setPosts(res.data || []);
        setCategories(res.categories || []);
        setMeta(res.meta || { current_page: 1, last_page: 1, total: 0 });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [topic, kw, page]);

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-breadcrumb">
          <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>Trang chủ</a>
          <span>/</span>
          <span>Bài viết &amp; Cẩm nang hoa</span>
        </div>

        <div className="ec-page-header">
          <div>
            <p className="eyebrow">Tạp chí Tùng Flower</p>
            <h1 className="h2">Chuyện hoa &amp; <em>Cảm hứng sống</em></h1>
          </div>
        </div>

        <div className="ec-filter-panel">
          <div className="ec-tabs" style={{ marginBottom: '0.85rem' }}>
            <button
              type="button"
              className={`ec-tab ${topic === '' ? 'is-active' : ''}`}
              onClick={() => {
                setTopic('');
                setPage(1);
              }}
            >
              Tất cả chủ đề
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`ec-tab ${topic === c.slug ? 'is-active' : ''}`}
                onClick={() => {
                  setTopic(c.slug);
                  setPage(1);
                }}
              >
                {c.name}
              </button>
            ))}
          </div>

          <input
            type="search"
            className="ec-input"
            placeholder="Tìm kiếm bài viết chăm sóc hoa, ý nghĩa loài hoa..."
            value={kw}
            onChange={(e) => {
              setKw(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {loading ? (
          <div className="ec-empty">Đang tải bài viết...</div>
        ) : posts.length === 0 ? (
          <div className="ec-empty">Chưa có bài viết nào thuộc chủ đề này.</div>
        ) : (
          <>
            <div className="ec-post-grid ec-post-grid--page">
              {posts.map((post) => (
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
                      <span>{post.created_at} · {post.views} lượt đọc</span>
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

            {meta.last_page > 1 && (
              <nav className="ec-pagination">
                {Array.from({ length: meta.last_page }, (_, idx) => idx + 1).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    className={pg === meta.current_page ? 'is-active' : ''}
                    onClick={() => setPage(pg)}
                  >
                    {pg}
                  </button>
                ))}
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export function BlogDetailPage({ slug, onNavigate }) {
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    apiFetch(`/api/posts/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (cancelled) return;
        setPost(res.post);
        setRelated(res.related || []);
      })
      .catch((err) => {
        if (!cancelled && err.status === 404) setNotFound(true);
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
        <div className="ec-container"><div className="ec-empty">Đang tải bài viết...</div></div>
      </section>
    );
  }

  if (notFound || !post) {
    return <NotFoundView message="Bài viết không tồn tại hoặc đang tạm ẩn." onNavigate={onNavigate} />;
  }

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-breadcrumb">
          <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>Trang chủ</a>
          <span>/</span>
          <a href="/bai-viet" onClick={(e) => { e.preventDefault(); onNavigate('/bai-viet'); }}>Bài viết</a>
          <span>/</span>
          <span>{post.title}</span>
        </div>

        <article className="ec-article">
          {post.category && <p className="eyebrow">{post.category.name}</p>}
          <h1 className="ec-article-title">{post.title}</h1>
          <p className="ec-article-meta">
            Bởi <b>{post.author}</b> · Ngày đăng {post.created_at} · {post.views} lượt xem
          </p>

          <div className="ec-article-cover">
            <img src={post.thumbnail} alt={post.title} loading="lazy" decoding="async" />
          </div>

          {post.excerpt && <p className="ec-article-lead">{post.excerpt}</p>}

          <div
            className="ec-prose"
            dangerouslySetInnerHTML={{
              __html: post.content?.includes('<')
                ? post.content
                : (post.content || '')
                    .split('\n\n')
                    .map((p) => `<p>${p}</p>`)
                    .join(''),
            }}
          />
        </article>

        {related.length > 0 && (
          <div className="ec-related">
            <h2 className="h2" style={{ marginBottom: '1.5rem' }}>
              Bài viết <em>cùng chủ đề</em>
            </h2>
            <div className="ec-post-grid">
              {related.map((r) => (
                <article key={r.id} className="ec-post-card">
                  <a
                    href={`/bai-viet/${r.slug}`}
                    className="ec-post-thumb"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/bai-viet/${r.slug}`);
                    }}
                  >
                    <img src={r.thumbnail} alt={r.title} loading="lazy" />
                  </a>
                  <div className="ec-post-body">
                    <h3>
                      <a
                        href={`/bai-viet/${r.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/bai-viet/${r.slug}`);
                        }}
                      >
                        {r.title}
                      </a>
                    </h3>
                    <p>{r.excerpt}</p>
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

export function StaticPageView({ slug, onNavigate }) {
  const [page, setPage] = useState(null);
  const [allPages, setAllPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    Promise.all([
      apiFetch(`/api/pages/${encodeURIComponent(slug)}`),
      apiFetch('/api/pages').catch(() => ({ data: [] })),
    ])
      .then(([detailRes, listRes]) => {
        if (cancelled) return;
        setPage(detailRes.page);
        setAllPages(listRes.data || []);
      })
      .catch((err) => {
        if (!cancelled && err.status === 404) setNotFound(true);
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
        <div className="ec-container"><div className="ec-empty">Đang tải nội dung trang...</div></div>
      </section>
    );
  }

  if (notFound || !page) {
    return <NotFoundView message="Trang thông tin bạn tìm kiếm không tồn tại hoặc đang ẩn." onNavigate={onNavigate} />;
  }

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-breadcrumb">
          <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>Trang chủ</a>
          <span>/</span>
          <span>{page.title}</span>
        </div>

        {allPages.length > 1 && (
          <div className="ec-tabs" style={{ marginBottom: '1.8rem' }}>
            {allPages.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`ec-tab ${p.slug === page.slug ? 'is-active' : ''}`}
                onClick={() => onNavigate(`/trang/${p.slug}`)}
              >
                {p.title}
              </button>
            ))}
          </div>
        )}

        <article className="ec-article ec-card-panel">
          <p className="eyebrow">Thông tin &amp; Chính sách · Cập nhật {page.updated_at}</p>
          <h1 className="ec-article-title">{page.title}</h1>
          <div
            className="ec-prose"
            dangerouslySetInnerHTML={{
              __html: page.content?.includes('<')
                ? page.content
                : (page.content || '')
                    .split('\n\n')
                    .map((p) => `<p>${p}</p>`)
                    .join(''),
            }}
          />
        </article>
      </div>
    </section>
  );
}

export function ContactPage({ shop, user, onNavigate, onToast }) {
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    subject: '',
    message: '',
  });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiFetch('/api/contacts', {
        method: 'POST',
        body: form,
      });
      setSent(true);
      onToast(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-breadcrumb">
          <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('/'); }}>Trang chủ</a>
          <span>/</span>
          <span>Liên hệ xưởng hoa</span>
        </div>

        <div className="ec-page-header">
          <div>
            <p className="eyebrow">Kết nối cùng Tùng Flower</p>
            <h1 className="h2">Gửi lời nhắn tới <em>xưởng hoa</em></h1>
          </div>
        </div>

        <div className="ec-contact-grid">
          <div className="ec-card-panel">
            <h3>Thông tin cửa hàng</h3>
            <ul className="ec-info-list">
              <li>
                <span>Địa chỉ xưởng</span>
                <b>{shop.address}</b>
              </li>
              <li>
                <span>Hotline &amp; Zalo</span>
                <b>{shop.phone || '0904 888 686'}</b>
              </li>
              <li>
                <span>Email CSKH</span>
                <b>{shop.email || 'hello@tungflower.vn'}</b>
              </li>
              <li>
                <span>Giờ mở cửa</span>
                <b>{shop.hours}</b>
              </li>
            </ul>
            <p className="ec-muted" style={{ marginTop: '1.2rem' }}>
              Đặt hoa sự kiện doanh nghiệp, hoa cưới cầm tay hoặc cần tư vấn thiết kế riêng — đội ngũ florist của chúng tôi luôn sẵn sàng hỗ trợ trong vòng 15 phút.
            </p>
          </div>

          <div className="ec-card-panel">
            {sent ? (
              <div className="ec-empty" style={{ padding: '2rem 1rem' }}>
                <p className="eyebrow">Đã tiếp nhận liên hệ</p>
                <h3>Cảm ơn bạn đã nhắn gửi!</h3>
                <p className="ec-muted" style={{ marginBottom: '1.4rem' }}>
                  Yêu cầu của bạn đã được lưu vào hệ thống chăm sóc khách hàng của Tùng Flower. Chúng tôi sẽ liên hệ lại sớm nhất.
                </p>
                <button
                  type="button"
                  className="btn btn--gold"
                  onClick={() => {
                    setSent(false);
                    setForm({ ...form, subject: '', message: '' });
                  }}
                >
                  Gửi thêm tin nhắn khác
                </button>
              </div>
            ) : (
              <form className="ec-form" onSubmit={handleSubmit}>
                <h3>Biểu mẫu gửi liên hệ</h3>
                {error && <div className="ec-err-banner">{error}</div>}

                <div className="ec-form-row">
                  <label className="ec-field">
                    <span>Họ và tên *</span>
                    <input
                      type="text"
                      required
                      className="ec-input"
                      placeholder="Họ tên của bạn"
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

                <div className="ec-form-row">
                  <label className="ec-field">
                    <span>Email phản hồi</span>
                    <input
                      type="email"
                      className="ec-input"
                      placeholder="ban@email.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </label>
                  <label className="ec-field">
                    <span>Chủ đề liên hệ *</span>
                    <input
                      type="text"
                      required
                      className="ec-input"
                      placeholder="Tư vấn hoa sinh nhật / Đặt hoa sự kiện..."
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    />
                  </label>
                </div>

                <label className="ec-field">
                  <span>Nội dung chi tiết (tối thiểu 10 ký tự) *</span>
                  <textarea
                    rows={4}
                    required
                    minLength={10}
                    className="ec-input"
                    placeholder="Chia sẻ yêu cầu của bạn cùng ngân sách hoặc tông màu mong muốn..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </label>

                <button type="submit" className="btn btn--gold" disabled={busy}>
                  {busy ? 'Đang gửi liên hệ...' : 'Gửi liên hệ'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function NotFoundView({ message, onNavigate }) {
  return (
    <section className="ec-page">
      <div className="ec-container">
        <div className="ec-empty">
          <p className="eyebrow">404 · Không tìm thấy trang</p>
          <h1 className="h2">Trang bạn truy cập không tồn tại</h1>
          <p className="ec-muted" style={{ margin: '0.8rem auto 1.6rem', maxWidth: 460 }}>
            {message || 'Đường dẫn này không tồn tại hoặc nội dung hiện đang tạm ẩn.'}
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--gold" onClick={() => onNavigate('/')}>
              Về trang chủ
            </button>
            <button type="button" className="btn btn--line-cream" onClick={() => onNavigate('/cua-hang')}>
              Đến cửa hàng hoa
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}


import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { AdminPagination, ImageUploadField } from './CatalogModules';

/* ==================== POST CATEGORIES & POSTS ==================== */
export function PostsAndTopicsModule({ onToast }) {
  const [subTab, setSubTab] = useState('posts'); // 'posts' | 'topics'
  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button
          type="button"
          className={`adm-btn ${subTab === 'posts' ? 'adm-btn--gold' : 'adm-btn--outline'}`}
          onClick={() => setSubTab('posts')}
        >
          Bài viết Blog
        </button>
        <button
          type="button"
          className={`adm-btn ${subTab === 'topics' ? 'adm-btn--gold' : 'adm-btn--outline'}`}
          onClick={() => setSubTab('topics')}
        >
          Chủ đề bài viết
        </button>
      </div>
      {subTab === 'posts' ? <PostsCrud onToast={onToast} /> : <PostTopicsCrud onToast={onToast} />}
    </div>
  );
}

function PostTopicsCrud({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [active, setActive] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, active, page: String(page) });
    apiFetch(`/api/admin/post-categories?${sp}`).then((res) => {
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
      const res = await apiFetch(isEdit ? `/api/admin/post-categories/${editing.id}` : '/api/admin/post-categories', {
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
    if (!window.confirm(`Xóa chủ đề "${row.name}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/post-categories/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (error) {
      onToast(error.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Chủ đề bài viết</h2>
        <button type="button" className="adm-btn adm-btn--gold" onClick={() => { setErr(''); setEditing({ name: '', slug: '', description: '', sort: 0, active: true }); }}>
          + Thêm chủ đề
        </button>
      </div>
      <div className="adm-toolbar">
        <input type="search" className="adm-input" placeholder="Tìm chủ đề..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select className="adm-select" value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
          <option value="all">Mọi trạng thái</option>
          <option value="1">Hiển thị</option>
          <option value="0">Đang ẩn</option>
        </select>
      </div>
      <table className="adm-table">
        <thead>
          <tr>
            <th>Tên chủ đề</th>
            <th>Slug</th>
            <th>Số bài viết</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td><b>{r.name}</b></td>
              <td><code>{r.slug}</code></td>
              <td>{r.posts_count}</td>
              <td><span className={`adm-badge ${r.active ? 'adm-badge--ok' : 'adm-badge--off'}`}>{r.active ? 'Hiển thị' : 'Ẩn'}</span></td>
              <td>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => { setErr(''); setEditing({ ...r }); }}>Sửa</button>
                  <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => handleDelete(r)}>Xóa</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <AdminPagination meta={meta} onPage={setPage} />

      {editing && (
        <div className="adm-modal-bg" onClick={() => setEditing(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>{editing.id ? 'Sửa chủ đề' : 'Thêm chủ đề bài viết'}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setEditing(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}
            <form className="adm-form" onSubmit={handleSave}>
              <label className="adm-field">
                <span>Tên chủ đề *</span>
                <input type="text" required className="adm-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </label>
              <label className="adm-field">
                <span>Mô tả</span>
                <textarea rows={2} className="adm-textarea" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </label>
              <div className="adm-checks">
                <label>
                  <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                  Hiển thị công khai
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setEditing(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold">Lưu chủ đề</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function PostsCrud({ onToast }) {
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [catId, setCatId] = useState('all');
  const [active, setActive] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, post_category_id: catId, active, page: String(page) });
    apiFetch(`/api/admin/posts?${sp}`).then((res) => {
      setRows(res.data || []);
      setCategories(res.categories || []);
      setMeta(res.meta);
    });
  }, [q, catId, active, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const isEdit = Boolean(editing.id);
      const res = await apiFetch(isEdit ? `/api/admin/posts/${editing.id}` : '/api/admin/posts', {
        method: isEdit ? 'PUT' : 'POST',
        body: { ...editing, post_category_id: Number(editing.post_category_id) },
      });
      onToast(res.message);
      setEditing(null);
      load();
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xóa bài viết "${row.title}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/posts/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (error) {
      onToast(error.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Bài viết</h2>
        <button
          type="button"
          className="adm-btn adm-btn--gold"
          onClick={() => {
            setErr('');
            setEditing({
              post_category_id: categories[0]?.id || '',
              title: '',
              excerpt: '',
              content: '',
              thumbnail: '/assets/img/p01-market.webp',
              author: 'Nghệ nhân Tùng Flower',
              active: true,
            });
          }}
        >
          + Đăng bài viết mới
        </button>
      </div>

      <div className="adm-toolbar">
        <input type="search" className="adm-input" placeholder="Tìm tiêu đề hoặc tóm tắt..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select className="adm-select" value={catId} onChange={(e) => { setCatId(e.target.value); setPage(1); }}>
          <option value="all">Mọi chủ đề</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="adm-select" value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
          <option value="all">Mọi trạng thái</option>
          <option value="1">Hiển thị</option>
          <option value="0">Đang ẩn</option>
        </select>
      </div>

      <table className="adm-table">
        <thead>
          <tr>
            <th>Ảnh</th>
            <th>Tiêu đề</th>
            <th>Chủ đề</th>
            <th>Lượt xem</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.thumbnail && <img src={r.thumbnail} alt="" className="adm-thumb" loading="lazy" decoding="async" />}</td>
              <td><b>{r.title}</b><br /><small>{r.author}</small></td>
              <td>{r.category?.name || '—'}</td>
              <td>{r.views}</td>
              <td><span className={`adm-badge ${r.active ? 'adm-badge--ok' : 'adm-badge--off'}`}>{r.active ? 'Hiển thị' : 'Ẩn'}</span></td>
              <td>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => { setErr(''); setEditing({ ...r }); }}>Sửa</button>
                  <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => handleDelete(r)}>Xóa</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <AdminPagination meta={meta} onPage={setPage} />

      {editing && (
        <div className="adm-modal-bg" onClick={() => setEditing(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>{editing.id ? 'Cập nhật bài viết' : 'Đăng bài viết mới'}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setEditing(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}
            <form className="adm-form" onSubmit={handleSave}>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Tiêu đề bài viết *</span>
                  <input type="text" required className="adm-input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Chủ đề *</span>
                  <select required className="adm-select" value={editing.post_category_id} onChange={(e) => setEditing({ ...editing, post_category_id: e.target.value })}>
                    <option value="">-- Chọn chủ đề --</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
              </div>
              <ImageUploadField label="Ảnh đại diện bài viết" value={editing.thumbnail} onChange={(v) => setEditing({ ...editing, thumbnail: v })} onToast={onToast} />
              <label className="adm-field">
                <span>Tóm tắt ngắn</span>
                <textarea rows={2} className="adm-textarea" value={editing.excerpt || ''} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} />
              </label>
              <label className="adm-field">
                <span>Nội dung bài viết *</span>
                <textarea rows={5} required className="adm-textarea" value={editing.content || ''} onChange={(e) => setEditing({ ...editing, content: e.target.value })} />
              </label>
              <div className="adm-checks">
                <label>
                  <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                  Xuất bản hiển thị
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setEditing(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold">Lưu bài viết</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== PAGES, MENUS & BANNERS ==================== */
export function CmsElementsModule({ onToast }) {
  const [subTab, setSubTab] = useState('banners'); // 'banners' | 'menus' | 'pages'
  return (
    <div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`adm-btn ${subTab === 'banners' ? 'adm-btn--gold' : 'adm-btn--outline'}`}
          onClick={() => setSubTab('banners')}
        >
          Banner quảng bá
        </button>
        <button
          type="button"
          className={`adm-btn ${subTab === 'menus' ? 'adm-btn--gold' : 'adm-btn--outline'}`}
          onClick={() => setSubTab('menus')}
        >
          Menu điều hướng
        </button>
        <button
          type="button"
          className={`adm-btn ${subTab === 'pages' ? 'adm-btn--gold' : 'adm-btn--outline'}`}
          onClick={() => setSubTab('pages')}
        >
          Trang đơn (Giới thiệu, Chính sách)
        </button>
      </div>
      {subTab === 'banners' && <BannersCrud onToast={onToast} />}
      {subTab === 'menus' && <MenusCrud onToast={onToast} />}
      {subTab === 'pages' && <PagesCrud onToast={onToast} />}
    </div>
  );
}

function BannersCrud({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [active, setActive] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, active, page: String(page) });
    apiFetch(`/api/admin/banners?${sp}`).then((res) => {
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
      const res = await apiFetch(isEdit ? `/api/admin/banners/${editing.id}` : '/api/admin/banners', {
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
    if (!window.confirm(`Xóa banner "${row.title}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/banners/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (error) {
      onToast(error.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Banner trang chủ</h2>
        <button
          type="button"
          className="adm-btn adm-btn--gold"
          onClick={() => { setErr(''); setEditing({ title: '', subtitle: '', image: '/assets/img/b01-rose-peony.webp', link_url: '/cua-hang', button_text: 'Khám phá ngay', sort: 0, active: true }); }}
        >
          + Thêm Banner
        </button>
      </div>
      <div className="adm-toolbar">
        <input type="search" className="adm-input" placeholder="Tìm tiêu đề banner..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select className="adm-select" value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
          <option value="all">Mọi trạng thái</option>
          <option value="1">Hiển thị</option>
          <option value="0">Ẩn</option>
        </select>
      </div>
      <table className="adm-table">
        <thead>
          <tr>
            <th>Hình</th>
            <th>Tiêu đề &amp; Phụ đề</th>
            <th>Liên kết</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td><img src={r.image} alt="" className="adm-thumb" loading="lazy" decoding="async" /></td>
              <td><b>{r.title}</b><br /><small>{r.subtitle}</small></td>
              <td><code>{r.link_url}</code></td>
              <td><span className={`adm-badge ${r.active ? 'adm-badge--ok' : 'adm-badge--off'}`}>{r.active ? 'Hiển thị' : 'Ẩn'}</span></td>
              <td>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => { setErr(''); setEditing({ ...r }); }}>Sửa</button>
                  <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => handleDelete(r)}>Xóa</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <AdminPagination meta={meta} onPage={setPage} />

      {editing && (
        <div className="adm-modal-bg" onClick={() => setEditing(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>{editing.id ? 'Cập nhật Banner' : 'Thêm Banner mới'}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setEditing(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}
            <form className="adm-form" onSubmit={handleSave}>
              <label className="adm-field">
                <span>Tiêu đề Banner *</span>
                <input type="text" required className="adm-input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </label>
              <label className="adm-field">
                <span>Mô tả phụ</span>
                <input type="text" className="adm-input" value={editing.subtitle || ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
              </label>
              <ImageUploadField label="Ảnh Banner *" value={editing.image} onChange={(v) => setEditing({ ...editing, image: v })} onToast={onToast} />
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Đường dẫn khi bấm</span>
                  <input type="text" className="adm-input" value={editing.link_url || ''} onChange={(e) => setEditing({ ...editing, link_url: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Nhãn nút CTA</span>
                  <input type="text" className="adm-input" value={editing.button_text || ''} onChange={(e) => setEditing({ ...editing, button_text: e.target.value })} />
                </label>
              </div>
              <div className="adm-checks">
                <label>
                  <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                  Hiển thị trên trang chủ
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setEditing(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold">Lưu Banner</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function MenusCrud({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [position, setPosition] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, position, page: String(page) });
    apiFetch(`/api/admin/menus?${sp}`).then((res) => {
      setRows(res.data || []);
      setMeta(res.meta);
    });
  }, [q, position, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const isEdit = Boolean(editing.id);
      const res = await apiFetch(isEdit ? `/api/admin/menus/${editing.id}` : '/api/admin/menus', {
        method: isEdit ? 'PUT' : 'POST',
        body: { ...editing, sort: Number(editing.sort || 0) },
      });
      onToast(res.message);
      setEditing(null);
      load();
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Xóa mục menu "${row.name}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/menus/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (error) {
      onToast(error.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Menu điều hướng</h2>
        <button type="button" className="adm-btn adm-btn--gold" onClick={() => { setErr(''); setEditing({ name: '', url: '/cua-hang', position: 'header', target: '_self', sort: 0, active: true }); }}>
          + Thêm mục Menu
        </button>
      </div>
      <div className="adm-toolbar">
        <input type="search" className="adm-input" placeholder="Tìm tên hoặc URL menu..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select className="adm-select" value={position} onChange={(e) => { setPosition(e.target.value); setPage(1); }}>
          <option value="all">Mọi vị trí</option>
          <option value="header">Menu Đầu trang (Header)</option>
          <option value="footer">Menu Chân trang (Footer)</option>
        </select>
      </div>
      <table className="adm-table">
        <thead>
          <tr>
            <th>Tên hiển thị</th>
            <th>Đường dẫn URL</th>
            <th>Vị trí</th>
            <th>Thứ tự</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td><b>{r.name}</b></td>
              <td><code>{r.url}</code></td>
              <td>{r.position === 'header' ? 'Header' : 'Footer'}</td>
              <td>{r.sort}</td>
              <td><span className={`adm-badge ${r.active ? 'adm-badge--ok' : 'adm-badge--off'}`}>{r.active ? 'Hiển thị' : 'Ẩn'}</span></td>
              <td>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => { setErr(''); setEditing({ ...r }); }}>Sửa</button>
                  <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => handleDelete(r)}>Xóa</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <AdminPagination meta={meta} onPage={setPage} />

      {editing && (
        <div className="adm-modal-bg" onClick={() => setEditing(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>{editing.id ? 'Cập nhật mục Menu' : 'Thêm mục Menu'}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setEditing(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}
            <form className="adm-form" onSubmit={handleSave}>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Tên hiển thị *</span>
                  <input type="text" required className="adm-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Đường dẫn URL *</span>
                  <input type="text" required className="adm-input" value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} />
                </label>
              </div>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Vị trí</span>
                  <select className="adm-select" value={editing.position} onChange={(e) => setEditing({ ...editing, position: e.target.value })}>
                    <option value="header">Header</option>
                    <option value="footer">Footer</option>
                  </select>
                </label>
                <label className="adm-field">
                  <span>Thứ tự sắp xếp</span>
                  <input type="number" min={0} className="adm-input" value={editing.sort} onChange={(e) => setEditing({ ...editing, sort: e.target.value })} />
                </label>
              </div>
              <div className="adm-checks">
                <label>
                  <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                  Hiển thị menu
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setEditing(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold">Lưu Menu</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function PagesCrud({ onToast }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [active, setActive] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    const sp = new URLSearchParams({ q, active, page: String(page) });
    apiFetch(`/api/admin/pages?${sp}`).then((res) => {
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
      const res = await apiFetch(isEdit ? `/api/admin/pages/${editing.id}` : '/api/admin/pages', {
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
    if (!window.confirm(`Xóa trang đơn "${row.title}"?`)) return;
    try {
      const res = await apiFetch(`/api/admin/pages/${row.id}`, { method: 'DELETE' });
      onToast(res.message);
      load();
    } catch (error) {
      onToast(error.message);
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2>Quản lý Trang đơn</h2>
        <button type="button" className="adm-btn adm-btn--gold" onClick={() => { setErr(''); setEditing({ title: '', slug: '', content: '', sort: 0, active: true }); }}>
          + Tạo trang đơn mới
        </button>
      </div>
      <div className="adm-toolbar">
        <input type="search" className="adm-input" placeholder="Tìm tiêu đề trang..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select className="adm-select" value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}>
          <option value="all">Mọi trạng thái</option>
          <option value="1">Hiển thị</option>
          <option value="0">Ẩn</option>
        </select>
      </div>
      <table className="adm-table">
        <thead>
          <tr>
            <th>Tiêu đề trang</th>
            <th>Đường dẫn</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td><b>{r.title}</b></td>
              <td><code>/trang/{r.slug}</code></td>
              <td><span className={`adm-badge ${r.active ? 'adm-badge--ok' : 'adm-badge--off'}`}>{r.active ? 'Hiển thị' : 'Ẩn'}</span></td>
              <td>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => { setErr(''); setEditing({ ...r }); }}>Sửa</button>
                  <button type="button" className="adm-btn adm-btn--danger adm-btn--sm" onClick={() => handleDelete(r)}>Xóa</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <AdminPagination meta={meta} onPage={setPage} />

      {editing && (
        <div className="adm-modal-bg" onClick={() => setEditing(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-card-head">
              <h3>{editing.id ? 'Cập nhật trang đơn' : 'Tạo trang đơn mới'}</h3>
              <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setEditing(null)}>✕</button>
            </div>
            {err && <div className="adm-err">{err}</div>}
            <form className="adm-form" onSubmit={handleSave}>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Tiêu đề trang *</span>
                  <input type="text" required className="adm-input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                </label>
                <label className="adm-field">
                  <span>Slug (để trống tự tạo)</span>
                  <input type="text" className="adm-input" value={editing.slug || ''} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
                </label>
              </div>
              <label className="adm-field">
                <span>Nội dung trang *</span>
                <textarea rows={6} required className="adm-textarea" value={editing.content || ''} onChange={(e) => setEditing({ ...editing, content: e.target.value })} />
              </label>
              <div className="adm-checks">
                <label>
                  <input type="checkbox" checked={Boolean(editing.active)} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} />
                  Hiển thị công khai
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button type="button" className="adm-btn adm-btn--outline" onClick={() => setEditing(null)}>Hủy</button>
                <button type="submit" className="adm-btn adm-btn--gold">Lưu trang đơn</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


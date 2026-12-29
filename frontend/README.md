# Tùng Flower — Frontend Next.js (Buổi 1)

Giao diện cửa hàng và trang quản trị viết bằng **Next.js 16 (App Router) + Tailwind CSS 4**, theo 3 video
"Next.js – Buổi 1". Buổi 1 dùng **dữ liệu mẫu** (`src/data/mock.js`), chưa gọi API.
Tên trường trong dữ liệu mẫu giữ đúng như bảng CSDL / API Laravel `/api/v1`, nên Buổi 2 chỉ cần thay chỗ lấy dữ liệu.

## Chạy

```bash
cd frontend
npm install
npm run dev
```

Mở http://localhost:3000 (cửa hàng) và http://localhost:3000/admin (quản trị).
Trong VS Code: **Terminal › Run Task › "Next.js: frontend (localhost:3000)"**.

Kiểm tra trước khi nộp: `npm run lint` và `npm run build` (in ra danh sách route).

> create-next-app 16.5 bật sẵn `cacheComponents: true`, làm `npm run build` báo lỗi ở `/checkout/success`.
> `next.config.mjs` đã đổi thành `cacheComponents: false` và bỏ `partialPrefetching`.

## Cấu trúc thư mục

```
src/
├─ app/
│  ├─ layout.jsx            Layout gốc: <html>, <body>, font Be Vietnam Pro, title template
│  ├─ not-found.jsx         Trang 404
│  ├─ globals.css           Tailwind 4 (@theme màu brand) + lớp .input .btn .btn-outline
│  ├─ (shop)/               Route group: các trang khách hàng, có Header/Footer, không hiện trên URL
│  │  ├─ page.jsx           /                  Trang chủ: banner, danh mục, bán chạy, mới về
│  │  ├─ products/          /products          Lọc ?q= &category= &brand= &price= &sale=1 &sort= + phân trang
│  │  │  └─ [slug]/         /products/<slug>   Chi tiết + sản phẩm liên quan
│  │  ├─ cart/  checkout/  checkout/success/
│  │  ├─ login/  register/  forgot-password/  reset-password/
│  │  ├─ account/           Hồ sơ, đổi mật khẩu, orders/, orders/[code] (hủy đơn chờ xác nhận)
│  │  ├─ posts/  posts/[slug]/  pages/[slug]/  contact/
│  └─ admin/                /admin/...  (Sidebar + Topbar, trừ /admin/login)
│     ├─ page.jsx           Tổng quan: doanh thu, đơn chờ, đơn gần đây
│     ├─ products/  products/create/  products/[id]/edit/
│     ├─ categories/  brands/      Form + bảng cùng trang, ?edit=<id>
│     ├─ orders/  orders/[id]/     Lọc trạng thái, đổi trạng thái theo thứ tự
│     ├─ users/  users/[id]/  promotions/  stock/
│     ├─ post-categories/  posts/  pages/  menus/  banners/  contacts/  settings/
├─ components/
│  ├─ ui/       Dùng chung: Pagination, DemoForm, Field, StatusBadge
│  ├─ shop/     Header, SearchBox, Footer, ProductThumb, ProductCard, ProductGrid, FilterSidebar, PostCard
│  └─ admin/    AdminShell, Sidebar, Topbar, PageHeader, StatCard, Table, SearchForm, ProductForm
├─ data/mock.js  Dữ liệu mẫu + hàm tìm nhanh (getProductBySlug, getCartLines, getOrderItems...)
└─ lib/          format.js (tiền, ngày), paginate.js ({ data, meta } như API Laravel), products.js (lọc), posts.js (bài đã đăng)
```

## Khác so với đồ án mẫu

- Sản phẩm là các bó hoa (bảng `bouquets`), "thương hiệu" là **nguồn hoa** (`brands`), ảnh lấy từ `public/assets/img`.
- Trạng thái đơn là chuỗi giống Laravel (`pending`, `confirmed`, `shipping`, `completed`, `cancelled`) thay vì số 0–4.
- Tiệm giao hoa miễn phí nội thành nên phí giao là 0.
- Các form (đăng nhập, đặt hàng, thêm/sửa...) dùng `DemoForm`: chỉ hiện "Đã ghi nhận", Buổi 2 mới gọi API.

# Tùng Flower · Flower Atelier

Website tiệm hoa tươi cao cấp **Tùng Flower** xây dựng trên nền tảng **Laravel 13 (PHP 8.3) + React 19 + Three.js + GSAP ScrollTrigger + Lenis**.

## Tính năng nổi bật

- **Giá treo hoa 3D (`Three.js` WebGL):** Trình diễn 10 bó hoa chủ đạo trên thanh treo đồng 3D, uốn cánh theo gió khi rê chuột và chuyển bó mượt theo thao tác cuộn.
- **Chọn hoa theo dịp (`GSAP ScrollTrigger`):** Chuyển màu nền/chữ và vòng tròn đồng tâm SVG theo 6 dịp (*Sinh nhật, Kỷ niệm, Tri ân 20/11, Cưới, Khai trương, Chia buồn*).
- **Xưởng tự bó hoa tương tác (`Interactive Bouquet Builder`):** Phối từng cành từ 14 loại hoa/lá, chọn 3 loại giấy gói 2 lớp (*Kraft mộc, Lụa kem, Ca cao*), thắt nơ lụa kèm hiệu ứng cánh hoa rơi và tính giá thời gian thực.
- **Lịch hoa Hà Nội & Xưởng hoa sợi chỉ vàng SVG:** Cuộn ngang 6 mùa hoa Hà Nội và đường chỉ vàng dẫn hạt ngọc sáng qua 4 công đoạn sơ chế – bó hoa.
- **Order Drawer & Backend Laravel thực tế:** Ngăn kéo đặt hoa kèm thiệp viết tay trực tiếp (`Dancing Script`), tự tính lại tổng tiền phía server (`POST /api/orders`), lưu SQLite/MySQL và xuất mã đơn `TFxxxxxx` gửi Zalo.
- **Chế độ Tự chạy (`Autoplay Tour`):** Tự động dẫn dắt khách dạo quanh toàn bộ tiệm chỉ với 1 cú nhấp.

---

## Hướng dẫn cài đặt & chạy trên máy cá nhân (Windows / macOS / Linux)

### Yêu cầu
- **PHP >= 8.3** (bật extension `openssl`, `curl`, `pdo_sqlite` hoặc `pdo_mysql`, `mbstring`, `xml`, `fileinfo`, `zip`)
- **Composer >= 2.x**
- **Node.js >= 20** & **npm** *(chỉ bắt buộc khi bạn muốn chỉnh sửa giao diện React; bản build sẵn đã có trong `public/build`)*

### Các bước chạy nhanh

```bash
# 1. Cài đặt thư viện PHP Laravel
composer install

# 2. Tạo file cấu hình môi trường & khóa ứng dụng
cp .env.example .env
php artisan key:generate

# 3. Khởi tạo cơ sở dữ liệu SQLite và nạp sẵn dữ liệu mẫu Tùng Flower
touch database/database.sqlite
php artisan migrate --seed

# 4. Chạy server (giao diện React đã được build sẵn trong public/build)
php artisan serve
```

Mở trình duyệt tại địa chỉ hiển thị trên terminal (mặc định `http://127.0.0.1:8000`).

### Khi cần chỉnh sửa giao diện React / CSS

```bash
npm install
npm run dev      # Chạy Vite HMR song song với php artisan serve
# Hoặc đóng gói bản production:
npm run build
```

### Tùy chỉnh thông tin tiệm
Mở file `.env` hoặc `config/shop.php` để đổi tên tiệm, địa chỉ, khung giờ mở cửa và số điện thoại / Zalo nhận đơn:

```env
SHOP_NAME="Tùng Flower"
SHOP_ADDRESS="Phố Phan Đình Phùng, Ba Đình, Hà Nội"
SHOP_PHONE=0900000000
SHOP_ZALO=0900000000
```

## REST API v1 & ứng dụng di động

- **REST API v1** (`/api/v1`, xác thực Bearer token bằng Laravel Sanctum): xem [`docs/API_V1.md`](docs/API_V1.md).
- **App React Native (Expo)** gọi API này để hiển thị sản phẩm, đặt hàng và theo dõi đơn: xem [`mobile/README.md`](mobile/README.md).
- **Chạy app trên web trong VS Code:** lần đầu chạy task *Cài đặt lần đầu*, sau đó nhấn `Ctrl+Shift+B`, rồi mở `http://localhost:8081` bằng `Simple Browser: Show` (chi tiết trong [`mobile/README.md`](mobile/README.md#chạy-trên-web-trong-vs-code-nhanh-nhất)).
- **Frontend Next.js (Buổi 1):** giao diện cửa hàng và trang quản trị với dữ liệu mẫu trong thư mục [`frontend/`](frontend/README.md): `cd frontend && npm install && npm run dev` rồi mở `http://localhost:3000` và `http://localhost:3000/admin`.

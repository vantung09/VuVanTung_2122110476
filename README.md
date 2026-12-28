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
- **Node.js 20.19+ hoặc 22.12+** & **npm** (bắt buộc để build giao diện React, vì `public/build` không được đưa lên Git)

### Các bước chạy nhanh

```bash
# 1. Cài đặt thư viện PHP Laravel
composer install

# 2. Tạo file cấu hình môi trường & khóa ứng dụng
php -r "file_exists('.env') || copy('.env.example', '.env');"
php artisan key:generate

# 3. Khởi tạo cơ sở dữ liệu SQLite và nạp sẵn dữ liệu mẫu Tùng Flower
php -r "touch('database/database.sqlite');"
php artisan migrate --seed

# 4. Cài thư viện và build giao diện React (bỏ qua bước này web sẽ báo lỗi 500)
npm ci --ignore-scripts
npm run build

# 5. Chạy server
php artisan serve
```

Mở trình duyệt tại địa chỉ hiển thị trên terminal (mặc định `http://127.0.0.1:8000`).

### Gửi mã OTP qua Gmail (không bắt buộc)
Mặc định email không được gửi đi mà chỉ ghi vào `storage/logs/laravel.log`. Để gửi thật, tạo [Mật khẩu ứng dụng Google](https://myaccount.google.com/apppasswords) rồi sửa các dòng sau trong `.env`:

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=ten@gmail.com
MAIL_PASSWORD="mật khẩu ứng dụng 16 ký tự"
MAIL_FROM_ADDRESS=ten@gmail.com
```

Sau đó chạy `php artisan config:clear`. Không đưa file `.env` lên Git.

### Lỗi thường gặp khi chạy trên máy mới

| Lỗi | Cách xử lý |
|---|---|
| `Vite manifest not found` (lỗi 500) | Chạy `npm ci --ignore-scripts` rồi `npm run build` |
| `could not find driver` | Bật `pdo_sqlite` và `sqlite3` trong `php.ini` |
| `No application encryption key has been specified` | Chạy `php artisan key:generate` |
| Cổng 8000 đang được dùng | Chạy `php artisan serve --port=8001` |
| Lỗi thiếu class hoặc thiếu bảng sau khi `git pull` | Chạy `composer install`, `php artisan migrate`, `npm ci --ignore-scripts` và `npm run build` |

Tài khoản và đơn hàng đã tạo nằm trong `database/database.sqlite`, file này không có trên Git. Muốn mang dữ liệu sang máy khác thì chép file này theo.

### Khi cần chỉnh sửa giao diện React / CSS

```bash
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

# Tùng Flower — Ứng dụng React Native (Expo)

App bán hoa gọi REST API v1 của backend Laravel (xem [`docs/API_V1.md`](../docs/API_V1.md)).

## Tính năng

- **Cửa hàng:** danh sách sản phẩm từ API, lọc theo danh mục, tìm kiếm, sắp xếp, kéo để tải lại, cuộn vô hạn.
- **Chi tiết sản phẩm:** giá / giá khuyến mãi, tồn kho, thành phần bó hoa, sản phẩm liên quan.
- **Giỏ hàng** lưu trên máy (AsyncStorage).
- **Đặt hàng:** thông tin người nhận, ngày & khung giờ giao, thanh toán, mã khuyến mãi.
- **Tài khoản:** đăng ký, đăng nhập (token lưu trên máy), sửa hồ sơ, đăng xuất.
- **Đơn hàng:** lịch sử đơn, chi tiết, lịch sử trạng thái, hủy đơn khi còn "Chờ xác nhận".

## Chạy trên web trong VS Code (nhanh nhất)

Repo có sẵn cấu hình VS Code trong `.vscode/`. Cần cài trước: **PHP 8.3+**, **Composer**, **Node.js 20+**.

1. Mở **thư mục gốc của repo** trong VS Code (không phải thư mục `mobile/`).
2. **Lần đầu:** `Ctrl+Shift+P` → `Tasks: Run Task` → **Cài đặt lần đầu**: cài thư viện PHP và Node, tạo `.env` và database SQLite, nạp dữ liệu mẫu.
3. **Chạy app:** nhấn `Ctrl+Shift+B` (task **▶ Chạy app (web)**). Backend Laravel (cổng 8000) và Expo web (cổng 8081) chạy song song trong 2 terminal.
4. **Xem app ngay trong VS Code:** `Ctrl+Shift+P` → `Simple Browser: Show` → nhập `http://localhost:8081`.
   Hoặc nhấn **F5** (cấu hình "Mở app web (Chrome)" / "(Edge)") để vừa chạy vừa mở trình duyệt, có thể đặt breakpoint trong `mobile/src`.

Mẹo:
- Sửa code trong `mobile/src` thì trang tự tải lại.
- Muốn dữ liệu mẫu về như ban đầu: `Tasks: Run Task` → **Seed lại dữ liệu mẫu**.
- Dừng app: bấm biểu tượng thùng rác trên 2 terminal, hoặc `Tasks: Terminate Task`.
- Nếu cổng 8000 hoặc 8081 đang bị chiếm, tắt chương trình đang dùng cổng đó, hoặc đổi cổng trong `.vscode/tasks.json`
  (đổi cổng 8000 thì sửa luôn `EXPO_PUBLIC_API_URL` trong file đó).

## Chạy trên điện thoại / emulator

1. Chạy backend (từ thư mục gốc repo):

   ```bash
   php artisan migrate --seed
   ```

   ```bash
   php artisan serve --host=0.0.0.0 --port=8000
   ```

2. Cài và chạy app:

   ```bash
   cd mobile && npm install
   ```

   ```bash
   npx expo start
   ```

   Quét mã QR bằng **Expo Go** trên điện thoại, hoặc nhấn `a` (Android emulator), `i` (iOS simulator), `w` (trình duyệt).

## Địa chỉ API

Mặc định app gọi `http://10.0.2.2:8000/api/v1` trên Android emulator và `http://localhost:8000/api/v1` trên iOS simulator / web.
Với **điện thoại thật**, tạo file `mobile/.env` chứa IP LAN của máy chạy Laravel (điện thoại và máy cùng mạng Wi-Fi):

```
EXPO_PUBLIC_API_URL=http://192.168.1.10:8000/api/v1
```

Sau khi sửa `.env`, khởi động lại `npx expo start`. Địa chỉ đang dùng hiển thị ở tab **Tài khoản** khi chưa đăng nhập.

Tài khoản mẫu (sau khi seed): `khachhang@tungflower.vn` / `Member@123`. Mã khuyến mãi mẫu: `CHAOHE10`, `TUNG100K`.

## Cấu trúc

```
mobile/
├── App.js                  # Điều hướng: tab Cửa hàng / Giỏ hàng / Đơn hàng / Tài khoản + stack
└── src/
    ├── config.js           # API_URL
    ├── api/client.js       # fetch wrapper: Bearer token, lỗi 422
    ├── api/endpoints.js    # Hàm gọi từng endpoint
    ├── context/            # AuthContext (token), CartContext (giỏ hàng)
    ├── components/         # Nút, ô nhập, thẻ sản phẩm…
    ├── screens/            # Các màn hình
    └── utils/format.js     # Định dạng tiền ₫, ngày
```

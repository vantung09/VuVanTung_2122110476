# Tùng Flower REST API v1

API REST không trạng thái (stateless) cho ứng dụng di động React Native trong thư mục [`mobile/`](../mobile).

- **Base URL:** `http://<host>:8000/api/v1`
- **Định dạng:** JSON. Luôn gửi header `Accept: application/json`.
- **Xác thực:** Bearer token (Laravel Sanctum). Lấy token khi đăng ký / đăng nhập, rồi gửi
  `Authorization: Bearer <token>` cho các endpoint 🔒.
- **Giỏ hàng** lưu trên thiết bị; khi đặt hàng, server tự tính lại giá, kiểm tra tồn kho và mã khuyến mãi.
- **Ảnh** luôn là URL tuyệt đối.
- **Giới hạn:** 120 request/phút/IP; đăng nhập & đăng ký 10 request/phút.

## Mã trạng thái HTTP

| Mã | Ý nghĩa |
|---|---|
| 200 / 201 | Thành công / Đã tạo |
| 401 | Thiếu hoặc sai token |
| 403 | Tài khoản bị khóa, hoặc không phải admin khi thêm/sửa/xóa |
| 404 | Không tìm thấy (hoặc đang ẩn) |
| 422 | Dữ liệu không hợp lệ: `{ "message": "...", "errors": { "field": ["..."] } }` |
| 429 | Gửi quá nhiều request |

## Endpoint

| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | `/categories`, `/categories/{id}`, `/categories/slug/{slug}` | | Danh mục (xem mục CRUD bên dưới) |
| GET | `/brands`, `/brands/{id}`, `/brands/slug/{slug}` | | Thương hiệu / nguồn hoa |
| GET | `/products`, `/products/{id}`, `/products/slug/{slug}` | | Sản phẩm; chi tiết kèm `related` |
| POST / PUT / PATCH / DELETE | `/categories`, `/brands`, `/products` | 🔒 quản trị | Thêm / sửa / xóa (xem mục CRUD) |
| GET | `/posts` | | Danh sách bài viết (`?q=`, `?page=`) |
| GET | `/posts/{slug}` | | Chi tiết bài viết (có `content`) |
| POST | `/auth/register` | | Đăng ký, trả về token |
| POST | `/auth/login` | | Đăng nhập, trả về token |
| GET | `/me` (hoặc `/auth/me`) | 🔒 | Thông tin tài khoản |
| POST | `/auth/logout` | 🔒 | Thu hồi token hiện tại |
| PUT / PATCH | `/me` | 🔒 | Sửa họ tên, SĐT, địa chỉ |
| POST | `/auth/password/otp` | 🔒 | Đổi mật khẩu, bước 1: gửi OTP về email |
| PUT | `/auth/password` | 🔒 | Đổi mật khẩu, bước 2: nhập OTP và mật khẩu mới |
| POST | `/promotions/check` | | Kiểm tra mã khuyến mãi |
| POST | `/orders` | tùy chọn | Đặt hàng (khách vãng lai hoặc thành viên), tối đa 10 đơn/phút mỗi IP |
| GET | `/orders/lookup?order_code=&phone=` | | Khách tra cứu đơn, phải đúng cả mã đơn và SĐT |
| GET | `/orders` | 🔒 thành viên | Đơn hàng của tôi, phân trang |
| GET | `/orders/{code}` | 🔒 thành viên | Chi tiết đơn + lịch sử trạng thái |
| POST / PATCH | `/orders/{code}/cancel` | 🔒 thành viên | Hủy đơn đang "Chờ xác nhận" (hoàn kho, hoàn lượt mã) |
| GET | `/orders/{code}/invoice` | 🔒 thành viên | Tải hóa đơn PDF |
| POST | `/admin/login` | | Đăng nhập quản trị, trả token `admin-token` |
| GET | `/admin/me` | 🔒 quản trị | Thông tin tài khoản quản trị |
| POST | `/admin/logout` | 🔒 quản trị | Thu hồi token |
| POST | `/admin/register` | 🔒 admin | Tạo tài khoản admin / editor / sale |
| GET / POST / PUT / PATCH / DELETE | `/admin/categories`, `/admin/categories/{id}` | 🔒 quản trị | CRUD danh mục, giống `/categories` nhưng xem cũng cần token |
| GET | `/admin/categories/trashed` | 🔒 quản trị | Danh mục đã xóa mềm |
| PATCH | `/admin/categories/{id}/restore` | 🔒 quản trị | Khôi phục danh mục đã xóa mềm |
| DELETE | `/admin/categories/{id}/force` | 🔒 quản trị | Xóa vĩnh viễn, chỉ với danh mục đã xóa mềm |
| GET | `/admin/orders?keyword=&status=` | 🔒 quản trị | Danh sách đơn, tìm theo mã, tên, SĐT, email |
| GET | `/admin/orders/{id}` | 🔒 quản trị | Chi tiết đơn, lịch sử ghi tên người thao tác |
| PATCH | `/admin/orders/{id}/status` | 🔒 quản trị | Đổi trạng thái theo đúng thứ tự |
| PATCH | `/admin/orders/{id}/cancel` | 🔒 quản trị | Hủy đơn, bắt buộc `note` (lý do) |
| GET | `/admin/orders/{id}/invoice` | 🔒 quản trị | Tải hóa đơn PDF |

🔒 quản trị = token của tài khoản có vai trò `admin`, `editor` hoặc `sale`. Token thành viên gọi API quản trị nhận **403**;
token quản trị gọi "đơn hàng của tôi" cũng nhận **403**; không gửi token nhận **401**.

## CRUD 3 bảng: categories, brands, products

Mỗi bảng có đủ 5 hành động REST (`Route::apiResource`), kiểm tra dữ liệu bằng **Form Request**
(`app/Http/Requests/Api/V1/Store*Request.php`, `Update*Request.php`), trả JSON qua **API Resource**.
Bảng sản phẩm trong database là `bouquets` (model `Bouquet`), API đặt tên là `/products`.

| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/{bảng}` | Danh sách, phân trang (`page`, `per_page`), tìm kiếm `search` | công khai |
| GET | `/{bảng}/{id}` | Chi tiết theo id | công khai |
| GET | `/{bảng}/slug/{slug}` | Chi tiết theo slug | công khai |
| POST | `/{bảng}` | Thêm mới → **201** | 🔒 admin |
| PUT / PATCH | `/{bảng}/{id}` | Sửa (chỉ trường được gửi lên mới bị đổi) | 🔒 admin |
| DELETE | `/{bảng}/{id}` | Xóa | 🔒 admin |

`{bảng}` = `categories` | `brands` | `products`.

- Khách chỉ thấy bản ghi đang bật (`active = true`); admin gửi kèm token thì thấy cả bản ghi đang ẩn và lọc được bằng `?active=0|1` (với danh mục: cả editor và sale).
- Xóa **danh mục** là xóa mềm (cột `deleted_at`): khôi phục được qua `/admin/categories/{id}/restore`. Danh mục đã xóa mềm vẫn giữ `slug`, muốn dùng lại slug đó thì khôi phục hoặc xóa vĩnh viễn. Thương hiệu và sản phẩm vẫn xóa hẳn.
- `slug` không bắt buộc khi thêm mới: bỏ trống thì tự tạo từ `name` (trùng thì thêm `-2`, `-3`…). `sku` của sản phẩm bỏ trống thì tự sinh `TF-XXXXXX`.
- Không xóa được danh mục / thương hiệu còn sản phẩm, và sản phẩm đã có trong đơn hàng hoặc phiếu kho (trả **422**); hãy sửa `active = false` để ẩn.
- Sai dữ liệu trả **422** với thông báo tiếng Việt theo từng trường; không tìm thấy id trả **404**.
- Tài khoản admin mẫu: `admin@tungflower.vn` / `Admin@123`.

Lọc sản phẩm: `search` (hoặc `q`), `category_id` (hoặc `category` = id/slug), `brand_id` (hoặc `brand`), `min_price`, `max_price`,
`sort` = `newest` | `bestseller` | `price_asc` | `price_desc`.

### Các trường

**categories**: `name`* (≤100), `slug`, `description`, `image` (đường dẫn `/…` hoặc `http(s)://…`), `featured` (bool), `sort` (0–999), `active` (bool).

**brands**: `name`* (≤100), `slug`, `origin`, `description`, `logo`, `sort`, `active`.

**products**: `category_id`*, `brand_id`*, `name`* (≤140), `slug`, `sku`, `flowers`* (thành phần hoa, ≤220), `description`,
`price`* (số nguyên, 10.000–100.000.000 đ), `sale_price` (< `price`), `stock`* (≥ 0), `image`*, `is_new`, `on_rack`, `active`.

(\* = bắt buộc khi thêm mới; khi sửa chỉ gửi các trường cần đổi.)

### Ví dụ

```json
// POST /api/v1/products   (Authorization: Bearer <token admin>)
{
  "category_id": 1,
  "brand_id": 1,
  "name": "Bó Hồng Đỏ 20 Bông",
  "flowers": "Hồng đỏ Đà Lạt · Baby trắng",
  "price": 650000,
  "sale_price": 590000,
  "stock": 15,
  "image": "/assets/img/b08-red-rose.webp"
}
// 201
{ "data": { "id": 20, "slug": "bo-hong-do-20-bong", "sku": "TF-8KQ2ZD", "effective_price": 590000, … },
  "message": "Đã thêm sản phẩm \"Bó Hồng Đỏ 20 Bông\"." }
```

```json
// PATCH /api/v1/products/20
{ "sale_price": 990000 }
// 422
{ "message": "Giá khuyến mãi phải nhỏ hơn giá gốc.", "errors": { "sale_price": ["Giá khuyến mãi phải nhỏ hơn giá gốc."] } }
```

### Test bằng Postman

1. Chạy server: `php artisan serve`.
2. Trong Postman: **Import** → chọn file [`docs/postman/TungFlower_API_v1_CRUD.postman_collection.json`](postman/TungFlower_API_v1_CRUD.postman_collection.json).
3. Chạy **0. Đăng nhập → Đăng nhập admin** trước: token tự lưu vào biến `{{token}}`.
4. Mở từng thư mục (Danh mục, Thương hiệu, Sản phẩm) và chạy lần lượt: Danh sách → Thêm mới → Chi tiết → Sửa (PUT) → Sửa một phần (PATCH) → Thêm mới bị lỗi validate → Xóa.
   Id của bản ghi vừa thêm được tự lưu, nên các request sau dùng luôn. Có thể bấm **Run collection** để chạy hết một lượt.
5. Server chạy ở địa chỉ khác thì sửa biến `base_url` của collection.

### GET `/products`

Tham số (tất cả không bắt buộc): `q`, `category` (id hoặc slug), `brand` (id hoặc slug),
`min_price`, `max_price`, `sort` = `newest` | `bestseller` | `price_asc` | `price_desc`, `page`, `per_page` (1–50, mặc định 12).

```json
{
  "data": [
    {
      "id": 19, "slug": "o07-peach", "sku": "TF-D4CA3E", "name": "Đào Tết",
      "flowers": "Cành đào Nhật Tân · Bình gốm", "description": "…",
      "price": 1800000, "sale_price": 1650000, "effective_price": 1650000, "on_sale": true,
      "stock": 14, "in_stock": true, "sold_count": 33, "is_new": false,
      "image": "http://localhost:8000/assets/img/o07-peach.webp?v=…",
      "category": { "id": 5, "name": "Hoa mùa Hà Nội", "slug": "hoa-theo-mua-ha-noi" },
      "brand": { "id": 5, "name": "Vườn hoa Quảng An · Nhật Tân", "origin": "Hà Nội" }
    }
  ],
  "links": { "first": "…", "last": "…", "prev": null, "next": "…" },
  "meta": { "current_page": 1, "from": 1, "last_page": 2, "per_page": 12, "to": 12, "total": 19, "path": "…", "links": [ … ] }
}
```

`GET /products/{id}` trả về `{ "data": { …, "composition": [{ "name", "qty", "image" }] }, "related": [ … ] }`.

### POST `/auth/login`

```json
// request
{ "email": "khachhang@tungflower.vn", "password": "Member@123", "device_name": "iphone" }
// response 200
{ "token": "1|abc…", "token_type": "Bearer",
  "data": { "id": 2, "name": "Nguyễn Minh Anh", "email": "…", "phone": "…", "address": "…", "role": "member" } }
```

`POST /auth/register` nhận `name, email, phone, address?, password, password_confirmation, device_name?` và trả về giống trên (201).

### POST `/promotions/check`

```json
{ "code": "CHAOHE10", "subtotal": 1200000 }
// 200
{ "data": { "code": "CHAOHE10", "name": "…", "discount_amount": 120000, "final_total": 1080000 } }
```

### POST `/orders`

```json
{
  "items": [{ "product_id": 19, "quantity": 2 }],
  "customer_name": "Nguyễn Văn A",
  "customer_phone": "0901234567",
  "customer_email": "a@example.com",
  "address": "12 Phan Đình Phùng, Ba Đình, Hà Nội",
  "payment_method": "cod",
  "delivery_day": 1,
  "delivery_slot": "10:00 – 12:00",
  "card_message": "Chúc mừng sinh nhật!",
  "note": "Gọi trước khi giao",
  "promo_code": "CHAOHE10"
}
```

`payment_method`: `cod` | `bank_transfer` | `momo` | `vnpay`. `delivery_day`: số ngày kể từ hôm nay (0–14).
Nếu gửi kèm token, đơn được gắn vào tài khoản. Trả về 201:

```json
{
  "data": {
    "id": 12, "code": "TFU1IYB5", "title": "Đào Tết",
    "status": "pending", "status_label": "Chờ xác nhận", "can_cancel": true,
    "subtotal": 3300000, "discount_amount": 0, "promo_code": null, "total": 3300000,
    "payment_method": "cod", "customer_name": "…", "customer_phone": "…", "address": "…",
    "delivery_date": "2026-12-12", "delivery_slot": "10:00 – 12:00",
    "items": [{ "id": 20, "product_id": 19, "name": "Đào Tết", "image": "http://…",
                "unit_price": 1650000, "quantity": 2, "line_total": 3300000 }],
    "histories": [{ "status": "pending", "label": "Chờ xác nhận", "note": "…", "created_at": "…" }],
    "created_at": "2026-12-11T01:33:00+07:00"
  },
  "message": "Đặt hàng thành công!"
}
```

Lỗi hết hàng / ngừng bán trả 422 với `errors.cart`; mã khuyến mãi sai trả 422 với `errors.promo_code`.

## Bảo vệ CRUD, đặt hàng, đơn hàng quản trị và hóa đơn PDF

Theo các bài **User P3 · Quản trị · Bảo vệ CRUD**, **P4 · Đặt hàng** và **P4 · Hóa đơn, quản trị, PDF**.

### Đăng nhập quản trị (bảo vệ CRUD)

```http
POST /api/v1/admin/login
{"email": "admin@tungflower.vn", "password": "Admin@123"}
```

Trả `token` (tên `admin-token`) và ghi thời điểm đăng nhập vào cột `last_login` (có trong `GET /admin/me`). Gửi `Authorization: Bearer <token>` cho mọi API quản trị, kể cả thêm/sửa/xóa
danh mục, thương hiệu, sản phẩm. Route `login` nằm **ngoài** nhóm middleware; `me`, `logout`, `register` nằm **trong**.
API quản trị mới chỉ cần đặt vào nhóm `['auth:sanctum', EnsureActiveToken::class, 'role:admin,editor,sale']`
trong `routes/api.php` là tự động được bảo vệ. Tài khoản bị khóa thì token cũ cũng bị chặn ở mọi request (403).

`POST /admin/register` dùng `AdminRegisterRequest`: `authorize()` chỉ cho vai trò `admin`
(editor/sale gọi sẽ nhận 403 "This action is unauthorized."), `role` chỉ nhận `admin`, `editor`, `sale`.
Trả 201 với thông tin tài khoản mới và **không** tạo token cho người được tạo.

> Khác đồ án mẫu: project dùng chung bảng `users` (cột `role`) nên đăng nhập quản trị bằng **email**
> thay vì `username` của bảng `admins`.

### Đặt hàng

`POST /orders` dùng `CheckoutRequest`. Body không có `subtotal`, `total`, `discount`, `status`: client gửi lên cũng bị bỏ qua,
tiền do server tính. Toàn bộ thao tác ghi nằm trong `DB::transaction`, sản phẩm được khóa bằng `lockForUpdate()`
(hai khách mua món cuối cùng thì người thứ hai nhận 422 hết hàng), mã giảm giá được chuẩn hóa `strtoupper(trim(...))`
và tăng `used_count` ngay trong transaction (lỗi phía sau thì được hoàn lại).

### Trạng thái đơn hàng

`pending` (Chờ xác nhận) → `confirmed` (Đã xác nhận) → `shipping` (Đang giao) → `completed` (Hoàn tất).
Từ 3 trạng thái đầu có thể hủy (`cancelled`). `Order::canTransitionTo()` chặn nhảy cóc (Chờ xác nhận → Hoàn tất)
và chặn mở lại đơn đã hủy / đã hoàn tất (422). Mọi thay đổi đi qua `Order::changeStatus()`:
hủy đơn tự hoàn kho và hoàn lượt mã, lịch sử ghi lại người thao tác (`changed_by` = null khi khách tự hủy).
Đơn hoàn tất thì `payment_status` = 1 "Đã thanh toán" (giao thành công là đã thu tiền COD).

```http
PATCH /api/v1/admin/orders/1/status
{"status": "confirmed", "note": "Đã gọi xác nhận"}
```

### Hóa đơn PDF

Dùng gói `barryvdh/laravel-dompdf`, view `resources/views/invoices/order.blade.php` với font **DejaVu Sans**
(không có font này thì chữ tiếng Việt có dấu thành dấu ?). Hàm `Order::invoicePdf()` dùng chung cho
`GET /orders/{code}/invoice` (thành viên) và `GET /admin/orders/{id}/invoice` (quản trị), file tải về tên `HoaDon_<mã đơn>.pdf`.
Trong Postman bấm mũi tên cạnh nút **Send → Send and Download**.

### Postman

Import `docs/postman/TungFlower_API_v1_DonHang_QuanTri.postman_collection.json` rồi chạy lần lượt thư mục 1 → 6:
Xác thực - quản trị, Xác thực - thành viên, Đặt hàng, Đơn hàng - thành viên, Danh mục - quản trị (xóa mềm), Đơn hàng - quản trị.
Token được script tự lưu vào `admin_token` / `member_token` và gắn ở cấp thư mục (các request để *Inherit auth from parent*).

## API tài khoản (bảng users)

Bài tập: đăng ký, xem, sửa thông tin, đăng nhập/đăng xuất (thành viên và quản trị), đổi mật khẩu bằng OTP gửi về email.

| Việc | Thành viên | Quản trị |
|---|---|---|
| Đăng ký | `POST /auth/register` | `POST /admin/register` (chỉ admin tạo) |
| Đăng nhập | `POST /auth/login` | `POST /admin/login` |
| Xem thông tin | `GET /me` | `GET /admin/me` |
| Sửa thông tin | `PUT` hoặc `PATCH /me` | như thành viên |
| Đổi mật khẩu | `POST /auth/password/otp` rồi `PUT /auth/password` | như thành viên, dùng token quản trị |
| Đăng xuất | `POST /auth/logout` | `POST /admin/logout` |

- `PUT /me` bắt buộc `name` và `phone`; `PATCH /me` chỉ sửa trường được gửi lên.
- `email`, `role`, `status`, `password` gửi kèm `/me` hoặc `role` gửi khi đăng ký đều bị bỏ qua.

### Đổi mật khẩu bằng OTP

```http
POST /api/v1/auth/password/otp
{"current_password": "Member@123"}
```

```http
PUT /api/v1/auth/password
{"otp": "123456", "password": "MatKhauMoi@1", "password_confirmation": "MatKhauMoi@1"}
```

- Mã gồm 6 số, hiệu lực 10 phút, dùng một lần. Bảng `user_otps` chỉ lưu bản băm của mã.
- Nhập sai 5 lần thì mã bị hủy. Gửi lại mã phải cách nhau 60 giây (sớm hơn nhận 429).
- Đổi thành công thì token của các thiết bị khác bị thu hồi, token đang dùng vẫn giữ.

### Gửi OTP về email thật (Gmail)

Mặc định `MAIL_MAILER=log`: email không gửi đi mà ghi vào `storage/logs/laravel.log`. Khi `APP_ENV=local`, mã còn có trong
trường `dev_otp` của phản hồi để thử bằng Postman (server production không trả trường này).

Để gửi email thật, bật xác minh 2 bước cho Gmail, tạo **App Password** rồi sửa `.env`:

```dotenv
MAIL_MAILER=smtp
MAIL_SCHEME=null
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=<gmail của bạn>
MAIL_PASSWORD=<App Password 16 ký tự, viết liền>
MAIL_FROM_ADDRESS=<gmail của bạn>
```

Chạy `php artisan config:clear` rồi khởi động lại `php artisan serve`. Không đưa file `.env` lên git.
Tài khoản mẫu `@tungflower.vn` không có hộp thư thật: muốn nhận OTP thì đăng ký tài khoản mới bằng email thật của bạn.

### Postman

Import `docs/postman/TungFlower_API_v1_Users.postman_collection.json` rồi chạy lần lượt thư mục 1 → 3.

## Thử nhanh bằng curl

```bash
curl -s http://localhost:8000/api/v1/products?per_page=3 -H 'Accept: application/json'
```

```bash
TOKEN=$(curl -s -X POST http://localhost:8000/api/v1/auth/login -H 'Accept: application/json' -H 'Content-Type: application/json' -d '{"email":"khachhang@tungflower.vn","password":"Member@123"}' | php -r 'echo json_decode(stream_get_contents(STDIN))->token;')
```

```bash
curl -s http://localhost:8000/api/v1/orders -H 'Accept: application/json' -H "Authorization: Bearer $TOKEN"
```

## Mã nguồn

- Routes: `routes/api.php` (nhóm `v1`)
- Controllers: `app/Http/Controllers/Api/V1/` (`CategoryController`, `BrandController`, `ProductController`, …)
- Form Request: `app/Http/Requests/Api/V1/`
- Phân quyền: `app/Http/Middleware/EnsureUserHasRole.php` (`role:admin,editor,sale`, `role:member`)
- Quản trị: `app/Http/Controllers/Api/V1/Admin/` (`AuthController`, `OrderController`)
- Trạng thái đơn, hóa đơn: `app/Models/Order.php`, `resources/views/invoices/order.blade.php`
- Định dạng JSON: `app/Http/Resources/V1/`
- Logic đặt / hủy đơn dùng chung với web: `app/Services/OrderPlacer.php`
- Test: `tests/Feature/ApiV1Test.php`, `tests/Feature/Api/CatalogCrudTest.php`, `tests/Feature/Api/AdminAndOrderApiTest.php`, `tests/Feature/Api/UserAccountApiTest.php`
- Postman: `docs/postman/TungFlower_API_v1_CRUD.postman_collection.json`, `docs/postman/TungFlower_API_v1_DonHang_QuanTri.postman_collection.json`, `docs/postman/TungFlower_API_v1_Users.postman_collection.json`

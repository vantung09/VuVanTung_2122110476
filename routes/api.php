<?php

use App\Http\Controllers\Api\Admin\AdminAuthController;
use App\Http\Controllers\Api\Admin\AdminCatalogController;
use App\Http\Controllers\Api\Admin\AdminContentController;
use App\Http\Controllers\Api\Admin\AdminOperationsController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\MemberAuthController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\StorefrontController;
use App\Http\Controllers\Api\V1\Admin\AuthController as V1AdminAuthController;
use App\Http\Controllers\Api\V1\Admin\OrderController as V1AdminOrderController;
use App\Http\Controllers\Api\V1\AuthController as V1AuthController;
use App\Http\Controllers\Api\V1\BrandController as V1BrandController;
use App\Http\Controllers\Api\V1\CategoryController as V1CategoryController;
use App\Http\Controllers\Api\V1\OrderController as V1OrderController;
use App\Http\Controllers\Api\V1\PostController as V1PostController;
use App\Http\Controllers\Api\V1\ProductController as V1ProductController;
use App\Http\Middleware\EnsureActiveToken;
use App\Http\Middleware\PublicCache;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;

// ==================== STOREFRONT PUBLIC API ====================
// Read-only, not user-specific: no session cookie, so the CDN can cache them briefly.
Route::middleware(PublicCache::class.':30')
    ->withoutMiddleware([EncryptCookies::class, AddQueuedCookiesToResponse::class, StartSession::class])
    ->group(function () {
        Route::get('/catalog', [CatalogController::class, 'index']);
        Route::get('/products', [StorefrontController::class, 'products']);
        Route::get('/products/{slug}', [StorefrontController::class, 'productDetail']);
        Route::get('/posts', [StorefrontController::class, 'posts']);
        Route::get('/pages', [StorefrontController::class, 'pages']);
        Route::get('/pages/{slug}', [StorefrontController::class, 'pageDetail']);
    });
// Not cached: each visit increments the post's view counter.
Route::get('/posts/{slug}', [StorefrontController::class, 'postDetail']);
Route::post('/contacts', [StorefrontController::class, 'submitContact']);

// ==================== CART & CHECKOUT API ====================
Route::get('/cart', [CartController::class, 'index']);
Route::post('/cart/items', [CartController::class, 'add']);
Route::patch('/cart/items/{key}', [CartController::class, 'update']);
Route::delete('/cart/items/{key}', [CartController::class, 'remove']);
Route::delete('/cart', [CartController::class, 'clear']);
Route::post('/promotions/check', [CartController::class, 'checkPromotion']);

Route::post('/checkout', [OrderController::class, 'checkout']);
Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders/{code}', [OrderController::class, 'show']);

// ==================== MEMBER AUTH & PORTAL API ====================
Route::get('/auth/me', [MemberAuthController::class, 'me']);
Route::post('/auth/register', [MemberAuthController::class, 'register']);
Route::post('/auth/login', [MemberAuthController::class, 'login']);
Route::post('/auth/logout', [MemberAuthController::class, 'logout']);
Route::post('/auth/forgot-password', [MemberAuthController::class, 'forgotPassword']);
Route::post('/auth/reset-password', [MemberAuthController::class, 'resetPassword']);

Route::middleware('member')->group(function () {
    Route::put('/member/profile', [MemberAuthController::class, 'updateProfile']);
    Route::get('/member/orders', [OrderController::class, 'myOrders']);
    Route::get('/member/orders/{code}', [OrderController::class, 'myOrderDetail']);
    Route::post('/member/orders/{code}/cancel', [OrderController::class, 'cancelMyOrder']);
});

// ==================== ADMIN BACK-OFFICE API ====================
Route::post('/admin/login', [AdminAuthController::class, 'login']);

Route::prefix('admin')->middleware('admin')->group(function () {
    Route::post('/logout', [AdminAuthController::class, 'logout']);
    Route::get('/me', [AdminAuthController::class, 'me']);
    Route::get('/dashboard', [AdminAuthController::class, 'dashboard']);
    Route::get('/settings', [AdminAuthController::class, 'getSettings']);
    Route::put('/settings', [AdminAuthController::class, 'updateSettings']);
    Route::post('/upload', [AdminAuthController::class, 'uploadImage']);

    // Categories
    Route::get('/categories', [AdminCatalogController::class, 'categories']);
    Route::post('/categories', [AdminCatalogController::class, 'storeCategory']);
    Route::put('/categories/{category}', [AdminCatalogController::class, 'updateCategory']);
    Route::delete('/categories/{category}', [AdminCatalogController::class, 'destroyCategory']);

    // Brands
    Route::get('/brands', [AdminCatalogController::class, 'brands']);
    Route::post('/brands', [AdminCatalogController::class, 'storeBrand']);
    Route::put('/brands/{brand}', [AdminCatalogController::class, 'updateBrand']);
    Route::delete('/brands/{brand}', [AdminCatalogController::class, 'destroyBrand']);

    // Products
    Route::get('/products', [AdminCatalogController::class, 'products']);
    Route::post('/products', [AdminCatalogController::class, 'storeProduct']);
    Route::put('/products/{product}', [AdminCatalogController::class, 'updateProduct']);
    Route::delete('/products/{product}', [AdminCatalogController::class, 'destroyProduct']);

    // Content: Post Categories, Posts, Pages, Menus, Banners
    Route::get('/post-categories', [AdminContentController::class, 'postCategories']);
    Route::post('/post-categories', [AdminContentController::class, 'storePostCategory']);
    Route::put('/post-categories/{postCategory}', [AdminContentController::class, 'updatePostCategory']);
    Route::delete('/post-categories/{postCategory}', [AdminContentController::class, 'destroyPostCategory']);

    Route::get('/posts', [AdminContentController::class, 'posts']);
    Route::post('/posts', [AdminContentController::class, 'storePost']);
    Route::put('/posts/{post}', [AdminContentController::class, 'updatePost']);
    Route::delete('/posts/{post}', [AdminContentController::class, 'destroyPost']);

    Route::get('/pages', [AdminContentController::class, 'pages']);
    Route::post('/pages', [AdminContentController::class, 'storePage']);
    Route::put('/pages/{page}', [AdminContentController::class, 'updatePage']);
    Route::delete('/pages/{page}', [AdminContentController::class, 'destroyPage']);

    Route::get('/menus', [AdminContentController::class, 'menus']);
    Route::post('/menus', [AdminContentController::class, 'storeMenu']);
    Route::put('/menus/{menu}', [AdminContentController::class, 'updateMenu']);
    Route::delete('/menus/{menu}', [AdminContentController::class, 'destroyMenu']);

    Route::get('/banners', [AdminContentController::class, 'banners']);
    Route::post('/banners', [AdminContentController::class, 'storeBanner']);
    Route::put('/banners/{banner}', [AdminContentController::class, 'updateBanner']);
    Route::delete('/banners/{banner}', [AdminContentController::class, 'destroyBanner']);

    // Orders
    Route::get('/orders', [AdminOperationsController::class, 'orders']);
    Route::get('/orders/{order}', [AdminOperationsController::class, 'orderDetail']);
    Route::patch('/orders/{order}/status', [AdminOperationsController::class, 'updateOrderStatus']);
    Route::post('/orders/{order}/cancel', [AdminOperationsController::class, 'cancelOrder']);

    // Members
    Route::get('/members', [AdminOperationsController::class, 'members']);
    Route::get('/members/{member}', [AdminOperationsController::class, 'memberDetail']);
    Route::put('/members/{member}', [AdminOperationsController::class, 'updateMember']);
    Route::patch('/members/{member}/toggle-lock', [AdminOperationsController::class, 'toggleMemberLock']);
    Route::delete('/members/{member}', [AdminOperationsController::class, 'destroyMember']);

    // Promotions
    Route::get('/promotions', [AdminOperationsController::class, 'promotions']);
    Route::post('/promotions', [AdminOperationsController::class, 'storePromotion']);
    Route::put('/promotions/{promotion}', [AdminOperationsController::class, 'updatePromotion']);
    Route::delete('/promotions/{promotion}', [AdminOperationsController::class, 'destroyPromotion']);

    // Contacts
    Route::get('/contacts', [AdminOperationsController::class, 'contacts']);
    Route::patch('/contacts/{contact}/reply', [AdminOperationsController::class, 'replyContact']);
    Route::delete('/contacts/{contact}', [AdminOperationsController::class, 'destroyContact']);

    // Stock Movements (Nhập / Xuất kho)
    Route::get('/stock-movements', [AdminOperationsController::class, 'stockMovements']);
    Route::post('/stock-movements', [AdminOperationsController::class, 'storeStockMovement']);
});

// ==================== MOBILE REST API v1 (stateless, Bearer token) ====================
// Used by the React Native app in /mobile. No session or cookies: members authenticate with
// a Sanctum personal access token, and the cart lives on the device until checkout.
Route::prefix('v1')
    ->withoutMiddleware([EncryptCookies::class, AddQueuedCookiesToResponse::class, StartSession::class])
    ->middleware('throttle:api-v1')
    ->group(function () {
        // ----- CRUD 3 bảng: categories, brands, products (bảng bouquets) -----
        // Xem (index, show, tra theo slug): công khai.
        Route::get('categories/slug/{category:slug}', [V1CategoryController::class, 'show'])->name('v1.categories.show-by-slug');
        Route::apiResource('categories', V1CategoryController::class)->only(['index', 'show'])->names('v1.categories');

        Route::get('brands/slug/{brand:slug}', [V1BrandController::class, 'show'])->name('v1.brands.show-by-slug');
        Route::apiResource('brands', V1BrandController::class)->only(['index', 'show'])->names('v1.brands');

        Route::get('products/slug/{product:slug}', [V1ProductController::class, 'show'])->name('v1.products.show-by-slug');
        Route::apiResource('products', V1ProductController::class)->only(['index', 'show'])->names('v1.products');

        // ----- Quản trị (token 'admin-token' của tài khoản admin, editor hoặc sale) -----
        // (1) login nằm NGOÀI nhóm middleware: chưa đăng nhập thì chưa có token.
        Route::post('/admin/login', [V1AdminAuthController::class, 'login'])->middleware('throttle:api-v1-auth');

        // (2) Hai lớp nhóm lồng nhau: middleware lo quyền, prefix('admin') lo đường dẫn.
        // API quản trị mới chỉ cần đặt vào nhóm này là tự động được bảo vệ.
        Route::middleware(['auth:sanctum', EnsureActiveToken::class, 'role:admin,editor,sale'])->group(function () {
            // Thêm, sửa, xóa 3 bảng: categories, brands, products.
            Route::apiResource('categories', V1CategoryController::class)->only(['store', 'update', 'destroy'])->names('v1.categories');
            Route::apiResource('brands', V1BrandController::class)->only(['store', 'update', 'destroy'])->names('v1.brands');
            Route::apiResource('products', V1ProductController::class)->only(['store', 'update', 'destroy'])->names('v1.products');

            Route::prefix('admin')->group(function () {
                // Tài khoản quản trị: logout, me, register nằm TRONG nhóm cần token.
                Route::post('/logout', [V1AdminAuthController::class, 'logout']);
                Route::get('/me', [V1AdminAuthController::class, 'me']);
                Route::post('/register', [V1AdminAuthController::class, 'register']);

                // Danh mục: route cố định /trashed khai báo TRƯỚC apiResource,
                // nếu không Laravel hiểu "trashed" là một id.
                Route::get('/categories/trashed', [V1CategoryController::class, 'trashed']);
                Route::patch('/categories/{id}/restore', [V1CategoryController::class, 'restore'])->whereNumber('id');
                Route::delete('/categories/{id}/force', [V1CategoryController::class, 'forceDelete'])->whereNumber('id');
                Route::apiResource('categories', V1CategoryController::class)->names('v1.admin.categories');

                // Đơn hàng
                Route::get('/orders', [V1AdminOrderController::class, 'index']);
                Route::get('/orders/{order}', [V1AdminOrderController::class, 'show']);
                Route::patch('/orders/{order}/status', [V1AdminOrderController::class, 'updateStatus']);
                Route::patch('/orders/{order}/cancel', [V1AdminOrderController::class, 'cancel']);
                Route::get('/orders/{order}/invoice', [V1AdminOrderController::class, 'invoice']);
            });
        });

        Route::get('/posts', [V1PostController::class, 'index']);
        Route::get('/posts/{slug}', [V1PostController::class, 'show']);

        Route::post('/auth/register', [V1AuthController::class, 'register'])->middleware('throttle:api-v1-auth');
        Route::post('/auth/login', [V1AuthController::class, 'login'])->middleware('throttle:api-v1-auth');

        Route::post('/promotions/check', [V1OrderController::class, 'checkPromotion']);
        Route::post('/orders', [V1OrderController::class, 'store'])->middleware('throttle:api-v1-orders');
        // Khách tra cứu đơn: khai báo TRƯỚC /orders/{code}, nếu không Laravel hiểu "lookup" là một mã đơn.
        Route::get('/orders/lookup', [V1OrderController::class, 'lookup']);

        Route::middleware(['auth:sanctum', EnsureActiveToken::class])->group(function () {
            Route::get('/auth/me', [V1AuthController::class, 'me']);
            Route::post('/auth/logout', [V1AuthController::class, 'logout']);
            Route::get('/me', [V1AuthController::class, 'me']);
            Route::match(['put', 'patch'], '/me', [V1AuthController::class, 'updateProfile']);
            // Đổi mật khẩu 2 bước, dùng chung cho token thành viên và quản trị.
            Route::post('/auth/password/otp', [V1AuthController::class, 'sendPasswordOtp'])->middleware('throttle:api-v1-otp');
            Route::put('/auth/password', [V1AuthController::class, 'changePassword']);

            // Đơn hàng của thành viên: token quản trị gọi vào đây nhận 403.
            Route::middleware('role:member')->group(function () {
                Route::get('/orders', [V1OrderController::class, 'index']);
                Route::get('/orders/{code}', [V1OrderController::class, 'show']);
                Route::match(['post', 'patch'], '/orders/{code}/cancel', [V1OrderController::class, 'cancel']);
                Route::get('/orders/{code}/invoice', [V1OrderController::class, 'invoice']);
            });
        });
    });

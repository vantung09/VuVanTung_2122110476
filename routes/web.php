<?php

use App\Models\Bouquet;
use App\Models\Page;
use App\Models\Post;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

// Storefront routes (with real HTTP 404 enforcement for missing/hidden records)
Route::view('/', 'app')->name('home');
Route::view('/cua-hang', 'app')->name('shop');
Route::view('/gio-hang', 'app')->name('cart');
Route::view('/thanh-toan', 'app')->name('checkout');
Route::view('/dang-nhap', 'app')->name('login');
Route::view('/dang-ky', 'app')->name('register');
Route::view('/quen-mat-khau', 'app')->name('password.request');
Route::view('/tai-khoan', 'app')->name('account');
Route::view('/don-hang', 'app')->name('member.orders');
Route::view('/bai-viet', 'app')->name('posts');
Route::view('/lien-he', 'app')->name('contact');

Route::get('/san-pham/{slug}', function (string $slug) {
    $exists = Bouquet::where('slug', $slug)->where('active', true)->exists();
    if (! $exists) {
        return response()->view('errors.404', ['message' => 'Sản phẩm bạn tìm không tồn tại hoặc đang tạm ẩn.'], 404);
    }

    return view('app');
})->name('product.show');

Route::get('/bai-viet/{slug}', function (string $slug) {
    $exists = Post::where('slug', $slug)->where('active', true)->exists();
    if (! $exists) {
        return response()->view('errors.404', ['message' => 'Bài viết không tồn tại hoặc đang tạm ẩn.'], 404);
    }

    return view('app');
})->name('post.show');

Route::get('/trang/{slug}', function (string $slug) {
    $exists = Page::where('slug', $slug)->where('active', true)->exists();
    if (! $exists) {
        return response()->view('errors.404', ['message' => 'Trang nội dung không tồn tại hoặc đang tạm ẩn.'], 404);
    }

    return view('app');
})->name('page.show');

// Admin Back-Office routes (enforces session auth + admin role redirect to /admin/login)
Route::get('/admin/login', function () {
    if (Auth::check() && Auth::user()?->isAdmin()) {
        return redirect()->route('admin.dashboard');
    }

    return view('admin');
})->name('admin.login');

Route::middleware('admin')->group(function () {
    Route::view('/admin', 'admin')->name('admin.dashboard');
    Route::view('/admin/{any}', 'admin')->where('any', '.*')->name('admin.any');
});

Route::fallback(function () {
    return response()->view('errors.404', ['message' => 'Trang bạn truy cập không tồn tại tại Tùng Flower.'], 404);
});

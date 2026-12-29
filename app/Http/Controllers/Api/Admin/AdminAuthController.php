<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Controller;
use App\Models\Bouquet;
use App\Models\Contact;
use App\Models\Order;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AdminAuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $v = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ], [
            'email.required' => 'Vui lòng nhập email quản trị.',
            'password.required' => 'Vui lòng nhập mật khẩu.',
        ]);

        $user = User::where('email', strtolower(trim($v['email'])))->first();
        if (! $user || ! Hash::check($v['password'], $user->password) || ! $user->isAdmin()) {
            throw ValidationException::withMessages([
                'email' => ['Tài khoản quản trị không hợp lệ hoặc không có quyền truy cập.'],
            ]);
        }

        $user->update(['last_login' => now()]);
        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        return response()->json([
            'message' => 'Đăng nhập khu vực quản trị thành công.',
            'admin' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Đã đăng xuất khỏi khu vực quản trị.',
        ]);
    }

    public function me(): JsonResponse
    {
        /** @var User|null $u */
        $u = Auth::user();
        if (! $u || ! $u->isAdmin()) {
            return response()->json(['admin' => null], 401);
        }

        return response()->json([
            'admin' => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
            ],
        ]);
    }

    public function dashboard(): JsonResponse
    {
        $revenue = (int) Order::where('status', '!=', 'cancelled')->sum('total');
        $pendingOrders = Order::whereIn('status', ['pending', 'new'])->count();
        $totalOrders = Order::count();
        $totalProducts = Bouquet::count();
        $lowStockProducts = Bouquet::where('stock', '<=', 5)->orderBy('stock')->get(['id', 'name', 'slug', 'stock', 'image']);
        $totalMembers = User::where('role', 'member')->count();
        $newContacts = Contact::where('status', 'new')->count();

        $recentOrders = Order::orderByDesc('id')->take(6)->get()->map(fn (Order $o) => [
            'id' => $o->id,
            'code' => $o->code,
            'customer_name' => $o->customer_name,
            'customer_phone' => $o->customer_phone,
            'total' => $o->total,
            'status' => $o->status === 'new' ? 'pending' : $o->status,
            'status_label' => OrderController::STATUS_LABELS[$o->status] ?? $o->status,
            'created_at' => $o->created_at?->format('H:i d/m/Y'),
        ]);

        $since = now()->subDays(6)->startOfDay();
        $dailyTotals = Order::where('status', '!=', 'cancelled')
            ->where('created_at', '>=', $since)
            ->get(['total', 'created_at'])
            ->groupBy(fn (Order $o) => $o->created_at->format('Y-m-d'));
        $revenueByDay = collect(range(6, 0))->map(function (int $daysAgo) use ($dailyTotals) {
            $day = now()->subDays($daysAgo);
            $orders = $dailyTotals->get($day->format('Y-m-d'), collect());

            return [
                'date' => $day->format('d/m'),
                'revenue' => (int) $orders->sum('total'),
                'orders' => $orders->count(),
            ];
        })->values();

        $topProducts = Bouquet::orderByDesc('sold_count')
            ->take(5)
            ->get(['id', 'name', 'image', 'sold_count', 'price', 'sale_price', 'stock'])
            ->map(fn (Bouquet $b) => [
                'id' => $b->id,
                'name' => $b->name,
                'image' => CatalogController::img($b->image, '/assets/img/b01-rose-peony.webp'),
                'sold_count' => $b->sold_count,
                'price' => $b->effectivePrice(),
                'stock' => $b->stock,
            ]);

        return response()->json([
            'revenue_by_day' => $revenueByDay,
            'top_products' => $topProducts,
            'stats' => [
                'revenue' => $revenue,
                'pending_orders' => $pendingOrders,
                'total_orders' => $totalOrders,
                'total_products' => $totalProducts,
                'low_stock_count' => $lowStockProducts->count(),
                'total_members' => $totalMembers,
                'new_contacts' => $newContacts,
            ],
            'low_stock_products' => $lowStockProducts,
            'recent_orders' => $recentOrders,
        ]);
    }

    public function getSettings(): JsonResponse
    {
        $setting = SiteSetting::firstOrCreate(['id' => 1], [
            'site_name' => config('shop.name', 'Tùng Flower'),
            'tagline' => config('shop.tagline', 'Flower Atelier'),
            'phone' => config('shop.phone'),
            'zalo' => config('shop.zalo'),
            'address' => config('shop.address'),
            'hours' => config('shop.hours'),
        ]);

        return response()->json(['settings' => $setting]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $v = $request->validate([
            'site_name' => 'required|string|max:100',
            'tagline' => 'nullable|string|max:120',
            'logo' => ['nullable', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'favicon' => ['nullable', 'string', 'max:2048', 'regex:~^(/|https?://)~i'],
            'email' => 'nullable|email|max:120',
            'phone' => 'required|string|max:30',
            'zalo' => 'nullable|string|max:30',
            'address' => 'required|string|max:255',
            'hours' => 'nullable|string|max:120',
            'facebook_url' => 'nullable|string|max:255',
            'instagram_url' => 'nullable|string|max:255',
            'tiktok_url' => 'nullable|string|max:255',
            'seo_title' => 'nullable|string|max:160',
            'seo_description' => 'nullable|string|max:500',
            'seo_keywords' => 'nullable|string|max:255',
        ], [
            'site_name.required' => 'Tên website không được để trống.',
            'phone.required' => 'Số điện thoại liên hệ không được để trống.',
            'address.required' => 'Địa chỉ cửa hàng không được để trống.',
        ]);

        $setting = SiteSetting::updateOrCreate(['id' => 1], $v);
        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã lưu cấu hình thông tin website thành công.',
            'settings' => $setting,
        ]);
    }

    public function uploadImage(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|image|mimes:jpeg,jpg,png,webp,gif,ico|max:5120',
        ], [
            'file.required' => 'Vui lòng chọn tệp hình ảnh.',
            'file.image' => 'Tệp tải lên phải là định dạng ảnh hợp lệ.',
            'file.max' => 'Kích thước ảnh tối đa 5MB.',
        ]);

        $file = $request->file('file');
        $dir = public_path('uploads');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $filename = date('Ymd_His').'_'.Str::random(6).'.'.$file->getClientOriginalExtension();
        $file->move($dir, $filename);

        return response()->json([
            'url' => '/uploads/'.$filename,
            'message' => 'Tải ảnh lên thành công.',
        ]);
    }
}

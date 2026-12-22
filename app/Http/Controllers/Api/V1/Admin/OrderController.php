<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\CatalogController as WebCatalogController;
use App\Http\Controllers\Controller;
use App\Http\Resources\V1\OrderResource;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;

/**
 * Quản lý đơn hàng cho tài khoản quản trị. Admin dùng id {order}: Laravel tự tìm Order, không có -> 404.
 */
class OrderController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $v = $request->validate([
            'keyword' => 'nullable|string|max:100',
            'status' => ['nullable', Rule::in(array_keys(Order::STATUS_LABELS))],
            'per_page' => 'nullable|integer|min:1|max:50',
        ]);

        $query = Order::withCount('orderItems')->orderByDesc('id');

        // keyword tìm trong mã đơn, tên, số điện thoại, email người nhận.
        // Bọc trong where(function) để orWhere không phá các bộ lọc khác.
        if ($kw = trim((string) ($v['keyword'] ?? ''))) {
            $query->where(fn ($q) => $q->whereLike('code', "%{$kw}%")
                ->orWhereLike('customer_name', "%{$kw}%")
                ->orWhereLike('customer_phone', "%{$kw}%")
                ->orWhereLike('customer_email', "%{$kw}%"));
        }

        if (! empty($v['status'])) {
            $v['status'] === 'pending'
                ? $query->whereIn('status', ['pending', 'new'])
                : $query->where('status', $v['status']);
        }

        return OrderResource::collection($query->paginate($v['per_page'] ?? 10)->withQueryString());
    }

    public function show(Order $order): JsonResponse
    {
        return response()->json([
            'data' => new OrderResource($order->load(['orderItems', 'histories.actor'])),
        ]);
    }

    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        $v = $request->validate([
            'status' => ['required', Rule::in(['confirmed', 'shipping', 'completed'])],
            'note' => 'nullable|string|max:240',
        ], [
            'status.required' => 'Vui lòng chọn trạng thái mới.',
            'status.in' => 'Trạng thái chỉ nhận: confirmed, shipping, completed. Muốn hủy đơn hãy dùng /cancel.',
        ]);

        if (! $order->canTransitionTo($v['status'])) {
            return response()->json([
                'message' => 'Không thể chuyển đơn từ "'.$order->statusLabel().'" sang "'.Order::STATUS_LABELS[$v['status']].'".',
            ], 422);
        }

        // Mọi thay đổi đi qua changeStatus(); $request->user() ghi lại admin nào đã thao tác.
        $order->changeStatus($v['status'], $v['note'] ?? null, $request->user());

        return response()->json([
            'message' => 'Đơn '.$order->code.' đã chuyển sang "'.$order->statusLabel().'".',
            'data' => new OrderResource($order->fresh(['orderItems', 'histories.actor'])),
        ]);
    }

    /**
     * Hủy đơn của quản trị: bắt buộc ghi lý do hủy, hoàn kho và hoàn lượt mã.
     */
    public function cancel(Request $request, Order $order): JsonResponse
    {
        $v = $request->validate([
            'note' => 'required|string|max:240',
        ], [
            'note.required' => 'Vui lòng nhập lý do hủy đơn.',
        ]);

        if (! $order->canTransitionTo('cancelled')) {
            return response()->json(['message' => 'Đơn "'.$order->statusLabel().'" không thể hủy.'], 422);
        }

        $order->changeStatus('cancelled', $v['note'], $request->user());
        Cache::forget(WebCatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã hủy đơn '.$order->code.'.',
            'data' => new OrderResource($order->fresh(['orderItems', 'histories.actor'])),
        ]);
    }

    public function invoice(Order $order): Response
    {
        return $order->invoicePdf();
    }
}

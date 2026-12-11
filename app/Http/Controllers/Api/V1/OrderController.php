<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\CatalogController as WebCatalogController;
use App\Http\Controllers\Controller;
use App\Http\Resources\V1\OrderResource;
use App\Models\Order;
use App\Models\Promotion;
use App\Services\OrderPlacer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;

class OrderController extends Controller
{
    public function checkPromotion(Request $request): JsonResponse
    {
        $v = $request->validate([
            'code' => 'required|string|max:40',
            'subtotal' => 'required|integer|min:0',
        ]);

        $promo = Promotion::where('code', strtoupper(trim($v['code'])))->first();
        if (! $promo) {
            return response()->json(['message' => 'Mã khuyến mãi không tồn tại.'], 422);
        }
        if ($err = $promo->validateForAmount((int) $v['subtotal'])) {
            return response()->json(['message' => $err], 422);
        }

        $discount = $promo->computeDiscount((int) $v['subtotal']);

        return response()->json([
            'data' => [
                'code' => $promo->code,
                'name' => $promo->name,
                'discount_amount' => $discount,
                'final_total' => max(0, (int) $v['subtotal'] - $discount),
            ],
        ]);
    }

    /**
     * Create an order from the cart kept on the device. Works for guests and for signed-in members
     * (send the Bearer token to link the order to the account).
     */
    public function store(Request $request, OrderPlacer $placer): JsonResponse
    {
        $v = $request->validate([
            'items' => 'required|array|min:1|max:30',
            'items.*.product_id' => 'required|integer|distinct',
            'items.*.quantity' => 'required|integer|min:1|max:50',
            'customer_name' => 'required|string|max:100',
            'customer_phone' => ['required', 'string', 'regex:/^(\+?84|0)[0-9]{9,10}$/'],
            'customer_email' => 'nullable|email|max:120',
            'address' => 'required|string|max:240',
            'payment_method' => 'required|in:cod,bank_transfer,momo,vnpay',
            'delivery_day' => 'nullable|integer|min:0|max:14',
            'delivery_slot' => 'nullable|string|max:32',
            'card_message' => 'nullable|string|max:200',
            'note' => 'nullable|string|max:500',
            'promo_code' => 'nullable|string|max:40',
        ], [
            'items.required' => 'Giỏ hàng đang trống.',
            'customer_name.required' => 'Vui lòng nhập họ tên người nhận.',
            'customer_phone.required' => 'Vui lòng nhập số điện thoại người nhận.',
            'customer_phone.regex' => 'Số điện thoại chưa đúng định dạng Việt Nam.',
            'address.required' => 'Vui lòng nhập địa chỉ giao hoa.',
        ]);

        $entries = array_map(fn (array $it) => [
            'type' => 'bouquet',
            'bouquet_id' => $it['product_id'],
            'quantity' => $it['quantity'],
        ], $v['items']);

        $member = $request->user('sanctum');
        if ($member?->status === 'locked') {
            $member = null;
        }

        $order = $placer->place($entries, $v + ['history_note' => 'Khách đặt hoa qua ứng dụng di động.'], $member);
        Cache::forget(WebCatalogController::CACHE_KEY);

        return (new OrderResource($order->load(['orderItems', 'histories'])))
            ->additional(['message' => 'Đặt hàng thành công!'])
            ->response()
            ->setStatusCode(201);
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $orders = Order::withCount('orderItems')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('id')
            ->paginate(10);

        return OrderResource::collection($orders);
    }

    public function show(Request $request, string $code): JsonResponse
    {
        $order = $this->findMine($request, $code);
        if (! $order) {
            return response()->json(['message' => 'Không tìm thấy đơn hàng trong tài khoản của bạn.'], 404);
        }

        return response()->json(['data' => new OrderResource($order)]);
    }

    public function cancel(Request $request, string $code, OrderPlacer $placer): JsonResponse
    {
        $v = $request->validate(['reason' => 'nullable|string|max:240']);

        $order = $this->findMine($request, $code);
        if (! $order) {
            return response()->json(['message' => 'Không tìm thấy đơn hàng.'], 404);
        }
        if (! in_array($order->status, ['pending', 'new'], true)) {
            return response()->json(['message' => 'Chỉ có thể hủy đơn khi đơn hàng đang ở trạng thái "Chờ xác nhận".'], 422);
        }

        $placer->cancel($order, $v['reason'] ?? null, $request->user());
        Cache::forget(WebCatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã hủy đơn hàng '.$order->code.'.',
            'data' => new OrderResource($order->fresh(['orderItems', 'histories'])),
        ]);
    }

    private function findMine(Request $request, string $code): ?Order
    {
        return Order::with(['orderItems', 'histories'])
            ->where('user_id', $request->user()->id)
            ->where('code', strtoupper($code))
            ->first();
    }
}

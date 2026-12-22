<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\CatalogController as WebCatalogController;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\CheckoutRequest;
use App\Http\Resources\V1\OrderResource;
use App\Models\Order;
use App\Models\Promotion;
use App\Services\OrderPlacer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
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
    public function store(CheckoutRequest $request, OrderPlacer $placer): JsonResponse
    {
        // Dữ liệu đã được CheckoutRequest kiểm tra trước khi vào hàm; sai -> 422.
        $v = $request->validated();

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

    public function cancel(Request $request, string $code): JsonResponse
    {
        $v = $request->validate(['reason' => 'nullable|string|max:240']);

        $order = $this->findMine($request, $code);
        if (! $order) {
            return response()->json(['message' => 'Không tìm thấy đơn hàng.'], 404);
        }
        // Thành viên chỉ tự hủy được đơn "Chờ xác nhận".
        if ($order->currentStatus() !== 'pending') {
            return response()->json(['message' => 'Chỉ có thể hủy đơn khi đơn hàng đang ở trạng thái "Chờ xác nhận".'], 422);
        }

        // changeStatus(cancelled) tự hoàn kho và hoàn lượt dùng mã; changed_by = null vì khách tự hủy.
        $reason = trim((string) ($v['reason'] ?? ''));
        $order->changeStatus('cancelled', $reason !== '' ? 'Khách hủy đơn: '.$reason : 'Khách hủy đơn khi chờ xác nhận.');
        Cache::forget(WebCatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã hủy đơn hàng '.$order->code.'.',
            'data' => new OrderResource($order->fresh(['orderItems', 'histories'])),
        ]);
    }

    /**
     * Khách (không cần đăng nhập) tra cứu đơn: phải đúng cả mã đơn và số điện thoại.
     * Biết mã đơn thôi chưa đủ để xem địa chỉ, số điện thoại của người khác.
     */
    public function lookup(Request $request): JsonResponse
    {
        $v = $request->validate([
            'order_code' => 'required|string|max:24',
            'phone' => 'required|string|max:20',
        ], [
            'order_code.required' => 'Vui lòng nhập mã đơn hàng.',
            'phone.required' => 'Vui lòng nhập số điện thoại đặt hàng.',
        ]);

        $order = Order::with(['orderItems', 'histories'])
            ->where('code', strtoupper(trim($v['order_code'])))
            ->where('customer_phone', trim($v['phone']))
            ->first();

        if (! $order) {
            return response()->json(['message' => 'Không tìm thấy đơn hàng khớp mã đơn và số điện thoại.'], 404);
        }

        return response()->json(['data' => new OrderResource($order)]);
    }

    /**
     * Tải hóa đơn PDF của đơn hàng thuộc tài khoản đang đăng nhập.
     */
    public function invoice(Request $request, string $code): Response|JsonResponse
    {
        $order = $this->findMine($request, $code);
        if (! $order) {
            return response()->json(['message' => 'Không tìm thấy đơn hàng trong tài khoản của bạn.'], 404);
        }

        return $order->invoicePdf();
    }

    private function findMine(Request $request, string $code): ?Order
    {
        return Order::with(['orderItems', 'histories'])
            ->where('user_id', $request->user()->id)
            ->where('code', strtoupper($code))
            ->first();
    }
}

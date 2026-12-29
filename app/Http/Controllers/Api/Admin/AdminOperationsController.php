<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\MemberAuthController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Controller;
use App\Models\Bouquet;
use App\Models\Contact;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\Promotion;
use App\Models\StockMovement;
use App\Models\StockMovementItem;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AdminOperationsController extends Controller
{
    // ==================== ORDERS ====================

    public function orders(Request $request): JsonResponse
    {
        $q = Order::withCount('orderItems');

        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($s) => $s->whereLike('code', "%{$kw}%")
                ->orWhereLike('customer_name', "%{$kw}%")
                ->orWhereLike('customer_phone', "%{$kw}%"));
        }

        if ($status = trim((string) $request->query('status', ''))) {
            if ($status !== 'all') {
                if ($status === 'pending') {
                    $q->whereIn('status', ['pending', 'new']);
                } else {
                    $q->where('status', $status);
                }
            }
        }

        if ($from = $request->query('from_date')) {
            $q->whereDate('created_at', '>=', $from);
        }
        if ($to = $request->query('to_date')) {
            $q->whereDate('created_at', '<=', $to);
        }

        $p = $q->orderByDesc('id')->paginate((int) $request->query('per_page', 10));

        return response()->json([
            'data' => collect($p->items())->map(fn (Order $o) => [
                'id' => $o->id,
                'code' => $o->code,
                'title' => $o->title,
                'customer_name' => $o->customer_name,
                'customer_phone' => $o->customer_phone,
                'payment_method' => $o->payment_method,
                'subtotal' => $o->subtotal ?: $o->total,
                'discount_amount' => $o->discount_amount,
                'total' => $o->total,
                'status' => $o->status === 'new' ? 'pending' : $o->status,
                'status_label' => OrderController::STATUS_LABELS[$o->status] ?? $o->status,
                'delivery_date' => $o->delivery_date?->format('d/m/Y'),
                'delivery_slot' => $o->delivery_slot,
                'created_at' => $o->created_at?->format('H:i d/m/Y'),
            ]),
            'meta' => ['current_page' => $p->currentPage(), 'last_page' => $p->lastPage(), 'total' => $p->total()],
        ]);
    }

    public function orderDetail(Order $order, OrderController $orderCtrl): JsonResponse
    {
        $order->load(['orderItems', 'histories.actor']);

        return response()->json(['order' => $orderCtrl->formatOrder($order)]);
    }

    public function updateOrderStatus(Request $request, Order $order, OrderController $orderCtrl): JsonResponse
    {
        $v = $request->validate([
            'status' => 'required|in:pending,confirmed,shipping,completed,cancelled',
            'note' => 'nullable|string|max:240',
        ]);

        $current = $order->status === 'new' ? 'pending' : $order->status;
        $next = $v['status'];

        if ($current === 'cancelled') {
            return response()->json(['message' => 'Đơn hàng đã hủy không thể chuyển sang trạng thái khác.'], 422);
        }
        if ($current === 'completed' && $next !== 'completed') {
            return response()->json(['message' => 'Đơn hàng đã hoàn tất không thể đổi ngược trạng thái.'], 422);
        }

        if ($next === 'cancelled') {
            return $this->cancelOrder($request, $order, $orderCtrl);
        }

        $order->update(['status' => $next]);

        OrderStatusHistory::create([
            'order_id' => $order->id,
            'from_status' => $current,
            'to_status' => $next,
            'note' => $v['note'] ?? ('Cập nhật trạng thái sang '.(OrderController::STATUS_LABELS[$next] ?? $next)),
            'changed_by' => Auth::id(),
        ]);

        return response()->json([
            'message' => 'Đã chuyển trạng thái đơn '.$order->code.' sang "'.(OrderController::STATUS_LABELS[$next] ?? $next).'".',
            'order' => $orderCtrl->formatOrder($order->fresh(['orderItems', 'histories.actor'])),
        ]);
    }

    public function cancelOrder(Request $request, Order $order, OrderController $orderCtrl): JsonResponse
    {
        $v = $request->validate([
            'reason' => 'nullable|string|max:240',
            'note' => 'nullable|string|max:240',
        ]);

        $current = $order->status === 'new' ? 'pending' : $order->status;
        if ($current === 'cancelled') {
            return response()->json(['message' => 'Đơn hàng này đã được hủy trước đó.'], 422);
        }
        if ($current === 'completed') {
            return response()->json(['message' => 'Không thể hủy đơn hàng đã giao hoàn tất.'], 422);
        }

        $reason = trim((string) ($v['reason'] ?? $v['note'] ?? '')) ?: 'Quản trị viên hủy đơn hàng.';

        DB::transaction(function () use ($order, $current, $reason) {
            $order->load('orderItems');
            foreach ($order->orderItems as $item) {
                if ($item->bouquet_id) {
                    Bouquet::where('id', $item->bouquet_id)->increment('stock', $item->quantity);
                }
            }
            if ($order->promotion_id) {
                Promotion::where('id', $order->promotion_id)->where('used_count', '>', 0)->decrement('used_count');
            }

            $order->update([
                'status' => 'cancelled',
                'cancel_reason' => $reason,
            ]);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'from_status' => $current,
                'to_status' => 'cancelled',
                'note' => $reason,
                'changed_by' => Auth::id(),
            ]);
        });

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => 'Đã hủy đơn hàng '.$order->code.' và hoàn lại tồn kho sản phẩm.',
            'order' => $orderCtrl->formatOrder($order->fresh(['orderItems', 'histories.actor'])),
        ]);
    }

    // ==================== MEMBERS ====================

    public function members(Request $request): JsonResponse
    {
        $q = User::where('role', 'member')->withCount('orders');

        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($s) => $s->whereLike('name', "%{$kw}%")
                ->orWhereLike('email', "%{$kw}%")
                ->orWhereLike('phone', "%{$kw}%"));
        }
        if ($status = trim((string) $request->query('status', ''))) {
            if ($status !== 'all') {
                $q->where('status', $status);
            }
        }

        $p = $q->orderByDesc('id')->paginate(10);

        return response()->json([
            'data' => collect($p->items())->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone,
                'address' => $u->address,
                'status' => $u->status,
                'orders_count' => $u->orders_count,
                'created_at' => $u->created_at?->format('d/m/Y'),
            ]),
            'meta' => ['current_page' => $p->currentPage(), 'last_page' => $p->lastPage(), 'total' => $p->total()],
        ]);
    }

    public function memberDetail(User $member): JsonResponse
    {
        if ($member->role !== 'member') {
            return response()->json(['message' => 'Không tìm thấy thành viên.'], 404);
        }

        $orders = $member->orders()->orderByDesc('id')->take(20)->get()->map(fn (Order $o) => [
            'id' => $o->id,
            'code' => $o->code,
            'title' => $o->title,
            'total' => $o->total,
            'status' => $o->status === 'new' ? 'pending' : $o->status,
            'status_label' => OrderController::STATUS_LABELS[$o->status] ?? $o->status,
            'created_at' => $o->created_at?->format('H:i d/m/Y'),
        ]);

        return response()->json([
            'member' => [
                'id' => $member->id,
                'name' => $member->name,
                'email' => $member->email,
                'phone' => $member->phone,
                'address' => $member->address,
                'status' => $member->status,
                'created_at' => $member->created_at?->format('H:i d/m/Y'),
            ],
            'orders' => $orders,
        ]);
    }

    /** Sửa thông tin liên hệ. Vai trò, trạng thái và mật khẩu không đổi được ở đây. */
    public function updateMember(Request $request, User $member): JsonResponse
    {
        if ($member->role !== 'member') {
            return response()->json(['message' => 'Không tìm thấy thành viên.'], 404);
        }

        // Chuẩn hóa trước khi kiểm tra trùng: email luôn được lưu dạng chữ thường.
        if (is_string($request->input('email'))) {
            $request->merge(['email' => strtolower(trim($request->input('email')))]);
        }

        $v = $request->validate([
            'name' => 'required|string|max:100',
            'email' => ['required', 'email:filter', 'max:120', Rule::unique('users', 'email')->ignore($member->id)],
            'phone' => MemberAuthController::PHONE_RULES,
            'address' => 'nullable|string|max:220',
        ], [
            'name.required' => 'Vui lòng nhập họ và tên.',
            'email.required' => 'Vui lòng nhập địa chỉ email.',
            'email.email' => MemberAuthController::EMAIL_MESSAGE,
            'email.unique' => 'Email này đã được dùng cho tài khoản khác.',
            'phone.required' => 'Vui lòng nhập số điện thoại.',
            'phone.regex' => MemberAuthController::PHONE_MESSAGE,
        ]);

        $member->update([
            'name' => $v['name'],
            'email' => $v['email'],
            'phone' => $v['phone'],
            'address' => $v['address'] ?? null,
        ]);

        return response()->json([
            'message' => "Đã cập nhật thông tin thành viên \"{$member->name}\".",
            'member' => $member->only(['id', 'name', 'email', 'phone', 'address', 'status']),
        ]);
    }

    public function toggleMemberLock(User $member): JsonResponse
    {
        if ($member->role !== 'member') {
            return response()->json(['message' => 'Không thể khóa tài khoản quản trị viên.'], 422);
        }

        $next = $member->status === 'locked' ? 'active' : 'locked';
        $member->update(['status' => $next]);

        return response()->json([
            'message' => $next === 'locked'
                ? "Đã khóa tài khoản thành viên \"{$member->name}\"."
                : "Đã mở khóa tài khoản thành viên \"{$member->name}\".",
            'status' => $next,
        ]);
    }

    public function destroyMember(User $member): JsonResponse
    {
        if ($member->role !== 'member') {
            return response()->json(['message' => 'Không thể xóa tài khoản quản trị viên.'], 422);
        }

        $cnt = $member->orders()->count();
        if ($cnt > 0) {
            return response()->json([
                'message' => "Không thể xóa thành viên \"{$member->name}\" vì đã có {$cnt} đơn hàng lưu trữ. Bạn có thể Khóa tài khoản thay vì xóa.",
            ], 422);
        }

        $member->delete();

        return response()->json(['message' => 'Đã xóa tài khoản thành viên khỏi hệ thống.']);
    }

    // ==================== PROMOTIONS ====================

    public function promotions(Request $request): JsonResponse
    {
        $q = Promotion::withCount('orders');
        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($s) => $s->whereLike('code', "%{$kw}%")->orWhereLike('name', "%{$kw}%"));
        }
        if ($request->filled('active') && $request->query('active') !== 'all') {
            $q->where('active', $request->boolean('active'));
        }
        $p = $q->orderByDesc('id')->paginate(10);

        return response()->json([
            'data' => collect($p->items())->map(fn (Promotion $pr) => [
                'id' => $pr->id,
                'code' => $pr->code,
                'name' => $pr->name,
                'type' => $pr->type,
                'value' => $pr->value,
                'min_order_amount' => $pr->min_order_amount,
                'max_discount' => $pr->max_discount,
                'usage_limit' => $pr->usage_limit,
                'used_count' => $pr->used_count,
                'orders_count' => $pr->orders_count,
                'starts_at' => $pr->starts_at?->format('Y-m-d'),
                'expires_at' => $pr->expires_at?->format('Y-m-d'),
                'active' => $pr->active,
            ]),
            'meta' => ['current_page' => $p->currentPage(), 'last_page' => $p->lastPage(), 'total' => $p->total()],
        ]);
    }

    public function storePromotion(Request $request): JsonResponse
    {
        $v = $request->validate([
            'code' => 'required|string|max:40|unique:promotions,code',
            'name' => 'required|string|max:140',
            'type' => 'required|in:percent,fixed',
            'value' => 'required|integer|min:1',
            'min_order_amount' => 'nullable|integer|min:0',
            'max_discount' => 'nullable|integer|min:0',
            'usage_limit' => 'nullable|integer|min:1',
            'starts_at' => 'nullable|date',
            'expires_at' => 'nullable|date|after_or_equal:starts_at',
            'active' => 'boolean',
        ], [
            'code.required' => 'Mã khuyến mãi không được để trống.',
            'code.unique' => 'Mã khuyến mãi này đã tồn tại.',
            'name.required' => 'Tên chương trình khuyến mãi không được để trống.',
            'expires_at.after_or_equal' => 'Ngày hết hạn phải sau hoặc bằng ngày bắt đầu.',
        ]);

        if ($v['type'] === 'percent' && (int) $v['value'] > 100) {
            throw ValidationException::withMessages(['value' => ['Mức giảm phần trăm tối đa là 100%.']]);
        }

        $promo = Promotion::create([
            'code' => strtoupper(trim($v['code'])),
            'name' => $v['name'],
            'type' => $v['type'],
            'value' => (int) $v['value'],
            'min_order_amount' => (int) ($v['min_order_amount'] ?? 0),
            'max_discount' => ! empty($v['max_discount']) ? (int) $v['max_discount'] : null,
            'usage_limit' => ! empty($v['usage_limit']) ? (int) $v['usage_limit'] : null,
            'starts_at' => ! empty($v['starts_at']) ? Carbon::parse($v['starts_at'])->startOfDay() : null,
            'expires_at' => ! empty($v['expires_at']) ? Carbon::parse($v['expires_at'])->endOfDay() : null,
            'active' => $v['active'] ?? true,
        ]);

        return response()->json(['message' => 'Đã tạo mã khuyến mãi '.$promo->code.'.', 'data' => $promo], 201);
    }

    public function updatePromotion(Request $request, Promotion $promotion): JsonResponse
    {
        $v = $request->validate([
            'code' => ['required', 'string', 'max:40', Rule::unique('promotions', 'code')->ignore($promotion->id)],
            'name' => 'required|string|max:140',
            'type' => 'required|in:percent,fixed',
            'value' => 'required|integer|min:1',
            'min_order_amount' => 'nullable|integer|min:0',
            'max_discount' => 'nullable|integer|min:0',
            'usage_limit' => 'nullable|integer|min:1',
            'starts_at' => 'nullable|date',
            'expires_at' => 'nullable|date|after_or_equal:starts_at',
            'active' => 'boolean',
        ]);

        if ($v['type'] === 'percent' && (int) $v['value'] > 100) {
            throw ValidationException::withMessages(['value' => ['Mức giảm phần trăm tối đa là 100%.']]);
        }

        $promotion->update([
            'code' => strtoupper(trim($v['code'])),
            'name' => $v['name'],
            'type' => $v['type'],
            'value' => (int) $v['value'],
            'min_order_amount' => (int) ($v['min_order_amount'] ?? 0),
            'max_discount' => ! empty($v['max_discount']) ? (int) $v['max_discount'] : null,
            'usage_limit' => ! empty($v['usage_limit']) ? (int) $v['usage_limit'] : null,
            'starts_at' => ! empty($v['starts_at']) ? Carbon::parse($v['starts_at'])->startOfDay() : null,
            'expires_at' => ! empty($v['expires_at']) ? Carbon::parse($v['expires_at'])->endOfDay() : null,
            'active' => $v['active'] ?? $promotion->active,
        ]);

        return response()->json(['message' => 'Đã cập nhật mã khuyến mãi '.$promotion->code.'.', 'data' => $promotion]);
    }

    public function destroyPromotion(Promotion $promotion): JsonResponse
    {
        if ($promotion->orders()->exists()) {
            return response()->json([
                'message' => "Không thể xóa mã \"{$promotion->code}\" vì đã được áp dụng trong đơn hàng. Hãy tắt trạng thái Kích hoạt.",
            ], 422);
        }
        $promotion->delete();

        return response()->json(['message' => 'Đã xóa mã khuyến mãi.']);
    }

    // ==================== CONTACTS ====================

    public function contacts(Request $request): JsonResponse
    {
        $q = Contact::query();
        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($s) => $s->whereLike('name', "%{$kw}%")
                ->orWhereLike('phone', "%{$kw}%")
                ->orWhereLike('subject', "%{$kw}%"));
        }
        if ($status = trim((string) $request->query('status', ''))) {
            if ($status !== 'all') {
                $q->where('status', $status);
            }
        }
        $p = $q->orderByDesc('id')->paginate(10);

        return response()->json([
            'data' => collect($p->items())->map(fn (Contact $c) => [
                'id' => $c->id,
                'name' => $c->name,
                'email' => $c->email,
                'phone' => $c->phone,
                'subject' => $c->subject,
                'message' => $c->message,
                'status' => $c->status,
                'admin_reply' => $c->admin_reply,
                'replied_at' => $c->replied_at?->format('H:i d/m/Y'),
                'created_at' => $c->created_at?->format('H:i d/m/Y'),
            ]),
            'meta' => ['current_page' => $p->currentPage(), 'last_page' => $p->lastPage(), 'total' => $p->total()],
        ]);
    }

    public function replyContact(Request $request, Contact $contact): JsonResponse
    {
        $v = $request->validate([
            'status' => 'required|in:new,replied,resolved',
            'admin_reply' => 'required|string|min:3|max:2000',
        ], [
            'admin_reply.required' => 'Vui lòng nhập nội dung ghi chú / phản hồi cho khách hàng.',
        ]);

        $contact->update([
            'status' => $v['status'] === 'new' ? 'replied' : $v['status'],
            'admin_reply' => $v['admin_reply'],
            'replied_at' => Carbon::now(),
        ]);

        return response()->json([
            'message' => 'Đã ghi nhận phản hồi liên hệ thành công.',
            'data' => $contact,
        ]);
    }

    public function destroyContact(Contact $contact): JsonResponse
    {
        if ($contact->status === 'new') {
            return response()->json([
                'message' => 'Vui lòng xử lý / phản hồi liên hệ này trước khi xóa.',
            ], 422);
        }

        $contact->delete();

        return response()->json(['message' => 'Đã xóa liên hệ đã xử lý.']);
    }

    // ==================== STOCK MOVEMENTS (NHẬP / XUẤT KHO) ====================

    public function stockMovements(Request $request): JsonResponse
    {
        $q = StockMovement::with(['items.bouquet:id,name,sku', 'creator:id,name']);

        if ($kw = trim((string) $request->query('q', ''))) {
            $q->where(fn ($s) => $s->whereLike('code', "%{$kw}%")
                ->orWhereLike('partner_name', "%{$kw}%")
                ->orWhereLike('reason', "%{$kw}%"));
        }
        if ($type = trim((string) $request->query('type', ''))) {
            if (in_array($type, ['in', 'out'], true)) {
                $q->where('type', $type);
            }
        }

        $p = $q->orderByDesc('id')->paginate(10);

        return response()->json([
            'data' => collect($p->items())->map(fn (StockMovement $m) => [
                'id' => $m->id,
                'code' => $m->code,
                'type' => $m->type,
                'partner_name' => $m->partner_name,
                'reason' => $m->reason,
                'note' => $m->note,
                'total_qty' => $m->total_qty,
                'total_value' => $m->total_value,
                'creator' => $m->creator?->name,
                'created_at' => $m->created_at?->format('H:i d/m/Y'),
                'items' => $m->items->map(fn (StockMovementItem $it) => [
                    'id' => $it->id,
                    'bouquet_id' => $it->bouquet_id,
                    'product_name' => $it->bouquet?->name,
                    'sku' => $it->bouquet?->sku,
                    'quantity' => $it->quantity,
                    'unit_cost' => $it->unit_cost,
                    'stock_after' => $it->stock_after,
                ]),
            ]),
            'meta' => ['current_page' => $p->currentPage(), 'last_page' => $p->lastPage(), 'total' => $p->total()],
            'inventory' => Bouquet::orderBy('stock')->get(['id', 'name', 'sku', 'stock', 'price', 'active']),
        ]);
    }

    public function storeStockMovement(Request $request): JsonResponse
    {
        $v = $request->validate([
            'type' => 'required|in:in,out',
            'partner_name' => 'required|string|max:160',
            'reason' => 'required|string|max:200',
            'note' => 'nullable|string|max:1000',
            'items' => 'required|array|min:1|max:30',
            'items.*.bouquet_id' => 'required|integer|exists:bouquets,id',
            'items.*.quantity' => 'required|integer|min:1|max:5000',
            'items.*.unit_cost' => 'nullable|integer|min:0|max:100000000',
        ], [
            'partner_name.required' => 'Vui lòng nhập tên nhà cung cấp / đơn vị nhận.',
            'reason.required' => 'Vui lòng nhập lý do nhập hoặc xuất kho.',
            'items.required' => 'Phiếu kho cần ít nhất 1 sản phẩm.',
        ]);

        $movement = DB::transaction(function () use ($v) {
            $prefix = $v['type'] === 'in' ? 'NK' : 'XK';
            $code = $prefix.date('ymd').strtoupper(Str::random(4));

            $totalQty = 0;
            $totalVal = 0;
            $rows = [];

            foreach ($v['items'] as $line) {
                /** @var Bouquet $bq */
                $bq = Bouquet::lockForUpdate()->findOrFail($line['bouquet_id']);
                $qty = (int) $line['quantity'];
                $cost = (int) ($line['unit_cost'] ?? round($bq->price * 0.55));

                if ($v['type'] === 'out') {
                    if ($bq->stock < $qty) {
                        throw ValidationException::withMessages([
                            'items' => ["Sản phẩm \"{$bq->name}\" chỉ còn {$bq->stock} trong kho, không đủ để xuất {$qty}."],
                        ]);
                    }
                    $bq->decrement('stock', $qty);
                } else {
                    $bq->increment('stock', $qty);
                }

                $bq->refresh();
                $totalQty += $qty;
                $totalVal += $qty * $cost;

                $rows[] = [
                    'bouquet_id' => $bq->id,
                    'quantity' => $qty,
                    'unit_cost' => $cost,
                    'stock_after' => $bq->stock,
                ];
            }

            $mv = StockMovement::create([
                'code' => $code,
                'type' => $v['type'],
                'partner_name' => $v['partner_name'],
                'reason' => $v['reason'],
                'note' => $v['note'] ?? null,
                'total_qty' => $totalQty,
                'total_value' => $totalVal,
                'created_by' => Auth::id(),
            ]);

            foreach ($rows as $r) {
                StockMovementItem::create($r + ['stock_movement_id' => $mv->id]);
            }

            return $mv;
        });

        Cache::forget(CatalogController::CACHE_KEY);

        return response()->json([
            'message' => ($v['type'] === 'in' ? 'Đã lập phiếu nhập kho ' : 'Đã lập phiếu xuất kho ').$movement->code.' thành công.',
            'code' => $movement->code,
        ], 201);
    }
}

<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>Hóa đơn {{ $order->code }}</title>
<style>
    /* BẮT BUỘC dùng DejaVu Sans: font mặc định của dompdf không có chữ tiếng Việt có dấu. */
    * { font-family: 'DejaVu Sans', sans-serif; }
    body { font-size: 12px; color: #222; margin: 0; }
    h1 { font-size: 20px; margin: 0 0 4px; color: #8a2846; }
    .muted { color: #666; }
    .head { width: 100%; margin-bottom: 18px; border-bottom: 2px solid #8a2846; padding-bottom: 10px; }
    .head td { vertical-align: top; }
    .right { text-align: right; }
    .box { width: 100%; margin-bottom: 16px; }
    .box td { vertical-align: top; width: 50%; padding-right: 12px; }
    .label { font-weight: bold; margin-bottom: 4px; }
    table.items { width: 100%; border-collapse: collapse; }
    table.items th { background: #f6e9ee; text-align: left; padding: 7px 6px; border-bottom: 1px solid #d9c3cb; }
    table.items td { padding: 7px 6px; border-bottom: 1px solid #eee; }
    table.items .num { text-align: right; white-space: nowrap; }
    table.sum { width: 45%; margin-left: 55%; margin-top: 12px; border-collapse: collapse; }
    table.sum td { padding: 4px 6px; }
    table.sum .total td { font-size: 14px; font-weight: bold; border-top: 1px solid #8a2846; color: #8a2846; }
    .foot { margin-top: 28px; text-align: center; font-size: 11px; }
</style>
</head>
<body>
    @php($money = fn ($v) => number_format((int) $v, 0, ',', '.').' đ')

    <table class="head">
        <tr>
            <td>
                <h1>{{ $shop['name'] }}</h1>
                <div class="muted">{{ $shop['address'] }}</div>
                <div class="muted">Hotline: {{ $shop['phone'] }}</div>
            </td>
            <td class="right">
                <h1>HÓA ĐƠN BÁN HÀNG</h1>
                <div>Mã đơn: <strong>{{ $order->code }}</strong></div>
                <div class="muted">Ngày đặt: {{ $order->created_at?->timezone(config('app.timezone'))->format('d/m/Y H:i') }}</div>
            </td>
        </tr>
    </table>

    <table class="box">
        <tr>
            <td>
                <div class="label">Người nhận</div>
                {{-- {{ }} của Blade tự escape HTML: ghi chú có thẻ <script> cũng không chạy được trong hóa đơn. --}}
                <div>{{ $order->customer_name }} – {{ $order->customer_phone }}</div>
                @if ($order->customer_email)
                    <div>{{ $order->customer_email }}</div>
                @endif
                <div>{{ $order->address }}</div>
            </td>
            <td>
                <div class="label">Thông tin đơn</div>
                <div>Trạng thái: {{ $order->statusLabel() }}</div>
                <div>Thanh toán: {{ $order->paymentMethodLabel() }} ({{ $order->isPaid() ? 'Đã thanh toán' : 'Chưa thanh toán' }})</div>
                @if ($order->delivery_date)
                    <div>Giao hoa: {{ $order->delivery_date->format('d/m/Y') }}, {{ $order->delivery_slot }}</div>
                @endif
            </td>
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr>
                <th style="width: 6%">#</th>
                <th>Sản phẩm</th>
                <th class="num">Đơn giá</th>
                <th class="num">SL</th>
                <th class="num">Thành tiền</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($order->orderItems as $i => $item)
                <tr>
                    <td>{{ $i + 1 }}</td>
                    {{-- Tên và giá LÚC MUA lấy từ order_items, không đổi khi admin sửa sản phẩm. --}}
                    <td>{{ $item->product_name }}</td>
                    <td class="num">{{ $money($item->unit_price) }}</td>
                    <td class="num">{{ $item->quantity }}</td>
                    <td class="num">{{ $money($item->line_total) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="sum">
        <tr><td>Tạm tính</td><td class="right">{{ $money($order->subtotal ?: $order->total) }}</td></tr>
        <tr>
            <td>Giảm giá @if ($order->promo_code)({{ $order->promo_code }})@endif</td>
            <td class="right">- {{ $money($order->discount_amount) }}</td>
        </tr>
        <tr><td>Phí giao hoa</td><td class="right">Miễn phí</td></tr>
        <tr class="total"><td>Tổng cộng</td><td class="right">{{ $money($order->total) }}</td></tr>
    </table>

    @if ($order->card_message)
        <p><strong>Lời nhắn trên thiệp:</strong> {{ $order->card_message }}</p>
    @endif
    @if ($order->note)
        <p><strong>Ghi chú:</strong> {{ $order->note }}</p>
    @endif

    <div class="foot muted">Cảm ơn bạn đã chọn {{ $shop['name'] }}!</div>
</body>
</html>

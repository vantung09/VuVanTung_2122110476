import Link from "next/link";
import { notFound } from "next/navigation";
import DemoForm from "@/components/ui/DemoForm";
import StatusBadge from "@/components/admin/StatusBadge";
import { getOrderItems, members, orders, PAYMENT_METHODS } from "@/data/mock";
import { formatDateTime, formatPrice } from "@/lib/format";

export async function generateMetadata({ params }) {
  const { code } = await params;
  return { title: `Đơn ${code}` };
}

export default async function MyOrderDetailPage({ params }) {
  const { code } = await params;
  const me = members[0];
  // Chỉ xem được đơn của chính mình, giống API trả 404 khi không phải chủ đơn.
  const order = orders.find((o) => o.code === code && o.user_id === me.id);
  if (!order) notFound();
  const items = getOrderItems(order.id);

  return (
    <div className="space-y-4 rounded-lg border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Đơn {order.code}</h1>
        <StatusBadge type="order" value={order.status} />
      </div>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <p><span className="text-gray-500">Ngày đặt:</span> {formatDateTime(order.created_at)}</p>
        <p><span className="text-gray-500">Thanh toán:</span> {PAYMENT_METHODS[order.payment_method]}</p>
        <p><span className="text-gray-500">Người nhận:</span> {order.customer_name} · {order.customer_phone}</p>
        <p><span className="text-gray-500">Địa chỉ:</span> {order.address}</p>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left"><tr><th className="p-2">Sản phẩm</th><th className="p-2">Đơn giá</th><th className="p-2">SL</th><th className="p-2 text-right">Thành tiền</th></tr></thead>
        <tbody className="[&_td]:border-t [&_td]:p-2">
          {items.map((i) => (
            <tr key={i.id}><td>{i.product_name}</td><td>{formatPrice(i.unit_price)}</td><td>{i.quantity}</td><td className="text-right">{formatPrice(i.line_total)}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="ml-auto max-w-xs space-y-1 text-sm">
        <p className="flex justify-between"><span>Tạm tính</span><span>{formatPrice(order.subtotal)}</span></p>
        {order.discount_amount > 0 && <p className="flex justify-between"><span>Giảm giá ({order.promo_code})</span><span>-{formatPrice(order.discount_amount)}</span></p>}
        <p className="flex justify-between text-base font-semibold"><span>Tổng cộng</span><span className="text-accent">{formatPrice(order.total)}</span></p>
      </div>
      <div className="flex gap-2">
        <Link href="/account/orders" className="btn-outline">Quay lại</Link>
        {/* Chỉ đơn "Chờ xác nhận" mới được khách tự hủy */}
        {order.status === "pending" && (
          <DemoForm message="Đã gửi yêu cầu hủy đơn (dữ liệu mẫu).">
            <button className="btn bg-accent hover:bg-red-700">Hủy đơn</button>
          </DemoForm>
        )}
      </div>
    </div>
  );
}

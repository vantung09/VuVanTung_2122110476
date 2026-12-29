import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import Table from "@/components/admin/Table";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";
import StatusBadge from "@/components/admin/StatusBadge";
import { getOrderItems, ORDER_STATUS, orders, PAYMENT_METHODS } from "@/data/mock";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";

export const metadata = { title: "Chi tiết đơn hàng" };

// Thứ tự trạng thái giống Order::STATUS_FLOW bên Laravel.
const NEXT_STATUS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipping", "cancelled"],
  shipping: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export default async function AdminOrderDetailPage({ params }) {
  const { id } = await params;
  const order = orders.find((o) => o.id === Number(id));
  if (!order) notFound();
  const items = getOrderItems(order.id);
  const next = NEXT_STATUS[order.status];

  return (
    <div className="space-y-4">
      <PageHeader title={`Đơn ${order.code}`} />
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="grid gap-2 rounded-lg border bg-white p-4 text-sm sm:grid-cols-2">
            <p><span className="text-gray-500">Khách hàng:</span> {order.customer_name}</p>
            <p><span className="text-gray-500">SĐT:</span> {order.customer_phone}</p>
            <p><span className="text-gray-500">Email:</span> {order.customer_email}</p>
            <p><span className="text-gray-500">Địa chỉ:</span> {order.address}</p>
            <p><span className="text-gray-500">Ngày đặt:</span> {formatDateTime(order.created_at)}</p>
            <p><span className="text-gray-500">Giao:</span> {formatDate(order.delivery_date)} · {order.delivery_slot}</p>
            <p><span className="text-gray-500">Thanh toán:</span> {PAYMENT_METHODS[order.payment_method]} — {order.status === "completed" ? "Đã thanh toán" : "Chưa thanh toán"}</p>
            {order.note && <p><span className="text-gray-500">Ghi chú:</span> {order.note}</p>}
          </div>
          <Table columns={["Sản phẩm", "Đơn giá", "SL", "Thành tiền"]}>
            {items.map((i) => (
              <tr key={i.id}><td>{i.product_name}</td><td>{formatPrice(i.unit_price)}</td><td>{i.quantity}</td><td>{formatPrice(i.line_total)}</td></tr>
            ))}
          </Table>
          <div className="ml-auto max-w-xs space-y-1 text-sm">
            <p className="flex justify-between"><span>Tạm tính</span><span>{formatPrice(order.subtotal)}</span></p>
            {order.discount_amount > 0 && <p className="flex justify-between"><span>Giảm ({order.promo_code})</span><span>-{formatPrice(order.discount_amount)}</span></p>}
            <p className="flex justify-between text-base font-semibold"><span>Tổng cộng</span><span className="text-accent">{formatPrice(order.total)}</span></p>
          </div>
        </div>

        <aside className="h-fit space-y-3 rounded-lg border bg-white p-4 text-sm">
          <p className="flex items-center justify-between font-semibold">Trạng thái <StatusBadge type="order" value={order.status} /></p>
          {next.length > 0 ? (
            <DemoForm className="space-y-3" message="Đã cập nhật trạng thái (dữ liệu mẫu).">
              <Field label="Chuyển sang">
                <select name="status" className="input">
                  {next.map((s) => <option key={s} value={s}>{ORDER_STATUS[s]}</option>)}
                </select>
              </Field>
              <Field label="Ghi chú" hint="Bắt buộc khi hủy đơn."><textarea name="note" rows={2} className="input" /></Field>
              <button className="btn w-full">Cập nhật</button>
            </DemoForm>
          ) : (
            <p className="text-gray-500">Đơn đã kết thúc, không đổi trạng thái được.</p>
          )}
          <button className="btn-outline w-full">Tải hóa đơn PDF</button>
          <Link href="/admin/orders" className="block text-center text-brand hover:underline">← Danh sách đơn</Link>
        </aside>
      </div>
    </div>
  );
}

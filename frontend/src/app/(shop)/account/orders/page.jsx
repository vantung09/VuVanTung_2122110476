import Link from "next/link";
import StatusBadge from "@/components/admin/StatusBadge";
import { members, orders } from "@/data/mock";
import { formatDate, formatPrice } from "@/lib/format";

export const metadata = { title: "Đơn hàng của tôi" };

export default function MyOrdersPage() {
  const me = members[0];
  const mine = orders.filter((o) => o.user_id === me.id).sort((a, b) => b.id - a.id);

  return (
    <div className="rounded-lg border bg-white">
      <h1 className="border-b p-4 text-xl font-semibold">Đơn hàng của tôi</h1>
      {mine.length === 0 ? (
        <p className="p-4 text-gray-500">Bạn chưa có đơn hàng nào.</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr><th className="p-3">Mã đơn</th><th className="p-3">Ngày đặt</th><th className="p-3">Tổng tiền</th><th className="p-3">Trạng thái</th></tr>
          </thead>
          <tbody className="[&_td]:border-t [&_td]:p-3">
            {mine.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/account/orders/${o.code}`} className="font-medium text-brand hover:underline">{o.code}</Link></td>
                <td>{formatDate(o.created_at)}</td>
                <td>{formatPrice(o.total)}</td>
                <td><StatusBadge type="order" value={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

import Link from "next/link";
import StatCard from "@/components/admin/StatCard";
import Table from "@/components/admin/Table";
import StatusBadge from "@/components/admin/StatusBadge";
import { contacts, members, orders, products } from "@/data/mock";
import { formatDateTime, formatPrice } from "@/lib/format";

// Template "%s | Admin" của admin/layout chỉ áp cho trang con, nên trang /admin tự ghi đủ tiêu đề.
export const metadata = { title: { absolute: "Tổng quan | Admin" } };

export default function DashboardPage() {
  // Doanh thu chỉ tính đơn đã hoàn tất.
  const revenue = orders.filter((o) => o.status === "completed").reduce((s, o) => s + o.total, 0);
  const pending = orders.filter((o) => o.status === "pending").length;
  const lowStock = products.filter((p) => p.stock <= 5).length;
  const recent = [...orders].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Tổng quan</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Doanh thu" value={formatPrice(revenue)} note="Đơn hoàn tất" />
        <StatCard label="Đơn chờ xác nhận" value={pending} note={`Tổng ${orders.length} đơn`} />
        <StatCard label="Khách hàng" value={members.length} />
        <StatCard label="Sắp hết hàng" value={lowStock} note={`Liên hệ mới: ${contacts.filter((c) => c.status === "new").length}`} />
      </div>
      <div>
        <h2 className="mb-2 font-semibold">Đơn hàng gần đây</h2>
        <Table columns={["Mã đơn", "Khách hàng", "Ngày đặt", "Tổng tiền", "Trạng thái"]}>
          {recent.map((o) => (
            <tr key={o.id}>
              <td><Link href={`/admin/orders/${o.id}`} className="font-medium text-brand hover:underline">{o.code}</Link></td>
              <td>{o.customer_name}</td>
              <td>{formatDateTime(o.created_at)}</td>
              <td>{formatPrice(o.total)}</td>
              <td><StatusBadge type="order" value={o.status} /></td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import StatCard from "@/components/admin/StatCard";
import Table from "@/components/admin/Table";
import StatusBadge from "@/components/admin/StatusBadge";
import { members, orders } from "@/data/mock";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";

export const metadata = { title: "Chi tiết khách hàng" };

// Bài tập 6: thông tin một thành viên và các đơn hàng của người đó (orders.user_id = members.id).
export default async function AdminUserDetailPage({ params }) {
  const { id } = await params;
  const member = members.find((m) => m.id === Number(id));
  if (!member) notFound();

  const list = orders.filter((o) => o.user_id === member.id).sort((a, b) => b.created_at.localeCompare(a.created_at));
  // Chỉ tính tiền các đơn đã hoàn tất, giống cách tính doanh thu ở trang Tổng quan.
  const spent = list.filter((o) => o.status === "completed").reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-4">
      <PageHeader title={member.name} />
      <div className="grid gap-2 rounded-lg border bg-white p-4 text-sm sm:grid-cols-2">
        <p><span className="text-gray-500">Email:</span> {member.email}</p>
        <p><span className="text-gray-500">SĐT:</span> {member.phone}</p>
        <p><span className="text-gray-500">Địa chỉ:</span> {member.address}</p>
        <p><span className="text-gray-500">Ngày tạo:</span> {formatDate(member.created_at)}</p>
        <p><span className="text-gray-500">Trạng thái:</span> <StatusBadge value={member.status === "active"} labels={["Hoạt động", "Đã khóa"]} /></p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Số đơn hàng" value={list.length} />
        <StatCard label="Đã chi tiêu" value={formatPrice(spent)} note="Đơn hoàn tất" />
      </div>
      <h2 className="font-semibold">Đơn hàng</h2>
      <Table columns={["Mã đơn", "Ngày đặt", "Tổng tiền", "Trạng thái"]} empty="Khách hàng chưa có đơn nào.">
        {list.map((o) => (
          <tr key={o.id}>
            <td><Link href={`/admin/orders/${o.id}`} className="font-medium text-brand hover:underline">{o.code}</Link></td>
            <td>{formatDateTime(o.created_at)}</td>
            <td>{formatPrice(o.total)}</td>
            <td><StatusBadge type="order" value={o.status} /></td>
          </tr>
        ))}
      </Table>
      <Link href="/admin/users" className="inline-block text-sm text-brand hover:underline">← Danh sách khách hàng</Link>
    </div>
  );
}

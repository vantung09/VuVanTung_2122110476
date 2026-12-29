import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import SearchForm from "@/components/admin/SearchForm";
import Table from "@/components/admin/Table";
import StatusBadge from "@/components/admin/StatusBadge";
import { members, orders } from "@/data/mock";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Khách hàng" };

export default async function UsersPage({ searchParams }) {
  const { q = "" } = await searchParams;
  const k = q.toLowerCase().trim();
  const list = members.filter((m) => !k || [m.name, m.email, m.phone].some((v) => v?.toLowerCase().includes(k)));

  return (
    <div>
      <PageHeader title="Khách hàng" />
      <SearchForm action="/admin/users" defaultValue={q} placeholder="Tên, email, SĐT" />
      <Table columns={["Họ tên", "Email", "SĐT", "Số đơn", "Ngày tạo", "Trạng thái", ""]}>
        {list.map((m) => {
          const active = m.status === "active";
          return (
            <tr key={m.id}>
              <td><Link href={`/admin/users/${m.id}`} className="font-medium text-brand hover:underline">{m.name}</Link></td>
              <td>{m.email}</td>
              <td>{m.phone}</td>
              <td>{orders.filter((o) => o.user_id === m.id).length}</td>
              <td>{formatDate(m.created_at)}</td>
              <td><StatusBadge value={active} labels={["Hoạt động", "Đã khóa"]} /></td>
              <td><button className={active ? "text-accent hover:underline" : "text-brand hover:underline"}>{active ? "Khóa" : "Mở khóa"}</button></td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}

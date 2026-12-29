import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import SearchForm from "@/components/admin/SearchForm";
import Table from "@/components/admin/Table";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/admin/StatusBadge";
import { ORDER_STATUS, orders } from "@/data/mock";
import { formatDateTime, formatPrice } from "@/lib/format";
import { paginate } from "@/lib/paginate";

export const metadata = { title: "Đơn hàng" };

// Giống GET /api/v1/admin/orders?keyword=&status=
export default async function AdminOrdersPage({ searchParams }) {
  const { q = "", status = "", page } = await searchParams;
  const k = q.toLowerCase().trim();
  const list = orders
    .filter((o) => !status || o.status === status)
    .filter((o) => !k || [o.code, o.customer_name, o.customer_phone, o.customer_email].some((v) => v?.toLowerCase().includes(k)))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const { data, meta } = paginate(list, page, 10);

  return (
    <div>
      <PageHeader title="Đơn hàng" />
      <SearchForm action="/admin/orders" defaultValue={q} placeholder="Mã đơn, tên, SĐT, email">
        <select name="status" defaultValue={status} className="input w-44">
          <option value="">Mọi trạng thái</option>
          {Object.entries(ORDER_STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </SearchForm>
      <Table columns={["Mã đơn", "Khách hàng", "SĐT", "Ngày đặt", "Tổng tiền", "Trạng thái"]}>
        {data.map((o) => (
          <tr key={o.id}>
            <td><Link href={`/admin/orders/${o.id}`} className="font-medium text-brand hover:underline">{o.code}</Link></td>
            <td>{o.customer_name}</td>
            <td>{o.customer_phone}</td>
            <td>{formatDateTime(o.created_at)}</td>
            <td>{formatPrice(o.total)}</td>
            <td><StatusBadge type="order" value={o.status} /></td>
          </tr>
        ))}
      </Table>
      <Pagination meta={meta} basePath="/admin/orders" query={{ q, status }} />
    </div>
  );
}

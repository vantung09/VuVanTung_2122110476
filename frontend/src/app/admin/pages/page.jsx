import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import Table from "@/components/admin/Table";
import StatusBadge from "@/components/admin/StatusBadge";
import { pages } from "@/data/mock";

export const metadata = { title: "Trang đơn" };

// Form thêm / sửa trang đơn làm ở Buổi 3 nên chưa có nút dẫn tới (tránh bấm ra trang 404).
export default function AdminPagesPage() {
  return (
    <div>
      <PageHeader title="Trang đơn" />
      <Table columns={["Thứ tự", "Tiêu đề", "Đường dẫn", "Trạng thái"]}>
        {pages.map((p) => (
          <tr key={p.id}>
            <td>{p.sort}</td>
            <td className="font-medium">{p.title}</td>
            <td><Link href={`/pages/${p.slug}`} className="text-brand hover:underline">/pages/{p.slug}</Link></td>
            <td><StatusBadge value={p.active} /></td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

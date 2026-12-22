import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import Table from "@/components/admin/Table";
import StatusBadge from "@/components/ui/StatusBadge";
import { menus } from "@/data/mock";

export const metadata = { title: "Menu" };

const POSITIONS = { header: "Đầu trang", footer: "Chân trang" };

// ?position=footer để xem menu chân trang.
export default async function MenusPage({ searchParams }) {
  const { position = "header" } = await searchParams;
  const list = menus.filter((m) => m.position === position).sort((a, b) => a.sort - b.sort);

  return (
    <div>
      <PageHeader title="Menu" />
      <div className="mb-4 flex gap-2">
        {Object.entries(POSITIONS).map(([value, label]) => (
          <Link key={value} href={`/admin/menus?position=${value}`} className={value === position ? "btn" : "btn-outline"}>{label}</Link>
        ))}
      </div>
      <Table columns={["Thứ tự", "Tên", "Đường dẫn", "Mở", "Trạng thái"]}>
        {list.map((m) => (
          <tr key={m.id}>
            <td>{m.sort}</td>
            <td className="font-medium">{m.name}</td>
            <td className="font-mono text-xs">{m.url}</td>
            <td>{m.target === "_blank" ? "Tab mới" : "Cùng tab"}</td>
            <td><StatusBadge value={m.active} /></td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

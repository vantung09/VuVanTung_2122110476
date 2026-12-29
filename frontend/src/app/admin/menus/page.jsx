import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import Table from "@/components/admin/Table";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";
import StatusBadge from "@/components/admin/StatusBadge";
import { menus } from "@/data/mock";

export const metadata = { title: "Menu" };

const POSITIONS = { header: "Đầu trang", footer: "Chân trang" };

// ?position=footer để xem menu chân trang, thêm &edit=<id> để sửa một mục.
// Bảng menus của dự án chỉ có một cấp (không có parent_id) nên form không có ô "Menu cha".
export default async function MenusPage({ searchParams }) {
  const { position = "header", edit } = await searchParams;
  const list = menus.filter((m) => m.position === position).sort((a, b) => a.sort - b.sort);
  const editing = list.find((m) => m.id === Number(edit));

  return (
    <div>
      <PageHeader title="Menu" />
      <div className="mb-4 flex gap-2">
        {Object.entries(POSITIONS).map(([value, label]) => (
          <Link key={value} href={`/admin/menus?position=${value}`} className={value === position ? "btn" : "btn-outline"}>{label}</Link>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="h-fit rounded-lg border bg-white p-4">
          <h2 className="mb-3 font-semibold">{editing ? `Sửa: ${editing.name}` : "Thêm mục menu"}</h2>
          <DemoForm key={`${position}-${editing?.id ?? "new"}`} className="space-y-3">
            <Field label="Tên hiển thị"><input name="name" defaultValue={editing?.name ?? ""} required className="input" /></Field>
            <Field label="Đường dẫn"><input name="url" defaultValue={editing?.url ?? ""} placeholder="/products" required className="input" /></Field>
            <Field label="Cách mở">
              <select name="target" defaultValue={editing?.target ?? "_self"} className="input">
                <option value="_self">Cùng tab</option>
                <option value="_blank">Tab mới</option>
              </select>
            </Field>
            <Field label="Thứ tự"><input type="number" name="sort" defaultValue={editing?.sort ?? 0} className="input" /></Field>
            <input type="hidden" name="position" value={position} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={editing?.active ?? true} /> Hiển thị</label>
            <div className="flex gap-2">
              <button className="btn">{editing ? "Lưu" : "Thêm"}</button>
              {editing && <Link href={`/admin/menus?position=${position}`} className="btn-outline">Hủy</Link>}
            </div>
          </DemoForm>
        </div>
        <Table columns={["Thứ tự", "Tên", "Đường dẫn", "Mở", "Trạng thái", ""]}>
          {list.map((m) => (
            <tr key={m.id} className={editing?.id === m.id ? "bg-brand-soft" : ""}>
              <td>{m.sort}</td>
              <td className="font-medium">{m.name}</td>
              <td className="font-mono text-xs">{m.url}</td>
              <td>{m.target === "_blank" ? "Tab mới" : "Cùng tab"}</td>
              <td><StatusBadge value={m.active} /></td>
              <td className="whitespace-nowrap">
                <Link href={`/admin/menus?position=${position}&edit=${m.id}`} className="text-brand hover:underline">Sửa</Link>
                <button className="ml-3 text-accent hover:underline">Xóa</button>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}

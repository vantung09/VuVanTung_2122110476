import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import Table from "@/components/admin/Table";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";
import StatusBadge from "@/components/admin/StatusBadge";
import { categories, products } from "@/data/mock";

export const metadata = { title: "Danh mục" };

// Form và bảng trên cùng một trang. Bấm "Sửa" -> ?edit=<id>, form điền sẵn dữ liệu.
export default async function Page({ searchParams }) {
  const { edit } = await searchParams;
  const editing = categories.find((c) => c.id === Number(edit));

  return (
    <div>
      <PageHeader title="Danh mục" />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="h-fit rounded-lg border bg-white p-4">
          <h2 className="mb-3 font-semibold">{editing ? `Sửa: ${editing.name}` : "Thêm mới"}</h2>
          {/* key đổi theo bản ghi đang sửa để React dựng lại form với defaultValue mới */}
          <DemoForm key={editing?.id ?? "new"} className="space-y-3">
            <Field label="Tên"><input name="name" defaultValue={editing?.name ?? ""} required className="input" /></Field>
            <Field label="Slug" hint="Bỏ trống sẽ tự tạo từ tên."><input name="slug" defaultValue={editing?.slug ?? ""} className="input" /></Field>
            <Field label="Mô tả"><textarea name="description" rows={3} defaultValue={editing?.description ?? ""} className="input" /></Field>
            <Field label="Ảnh (đường dẫn)"><input name="image" defaultValue={editing?.image ?? ""} className="input" /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={editing?.featured ?? false} /> Nổi bật trang chủ</label>
            <Field label="Thứ tự"><input type="number" name="sort" defaultValue={editing?.sort ?? 0} className="input" /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={editing?.active ?? true} /> Hiển thị</label>
            <div className="flex gap-2">
              <button className="btn">{editing ? "Lưu" : "Thêm"}</button>
              {editing && <Link href="/admin/categories" className="btn-outline">Hủy</Link>}
            </div>
          </DemoForm>
        </div>
        <Table columns={["Tên", "Slug", "Số sản phẩm", "Nổi bật", "Trạng thái", ""]}>
          {categories.map((item) => (
            <tr key={item.id} className={editing?.id === item.id ? "bg-brand-soft" : ""}>
              <td className="font-medium">{item.name}</td>
              <td>{item.slug}</td>
              <td>{products.filter((p) => p.category_id === item.id).length}</td>
              <td>{item.featured ? "★" : ""}</td>
              <td><StatusBadge value={item.active} /></td>
              <td className="whitespace-nowrap">
                <Link href={`/admin/categories?edit=${item.id}`} className="text-brand hover:underline">Sửa</Link>
                {/* Còn sản phẩm thì API trả 422, không cho xóa */}
                <button className="ml-3 text-accent hover:underline disabled:text-gray-300" disabled={products.some((p) => p.category_id === item.id)}>Xóa</button>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}

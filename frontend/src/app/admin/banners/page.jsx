import Image from "next/image";
import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import Table from "@/components/admin/Table";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";
import StatusBadge from "@/components/admin/StatusBadge";
import { banners } from "@/data/mock";

export const metadata = { title: "Banner" };

// Trang chủ hiện banner đầu tiên có position "hero" và đang hiển thị.
export default async function BannersPage({ searchParams }) {
  const { edit } = await searchParams;
  const editing = banners.find((b) => b.id === Number(edit));
  const list = [...banners].sort((a, b) => a.sort - b.sort);

  return (
    <div>
      <PageHeader title="Banner" />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="h-fit rounded-lg border bg-white p-4">
          <h2 className="mb-3 font-semibold">{editing ? "Sửa banner" : "Thêm banner"}</h2>
          <DemoForm key={editing?.id ?? "new"} className="space-y-3">
            <Field label="Tiêu đề"><input name="title" defaultValue={editing?.title ?? ""} required className="input" /></Field>
            <Field label="Mô tả ngắn"><textarea name="subtitle" rows={2} defaultValue={editing?.subtitle ?? ""} className="input" /></Field>
            <Field label="Ảnh (đường dẫn)"><input name="image" defaultValue={editing?.image ?? ""} required className="input" /></Field>
            <Field label="Liên kết"><input name="link_url" defaultValue={editing?.link_url ?? ""} placeholder="/products" className="input" /></Field>
            <Field label="Chữ trên nút"><input name="button_text" defaultValue={editing?.button_text ?? ""} className="input" /></Field>
            <Field label="Thứ tự"><input type="number" name="sort" defaultValue={editing?.sort ?? 0} className="input" /></Field>
            <input type="hidden" name="position" value={editing?.position ?? "hero"} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={editing?.active ?? true} /> Hiển thị</label>
            <div className="flex gap-2">
              <button className="btn">{editing ? "Lưu" : "Thêm"}</button>
              {editing && <Link href="/admin/banners" className="btn-outline">Hủy</Link>}
            </div>
          </DemoForm>
        </div>
        <Table columns={["Thứ tự", "Ảnh", "Tiêu đề", "Vị trí", "Liên kết", "Trạng thái", ""]}>
          {list.map((b) => (
            <tr key={b.id} className={editing?.id === b.id ? "bg-brand-soft" : ""}>
              <td>{b.sort}</td>
              <td>
                <div className="relative h-10 w-16 overflow-hidden rounded bg-gray-100">
                  <Image src={b.image} alt={b.title} fill sizes="64px" className="object-cover" />
                </div>
              </td>
              <td className="font-medium">{b.title}</td>
              <td>{b.position}</td>
              <td className="font-mono text-xs">{b.link_url}</td>
              <td><StatusBadge value={b.active} /></td>
              <td className="whitespace-nowrap">
                <Link href={`/admin/banners?edit=${b.id}`} className="text-brand hover:underline">Sửa</Link>
                <button className="ml-3 text-accent hover:underline">Xóa</button>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}

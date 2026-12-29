import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import Table from "@/components/admin/Table";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";
import StatusBadge from "@/components/admin/StatusBadge";
import { postCategories, posts } from "@/data/mock";

export const metadata = { title: "Chủ đề bài viết" };

// Cùng khuôn mẫu với trang Danh mục: form bên trái, bảng bên phải, ?edit=<id> để sửa.
export default async function PostCategoriesPage({ searchParams }) {
  const { edit } = await searchParams;
  const editing = postCategories.find((c) => c.id === Number(edit));
  const countPosts = (id) => posts.filter((p) => p.post_category_id === id).length;

  return (
    <div>
      <PageHeader title="Chủ đề bài viết" />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="h-fit rounded-lg border bg-white p-4">
          <h2 className="mb-3 font-semibold">{editing ? `Sửa: ${editing.name}` : "Thêm chủ đề"}</h2>
          <DemoForm key={editing?.id ?? "new"} className="space-y-3">
            <Field label="Tên chủ đề"><input name="name" defaultValue={editing?.name ?? ""} required className="input" /></Field>
            <Field label="Slug" hint="Bỏ trống sẽ tự tạo từ tên."><input name="slug" defaultValue={editing?.slug ?? ""} className="input" /></Field>
            <Field label="Mô tả"><textarea name="description" rows={3} defaultValue={editing?.description ?? ""} className="input" /></Field>
            <Field label="Thứ tự"><input type="number" name="sort" defaultValue={editing?.sort ?? 0} className="input" /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={editing?.active ?? true} /> Hiển thị</label>
            <div className="flex gap-2">
              <button className="btn">{editing ? "Lưu" : "Thêm"}</button>
              {editing && <Link href="/admin/post-categories" className="btn-outline">Hủy</Link>}
            </div>
          </DemoForm>
        </div>
        <Table columns={["Tên chủ đề", "Slug", "Số bài viết", "Trạng thái", ""]}>
          {postCategories.map((c) => (
            <tr key={c.id} className={editing?.id === c.id ? "bg-brand-soft" : ""}>
              <td className="font-medium">{c.name}</td>
              <td>{c.slug}</td>
              <td>{countPosts(c.id)}</td>
              <td><StatusBadge value={c.active} /></td>
              <td className="whitespace-nowrap">
                <Link href={`/admin/post-categories?edit=${c.id}`} className="text-brand hover:underline">Sửa</Link>
                <button className="ml-3 text-accent hover:underline">Xóa</button>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}

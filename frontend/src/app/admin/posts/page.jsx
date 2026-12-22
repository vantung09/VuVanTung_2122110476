import PageHeader from "@/components/admin/PageHeader";
import SearchForm from "@/components/admin/SearchForm";
import Table from "@/components/admin/Table";
import { postCategories, posts } from "@/data/mock";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Bài viết" };

export default async function AdminPostsPage({ searchParams }) {
  const { q = "" } = await searchParams;
  const list = posts.filter((p) => !q || p.title.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.id - a.id);

  return (
    <div>
      <PageHeader title="Bài viết" />
      <SearchForm action="/admin/posts" defaultValue={q} placeholder="Tiêu đề" />
      <Table columns={["Tiêu đề", "Chuyên mục", "Tác giả", "Lượt xem", "Ngày đăng", "Trạng thái"]}>
        {list.map((p) => (
          <tr key={p.id}>
            <td className="max-w-sm font-medium">{p.title}</td>
            <td>{postCategories.find((c) => c.id === p.post_category_id)?.name}</td>
            <td>{p.author}</td>
            <td>{p.views}</td>
            <td>{formatDate(p.published_at)}</td>
            <td>
              {/* Chưa có ngày đăng -> Bản nháp */}
              {p.published_at
                ? <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Đã đăng</span>
                : <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">Bản nháp</span>}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

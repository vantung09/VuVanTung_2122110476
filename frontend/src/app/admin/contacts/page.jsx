import PageHeader from "@/components/admin/PageHeader";
import SearchForm from "@/components/admin/SearchForm";
import Table from "@/components/admin/Table";
import { contacts } from "@/data/mock";
import { formatDateTime } from "@/lib/format";

export const metadata = { title: "Liên hệ" };

const FILTERS = { "": "Tất cả", new: "Chưa xử lý", replied: "Đã phản hồi" };

export default async function ContactsPage({ searchParams }) {
  const { q = "", status = "" } = await searchParams;
  const k = q.toLowerCase().trim();
  const list = contacts
    .filter((c) => !status || c.status === status)
    .filter((c) => !k || [c.name, c.email, c.subject].some((v) => v?.toLowerCase().includes(k)))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <div>
      <PageHeader title="Liên hệ" />
      <SearchForm action="/admin/contacts" defaultValue={q} placeholder="Tên, email, chủ đề">
        <select name="status" defaultValue={status} className="input w-44">
          {Object.entries(FILTERS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </SearchForm>
      <Table columns={["Người gửi", "Chủ đề", "Nội dung", "Ngày gửi", "Trạng thái"]}>
        {list.map((c) => (
          <tr key={c.id}>
            <td><p className="font-medium">{c.name}</p><p className="text-xs text-gray-500">{c.email} · {c.phone}</p></td>
            <td>{c.subject}</td>
            <td className="max-w-md">{c.message}{c.admin_reply && <p className="mt-1 text-xs text-green-700">↳ {c.admin_reply}</p>}</td>
            <td className="whitespace-nowrap">{formatDateTime(c.created_at)}</td>
            <td>
              {c.status === "new"
                ? <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">Chưa xử lý</span>
                : <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Đã phản hồi</span>}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

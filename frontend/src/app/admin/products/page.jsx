import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import SearchForm from "@/components/admin/SearchForm";
import Table from "@/components/admin/Table";
import ProductThumb from "@/components/shop/ProductThumb";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/admin/StatusBadge";
import { getCategoryName, products } from "@/data/mock";
import { formatPrice } from "@/lib/format";
import { paginate } from "@/lib/paginate";

export const metadata = { title: "Sản phẩm" };

// Bài tập 5: số dòng mỗi trang. Giá trị lạ trên URL (vd. per_page=9999) quay về mặc định 5.
const PER_PAGE = [5, 10, 20];

export default async function AdminProductsPage({ searchParams }) {
  const { q = "", page, per_page } = await searchParams;
  const perPage = PER_PAGE.includes(Number(per_page)) ? Number(per_page) : PER_PAGE[0];
  const keyword = q.toLowerCase().trim();
  // Admin thấy cả sản phẩm đang ẩn; tìm theo tên hoặc SKU.
  const list = products
    .filter((p) => !keyword || p.name.toLowerCase().includes(keyword) || p.sku.toLowerCase().includes(keyword))
    .sort((a, b) => b.id - a.id);
  const { data, meta } = paginate(list, page, perPage);

  return (
    <div>
      <PageHeader title="Sản phẩm" actionHref="/admin/products/create" actionLabel="Thêm sản phẩm" />
      <SearchForm action="/admin/products" defaultValue={q} placeholder="Tên hoặc mã SKU">
        <select name="per_page" defaultValue={perPage} aria-label="Số dòng mỗi trang" className="input w-36">
          {PER_PAGE.map((n) => <option key={n} value={n}>{n} dòng/trang</option>)}
        </select>
      </SearchForm>
      <Table columns={["Ảnh", "Tên", "SKU", "Danh mục", "Giá", "Tồn", "Trạng thái", ""]}>
        {data.map((p) => (
          <tr key={p.id}>
            <td><ProductThumb product={p} className="w-12 rounded" sizes="48px" /></td>
            <td className="font-medium">{p.name}</td>
            <td>{p.sku}</td>
            <td>{getCategoryName(p.category_id)}</td>
            <td>
              {formatPrice(p.sale_price ?? p.price)}
              {p.sale_price !== null && <span className="block text-xs text-gray-400 line-through">{formatPrice(p.price)}</span>}
            </td>
            <td className={p.stock === 0 ? "font-medium text-red-600" : ""}>{p.stock}</td>
            <td><StatusBadge value={p.active} /></td>
            <td className="whitespace-nowrap">
              <Link href={`/admin/products/${p.id}/edit`} className="text-brand hover:underline">Sửa</Link>
              <button className="ml-3 text-accent hover:underline">Xóa</button>
            </td>
          </tr>
        ))}
      </Table>
      <Pagination meta={meta} basePath="/admin/products" query={{ q, per_page }} />
    </div>
  );
}

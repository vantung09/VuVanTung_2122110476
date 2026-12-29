import Link from "next/link";
import { brands, categories } from "@/data/mock";

export const PRICE_RANGES = [
  { value: "0-1000000", label: "Dưới 1 triệu" },
  { value: "1000000-2000000", label: "1 – 2 triệu" },
  { value: "2000000-", label: "Trên 2 triệu" },
];

export const SORTS = [
  { value: "", label: "Mới nhất" },
  { value: "price_asc", label: "Giá tăng dần" },
  { value: "price_desc", label: "Giá giảm dần" },
  { value: "best_selling", label: "Bán chạy" },
];

// Bộ lọc là form GET gửi tới /products. Mỗi select có name -> thành tham số URL:
// ?category=hoa-cuoi-cam-tay&brand=holland-flora&price=0-1000000&sort=price_asc
// defaultValue lấy từ URL hiện tại để giữ lựa chọn sau khi tải lại trang.
export default function FilterSidebar({ query }) {
  return (
    <form action="/products" className="space-y-4 rounded-lg border bg-white p-4 text-sm">
      {query.q && <input type="hidden" name="q" value={query.q} />}

      <div>
        <p className="mb-2 font-semibold">Danh mục</p>
        <select name="category" defaultValue={query.category ?? ""} className="input">
          <option value="">Tất cả</option>
          {categories
            .filter((c) => c.active)
            .map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
        </select>
      </div>

      <div>
        <p className="mb-2 font-semibold">Nguồn hoa</p>
        <select name="brand" defaultValue={query.brand ?? ""} className="input">
          <option value="">Tất cả</option>
          {brands
            .filter((b) => b.active)
            .map((b) => (
              <option key={b.id} value={b.slug}>
                {b.name}
              </option>
            ))}
        </select>
      </div>

      <div>
        <p className="mb-2 font-semibold">Khoảng giá</p>
        <select name="price" defaultValue={query.price ?? ""} className="input">
          <option value="">Tất cả</option>
          {PRICE_RANGES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="mb-2 font-semibold">Sắp xếp</p>
        <select name="sort" defaultValue={query.sort ?? ""} className="input">
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Không tích thì trình duyệt không gửi tham số sale lên URL */}
      <label className="flex items-center gap-2">
        <input type="checkbox" name="sale" value="1" defaultChecked={query.sale === "1"} /> Chỉ hiện sản phẩm đang giảm giá
      </label>

      <div className="flex gap-2">
        <button className="btn flex-1">Lọc</button>
        <Link href="/products" className="btn-outline">
          Xóa lọc
        </Link>
      </div>
    </form>
  );
}

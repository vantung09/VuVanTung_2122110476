import Link from "next/link";

// meta lấy từ paginate(), basePath là đường dẫn trang, query là các tham số lọc hiện tại.
// Mỗi nút trang giữ nguyên tham số lọc, chỉ đổi page:
// /products?category=hoa-cuoi -> /products?category=hoa-cuoi&page=2
export default function Pagination({ meta, basePath, query = {} }) {
  const { current_page, last_page } = meta;
  if (last_page <= 1) return null;

  const hrefFor = (page) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") params.set(key, value);
    }
    params.set("page", page);
    return `${basePath}?${params.toString()}`;
  };

  const pages = Array.from({ length: last_page }, (_, i) => i + 1);
  const base = "rounded-md border px-3 py-1 text-sm";

  return (
    <nav className="mt-6 flex justify-center gap-1" aria-label="Phân trang">
      {current_page > 1 && (
        <Link href={hrefFor(current_page - 1)} className={`${base} bg-white hover:bg-gray-100`}>
          «
        </Link>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={hrefFor(p)}
          aria-current={p === current_page ? "page" : undefined}
          className={p === current_page ? `${base} border-brand bg-brand text-white` : `${base} bg-white hover:bg-gray-100`}
        >
          {p}
        </Link>
      ))}
      {current_page < last_page && (
        <Link href={hrefFor(current_page + 1)} className={`${base} bg-white hover:bg-gray-100`}>
          »
        </Link>
      )}
    </nav>
  );
}

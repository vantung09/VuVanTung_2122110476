import FilterSidebar from "@/components/shop/FilterSidebar";
import ProductGrid from "@/components/shop/ProductGrid";
import Pagination from "@/components/ui/Pagination";
import { categories } from "@/data/mock";
import { paginate } from "@/lib/paginate";
import { filterProducts } from "@/lib/products";

export const metadata = { title: "Sản phẩm" };

// Next.js 16: searchParams là Promise nên phải await.
export default async function ProductsPage({ searchParams }) {
  const query = await searchParams;
  const { data, meta } = paginate(filterProducts(query), query.page, 8);
  const category = categories.find((c) => c.slug === query.category);

  let title = category ? category.name : "Tất cả sản phẩm";
  if (query.q) title = `Kết quả cho "${query.q}"`;

  // Bỏ page khỏi query để Pagination tự gắn page mới mà vẫn giữ bộ lọc.
  const { page, ...filters } = query;

  return (
    <div className="grid gap-6 md:grid-cols-[240px_1fr]">
      <aside>
        <FilterSidebar query={query} />
      </aside>
      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h1 className="text-xl font-semibold">{title}</h1>
          <p className="text-sm text-gray-500">{meta.total} sản phẩm</p>
        </div>
        <ProductGrid products={data} />
        <Pagination meta={meta} basePath="/products" query={filters} />
      </section>
    </div>
  );
}

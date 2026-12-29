import { brands, categories, effectivePrice, products } from "@/data/mock";

// Sản phẩm khách được xem: đang hiển thị và thuộc danh mục đang hiển thị.
export function visibleProducts() {
  const activeCategoryIds = categories.filter((c) => c.active).map((c) => c.id);
  return products.filter((p) => p.active && activeCategoryIds.includes(p.category_id));
}

// Lọc theo tham số URL: q, category, brand, price, sale, sort (giống ?q=&category=&brand=&price=&sort= của API).
export function filterProducts(query = {}) {
  let list = visibleProducts();

  if (query.q) {
    const q = query.q.toLowerCase().trim();
    list = list.filter((p) => p.name.toLowerCase().includes(q) || p.flowers.toLowerCase().includes(q));
  }
  if (query.category) {
    const category = categories.find((c) => c.slug === query.category);
    list = list.filter((p) => p.category_id === category?.id);
  }
  if (query.brand) {
    const brand = brands.find((b) => b.slug === query.brand);
    list = list.filter((p) => p.brand_id === brand?.id);
  }
  if (query.price) {
    const [min, max] = query.price.split("-").map((v) => (v === "" ? null : Number(v)));
    list = list.filter((p) => {
      const price = effectivePrice(p);
      return (min === null || price >= min) && (max === null || price <= max);
    });
  }

  // ?sale=1: chỉ lấy sản phẩm đang giảm giá
  if (query.sale === "1") {
    list = list.filter((p) => p.sale_price !== null && p.sale_price < p.price);
  }

  const sorted = [...list];
  if (query.sort === "price_asc") sorted.sort((a, b) => effectivePrice(a) - effectivePrice(b));
  else if (query.sort === "price_desc") sorted.sort((a, b) => effectivePrice(b) - effectivePrice(a));
  else if (query.sort === "best_selling") sorted.sort((a, b) => b.sold_count - a.sold_count);
  else sorted.sort((a, b) => b.id - a.id); // mới nhất
  return sorted;
}

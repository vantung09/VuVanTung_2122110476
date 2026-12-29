import Image from "next/image";
import Link from "next/link";
import PostCard from "@/components/shop/PostCard";
import ProductGrid from "@/components/shop/ProductGrid";
import { banners, categories } from "@/data/mock";
import { publishedPosts } from "@/lib/posts";
import { visibleProducts } from "@/lib/products";

export default function HomePage() {
  const banner = banners.find((b) => b.position === "hero" && b.active);
  const shopCategories = categories.filter((c) => c.active).sort((a, b) => a.sort - b.sort).slice(0, 4);
  const all = visibleProducts();
  // "Nổi bật": bán chạy nhất; "Mới về": id lớn nhất.
  const featured = [...all].sort((a, b) => b.sold_count - a.sold_count).slice(0, 8);
  const newest = [...all].sort((a, b) => b.id - a.id).slice(0, 4);
  const latestPosts = publishedPosts().slice(0, 3);

  return (
    <div className="space-y-10">
      {banner && (
        <section className="relative overflow-hidden rounded-xl bg-brand-soft">
          <div className="grid items-center md:grid-cols-2">
            <div className="space-y-4 p-8">
              <h1 className="text-3xl font-bold text-brand">{banner.title}</h1>
              <p className="text-gray-700">{banner.subtitle}</p>
              <Link href={banner.link_url} className="btn">
                {banner.button_text}
              </Link>
            </div>
            <div className="relative aspect-[4/3]">
              <Image src={banner.image} alt={banner.title} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-4 text-xl font-semibold">Danh mục</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {shopCategories.map((c) => (
            <Link key={c.id} href={`/products?category=${c.slug}`} className="group overflow-hidden rounded-lg border bg-white">
              <div className="relative aspect-[4/3] bg-gray-100">
                {c.image && <Image src={c.image} alt={c.name} fill sizes="25vw" className="object-cover group-hover:opacity-90" />}
              </div>
              <p className="p-3 font-medium group-hover:text-brand">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">Bán chạy</h2>
          <Link href="/products?sort=best_selling" className="text-sm text-brand hover:underline">
            Xem tất cả
          </Link>
        </div>
        <ProductGrid products={featured} />
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">Mới về</h2>
          <Link href="/products" className="text-sm text-brand hover:underline">
            Xem tất cả
          </Link>
        </div>
        <ProductGrid products={newest} />
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">Tin tức mới</h2>
          <Link href="/posts" className="text-sm text-brand hover:underline">
            Xem tất cả
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {latestPosts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      </section>
    </div>
  );
}

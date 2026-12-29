import Image from "next/image";
import Link from "next/link";
import Pagination from "@/components/ui/Pagination";
import { postCategories, posts } from "@/data/mock";
import { formatDate } from "@/lib/format";
import { paginate } from "@/lib/paginate";

export const metadata = { title: "Bài viết" };

export default async function PostsPage({ searchParams }) {
  const query = await searchParams;
  const category = postCategories.find((c) => c.slug === query.category);
  let list = posts.filter((p) => p.active && p.published_at).sort((a, b) => b.id - a.id);
  if (category) list = list.filter((p) => p.post_category_id === category.id);
  const { data, meta } = paginate(list, query.page, 6);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">{category ? category.name : "Bài viết"}</h1>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/posts" className={!category ? "btn" : "btn-outline"}>Tất cả</Link>
        {postCategories.map((c) => (
          <Link key={c.id} href={`/posts?category=${c.slug}`} className={category?.id === c.id ? "btn" : "btn-outline"}>{c.name}</Link>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {data.map((p) => (
          <Link key={p.id} href={`/posts/${p.slug}`} className="group overflow-hidden rounded-lg border bg-white">
            <div className="relative aspect-video bg-gray-100">
              {p.thumbnail && <Image src={p.thumbnail} alt={p.title} fill sizes="33vw" className="object-cover" />}
            </div>
            <div className="space-y-1 p-4">
              <p className="text-xs text-gray-500">{formatDate(p.published_at)} · {p.author}</p>
              <p className="font-medium group-hover:text-brand">{p.title}</p>
              <p className="line-clamp-2 text-sm text-gray-600">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
      {data.length === 0 && <p className="text-gray-500">Chưa có bài viết.</p>}
      <Pagination meta={meta} basePath="/posts" query={{ category: query.category }} />
    </div>
  );
}

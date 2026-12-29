import Link from "next/link";
import PostCard from "@/components/shop/PostCard";
import Pagination from "@/components/ui/Pagination";
import { postCategories } from "@/data/mock";
import { paginate } from "@/lib/paginate";
import { publishedPosts } from "@/lib/posts";

export const metadata = { title: "Bài viết" };

export default async function PostsPage({ searchParams }) {
  const query = await searchParams;
  const category = postCategories.find((c) => c.slug === query.category);
  let list = publishedPosts();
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
          <PostCard key={p.id} post={p} />
        ))}
      </div>
      {data.length === 0 && <p className="text-gray-500">Chưa có bài viết.</p>}
      <Pagination meta={meta} basePath="/posts" query={{ category: query.category }} />
    </div>
  );
}

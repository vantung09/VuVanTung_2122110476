import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PostCard from "@/components/shop/PostCard";
import { postCategories } from "@/data/mock";
import { formatDate } from "@/lib/format";
import { publishedPosts } from "@/lib/posts";

function findPost(slug) {
  return publishedPosts().find((p) => p.slug === slug);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: findPost(slug)?.title ?? "Không tìm thấy" };
}

export default async function PostDetailPage({ params }) {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) notFound();
  const category = postCategories.find((c) => c.id === post.post_category_id);
  // Tối đa 3 bài cùng chủ đề, trừ bài đang xem.
  const related = publishedPosts()
    .filter((p) => p.post_category_id === post.post_category_id && p.id !== post.id)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <article className="space-y-4 rounded-lg border bg-white p-6">
        <nav className="text-sm text-gray-500">
          <Link href="/posts" className="hover:text-brand">Bài viết</Link>
          {category && <> / <Link href={`/posts?category=${category.slug}`} className="hover:text-brand">{category.name}</Link></>}
        </nav>
        <h1 className="text-2xl font-bold">{post.title}</h1>
        <p className="text-sm text-gray-500">{formatDate(post.published_at)} · {post.author} · {post.views} lượt xem</p>
        {post.thumbnail && (
          <div className="relative aspect-video overflow-hidden rounded-lg bg-gray-100">
            <Image src={post.thumbnail} alt={post.title} fill sizes="768px" className="object-cover" />
          </div>
        )}
        {/* content là HTML do admin soạn -> hiển thị bằng dangerouslySetInnerHTML */}
        <div className="space-y-3 leading-relaxed text-gray-700" dangerouslySetInnerHTML={{ __html: post.content }} />
      </article>
      {related.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Bài viết cùng chủ đề</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {related.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}

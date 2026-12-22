import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { posts } from "@/data/mock";
import { formatDate } from "@/lib/format";

function findPost(slug) {
  return posts.find((p) => p.slug === slug && p.active && p.published_at);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: findPost(slug)?.title ?? "Không tìm thấy" };
}

export default async function PostDetailPage({ params }) {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl space-y-4 rounded-lg border bg-white p-6">
      <Link href="/posts" className="text-sm text-brand hover:underline">← Bài viết</Link>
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
  );
}

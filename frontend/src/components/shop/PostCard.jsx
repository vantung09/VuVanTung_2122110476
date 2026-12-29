import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";

// Thẻ bài viết, dùng ở trang chủ, trang danh sách và khối "Bài viết cùng chủ đề".
export default function PostCard({ post }) {
  return (
    <Link href={`/posts/${post.slug}`} className="group overflow-hidden rounded-lg border bg-white hover:shadow-md">
      <div className="relative aspect-video bg-gray-100">
        {post.thumbnail && <Image src={post.thumbnail} alt={post.title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />}
      </div>
      <div className="space-y-1 p-4">
        <p className="text-xs text-gray-500">{formatDate(post.published_at)} · {post.author}</p>
        <p className="font-medium group-hover:text-brand">{post.title}</p>
        <p className="line-clamp-2 text-sm text-gray-600">{post.excerpt}</p>
      </div>
    </Link>
  );
}

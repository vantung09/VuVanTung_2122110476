import { posts } from "@/data/mock";

// Bài viết khách được xem: đang hiển thị và đã có ngày đăng (chưa có ngày đăng là bản nháp). Mới nhất đứng trước.
export function publishedPosts() {
  return posts
    .filter((p) => p.active && p.published_at)
    .sort((a, b) => b.published_at.localeCompare(a.published_at) || b.id - a.id);
}

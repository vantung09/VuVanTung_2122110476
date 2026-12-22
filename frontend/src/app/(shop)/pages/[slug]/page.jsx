import { notFound } from "next/navigation";
import { pages } from "@/data/mock";

function findPage(slug) {
  return pages.find((p) => p.slug === slug && p.active);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: findPage(slug)?.title ?? "Không tìm thấy" };
}

// Trang tĩnh: Giới thiệu, Chính sách đổi trả, Hướng dẫn mua hàng...
export default async function StaticPage({ params }) {
  const { slug } = await params;
  const page = findPage(slug);
  if (!page) notFound();

  return (
    <article className="mx-auto max-w-3xl space-y-4 rounded-lg border bg-white p-6">
      <h1 className="text-2xl font-bold">{page.title}</h1>
      <div className="space-y-3 leading-relaxed text-gray-700" dangerouslySetInnerHTML={{ __html: page.content }} />
    </article>
  );
}

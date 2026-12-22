import Link from "next/link";

// Hiện khi URL không tồn tại hoặc khi trang gọi notFound().
export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-5xl font-bold text-brand">404</h1>
      <p className="text-gray-600">Không tìm thấy trang bạn yêu cầu.</p>
      <Link href="/" className="btn">
        Về trang chủ
      </Link>
    </main>
  );
}

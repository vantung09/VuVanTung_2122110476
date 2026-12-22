import Link from "next/link";

export default function Topbar() {
  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-3 text-sm">
      <Link href="/" className="text-brand hover:underline">← Xem cửa hàng</Link>
      <div className="flex items-center gap-4">
        <span>Xin chào, <b>admin</b></span>
        <Link href="/admin/login" className="btn-outline">Đăng xuất</Link>
      </div>
    </header>
  );
}

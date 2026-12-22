import Link from "next/link";
import { members } from "@/data/mock";

// Layout lồng: mọi trang /account/... có thêm menu tài khoản bên trái.
export default function AccountLayout({ children }) {
  const me = members[0];
  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <aside className="h-fit rounded-lg border bg-white p-4 text-sm">
        <p className="font-semibold">{me.name}</p>
        <p className="mb-3 text-gray-500">{me.email}</p>
        <nav className="space-y-1">
          <Link href="/account" className="block rounded px-2 py-1 hover:bg-gray-100">Hồ sơ</Link>
          <Link href="/account/orders" className="block rounded px-2 py-1 hover:bg-gray-100">Đơn hàng của tôi</Link>
          <Link href="/login" className="block rounded px-2 py-1 text-gray-500 hover:bg-gray-100">Đăng xuất</Link>
        </nav>
      </aside>
      <section>{children}</section>
    </div>
  );
}

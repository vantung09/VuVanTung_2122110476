"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS = [
  { title: null, items: [{ href: "/admin", label: "Tổng quan" }] },
  { title: "Bán hàng", items: [
    { href: "/admin/orders", label: "Đơn hàng" },
    { href: "/admin/users", label: "Khách hàng" },
    { href: "/admin/promotions", label: "Khuyến mãi" },
  ] },
  { title: "Sản phẩm", items: [
    { href: "/admin/products", label: "Sản phẩm" },
    { href: "/admin/categories", label: "Danh mục" },
    { href: "/admin/brands", label: "Nguồn hoa" },
    { href: "/admin/stock", label: "Nhập / xuất kho" },
  ] },
  { title: "Nội dung", items: [
    { href: "/admin/post-categories", label: "Chủ đề bài viết" },
    { href: "/admin/posts", label: "Bài viết" },
    { href: "/admin/pages", label: "Trang đơn" },
    { href: "/admin/menus", label: "Menu" },
    { href: "/admin/banners", label: "Banner" },
    { href: "/admin/contacts", label: "Liên hệ" },
  ] },
  { title: "Hệ thống", items: [{ href: "/admin/settings", label: "Cài đặt" }] },
];

// usePathname chỉ chạy trên trình duyệt -> cần "use client".
// "Tổng quan" chỉ sáng khi đúng /admin; mục khác sáng cả ở trang con (/admin/products/1/edit).
export default function Sidebar() {
  const pathname = usePathname();
  const isActive = (href) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <aside className="w-56 shrink-0 bg-gray-900 text-sm text-gray-300">
      <Link href="/admin" className="block px-4 py-4 text-lg font-bold text-white">Tùng Flower Admin</Link>
      <nav className="space-y-4 px-2 pb-6">
        {GROUPS.map((g, i) => (
          <div key={i}>
            {g.title && <p className="px-2 pb-1 text-xs tracking-wide text-gray-500 uppercase">{g.title}</p>}
            {g.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded px-2 py-1.5 ${isActive(item.href) ? "bg-brand text-white" : "hover:bg-gray-800 hover:text-white"}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}

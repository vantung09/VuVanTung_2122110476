import Link from "next/link";
import { cartItems, categories, menus, settings } from "@/data/mock";
import SearchBox from "./SearchBox";

export default function Header() {
  // Đếm số lượng giỏ hàng bằng reduce; menu đầu trang lọc từ menus có position "header".
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const headerMenus = menus.filter((m) => m.position === "header" && m.active).sort((a, b) => a.sort - b.sort);
  const shopCategories = categories.filter((c) => c.active).sort((a, b) => a.sort - b.sort);

  return (
    <header className="border-b bg-white">
      {/* Dòng trên: logo, ô tìm kiếm, liên kết tài khoản và nút Giỏ hàng */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
        <Link href="/" className="text-xl font-bold text-brand">
          {settings.site_name}
          <span className="ml-2 hidden text-xs font-normal text-gray-500 sm:inline">{settings.tagline}</span>
        </Link>
        <div className="order-3 w-full sm:order-none sm:w-auto sm:flex-1">
          <SearchBox />
        </div>
        <nav className="ml-auto flex items-center gap-4 text-sm">
          <Link href="/account" className="hover:text-brand">
            Tài khoản
          </Link>
          <Link href="/login" className="hover:text-brand">
            Đăng nhập
          </Link>
          <Link href="/cart" className="btn">
            Giỏ hàng ({cartCount})
          </Link>
        </nav>
      </div>

      {/* Dòng dưới: menu + thanh danh mục, mỗi danh mục là Link tới /products?category=<slug> */}
      <div className="border-t bg-gray-50">
        <ul className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 py-2 text-sm whitespace-nowrap">
          {headerMenus.map((m) => (
            <li key={m.id}>
              <Link href={m.url} className="hover:text-brand">
                {m.name}
              </Link>
            </li>
          ))}
          <li className="text-gray-300">|</li>
          {shopCategories.map((c) => (
            <li key={c.id}>
              <Link href={`/products?category=${c.slug}`} className="hover:text-brand">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

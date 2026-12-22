import Footer from "@/components/shop/Footer";
import Header from "@/components/shop/Header";

// (shop) là route group: gom các trang khách hàng dùng chung Header/Footer, KHÔNG xuất hiện trên URL.
// (shop)/cart/page.jsx -> /cart
export default function ShopLayout({ children }) {
  return (
    <>
      <Header />
      <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-6">{children}</main>
      <Footer />
    </>
  );
}

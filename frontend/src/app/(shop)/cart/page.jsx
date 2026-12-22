import Link from "next/link";
import ProductThumb from "@/components/shop/ProductThumb";
import { getCartLines, SHIPPING_FEE } from "@/data/mock";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Giỏ hàng" };

export default function CartPage() {
  const lines = getCartLines();
  const subtotal = lines.reduce((sum, l) => sum + l.subtotal, 0);

  if (lines.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center">
        <p className="mb-4 text-gray-600">Giỏ hàng đang trống.</p>
        <Link href="/products" className="btn">Mua sắm ngay</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_300px]">
      <section className="rounded-lg border bg-white">
        <h1 className="border-b p-4 text-xl font-semibold">Giỏ hàng</h1>
        <ul>
          {lines.map((l) => (
            <li key={l.product_id} className="flex items-center gap-4 border-b p-4 last:border-b-0">
              <ProductThumb product={l.product} className="w-20 shrink-0 rounded" sizes="80px" />
              <div className="flex-1">
                <Link href={`/products/${l.product.slug}`} className="font-medium hover:text-brand">{l.product.name}</Link>
                <p className="text-sm text-gray-500">{formatPrice(l.price)}</p>
              </div>
              <input type="number" min="1" defaultValue={l.quantity} className="input w-20" aria-label="Số lượng" />
              <p className="w-28 text-right font-medium">{formatPrice(l.subtotal)}</p>
              <button className="text-sm text-accent hover:underline">Xóa</button>
            </li>
          ))}
        </ul>
      </section>

      <aside className="h-fit space-y-3 rounded-lg border bg-white p-4">
        <p className="flex justify-between"><span>Tạm tính</span><span>{formatPrice(subtotal)}</span></p>
        <p className="flex justify-between"><span>Phí giao hoa</span><span>{SHIPPING_FEE ? formatPrice(SHIPPING_FEE) : "Miễn phí"}</span></p>
        <p className="flex justify-between border-t pt-3 text-lg font-semibold">
          <span>Tổng</span><span className="text-accent">{formatPrice(subtotal + SHIPPING_FEE)}</span>
        </p>
        <Link href="/checkout" className="btn w-full">Tiến hành đặt hàng</Link>
        <Link href="/products" className="btn-outline w-full">Tiếp tục mua</Link>
      </aside>
    </div>
  );
}

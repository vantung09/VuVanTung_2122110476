import Link from "next/link";
import { formatPrice } from "@/lib/format";
import ProductThumb from "./ProductThumb";

// Thẻ sản phẩm. Có sale_price thì hiện giá khuyến mãi màu đỏ (text-accent) và giá gốc gạch ngang.
export default function ProductCard({ product }) {
  const hasSale = product.sale_price !== null && product.sale_price < product.price;
  const price = hasSale ? product.sale_price : product.price;

  return (
    <Link href={`/products/${product.slug}`} className="group overflow-hidden rounded-lg border bg-white hover:shadow-md">
      <div className="relative">
        <ProductThumb product={product} className="transition group-hover:opacity-90" />
        {product.is_new && <span className="absolute top-2 left-2 rounded bg-brand px-2 py-0.5 text-xs text-white">Mới</span>}
        {product.stock === 0 && (
          <span className="absolute top-2 right-2 rounded bg-gray-800 px-2 py-0.5 text-xs text-white">Hết hàng</span>
        )}
      </div>
      <div className="p-3">
        <p className="line-clamp-1 font-medium">{product.name}</p>
        <p className="line-clamp-1 text-xs text-gray-500">{product.flowers}</p>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="font-semibold text-accent">{formatPrice(price)}</span>
          {hasSale && <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>}
        </p>
      </div>
    </Link>
  );
}

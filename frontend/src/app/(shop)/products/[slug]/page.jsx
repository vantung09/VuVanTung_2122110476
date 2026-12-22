import Link from "next/link";
import { notFound } from "next/navigation";
import ProductGrid from "@/components/shop/ProductGrid";
import ProductThumb from "@/components/shop/ProductThumb";
import DemoForm from "@/components/ui/DemoForm";
import { getBrandName, getCategoryName, getProductBySlug, categories } from "@/data/mock";
import { formatPrice } from "@/lib/format";
import { visibleProducts } from "@/lib/products";

// Tiêu đề tab là tên sản phẩm.
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  return { title: product ? product.name : "Không tìm thấy" };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || !product.active) notFound(); // slug sai hoặc sản phẩm đang ẩn -> trang 404

  const hasSale = product.sale_price !== null && product.sale_price < product.price;
  const category = categories.find((c) => c.id === product.category_id);
  const related = visibleProducts()
    .filter((p) => p.category_id === product.category_id && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="space-y-10">
      <nav className="text-sm text-gray-500">
        <Link href="/" className="hover:text-brand">Trang chủ</Link> /{" "}
        <Link href={`/products?category=${category?.slug}`} className="hover:text-brand">{getCategoryName(product.category_id)}</Link> /{" "}
        <span className="text-gray-800">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <ProductThumb product={product} className="rounded-lg border" sizes="(min-width: 768px) 50vw, 100vw" />
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="text-sm text-gray-500">
            Mã: {product.sku} · Nguồn hoa: {getBrandName(product.brand_id)}
          </p>
          <p className="flex items-baseline gap-3">
            <span className="text-2xl font-semibold text-accent">{formatPrice(hasSale ? product.sale_price : product.price)}</span>
            {hasSale && <span className="text-gray-400 line-through">{formatPrice(product.price)}</span>}
          </p>
          <p className="text-gray-700">
            <span className="font-medium">Thành phần:</span> {product.flowers}
          </p>
          <p className="text-gray-700">{product.description}</p>
          <p className={product.stock > 0 ? "text-sm text-green-700" : "text-sm text-red-600"}>
            {product.stock > 0 ? `Còn ${product.stock} bó` : "Tạm hết hàng"}
          </p>
          <DemoForm message="Đã thêm vào giỏ (dữ liệu mẫu)." className="flex gap-2">
            <input type="number" name="quantity" min="1" max={product.stock} defaultValue="1" className="input w-24" aria-label="Số lượng" />
            <button className="btn" disabled={product.stock === 0}>
              Thêm vào giỏ
            </button>
          </DemoForm>
        </div>
      </div>

      {related.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold">Sản phẩm liên quan</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}

import ProductCard from "./ProductCard";

// Lưới 2/3/4 cột theo độ rộng màn hình.
export default function ProductGrid({ products }) {
  if (products.length === 0) {
    return <p className="rounded-lg border bg-white p-6 text-center text-gray-500">Không có sản phẩm phù hợp.</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

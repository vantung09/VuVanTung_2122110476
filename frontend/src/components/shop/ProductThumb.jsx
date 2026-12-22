import Image from "next/image";

// Có ảnh thì hiện ảnh; chưa có (image: null) thì hiện khung xám chứa tên sản phẩm.
export default function ProductThumb({ product, className = "", sizes = "(min-width: 1024px) 25vw, 50vw" }) {
  if (!product.image) {
    return (
      <div className={`flex aspect-square items-center justify-center bg-gray-100 p-4 text-center text-sm text-gray-500 ${className}`}>
        {product.name}
      </div>
    );
  }

  return (
    <div className={`relative aspect-square overflow-hidden bg-gray-100 ${className}`}>
      <Image src={product.image} alt={product.name} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

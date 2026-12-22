import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import ProductForm from "@/components/admin/ProductForm";
import { getProductById } from "@/data/mock";

export const metadata = { title: "Sửa sản phẩm" };

export default async function EditProductPage({ params }) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();

  return (
    <div>
      <PageHeader title={`Sửa: ${product.name}`} />
      <ProductForm product={product} />
    </div>
  );
}

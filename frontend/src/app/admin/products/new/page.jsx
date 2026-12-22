import PageHeader from "@/components/admin/PageHeader";
import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "Thêm sản phẩm" };

export default function NewProductPage() {
  return (
    <div>
      <PageHeader title="Thêm sản phẩm" />
      <ProductForm />
    </div>
  );
}

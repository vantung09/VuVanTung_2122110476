import Link from "next/link";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";
import { brands, categories } from "@/data/mock";

// Dùng chung cho Thêm (product = undefined) và Sửa (product có dữ liệu).
// Tên ô nhập giống body POST/PUT /api/v1/products.
export default function ProductForm({ product }) {
  const p = product ?? {};
  return (
    <DemoForm className="rounded-lg border bg-white p-6" message={product ? "Đã lưu thay đổi (dữ liệu mẫu)." : "Đã thêm sản phẩm (dữ liệu mẫu)."}>
      {/* Lưới đặt trong <div> bên trong form: nếu đặt trên DemoForm thì dòng thông báo xanh thành một ô của lưới, đẩy lệch cột. */}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Tên sản phẩm"><input name="name" defaultValue={p.name} required className="input" /></Field>
        <Field label="Slug" hint="Bỏ trống sẽ tự tạo từ tên."><input name="slug" defaultValue={p.slug} className="input" /></Field>
        <Field label="Mã SKU" hint="Bỏ trống sẽ tự sinh."><input name="sku" defaultValue={p.sku} className="input" /></Field>
        <Field label="Thành phần hoa"><input name="flowers" defaultValue={p.flowers} className="input" /></Field>
        <Field label="Danh mục">
          <select name="category_id" defaultValue={p.category_id ?? ""} required className="input">
            <option value="">-- Chọn --</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Nguồn hoa">
          <select name="brand_id" defaultValue={p.brand_id ?? ""} className="input">
            <option value="">-- Không --</option>
            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </Field>
        <Field label="Giá gốc"><input type="number" name="price" min="0" defaultValue={p.price} required className="input" /></Field>
        <Field label="Giá khuyến mãi" hint="Bỏ trống nếu không giảm giá."><input type="number" name="sale_price" min="0" defaultValue={p.sale_price ?? ""} className="input" /></Field>
        <Field label="Tồn kho"><input type="number" name="stock" min="0" defaultValue={p.stock ?? 0} className="input" /></Field>
        <Field label="Ảnh (đường dẫn)"><input name="image" defaultValue={p.image} className="input" /></Field>
        <Field label="Mô tả" className="md:col-span-2"><textarea name="description" rows={4} defaultValue={p.description} className="input" /></Field>
        <div className="flex gap-6 text-sm md:col-span-2">
          <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={p.active ?? true} /> Hiển thị</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="is_new" defaultChecked={p.is_new ?? false} /> Hàng mới</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="on_rack" defaultChecked={p.on_rack ?? false} /> Bày ở kệ hoa</label>
        </div>
        <div className="flex gap-2 md:col-span-2">
          <button className="btn">{product ? "Lưu thay đổi" : "Thêm sản phẩm"}</button>
          <Link href="/admin/products" className="btn-outline">Hủy</Link>
        </div>
      </div>
    </DemoForm>
  );
}

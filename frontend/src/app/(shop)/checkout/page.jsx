import Link from "next/link";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";
import { getCartLines, members, PAYMENT_METHODS, SHIPPING_FEE } from "@/data/mock";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Đặt hàng" };

// Tên ô nhập giống body của POST /api/v1/orders. Buổi 1 chỉ hiện thông báo, khi nối API mới tạo đơn thật.
// Lưới 2 cột đặt trong <div> bên trong form, không đặt trên DemoForm, để dòng thông báo không đẩy lệch cột.
export default function CheckoutPage() {
  const lines = getCartLines();
  const subtotal = lines.reduce((sum, l) => sum + l.subtotal, 0);
  const me = members[0]; // giả lập khách đã đăng nhập: điền sẵn thông tin

  return (
    <DemoForm
      message={
        <>
          Đã ghi nhận (dữ liệu mẫu).{" "}
          <Link href="/checkout/success?code=TF261228009" className="font-medium underline">Xem trang đặt hàng thành công</Link>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <section className="space-y-4 rounded-lg border bg-white p-6">
          <h1 className="text-xl font-semibold">Thông tin nhận hoa</h1>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Người nhận"><input name="customer_name" defaultValue={me.name} required className="input" /></Field>
            <Field label="Số điện thoại"><input name="customer_phone" defaultValue={me.phone} required pattern="(\+?84|0)[0-9]{9,10}" className="input" /></Field>
            <Field label="Email"><input type="email" name="customer_email" defaultValue={me.email} className="input" /></Field>
            <Field label="Ngày giao"><input type="date" name="delivery_day" required className="input" /></Field>
          </div>
          <Field label="Địa chỉ nhận hoa"><input name="address" defaultValue={me.address} required className="input" /></Field>
          <Field label="Lời nhắn trên thiệp"><textarea name="card_message" rows={2} className="input" /></Field>
          <Field label="Ghi chú cho tiệm"><textarea name="note" rows={2} className="input" /></Field>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Thanh toán</legend>
            <div className="space-y-2">
              {Object.entries(PAYMENT_METHODS).map(([value, label], i) => (
                <label key={value} className="flex items-center gap-2 text-sm">
                  <input type="radio" name="payment_method" value={value} defaultChecked={i === 0} /> {label}
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <aside className="h-fit space-y-3 rounded-lg border bg-white p-4 text-sm">
          <h2 className="font-semibold">Đơn hàng ({lines.length} sản phẩm)</h2>
          {lines.map((l) => (
            <p key={l.product_id} className="flex justify-between gap-2">
              <span>{l.product.name} × {l.quantity}</span><span>{formatPrice(l.subtotal)}</span>
            </p>
          ))}
          <Field label="Mã giảm giá"><input name="promo_code" placeholder="CHAOHE10" className="input uppercase" /></Field>
          <p className="flex justify-between border-t pt-3"><span>Tạm tính</span><span>{formatPrice(subtotal)}</span></p>
          <p className="flex justify-between"><span>Phí giao hoa</span><span>{SHIPPING_FEE ? formatPrice(SHIPPING_FEE) : "Miễn phí"}</span></p>
          <p className="flex justify-between text-lg font-semibold"><span>Tổng</span><span className="text-accent">{formatPrice(subtotal + SHIPPING_FEE)}</span></p>
          <button className="btn w-full">Đặt hàng</button>
          <Link href="/cart" className="block text-center text-brand hover:underline">Quay lại giỏ hàng</Link>
        </aside>
      </div>
    </DemoForm>
  );
}

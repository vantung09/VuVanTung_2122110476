import Link from "next/link";
import { orders } from "@/data/mock";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Đặt hàng thành công" };

const PAYMENT_TEXT = {
  cod: "Bạn sẽ thanh toán bằng tiền mặt khi nhận hoa.",
  bank_transfer: "Vui lòng chuyển khoản theo thông tin bên dưới. Đơn được xử lý sau khi tiệm nhận tiền.",
  momo: "Đơn hàng được thanh toán qua ví MoMo.",
};

// /checkout/success?code=<mã đơn>. Buổi 1: không tìm thấy mã thì lấy một đơn mẫu để xem giao diện.
export default async function CheckoutSuccessPage({ searchParams }) {
  const { code } = await searchParams;
  const order = orders.find((o) => o.code === code) ?? orders[1];

  return (
    <div className="mx-auto max-w-lg space-y-3 rounded-lg border bg-white p-8 text-center">
      <p className="text-4xl">🌸</p>
      <h1 className="text-2xl font-semibold text-brand">Đặt hàng thành công!</h1>
      <p className="text-gray-700">
        Mã đơn hàng: <b>{order.code}</b> · Tổng tiền: <b className="text-accent">{formatPrice(order.total)}</b>
      </p>
      <p className="text-sm text-gray-600">{PAYMENT_TEXT[order.payment_method]}</p>
      {order.payment_method === "bank_transfer" && (
        <div className="rounded-md border border-dashed p-4 text-left text-sm">
          {/* Số tài khoản mẫu trong bài giảng, không phải tài khoản thật của tiệm */}
          <p>Ngân hàng: <b>Vietcombank</b> · Số tài khoản: <b>0123456789</b> (số mẫu)</p>
          <p>Nội dung chuyển khoản: <b>{order.code}</b></p>
        </div>
      )}
      <p className="text-sm text-gray-500">Tiệm sẽ gọi xác nhận trong ít phút. Cảm ơn bạn đã chọn Tùng Flower.</p>
      <div className="flex justify-center gap-2 pt-3">
        <Link href="/account/orders" className="btn">Xem đơn hàng</Link>
        <Link href="/products" className="btn-outline">Tiếp tục mua</Link>
      </div>
    </div>
  );
}

import Link from "next/link";

export const metadata = { title: "Đặt hàng thành công" };

export default async function CheckoutSuccessPage({ searchParams }) {
  const { code } = await searchParams;

  return (
    <div className="mx-auto max-w-lg rounded-lg border bg-white p-8 text-center">
      <p className="text-4xl">🌸</p>
      <h1 className="mt-2 text-2xl font-semibold text-brand">Đặt hàng thành công!</h1>
      {code && (
        <p className="mt-2 text-gray-700">
          Mã đơn hàng: <span className="font-semibold">{code}</span>
        </p>
      )}
      <p className="mt-2 text-sm text-gray-500">Tiệm sẽ gọi xác nhận trong ít phút. Cảm ơn bạn đã chọn Tùng Flower.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/account/orders" className="btn">Xem đơn hàng</Link>
        <Link href="/products" className="btn-outline">Tiếp tục mua</Link>
      </div>
    </div>
  );
}

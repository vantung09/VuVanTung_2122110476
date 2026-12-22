import Link from "next/link";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";

export const metadata = { title: "Quên mật khẩu" };

export default function Page() {
  return (
    <div className="mx-auto max-w-md rounded-lg border bg-white p-6">
      <h1 className="mb-4 text-xl font-semibold">Quên mật khẩu</h1>
      <DemoForm className="space-y-4">
        <p className="text-sm text-gray-600">Nhập email đã đăng ký, tiệm sẽ gửi liên kết đặt lại mật khẩu.</p>
        <Field label="Email"><input type="email" name="email" required className="input" /></Field>
        <button className="btn w-full">Gửi liên kết</button>
        <p className="text-center text-sm"><Link href="/login" className="text-brand hover:underline">Quay lại đăng nhập</Link></p>
      </DemoForm>
    </div>
  );
}

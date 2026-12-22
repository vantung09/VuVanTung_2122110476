import Link from "next/link";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";

export const metadata = { title: "Đặt lại mật khẩu" };

export default function Page() {
  return (
    <div className="mx-auto max-w-md rounded-lg border bg-white p-6">
      <h1 className="mb-4 text-xl font-semibold">Đặt lại mật khẩu</h1>
      <DemoForm className="space-y-4">
        <Field label="Email"><input type="email" name="email" required className="input" /></Field>
        <Field label="Mật khẩu mới"><input type="password" name="password" minLength={6} required className="input" /></Field>
        <Field label="Nhập lại mật khẩu mới"><input type="password" name="password_confirmation" required className="input" /></Field>
        <button className="btn w-full">Đặt lại mật khẩu</button>
        <p className="text-center text-sm"><Link href="/login" className="text-brand hover:underline">Quay lại đăng nhập</Link></p>
      </DemoForm>
    </div>
  );
}

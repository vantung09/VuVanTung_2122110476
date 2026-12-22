import Link from "next/link";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";

export const metadata = { title: "Đăng ký" };

export default function Page() {
  return (
    <div className="mx-auto max-w-md rounded-lg border bg-white p-6">
      <h1 className="mb-4 text-xl font-semibold">Đăng ký</h1>
      <DemoForm className="space-y-4">
        <Field label="Họ tên"><input name="name" required className="input" /></Field>
        <Field label="Email"><input type="email" name="email" required className="input" /></Field>
        <Field label="Số điện thoại"><input name="phone" className="input" /></Field>
        <Field label="Địa chỉ"><input name="address" className="input" /></Field>
        <Field label="Mật khẩu" hint="Tối thiểu 6 ký tự."><input type="password" name="password" minLength={6} required className="input" /></Field>
        <Field label="Nhập lại mật khẩu"><input type="password" name="password_confirmation" required className="input" /></Field>
        <button className="btn w-full">Đăng ký</button>
        <p className="text-center text-sm">Đã có tài khoản? <Link href="/login" className="text-brand hover:underline">Đăng nhập</Link></p>
      </DemoForm>
    </div>
  );
}

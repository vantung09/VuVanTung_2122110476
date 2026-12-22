import Link from "next/link";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";

export const metadata = { title: "Đăng nhập" };

export default function Page() {
  return (
    <div className="mx-auto max-w-md rounded-lg border bg-white p-6">
      <h1 className="mb-4 text-xl font-semibold">Đăng nhập</h1>
      <DemoForm className="space-y-4">
        <Field label="Email"><input type="email" name="email" required className="input" /></Field>
        <Field label="Mật khẩu"><input type="password" name="password" required className="input" /></Field>
        <button className="btn w-full">Đăng nhập</button>
        <div className="flex justify-between text-sm">
          <Link href="/forgot-password" className="text-brand hover:underline">Quên mật khẩu?</Link>
          <Link href="/register" className="text-brand hover:underline">Tạo tài khoản</Link>
        </div>
      </DemoForm>
    </div>
  );
}

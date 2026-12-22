import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";

export const metadata = { title: "Đăng nhập" };

// Body giống POST /api/v1/admin/login.
export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-lg border bg-white p-6">
        <h1 className="mb-1 text-xl font-semibold text-brand">Tùng Flower Admin</h1>
        <p className="mb-4 text-sm text-gray-500">Đăng nhập khu vực quản trị</p>
        <DemoForm className="space-y-4" message="Đã ghi nhận. Buổi 2 sẽ gọi API /admin/login.">
          <Field label="Email"><input type="email" name="email" defaultValue="admin@tungflower.vn" required className="input" /></Field>
          <Field label="Mật khẩu"><input type="password" name="password" required className="input" /></Field>
          <button className="btn w-full">Đăng nhập</button>
        </DemoForm>
      </div>
    </div>
  );
}

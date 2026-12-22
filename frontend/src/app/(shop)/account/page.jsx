import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";
import { members } from "@/data/mock";

export const metadata = { title: "Tài khoản" };

export default function AccountPage() {
  const me = members[0];
  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-white p-6">
        <h1 className="mb-4 text-xl font-semibold">Hồ sơ</h1>
        <DemoForm className="grid gap-4 sm:grid-cols-2" message="Đã cập nhật hồ sơ (dữ liệu mẫu).">
          <Field label="Họ tên"><input name="name" defaultValue={me.name} className="input" /></Field>
          <Field label="Email"><input type="email" name="email" defaultValue={me.email} disabled className="input bg-gray-100" /></Field>
          <Field label="Số điện thoại"><input name="phone" defaultValue={me.phone} className="input" /></Field>
          <Field label="Địa chỉ"><input name="address" defaultValue={me.address} className="input" /></Field>
          <div><button className="btn">Lưu thay đổi</button></div>
        </DemoForm>
      </div>
      <div className="rounded-lg border bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Đổi mật khẩu</h2>
        <DemoForm className="grid gap-4 sm:grid-cols-3" message="Đã đổi mật khẩu (dữ liệu mẫu).">
          <Field label="Mật khẩu hiện tại"><input type="password" name="current_password" className="input" /></Field>
          <Field label="Mật khẩu mới"><input type="password" name="password" className="input" /></Field>
          <Field label="Nhập lại"><input type="password" name="password_confirmation" className="input" /></Field>
          <div><button className="btn">Đổi mật khẩu</button></div>
        </DemoForm>
      </div>
    </div>
  );
}

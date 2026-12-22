import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";
import { settings } from "@/data/mock";

export const metadata = { title: "Liên hệ" };

export default function ContactPage() {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <div className="rounded-lg border bg-white p-6">
        <h1 className="mb-4 text-xl font-semibold">Liên hệ với tiệm</h1>
        <DemoForm className="grid gap-4 sm:grid-cols-2" message="Cảm ơn bạn! Tiệm sẽ phản hồi sớm (dữ liệu mẫu).">
          <Field label="Họ tên"><input name="name" required className="input" /></Field>
          <Field label="Email"><input type="email" name="email" required className="input" /></Field>
          <Field label="Số điện thoại"><input name="phone" className="input" /></Field>
          <Field label="Chủ đề"><input name="subject" className="input" /></Field>
          <Field label="Nội dung" className="sm:col-span-2"><textarea name="message" rows={5} required className="input" /></Field>
          <div><button className="btn">Gửi liên hệ</button></div>
        </DemoForm>
      </div>
      <aside className="h-fit space-y-2 rounded-lg border bg-white p-6 text-sm">
        <p className="font-semibold text-brand">{settings.site_name}</p>
        <p>{settings.address}</p>
        <p>Hotline: {settings.hotline}</p>
        <p>Email: {settings.email}</p>
        <p>Mở cửa: {settings.hours}</p>
      </aside>
    </div>
  );
}

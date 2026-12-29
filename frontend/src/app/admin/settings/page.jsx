import PageHeader from "@/components/admin/PageHeader";
import DemoForm from "@/components/ui/DemoForm";
import Field from "@/components/ui/Field";
import { settings } from "@/data/mock";

export const metadata = { title: "Cài đặt" };

const FIELDS = {
  site_name: "Tên cửa hàng",
  tagline: "Khẩu hiệu",
  hotline: "Hotline",
  email: "Email",
  address: "Địa chỉ",
  hours: "Giờ mở cửa",
  zalo: "Zalo",
  facebook: "Facebook",
};

// name="settings[site_name]" -> gửi lên server thành mảng settings, mỗi khóa một dòng của bảng settings.
export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Cài đặt" />
      <DemoForm className="max-w-3xl rounded-lg border bg-white p-6" message="Đã lưu cài đặt (dữ liệu mẫu).">
        {/* Lưới đặt trong <div> bên trong form: nếu đặt trên DemoForm thì dòng thông báo xanh thành một ô của lưới, đẩy lệch cột. */}
        <div className="grid gap-4 md:grid-cols-2">
          {Object.entries(FIELDS).map(([key, label]) => (
            <Field key={key} label={label}>
              <input name={`settings[${key}]`} defaultValue={settings[key]} className="input" />
            </Field>
          ))}
          <div className="md:col-span-2"><button className="btn">Lưu cài đặt</button></div>
        </div>
      </DemoForm>
    </div>
  );
}

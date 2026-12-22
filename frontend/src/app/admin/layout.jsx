import AdminShell from "@/components/admin/AdminShell";

export const metadata = {
  title: { default: "Quản trị", template: "%s | Admin" },
};

export default function AdminLayout({ children }) {
  return <div className="min-h-screen bg-gray-100">
    <AdminShell>{children}</AdminShell>
  </div>;
}

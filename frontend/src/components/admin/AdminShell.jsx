"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

// Trang /admin/login không có Sidebar và Topbar.
export default function AdminShell({ children }) {
  const pathname = usePathname();
  if (pathname === "/admin/login") return children;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 overflow-x-auto">
        <Topbar />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}

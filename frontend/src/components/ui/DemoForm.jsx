"use client";

import { useState } from "react";

// Form tạm thời của Buổi 1: dùng useState và onSubmit (chỉ chạy trên trình duyệt) nên phải có "use client".
// Chặn gửi form và hiện thông báo "Đã ghi nhận". Buổi 2 thay bằng lời gọi API.
export default function DemoForm({ children, className = "", message = "Đã ghi nhận (dữ liệu mẫu)." }) {
  const [done, setDone] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setDone(true);
  }

  return (
    <form onSubmit={handleSubmit} className={className}>
      {done && (
        // col-span-full: form dùng lưới (grid) thì dòng thông báo chiếm trọn một hàng, không đẩy lệch các ô nhập.
        <p role="status" className="col-span-full mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          {message}
        </p>
      )}
      {children}
    </form>
  );
}

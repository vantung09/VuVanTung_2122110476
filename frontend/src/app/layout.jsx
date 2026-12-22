import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

// Lưu ý: next/font/google cần Internet khi chạy lần đầu.
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

// Trang con chỉ khai báo title: "Giỏ hàng" -> tab hiện "Giỏ hàng | Tùng Flower".
export const metadata = {
  title: { default: "Tùng Flower", template: "%s | Tùng Flower" },
  description: "Tiệm hoa tươi thủ công tại Hà Nội — đồ án Thực hành Lập trình Web.",
};

// Layout gốc bọc cả shop lẫn admin. Chỉ layout gốc có thẻ <html> và <body>.
export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={beVietnam.variable}>
      <body>{children}</body>
    </html>
  );
}

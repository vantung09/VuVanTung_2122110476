import { ORDER_STATUS } from "@/data/mock";

const ORDER_COLORS = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipping: "bg-indigo-100 text-indigo-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-200 text-gray-700",
};

// type="order": hiện 5 trạng thái đơn hàng. Mặc định: true/false -> Hiển thị / Ẩn.
// Dùng chung cho trang "Đơn hàng của tôi" và toàn bộ admin.
export default function StatusBadge({ value, type = "active", labels }) {
  let text;
  let color;

  if (type === "order") {
    text = ORDER_STATUS[value] ?? value;
    color = ORDER_COLORS[value] ?? "bg-gray-100 text-gray-700";
  } else {
    const on = Boolean(value);
    text = labels ? labels[on ? 0 : 1] : on ? "Hiển thị" : "Ẩn";
    color = on ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600";
  }

  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${color}`}>{text}</span>;
}

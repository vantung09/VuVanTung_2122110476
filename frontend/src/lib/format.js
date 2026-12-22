// Định dạng tiền: 1650000 -> "1.650.000 ₫"
export function formatPrice(value) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value ?? 0);
}

// Định dạng ngày: "2026-12-21 11:00:00" -> "21/12/2026"
export function formatDate(value) {
  if (!value) return "";
  return new Date(String(value).replace(" ", "T")).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// Ngày giờ: "21/12/2026 11:00"
export function formatDateTime(value) {
  if (!value) return "";
  const d = new Date(String(value).replace(" ", "T"));
  return `${formatDate(value)} ${d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`;
}

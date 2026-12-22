import PageHeader from "@/components/admin/PageHeader";
import Table from "@/components/admin/Table";
import { promotions } from "@/data/mock";
import { formatDate, formatPrice } from "@/lib/format";

export const metadata = { title: "Khuyến mãi" };

const TODAY = "2026-12-22"; // ngày cố định để dữ liệu mẫu không đổi theo ngày chạy

// Trạng thái tính từ ngày bắt đầu / kết thúc và số lượt đã dùng.
function promoState(p) {
  if (!p.active) return ["Tắt", "bg-gray-200 text-gray-600"];
  if (p.starts_at && p.starts_at.slice(0, 10) > TODAY) return ["Chưa bắt đầu", "bg-yellow-100 text-yellow-800"];
  if (p.expires_at && p.expires_at.slice(0, 10) < TODAY) return ["Hết hạn", "bg-gray-200 text-gray-600"];
  if (p.usage_limit && p.used_count >= p.usage_limit) return ["Hết lượt", "bg-gray-200 text-gray-600"];
  return ["Đang chạy", "bg-green-100 text-green-800"];
}

export default function PromotionsPage() {
  return (
    <div>
      <PageHeader title="Khuyến mãi" />
      <Table columns={["Mã", "Tên", "Giảm", "Đơn tối thiểu", "Đã dùng", "Thời gian", "Trạng thái"]}>
        {promotions.map((p) => {
          const [label, color] = promoState(p);
          return (
            <tr key={p.id}>
              <td className="font-mono font-semibold">{p.code}</td>
              <td>{p.name}</td>
              <td>{p.type === "percent" ? `${p.value}%` : formatPrice(p.value)}{p.max_discount ? <span className="block text-xs text-gray-500">tối đa {formatPrice(p.max_discount)}</span> : null}</td>
              <td>{formatPrice(p.min_order_amount)}</td>
              <td>{p.used_count}/{p.usage_limit ?? "∞"}</td>
              <td className="whitespace-nowrap">{formatDate(p.starts_at)} – {formatDate(p.expires_at)}</td>
              <td><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${color}`}>{label}</span></td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}

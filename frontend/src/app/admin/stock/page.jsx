import PageHeader from "@/components/admin/PageHeader";
import Table from "@/components/admin/Table";
import { stockMovements } from "@/data/mock";
import { formatDateTime, formatPrice } from "@/lib/format";

export const metadata = { title: "Nhập / xuất kho" };

// Phiếu nhập mã PN..., phiếu xuất mã PX...
export default function StockPage() {
  const list = [...stockMovements].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return (
    <div>
      <PageHeader title="Nhập / xuất kho" />
      <Table columns={["Mã phiếu", "Loại", "Nhà cung cấp / Lý do", "Số lượng", "Giá trị", "Ngày"]}>
        {list.map((s) => (
          <tr key={s.id}>
            <td className="font-mono font-semibold">{s.code}</td>
            <td>
              {s.type === "in"
                ? <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Nhập</span>
                : <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">Xuất</span>}
            </td>
            <td>{s.partner_name ?? s.reason}{s.note && <p className="text-xs text-gray-500">{s.note}</p>}</td>
            <td>{s.total_qty}</td>
            <td>{formatPrice(s.total_value)}</td>
            <td className="whitespace-nowrap">{formatDateTime(s.created_at)}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

// Bảng dùng chung: truyền mảng tiêu đề cột, các hàng <tr> đặt bên trong.
// [&_td]:border-t gắn viền và padding cho mọi ô mà không phải viết class từng <td>.
export default function Table({ columns, children, empty = "Không có dữ liệu." }) {
  const hasRows = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <div className="overflow-x-auto rounded-lg border bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left text-gray-600">
          <tr>{columns.map((c) => <th key={c} className="px-3 py-2 font-medium whitespace-nowrap">{c}</th>)}</tr>
        </thead>
        <tbody className="[&_td]:border-t [&_td]:px-3 [&_td]:py-2">
          {hasRows ? children : (
            <tr><td colSpan={columns.length} className="text-center text-gray-500">{empty}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

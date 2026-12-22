import Link from "next/link";

// Tiêu đề trang + nút hành động (vd. "Thêm sản phẩm").
export default function PageHeader({ title, actionHref, actionLabel = "Thêm mới" }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold">{title}</h1>
      {actionHref && <Link href={actionHref} className="btn">{actionLabel}</Link>}
    </div>
  );
}

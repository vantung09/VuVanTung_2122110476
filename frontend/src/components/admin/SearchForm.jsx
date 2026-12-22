// Form GET tìm kiếm; ô lọc thêm (select trạng thái...) truyền qua children.
export default function SearchForm({ action, defaultValue = "", placeholder = "Tìm kiếm...", children }) {
  return (
    <form action={action} className="mb-4 flex flex-wrap gap-2">
      <input name="q" defaultValue={defaultValue} placeholder={placeholder} className="input max-w-xs" />
      {children}
      <button className="btn-outline">Lọc</button>
    </form>
  );
}

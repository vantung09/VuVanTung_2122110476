// Form HTML thường với action="/products": bấm Tìm -> trình duyệt tự đến /products?q=từ-khóa, không cần JavaScript.
export default function SearchBox({ defaultValue = "" }) {
  return (
    <form action="/products" className="flex gap-2" role="search">
      <input name="q" defaultValue={defaultValue} placeholder="Tìm hoa hồng, tulip, lan..." className="input" aria-label="Từ khóa" />
      <button className="btn-outline">Tìm</button>
    </form>
  );
}

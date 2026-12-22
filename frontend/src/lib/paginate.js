// Cắt mảng theo trang. Trả về { data, meta } đúng dạng API Laravel
// (meta.current_page, per_page, total, last_page) để Buổi 2 đổi sang API không phải sửa giao diện.
export function paginate(items, page = 1, perPage = 8) {
  const total = items.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), lastPage);
  const start = (currentPage - 1) * perPage;

  return {
    data: items.slice(start, start + perPage),
    meta: { current_page: currentPage, per_page: perPage, total, last_page: lastPage },
  };
}

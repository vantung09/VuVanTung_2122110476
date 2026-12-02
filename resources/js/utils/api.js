export async function apiFetch(url, options = {}) {
  const { method = 'GET', body, headers = {} } = options;
  const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const finalHeaders = {
    Accept: 'application/json',
    ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),
    ...(!isFormData && body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...headers,
  };

  const res = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: finalHeaders,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    let firstFieldError = '';
    if (data?.errors && typeof data.errors === 'object') {
      const vals = Object.values(data.errors).flat();
      if (vals.length > 0) firstFieldError = vals[0];
    }
    const err = new Error(firstFieldError || data?.message || `Lỗi kết nối (${res.status})`);
    err.status = res.status;
    err.errors = data?.errors || {};
    err.data = data;
    throw err;
  }

  return data;
}


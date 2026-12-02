const DEFAULT_API_BASE = 'https://mi-laravel-production-cf3959fb.up.railway.app/api/v1';

export function getApiBaseUrl() {
  const configured = import.meta.env.VITE_API_URL;
  const raw = (configured && String(configured).trim()) || DEFAULT_API_BASE;
  return raw.replace(/\/+$/, '');
}

async function parseResponse(res) {
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const message =
      json?.message ||
      (json?.errors ? Object.values(json.errors).flat().join(' ') : null) ||
      `Error HTTP ${res.status}`;
    const err = new Error(message);
    err.status = res.status;
    err.details = json?.errors || null;
    throw err;
  }

  return json;
}

export async function fetchStorefrontMenu() {
  const url = `${getApiBaseUrl()}/menu`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  const payload = await parseResponse(res);
  return payload?.data || { restaurant: {}, dishes: [] };
}

export async function createOrder(orderPayload, proofFile = null) {
  const url = `${getApiBaseUrl()}/orders`;
  const headers = { Accept: 'application/json' };

  let body;
  if (proofFile) {
    const fd = new FormData();
    Object.entries(orderPayload).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;
      if (key === 'items' && Array.isArray(value)) {
        value.forEach((item, idx) => {
          fd.append(`items[${idx}][plato_id]`, String(item.plato_id));
          fd.append(`items[${idx}][cantidad]`, String(item.cantidad));
          if (Array.isArray(item.options)) {
            item.options.forEach((optId, oIdx) => {
              fd.append(`items[${idx}][options][${oIdx}]`, String(optId));
            });
          }
        });
      } else {
        fd.append(key, String(value));
      }
    });
    fd.append('yape_comprobante', proofFile);
    body = fd;
  } else {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(orderPayload);
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body,
  });
  return parseResponse(res);
}

export async function fetchOrderTracking(orderId, token) {
  const url = `${getApiBaseUrl()}/orders/${encodeURIComponent(orderId)}/${encodeURIComponent(token)}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  const payload = await parseResponse(res);
  return payload?.data || null;
}

export async function uploadOrderProof(orderId, token, proofFile) {
  const url = `${getApiBaseUrl()}/orders/${encodeURIComponent(orderId)}/${encodeURIComponent(token)}/proof`;
  const fd = new FormData();
  fd.append('yape_comprobante', proofFile);

  const res = await fetch(url, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: fd,
  });
  return parseResponse(res);
}

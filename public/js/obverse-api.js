(function (global) {
  function getSessionId() {
    let sid = localStorage.getItem('obverse_session_id');
    if (!sid) {
      sid = 'obv-' + Math.random().toString(36).slice(2, 10) + '-' + Date.now().toString(36);
      localStorage.setItem('obverse_session_id', sid);
    }
    return sid;
  }

  async function apiFetch(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      'x-session-id': getSessionId(),
      ...(options.headers || {})
    };
    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  global.ObverseAPI = {
    getSessionId,
    fetchLooks: () => apiFetch('/api/looks'),
    fetchProducts: (params = {}) => {
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '' && v !== 'ALL') qs.set(k, v);
      });
      const query = qs.toString();
      return apiFetch('/api/products' + (query ? `?${query}` : ''));
    },
    fetchCart: () => apiFetch('/api/cart'),
    addToCart: (productId, size = 'M', qty = 1) =>
      apiFetch('/api/cart/items', {
        method: 'POST',
        body: JSON.stringify({ productId, size, qty })
      }),
    updateCartItem: (id, qty) =>
      apiFetch(`/api/cart/items/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ qty })
      }),
    removeCartItem: (id) =>
      apiFetch(`/api/cart/items/${id}`, {
        method: 'DELETE'
      }),
    submitCheckout: (payload) =>
      apiFetch('/api/checkout', {
        method: 'POST',
        body: JSON.stringify({ ...payload, sessionId: getSessionId() })
      }),
    fetchOrders: () => apiFetch('/api/orders'),
    fetchOrder: (orderNumber) => apiFetch(`/api/orders/${encodeURIComponent(orderNumber)}`)
  };
})(window);

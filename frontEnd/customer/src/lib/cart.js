// items: { [menuId]: qty }
export const MAX_QTY = 99

export function calcTotal(items, menu) {
  const byId = new Map(menu.map((m) => [m.id, m]))
  return Object.entries(items).reduce((sum, [id, qty]) => {
    const m = byId.get(Number(id))
    return m ? sum + m.price * qty : sum
  }, 0)
}

export function countItems(items) {
  return Object.values(items).reduce((s, q) => s + q, 0)
}

export function cartReducer(state, action) {
  switch (action.type) {
    case 'add':
      return { ...state, [action.id]: Math.min((state[action.id] || 0) + 1, MAX_QTY) }
    case 'setQty': {
      const qty = Math.floor(Number(action.qty))
      if (!Number.isFinite(qty) || qty < 1) {
        const { [action.id]: _, ...rest } = state // qty < 1 => hapus item
        return rest
      }
      return { ...state, [action.id]: Math.min(qty, MAX_QTY) }
    }
    case 'remove': {
      const { [action.id]: _, ...rest } = state
      return rest
    }
    case 'clear':
      return {}
    default:
      return state
  }
}

// Validasi sebelum kirim. Server tetap WAJIB memvalidasi ulang dan menghitung total sendiri.
export function validateCart(items) {
  const entries = Object.entries(items)
  if (entries.length === 0) return 'Keranjang masih kosong. Pilih menu dulu.'
  for (const [, qty] of entries) {
    if (!Number.isInteger(qty) || qty < 1) return 'Jumlah menu tidak valid.'
  }
  return null
}

export function toOrderPayload(items, customerName) {
  return {
    customer_name: customerName.trim() || null,
    items: Object.entries(items).map(([id, qty]) => ({ menu_id: Number(id), qty })),
  }
}

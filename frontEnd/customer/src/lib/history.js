const K = 'mbp_orders'
export const loadOrders = () => {
  try { return JSON.parse(localStorage.getItem(K)) || [] } catch { return [] }
}
export function saveOrder(o) {
  const list = [o, ...loadOrders().filter((x) => x.id !== o.id)].slice(0, 50)
  try { localStorage.setItem(K, JSON.stringify(list)) } catch { /* abaikan */ }
  return list
}

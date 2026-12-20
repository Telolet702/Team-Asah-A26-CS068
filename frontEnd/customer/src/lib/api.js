import axios from 'axios'
import { MENU } from '../data/menu'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  timeout: 15000,
})

// Kontrak (sesuaikan dengan kesepakatan bersama Adzan):
// GET  /menus   -> [{ id, name, price, category, image }]
// POST /orders  -> body { customer_name, items:[{menu_id, qty}] } -> { id, queue_number, total }
export async function getMenus() {
  try {
    const { data } = await http.get('/menus')
    return { menu: data, fromApi: true }
  } catch {
    return { menu: MENU, fromApi: false } // fallback data lokal selama backend belum siap
  }
}

export async function createOrder(payload) {
  try {
    const { data } = await http.post('/orders', payload)
    return data
  } catch (err) {
    if (err.response?.status === 400 || err.response?.status === 422) {
      throw new Error(err.response.data?.message || 'Pesanan tidak valid.')
    }
    if (err.code === 'ECONNABORTED') throw new Error('Server terlalu lama merespons. Coba lagi.')
    throw new Error('Gagal mengirim pesanan. Periksa koneksi lalu coba lagi.')
  }
}

// GET /orders/:id            -> { id, queue_number, status: 'pending' | 'paid', total }
// GET /orders?status=pending -> [{ id, queue_number, ... }]  (antrean kasir)
export async function getOrder(id) {
  const { data } = await http.get(`/orders/${id}`)
  return data
}

export async function getPendingOrders() {
  const { data } = await http.get('/orders', { params: { status: 'pending' } })
  return data
}

// POST /ai/chat -> { status, reply }. Backend meneruskan ke layanan AI (jangan panggil langsung dari browser).
export async function sendChat(message) {
  try {
    const { data } = await http.post('/ai/chat', { message })
    if (data.status !== 'success') throw new Error('fallback')
    return data.reply
  } catch {
    throw new Error('Asisten belum tersedia. Coba lagi nanti.')
  }
}

// POST /ai/recommend -> { status, bundle_name, recommendations: [{ menu, skor }], pitch }
// Backend meneruskan ke layanan AI; jangan panggil layanan itu langsung dari browser.
export async function getRecommendations(items) {
  const { data } = await http.post('/ai/recommend', { items, top_k: 4 })
  return data
}

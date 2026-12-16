import axios from 'axios'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  timeout: 15000,
})

// Kontrak lengkap: docs/kontrak-api-backend.md
async function request(method, url, data, params) {
  try {
    return (await http.request({ method, url, data, params })).data
  } catch (err) {
    throw new Error(err.response?.data?.message || 'Server tidak dapat dihubungi. Periksa koneksi lalu coba lagi.')
  }
}

export const getMenus = () => request('get', '/menus')
export const getQueue = () => request('get', '/orders', undefined, { status: 'pending' })
export const getHistory = (date) => request('get', '/orders', undefined, { status: 'paid', date })
export const updateOrder = (id, changes) => request('patch', `/orders/${id}`, changes)
export const payOrder = (id, payment) => request('post', `/orders/${id}/payments`, payment)

import axios from 'axios'
import { getSession, setSession } from './session'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  timeout: 15000,
})

// Kontrak lengkap: docs/kontrak-api-backend.md
async function request(method, url, data, params) {
  const token = getSession()?.token
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined
  try {
    return (await http.request({ method, url, data, params, headers })).data
  } catch (err) {
    // Sesi habis: kembali ke halaman login, kecuali kasir sudah masuk lagi dengan token baru.
    if (err.response?.status === 401 && token && token === getSession()?.token) setSession(null)
    throw new Error(err.response?.data?.message || 'Server tidak dapat dihubungi. Periksa koneksi lalu coba lagi.')
  }
}

export const login = async (username, password) =>
  setSession(await request('post', '/auth/login', { username, password }))

// Akun baru langsung masuk.
export const register = async (username, name, password) =>
  setSession(await request('post', '/auth/register', { username, name, password }))

export const changePassword = (username, oldPassword, newPassword) =>
  request('post', '/auth/password', { username, old_password: oldPassword, new_password: newPassword })

// Perangkat ini langsung keluar walaupun server sedang tidak dapat dihubungi.
export function logout() {
  request('post', '/auth/logout').catch(() => {})
  setSession(null)
}

export const getMenus = () => request('get', '/menus')
export const getQueue = () => request('get', '/orders', undefined, { status: 'pending' })
export const getHistory = (date) => request('get', '/orders', undefined, { status: 'paid', date })
export const getSalesReport = (from, to) => request('get', '/reports/sales', undefined, { from, to })
export const updateOrder = (id, changes) => request('patch', `/orders/${id}`, changes)
export const payOrder = (id, payment) => request('post', `/orders/${id}/payments`, payment)

// Peran (kasir/pembeli) ditentukan backend dari token, bukan dari sini.
export const sendChat = async (message) => (await request('post', '/ai/chat', { message })).reply

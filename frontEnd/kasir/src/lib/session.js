import { useSyncExternalStore } from 'react'

const KEY = 'kasir_session'
const listeners = new Set()
const notify = () => listeners.forEach((listener) => listener())

// Sesi: { token, expires_at, cashier: { username, name } }, atau null jika belum masuk.
function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

let session = read()

export const getSession = () => session

export function setSession(value) {
  session = value
  try {
    if (value) localStorage.setItem(KEY, JSON.stringify(value))
    else localStorage.removeItem(KEY)
  } catch {
    // Penyimpanan diblokir browser: sesi tetap berlaku sampai halaman ditutup.
  }
  notify()
}

// Masuk atau keluar di satu tab berlaku juga di tab lain. key null = seluruh penyimpanan dihapus.
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  session = read()
  notify()
})

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useSession = () => useSyncExternalStore(subscribe, getSession)

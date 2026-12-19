import { useState } from 'react'
import { login } from '../lib/api'
import Icon from './Icon'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function submit(e) {
    e.preventDefault()
    if (!username.trim() || !password) return setError('Isi username dan password.')
    setBusy(true)
    setError(null)
    try {
      await login(username, password) // Jika berhasil, App langsung berganti ke halaman kasir.
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <div className="relative h-56 shrink-0 overflow-hidden bg-maroon text-white md:h-auto md:w-1/2">
        <img src="/img/mie_Ayam.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="relative flex h-full flex-col items-center justify-center p-6 text-center">
          <img src="/img/logo_mie_ayam.jpg" alt="" className="h-20 w-20 md:h-32 md:w-32" />
          <p className="mt-3 text-xs font-bold tracking-wide text-sun">KASIR PADDOCK</p>
          <p className="mt-1 text-xl font-bold md:text-3xl">Mie Ayam Paddock Blatuk</p>
        </div>
      </div>

      <main className="flex flex-1 items-start justify-center px-4 py-8 md:items-center md:p-6">
        <form onSubmit={submit} noValidate className="w-full max-w-sm">
          <h1 className="text-2xl font-bold">Masuk sebagai kasir</h1>
          <p className="mt-1 text-sm text-muted">Gunakan akun kasir untuk mulai melayani pesanan.</p>

          <label htmlFor="username" className="mt-6 block text-sm font-semibold">Username</label>
          <input
            id="username"
            autoFocus
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="field mt-2 min-h-12 w-full text-base"
          />

          <label htmlFor="password" className="mt-4 block text-sm font-semibold">Password</label>
          <div className="relative mt-2">
            <input
              id="password"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field min-h-12 w-full pr-28 text-base"
            />
            <button
              type="button"
              aria-controls="password"
              onClick={() => setVisible((v) => !v)}
              className="absolute inset-y-0 right-0 px-3 text-sm font-semibold text-maroon-light"
            >
              {visible ? 'Sembunyikan' : 'Lihat'}
            </button>
          </div>

          {error && <p role="alert" className="mt-4 text-sm text-red-800">{error}</p>}
          <button disabled={busy} className="btn-primary mt-6">
            <Icon name="next" /> {busy ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>
      </main>
    </div>
  )
}

import { useState } from 'react'
import { changePassword, login, register } from '../lib/api'
import Icon from './Icon'

const MIN_PASSWORD = 8 // sama dengan back-end

const MODES = {
  login: {
    title: 'Masuk sebagai kasir',
    hint: 'Gunakan akun kasir untuk mulai melayani pesanan.',
    submit: 'Masuk',
    busy: 'Memeriksa...',
  },
  register: {
    title: 'Daftar akun kasir',
    hint: 'Setelah terdaftar, kamu langsung masuk.',
    submit: 'Daftar',
    busy: 'Mendaftarkan...',
  },
  password: {
    title: 'Ganti password',
    hint: 'Semua perangkat yang sedang memakai akun ini akan keluar.',
    submit: 'Simpan password',
    busy: 'Menyimpan...',
  },
}

const EMPTY = { username: '', name: '', password: '', newPassword: '', confirm: '' }

function Field({ id, label, note, children, ...input }) {
  return (
    <>
      <label htmlFor={id} className="mt-4 block text-sm font-semibold">{label}</label>
      <div className="relative mt-2">
        <input
          id={id}
          autoCapitalize="none"
          spellCheck={false}
          className={`field min-h-12 w-full text-base ${children ? 'pr-28' : ''}`}
          {...input}
        />
        {children}
      </div>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </>
  )
}

// Isian yang salah sebelum dikirim ke server, atau null jika sudah lengkap.
function problemOf(mode, { username, name, password, newPassword, confirm }) {
  if (!username.trim()) return 'Isi username.'
  if (mode === 'register' && !name.trim()) return 'Isi nama kasir.'
  if (!password) return mode === 'password' ? 'Isi password lama.' : 'Isi password.'
  if (mode === 'login') return null
  const fresh = mode === 'register' ? password : newPassword
  if (fresh.length < MIN_PASSWORD) return `Password ${mode === 'password' ? 'baru ' : ''}minimal ${MIN_PASSWORD} karakter.`
  if (fresh !== confirm) return 'Ulangi password tidak sama.'
  return null
}

export default function LoginPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState(EMPTY)
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const text = MODES[mode]

  const bind = (field) => ({ value: form[field], onChange: (e) => setForm((f) => ({ ...f, [field]: e.target.value })) })
  const secret = visible ? 'text' : 'password'

  // Username tetap terisi saat berpindah mode, password selalu dikosongkan.
  function switchMode(next, message = null) {
    setMode(next)
    setForm((f) => ({ ...EMPTY, username: f.username }))
    setVisible(false)
    setError(null)
    setNotice(message)
  }

  async function submit(e) {
    e.preventDefault()
    const problem = problemOf(mode, form)
    if (problem) return setError(problem)
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      // Masuk dan daftar yang berhasil langsung mengganti halaman ini dengan halaman kasir.
      if (mode === 'login') await login(form.username, form.password)
      else if (mode === 'register') await register(form.username, form.name, form.password)
      else {
        await changePassword(form.username, form.password, form.newPassword)
        switchMode('login', 'Password sudah diganti. Silakan masuk dengan password baru.')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const toggle = (
    <button
      type="button"
      aria-controls="password"
      onClick={() => setVisible((v) => !v)}
      className="absolute inset-y-0 right-0 px-3 text-sm font-semibold text-maroon-light"
    >
      {visible ? 'Sembunyikan' : 'Lihat'}
    </button>
  )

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
        {/* key: form dibuat ulang per mode, sehingga kursor kembali ke username. */}
        <form key={mode} onSubmit={submit} noValidate className="w-full max-w-sm">
          <h1 className="text-2xl font-bold">{text.title}</h1>
          <p className="mt-1 text-sm text-muted">{text.hint}</p>

          <div className="mt-2">
            <Field
              id="username"
              label="Username"
              autoFocus
              autoComplete="username"
              note={mode === 'register' && '3-40 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.'}
              {...bind('username')}
            />

            {mode === 'register' && <Field id="name" label="Nama kasir" autoComplete="name" maxLength={40} {...bind('name')} />}

            <Field
              id="password"
              label={mode === 'password' ? 'Password lama' : 'Password'}
              type={secret}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              note={mode === 'register' && `Minimal ${MIN_PASSWORD} karakter.`}
              {...bind('password')}
            >
              {toggle}
            </Field>

            {mode === 'password' && (
              <Field
                id="new-password"
                label="Password baru"
                type={secret}
                autoComplete="new-password"
                note={`Minimal ${MIN_PASSWORD} karakter.`}
                {...bind('newPassword')}
              />
            )}

            {mode !== 'login' && (
              <Field
                id="confirm"
                label={mode === 'password' ? 'Ulangi password baru' : 'Ulangi password'}
                type={secret}
                autoComplete="new-password"
                {...bind('confirm')}
              />
            )}
          </div>

          {notice && <p role="status" className="mt-4 text-sm text-green-800">{notice}</p>}
          {error && <p role="alert" className="mt-4 text-sm text-red-800">{error}</p>}
          <button disabled={busy} className="btn-primary mt-6">
            <Icon name="next" /> {busy ? text.busy : text.submit}
          </button>

          <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold text-maroon-light">
            {mode === 'login' ? (
              <>
                <button type="button" onClick={() => switchMode('register')}>Belum punya akun? Daftar</button>
                <button type="button" onClick={() => switchMode('password')}>Ganti password</button>
              </>
            ) : (
              <button type="button" onClick={() => switchMode('login')}>Kembali ke halaman masuk</button>
            )}
          </div>
        </form>
      </main>
    </div>
  )
}

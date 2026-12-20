import { useState } from 'react'
import DoneStep from './DoneStep'
import EditStep from './EditStep'
import PayStep from './PayStep'

// Alur satu pesanan: periksa isi -> bayar -> selesai.
export default function OrderPanel({ initialOrder, images, menus, hasNext, onChange, onNext, onClose }) {
  const [order, setOrder] = useState(initialOrder)
  const [step, setStep] = useState('edit')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  function goTo(next) {
    setError(null)
    setStep(next)
  }

  // Menjalankan satu permintaan ke server. Mengembalikan pesanan terbaru, atau null jika gagal.
  async function run(request) {
    setBusy(true)
    setError(null)
    try {
      const updated = await request()
      setOrder(updated)
      onChange(updated)
      if (updated.status === 'paid') setStep('done')
      return updated
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setBusy(false)
    }
  }

  const alert = error && (
    <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
      {error}
    </p>
  )
  const shared = { order, images, menus, busy, run, goTo, alert, onClose }

  if (step === 'edit') return <EditStep {...shared} />
  if (step === 'pay') return <PayStep {...shared} />
  return <DoneStep order={order} hasNext={hasNext} onNext={onNext} onClose={onClose} />
}

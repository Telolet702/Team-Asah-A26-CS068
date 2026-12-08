import { rupiah } from '../lib/format'

export default function CartBar({ count, total, onOpen }) {
  if (count === 0) return null
  return (
    <button onClick={onOpen} className="fixed inset-x-3 bottom-3 mx-auto flex max-w-md items-center justify-between rounded-xl bg-maroon px-4 py-3 text-left text-white shadow-lg">
      <span>
        <span className="block text-sm font-semibold">Keranjang Pesan</span>
        <span className="block text-xs">{count} item &gt; {rupiah(total)}</span>
      </span>
      <span aria-hidden>🛒</span>
    </button>
  )
}

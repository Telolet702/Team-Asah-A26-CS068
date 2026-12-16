import { itemsText, rupiah } from '../lib/format'
import Thumb from './Thumb'

// Kartu pesanan yang sama untuk antrean dan riwayat.
export default function OrderCard({ order, images, heading, time, chip, detail, totalLabel, children }) {
  return (
    <li className="card flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-words font-bold">{heading}</h2>
        {chip}
      </div>
      <p className="mt-1 text-xs text-muted">{time}</p>
      <div className="mt-3 flex items-center gap-3 border-t border-line pt-3">
        <div className="flex shrink-0 gap-1.5">
          {order.items.slice(0, 2).map((i) => (
            <Thumb key={i.menu_id} src={images[i.menu_id]} className="h-11 w-11 rounded-lg" />
          ))}
        </div>
        <div className="min-w-0 text-xs">
          <p className="text-sm font-medium">{itemsText(order.items)}</p>
          <p className="mt-0.5 text-muted">{detail}</p>
        </div>
      </div>
      <div className="mt-auto pt-3">
        <p className="flex justify-between gap-3 border-t border-line pt-3 font-bold">
          <span className="text-sm">{totalLabel}</span>
          <span className="tabular-nums text-maroon-light">{rupiah(order.total)}</span>
        </p>
        {children}
      </div>
    </li>
  )
}

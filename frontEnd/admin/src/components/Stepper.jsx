export default function Stepper({ label, value, min = 0, max, onChange }) {
  const button = 'h-11 w-11 rounded-xl bg-blush text-lg font-semibold text-maroon-light disabled:bg-cream disabled:text-edge'
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" aria-label={`Kurangi ${label}`} disabled={value <= min} className={button} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span className="w-9 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button type="button" aria-label={`Tambah ${label}`} disabled={value >= max} className={button} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  )
}

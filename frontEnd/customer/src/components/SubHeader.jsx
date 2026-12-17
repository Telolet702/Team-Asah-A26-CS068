export default function SubHeader({ title, onBack }) {
  return (
    <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-[#ecd9c4] bg-cream px-4 py-3">
      <button aria-label="Kembali" onClick={onBack} className="grid h-10 w-10 place-items-center rounded-full bg-[#f7e4df] text-maroon">←</button>
      <h2 className="flex-1 pr-10 text-center text-sm font-semibold">{title}</h2>
    </div>
  )
}

import Icon from './Icon'

// Kerangka satu layar. HP: bar judul di atas dan tombol aksi menempel di bawah.
// Layar lebar: isi di kiri, ringkasan dan tombol aksi di kanan.
export default function Screen({ bar, onBack, eyebrow, title, subtitle, children, aside, footer }) {
  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-white px-4 md:hidden">
        <button type="button" aria-label="Kembali" onClick={onBack} className="flex h-11 w-11 items-center justify-center rounded-full bg-cream text-maroon-light">
          <Icon name="back" />
        </button>
        <p className="min-w-0 flex-1 truncate pr-12 text-center text-sm font-semibold">{bar}</p>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-5xl flex-col px-4 pt-5 md:px-6 md:pt-6 lg:block lg:pb-6">
          {title && (
            <div className="mb-4">
              {eyebrow && <p className="text-xs font-bold tracking-wider text-maroon-light">{eyebrow}</p>}
              <h1 className="mt-1 break-words text-2xl font-bold">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
            </div>
          )}
          <div className="contents lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-5">
            <div className="space-y-3">{children}</div>
            <div className="contents lg:block">
              <div className="mt-3 pb-5 lg:mt-0 lg:pb-3 lg:empty:hidden">{aside}</div>
              <div className="sticky bottom-0 -mx-4 mt-auto space-y-2 border-t border-line bg-white p-4 md:-mx-6 md:px-6 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
                {footer}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

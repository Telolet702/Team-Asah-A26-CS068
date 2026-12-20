const PATHS = {
  back: 'M19 12H5M11 6l-6 6 6 6',
  next: 'M5 12h14M13 6l6 6-6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  queue: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3',
  history: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7.5V12l3 2',
  dashboard: 'M4 20h16M7 16v-5M12 16V5M17 16V9',
  logout: 'M14 4H5v16h9M10 12h10M16 8l4 4-4 4',
  takeaway: 'M5 8h14l1 12H4zM9 8V7a3 3 0 0 1 6 0v1',
  dine_in: 'M4 12h16a8 8 0 0 1-5 7.4V20H9v-.6A8 8 0 0 1 4 12M9 8V5M12 8V4M15 8V5',
  cash: 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M6 12h.01M18 12h.01',
  qris: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 20h2M18 18h2v2h-2z',
}

export default function Icon({ name, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d={PATHS[name]} />
    </svg>
  )
}

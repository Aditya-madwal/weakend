/** Illustrated empty folder. */
export default function EmptyState({ title, children, action }) {
  return (
    <div className="flex animate-rise flex-col items-center px-6 py-16 text-center sm:py-24">
      <div className="relative mb-7">
        <div className="absolute inset-x-4 -bottom-3 h-6 rounded-[50%] bg-ink/6 blur-md" />
        <svg viewBox="0 0 160 124" className="relative w-44" aria-hidden>
          <path
            d="M10 22a10 10 0 0 1 10-10h36a10 10 0 0 1 7.07 2.93L71 23h69a10 10 0 0 1 10 10v74a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10z"
            className="fill-sunken stroke-line-strong"
          />
          <path d="M18 44h124a8 8 0 0 1 8 8v55a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10V52a8 8 0 0 1 8-8z" className="fill-surface stroke-line-strong" />
          <rect x="44" y="70" width="72" height="5" rx="2.5" className="fill-line-strong" />
          <rect x="56" y="84" width="48" height="5" rx="2.5" className="fill-line" />
          <circle cx="128" cy="26" r="13" className="fill-surface stroke-line-strong" />
          <path d="M128 20v12M122 26h12" className="stroke-faint" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <h3 className="font-serif text-2xl font-medium text-ink">{title}</h3>
      <div className="mt-2 max-w-md text-[14.5px] leading-relaxed text-muted">{children}</div>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

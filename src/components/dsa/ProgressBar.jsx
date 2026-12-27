/** Thin progress bar with an optional "n/N" label. */
export default function ProgressBar({ done, total, showLabel = true, className = '' }) {
  const pct = total ? Math.round((done / total) * 100) : 0
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {showLabel && (
        <span className="shrink-0 font-mono text-[12px] text-muted tabular-nums">
          {done}/{total}
        </span>
      )}
      <div className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-green-solid transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

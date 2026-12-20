import { Check, Circle, CircleCheck } from 'lucide-react'

/**
 * Done / not-done control.
 * variant: 'pill' (labelled button) | 'icon' (round status checkbox, like a todo list)
 */
export default function DoneToggle({ done, onToggle, variant = 'pill', className = '' }) {
  const label = done ? 'Mark as not done' : 'Mark as done'
  const handle = (e) => {
    e.preventDefault()
    e.stopPropagation()
    onToggle()
  }
  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handle}
        aria-pressed={done}
        aria-label={label}
        title={label}
        className={`grid size-7 shrink-0 place-items-center rounded-full transition hover:scale-110 ${className}`}
      >
        {done ? (
          <CircleCheck className="size-[22px] fill-[#1f8a4c] text-white" strokeWidth={2.2} />
        ) : (
          <Circle className="size-[20px] text-line-strong hover:text-[#1f8a4c]" strokeWidth={1.8} />
        )}
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={handle}
      aria-pressed={done}
      title={label}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 transition ring-inset ${done ? 'bg-[#1f8a4c] text-white ring-[#1f8a4c] hover:bg-[#17683a]' : 'bg-white text-muted ring-line-strong hover:text-[#17683a] hover:ring-[#9fd3b3]'} ${className}`}
    >
      {done ? <Check className="size-3.5" strokeWidth={2.6} /> : <Circle className="size-3" strokeWidth={2.4} />}
      {done ? 'Done' : 'Not done'}
    </button>
  )
}

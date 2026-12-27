import { Info, Lightbulb, TriangleAlert, OctagonAlert, Sparkles, Shapes, BookMarked } from 'lucide-react'

const VARIANTS = {
  note: { label: 'Note', icon: Info, box: 'bg-blue-soft border-blue-line', icon_: 'text-blue-solid', title: 'text-blue-ink' },
  tip: { label: 'Tip', icon: Lightbulb, box: 'bg-green-soft border-green-line', icon_: 'text-green-solid', title: 'text-green-ink' },
  warning: { label: 'Watch out', icon: TriangleAlert, box: 'bg-amber-soft border-amber-line', icon_: 'text-amber-solid', title: 'text-amber-ink' },
  important: { label: 'Important', icon: OctagonAlert, box: 'bg-rose-soft border-rose-line', icon_: 'text-rose-solid', title: 'text-rose-ink' },
  analogy: { label: 'Analogy', icon: Shapes, box: 'bg-violet-soft border-violet-line', icon_: 'text-violet-solid', title: 'text-violet-ink' },
  insight: { label: 'Mental model', icon: Sparkles, box: 'bg-sky-soft border-sky-line', icon_: 'text-sky-solid', title: 'text-sky-ink' },
  clarify: { label: 'Context', icon: BookMarked, box: 'bg-clay-soft border-line-strong', icon_: 'text-clay-solid', title: 'text-clay-ink' },
}

/**
 * Highlighted aside.
 * variant: note | tip | warning | important | analogy | insight | clarify
 * Use `clarify` for extra context, precision or common misconceptions.
 */
export default function Callout({ variant = 'note', title, children }) {
  const v = VARIANTS[variant] || VARIANTS.note
  const Icon = v.icon
  return (
    <aside className={`my-7 flex gap-3.5 rounded-2xl border px-5 py-4 ${v.box}`}>
      <Icon className={`mt-[5px] size-[18px] shrink-0 ${v.icon_}`} strokeWidth={2.1} />
      <div className="min-w-0 flex-1 text-[15.5px] leading-[1.7] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-2">
        <p className={`!mb-1 text-[13px] font-semibold tracking-[0.02em] ${v.title}`}>{title || v.label}</p>
        {children}
      </div>
    </aside>
  )
}

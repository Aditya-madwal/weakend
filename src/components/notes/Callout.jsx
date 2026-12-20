import { Info, Lightbulb, TriangleAlert, OctagonAlert, Sparkles, Shapes, BookMarked } from 'lucide-react'

const VARIANTS = {
  note: { label: 'Note', icon: Info, box: 'bg-[#f2f6ff] border-[#d8e4fd]', icon_: 'text-[#2f6fed]', title: 'text-[#1d4fbf]' },
  tip: { label: 'Tip', icon: Lightbulb, box: 'bg-[#f0f8f3] border-[#cfe8d8]', icon_: 'text-[#1f8a4c]', title: 'text-[#17683a]' },
  warning: { label: 'Watch out', icon: TriangleAlert, box: 'bg-[#fff8ec] border-[#f6e1b8]', icon_: 'text-[#c27803]', title: 'text-[#8f5a04]' },
  important: { label: 'Important', icon: OctagonAlert, box: 'bg-[#fff3f2] border-[#f8d4d0]', icon_: 'text-[#d6402f]', title: 'text-[#a8301f]' },
  analogy: { label: 'Analogy', icon: Shapes, box: 'bg-[#f7f3ff] border-[#e4dafb]', icon_: 'text-[#7a4fe0]', title: 'text-[#5b35b8]' },
  insight: { label: 'Mental model', icon: Sparkles, box: 'bg-[#eef6fb] border-[#cfe5f2]', icon_: 'text-[#0e7fb5]', title: 'text-[#0b628c]' },
  clarify: { label: 'Context', icon: BookMarked, box: 'bg-[#f6f5f2] border-line-strong', icon_: 'text-[#6b6458]', title: 'text-[#4a453d]' },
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

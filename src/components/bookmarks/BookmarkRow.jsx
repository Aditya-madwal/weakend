import { Check, ExternalLink, Trash2 } from 'lucide-react'
import { bookmarks, categoryOf, hostOf } from '@/lib/bookmarks'

export const TONE = {
  violet: 'bg-violet-chip text-violet-ink',
  rose: 'bg-rose-chip text-rose-ink',
  blue: 'bg-blue-chip text-blue-ink',
  neutral: 'bg-sunken text-ink-2',
}

export function Checkbox({ checked, onChange, label, size = 'md' }) {
  const box = size === 'sm' ? 'size-4 rounded-[5px]' : 'size-[18px] rounded-md'
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`grid shrink-0 place-items-center border transition ${box} ${checked ? 'border-green-solid bg-green-solid text-white' : 'border-line-strong bg-surface hover:border-green-solid'}`}
    >
      {checked && <Check className={size === 'sm' ? 'size-3' : 'size-3.5'} strokeWidth={3} />}
    </button>
  )
}

export function CategoryChip({ category, compact }) {
  const c = categoryOf(category)
  const Icon = c.icon
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-md font-medium ${TONE[c.tone]} ${compact ? 'p-1' : 'px-1.5 py-0.5 text-[11.5px]'}`} title={c.label}>
      <Icon className={compact ? 'size-3' : 'size-3.5'} />
      {!compact && c.label}
    </span>
  )
}

/** Compact row for the sidebar. */
export function SidebarBookmark({ b }) {
  return (
    <li className="group flex items-center gap-2 rounded-lg px-2.5 py-1 hover:bg-ink/4">
      <Checkbox size="sm" checked={b.done} onChange={() => bookmarks.toggle(b.id)} label={`Mark “${b.name}” ${b.done ? 'not done' : 'done'}`} />
      <a
        href={b.link}
        target="_blank"
        rel="noreferrer"
        title={`${b.name} — ${hostOf(b.link)}`}
        className={`min-w-0 flex-1 truncate text-[13px] transition-colors ${b.done ? 'text-faint line-through' : 'text-ink-2 hover:text-ink'}`}
      >
        {b.name}
      </a>
      <CategoryChip category={b.category} compact />
    </li>
  )
}

/** Full row for the modal. */
export function BookmarkRow({ b }) {
  return (
    <li className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-subtle sm:px-5">
      <Checkbox checked={b.done} onChange={() => bookmarks.toggle(b.id)} label={`Mark “${b.name}” ${b.done ? 'not done' : 'done'}`} />
      <div className="min-w-0 flex-1">
        <a
          href={b.link}
          target="_blank"
          rel="noreferrer"
          className={`block truncate text-[14.5px] font-medium transition-colors ${b.done ? 'text-faint line-through' : 'text-ink hover:text-accent-ink'}`}
        >
          {b.name}
        </a>
        <p className="mt-0.5 flex items-center gap-2 text-[12px] text-muted">
          <CategoryChip category={b.category} />
          <span className="truncate">{hostOf(b.link)}</span>
        </p>
      </div>
      <a
        href={b.link}
        target="_blank"
        rel="noreferrer"
        className="grid size-8 shrink-0 place-items-center rounded-lg text-faint transition hover:bg-sunken hover:text-ink"
        aria-label={`Open ${b.name}`}
      >
        <ExternalLink className="size-4" />
      </a>
      <button
        type="button"
        onClick={() => bookmarks.remove(b.id)}
        className="grid size-8 shrink-0 place-items-center rounded-lg text-faint opacity-100 transition hover:bg-rose-soft hover:text-rose-solid sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        aria-label={`Delete ${b.name}`}
      >
        <Trash2 className="size-4" />
      </button>
    </li>
  )
}

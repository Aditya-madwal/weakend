import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Bookmark, Cloud, Loader2, Plus, X } from 'lucide-react'
import { CATEGORIES, bookmarks, guessCategory, hostOf, useBookmarks } from '@/lib/bookmarks'
import ProgressBar from '../dsa/ProgressBar'
import { BookmarkRow, TONE } from './BookmarkRow'

const input =
  'h-10 w-full rounded-xl border border-line bg-surface px-3 text-[14px] text-ink outline-none transition placeholder:text-faint focus:border-blue-line focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_15%,transparent)]'

/** Browsers accept odd URLs like "https://not a url"; require a real host. */
function isUrl(v) {
  if (/\s/.test(v)) return false
  try {
    const u = new URL(v)
    return /^https?:$/.test(u.protocol) && (/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(u.hostname) || u.hostname === 'localhost')
  } catch {
    return false
  }
}

function AddForm({ autoFocus }) {
  const [link, setLink] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('other')
  const [touchedCategory, setTouchedCategory] = useState(false)
  const [error, setError] = useState(null)
  const linkRef = useRef(null)

  useEffect(() => {
    if (autoFocus) linkRef.current?.focus()
  }, [autoFocus])

  const onLink = (v) => {
    setLink(v)
    setError(null)
    const guess = guessCategory(v)
    if (guess && !touchedCategory) setCategory(guess)
  }

  const submit = (e) => {
    e.preventDefault()
    const url = /^[a-z]+:\/\//i.test(link.trim()) ? link.trim() : `https://${link.trim()}`
    if (!link.trim() || !isUrl(url)) return setError('Enter a valid link (https://…).')
    bookmarks.add({ name: name.trim() || hostOf(url), link: url, category })
    setLink('')
    setName('')
    setCategory('other')
    setTouchedCategory(false)
    linkRef.current?.focus()
  }

  return (
    <form onSubmit={submit} className="border-b border-line bg-subtle px-4 py-4 sm:px-5">
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr]">
        <input ref={linkRef} className={input} placeholder="Link — https://…" value={link} onChange={(e) => onLink(e.target.value)} aria-label="Link" />
        <input className={input} placeholder="Name (defaults to the site)" value={name} onChange={(e) => setName(e.target.value)} aria-label="Name" maxLength={200} />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Category">
          {CATEGORIES.map((c) => {
            const Icon = c.icon
            const on = category === c.id
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => { setCategory(c.id); setTouchedCategory(true) }}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium ring-1 transition ring-inset ${on ? `${TONE[c.tone]} ring-transparent` : 'text-muted ring-line hover:text-ink hover:ring-line-strong'}`}
              >
                <Icon className="size-3.5" /> {c.label}
              </button>
            )
          })}
        </div>
        <button
          type="submit"
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-[13px] font-medium text-canvas transition hover:bg-ink-2"
        >
          <Plus className="size-4" /> Add bookmark
        </button>
      </div>
      {error && <p className="mt-2 text-[12.5px] text-rose-ink">{error}</p>}
    </form>
  )
}

function Segmented({ value, onChange, options }) {
  return (
    <div className="flex items-center rounded-lg bg-sunken p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium whitespace-nowrap transition ${value === o.id ? 'bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.12)]' : 'text-muted hover:text-ink'}`}
        >
          {o.label}
          {o.count != null && <span className="text-[11px] text-faint tabular-nums">{o.count}</span>}
        </button>
      ))}
    </div>
  )
}

/** Centered modal with the full bookmarks to-do list. Rendered once in App. */
export default function BookmarksModal() {
  const { list, modal, pending, error, status: sync } = useBookmarks()
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('todo')

  useEffect(() => {
    if (!modal) return
    const onKey = (e) => e.key === 'Escape' && bookmarks.close()
    window.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [modal])

  const inCategory = useMemo(() => (category === 'all' ? list : list.filter((b) => b.category === category)), [list, category])
  const visible = useMemo(() => {
    const filtered = status === 'all' ? inCategory : inCategory.filter((b) => (status === 'done' ? b.done : !b.done))
    return status === 'all' ? [...filtered].sort((a, b) => a.done - b.done) : filtered
  }, [inCategory, status])

  if (!modal) return null
  const done = list.filter((b) => b.done).length
  const doneHere = inCategory.filter((b) => b.done).length

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto p-3 sm:p-6 sm:pt-[8vh]">
      <div className="fixed inset-0 animate-fade-in bg-[rgb(10_10_10/0.45)] backdrop-blur-[3px]" onClick={bookmarks.close} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Bookmarks"
        className="relative flex max-h-[calc(100vh-1.5rem)] w-full max-w-[720px] animate-pop-in flex-col overflow-hidden rounded-2xl bg-surface shadow-pop sm:max-h-[84vh]"
      >
        <header className="flex items-center gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent">
            <Bookmark className="size-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-semibold text-ink">Bookmarks</h2>
            <div className="mt-1 flex items-center gap-2.5">
              <ProgressBar done={done} total={list.length} showLabel={false} className="w-40" />
              <span className="shrink-0 text-[12px] text-muted tabular-nums">{done} of {list.length} done</span>
            </div>
          </div>
          {pending > 0 && <Loader2 className="size-4 animate-spin text-faint" aria-label="Saving" />}
          <button onClick={bookmarks.close} className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-sunken hover:text-ink" aria-label="Close">
            <X className="size-[18px]" />
          </button>
        </header>

        {sync === 'unconfigured' ? (
          <div className="px-6 py-14 text-center text-[13.5px] text-muted">
            Bookmarks need Supabase. Add <code className="font-mono text-ink-2">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono text-ink-2">VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code className="font-mono text-ink-2">.env.local</code>.
          </div>
        ) : sync === 'loading' ? (
          <div className="grid min-h-[240px] place-items-center"><Loader2 className="size-5 animate-spin text-faint" aria-label="Loading" /></div>
        ) : (
          <>
          <AddForm autoFocus={modal === 'add'} />

          <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5 sm:px-5">
            <div className="scrollbar-none -mx-1 flex max-w-full overflow-x-auto px-1">
              <Segmented
                value={category}
                onChange={setCategory}
                options={[{ id: 'all', label: 'All', count: list.length }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.plural, count: list.filter((b) => b.category === c.id).length }))]}
              />
            </div>
            <div className="ml-auto">
              <Segmented
                value={status}
                onChange={setStatus}
                options={[
                  { id: 'todo', label: 'To do', count: inCategory.length - doneHere },
                  { id: 'done', label: 'Done', count: doneHere },
                  { id: 'all', label: 'All' },
                ]}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 border-b border-rose-line bg-rose-soft px-5 py-2 text-[13px] text-rose-ink">
              <span className="flex-1">{error}</span>
              <button onClick={bookmarks.dismissError} className="rounded p-0.5 hover:bg-rose-chip" aria-label="Dismiss"><X className="size-3.5" /></button>
            </div>
          )}

          <div className="scrollbar-thin min-h-[180px] flex-1 overflow-y-auto">
            {visible.length ? (
              <ul className="divide-y divide-line">
                {visible.map((b) => <BookmarkRow key={b.id} b={b} />)}
              </ul>
            ) : (
              <div className="grid h-full min-h-[180px] place-items-center px-6 text-center">
                <div>
                  <p className="text-[14px] font-medium text-ink-2">
                    {list.length === 0 ? 'No bookmarks yet' : status === 'todo' ? 'Nothing left to do here' : status === 'done' ? 'Nothing finished here yet' : 'Nothing in this category'}
                  </p>
                  <p className="mt-1 text-[13px] text-muted">
                    {list.length === 0 ? 'Paste a link above — videos, blogs and courses are detected automatically.' : 'Try another filter.'}
                  </p>
                </div>
              </div>
            )}
          </div>
          </>
        )}

        <footer className="flex items-center gap-3 border-t border-line bg-subtle px-4 py-2 text-[12px] text-faint sm:px-5">
          <span className="flex min-w-0 items-center gap-1.5">
            <Cloud className="size-3.5 shrink-0" />
            <span className="truncate">Saved to Supabase · syncs across your devices</span>
          </span>
          <span className="ml-auto hidden shrink-0 sm:inline">
            <kbd className="rounded border border-line bg-surface px-1 py-px font-sans text-[10.5px] text-muted">esc</kbd> close
          </span>
        </footer>
      </div>
    </div>,
    document.body,
  )
}

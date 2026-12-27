import { Bookmark, Maximize2, Plus } from 'lucide-react'
import { bookmarks, useBookmarks } from '@/lib/bookmarks'
import { SidebarBookmark } from './BookmarkRow'

const SHOWN = 8

/** Bookmarks to-do list in the explorer sidebar; expands into the modal. */
export default function BookmarksSidebar() {
  const { list, status } = useBookmarks()
  const todo = list.filter((b) => !b.done)
  const shown = todo.slice(0, SHOWN)
  const done = list.length - todo.length

  return (
    <section className="flex min-h-0 flex-col pt-6 pb-4">
      <div className="flex items-center gap-1 pr-1 pb-1.5 pl-2.5">
        <p className="flex-1 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Bookmarks</p>
        {list.length > 0 && <span className="mr-1 text-[11px] text-faint tabular-nums">{done}/{list.length}</span>}
        <button
          type="button"
          onClick={() => bookmarks.open({ add: true })}
          className="grid size-6 place-items-center rounded-md text-faint transition hover:bg-ink/6 hover:text-ink"
          aria-label="Add bookmark"
          title="Add bookmark"
        >
          <Plus className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => bookmarks.open()}
          className="grid size-6 place-items-center rounded-md text-faint transition hover:bg-ink/6 hover:text-ink"
          aria-label="Open all bookmarks"
          title="Open bookmarks"
        >
          <Maximize2 className="size-3.5" />
        </button>
      </div>

      {status === 'unconfigured' ? null : status === 'loading' ? (
        <div className="mx-2.5 space-y-2 py-1">
          {[70, 85, 60].map((w) => <div key={w} className="h-3.5 animate-pulse rounded bg-sunken" style={{ width: `${w}%` }} />)}
        </div>
      ) : list.length === 0 ? (
        <button
          type="button"
          onClick={() => bookmarks.open({ add: true })}
          className="mx-1 flex items-center gap-2 rounded-lg border border-dashed border-line-strong px-3 py-2.5 text-left text-[12.5px] text-muted transition hover:border-accent hover:text-ink"
        >
          <Bookmark className="size-3.5 shrink-0" /> Save your first link
        </button>
      ) : (
        <>
          <ul className="scrollbar-thin -mx-0 flex min-h-0 flex-col gap-px overflow-y-auto">
            {shown.map((b) => <SidebarBookmark key={b.id} b={b} />)}
            {todo.length === 0 && <li className="px-2.5 py-1 text-[12.5px] text-muted">All caught up</li>}
          </ul>
          <button
            type="button"
            onClick={() => bookmarks.open()}
            className="mt-1 rounded-lg px-2.5 py-1 text-left text-[12px] font-medium text-accent-ink transition hover:bg-ink/4"
          >
            {todo.length > SHOWN ? `View all · ${todo.length - SHOWN} more to do` : done ? `View all · ${done} done` : 'View all'}
          </button>
        </>
      )}
    </section>
  )
}

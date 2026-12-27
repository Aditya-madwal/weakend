import { NavLink } from 'react-router-dom'
import { Library, Clock } from 'lucide-react'
import { subjects, subjectPath } from '@/content/registry'
import FolderIcon from '../folders/FolderIcon'
import Navbar from './Navbar'
import BookmarksSidebar from '../bookmarks/BookmarksSidebar'

function SidebarLink({ to, end, children }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13.5px] transition-colors ${isActive ? 'bg-ink/6 font-medium text-ink' : 'text-ink-2 hover:bg-ink/4'}`
      }
    >
      {children}
    </NavLink>
  )
}

/** Finder-like shell: a source list on the left, a window on the right. */
export default function ExplorerLayout({ children }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-[1440px] gap-6 px-3 py-4 sm:px-5 sm:py-6">
        <aside className="sticky top-20 hidden h-[calc(100vh-6.5rem)] w-52 shrink-0 flex-col lg:flex">
          <p className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Library</p>
          <SidebarLink to="/" end>
            <Library className="size-4 text-accent" /> All subjects
          </SidebarLink>
          <p className="px-2.5 pt-6 pb-1.5 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Subjects</p>
          <nav className="flex flex-col gap-0.5">
            {subjects.map((s) => (
              <SidebarLink key={s.slug} to={subjectPath(s.slug)}>
                <FolderIcon color={s.color} size={18} />
                <span className="flex-1 truncate">{s.title}</span>
                <span className="text-[11.5px] text-faint tabular-nums">{s.topics.length}</span>
              </SidebarLink>
            ))}
          </nav>
          <BookmarksSidebar />
          <div className="mt-auto shrink-0 rounded-xl border border-line bg-surface/50 p-3 text-[12px] leading-relaxed text-muted">
            <p className="flex items-center gap-1.5 font-medium text-ink-2">
              <Clock className="size-3.5" /> {subjects.reduce((n, s) => n + s.topics.reduce((m, t) => m + (t.readingTime || 0), 0), 0)} min of notes ·{' '}
            {subjects.reduce((n, s) => n + s.topics.reduce((m, t) => m + (t.items?.length || 0), 0), 0)} questions
            </p>
            <p className="mt-1">Notes are written and maintained by AI agents, straight in code.</p>
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}

/** The "window" surface with a toolbar and a status bar. */
export function FinderWindow({ title, icon, toolbar, status, children }) {
  return (
    <section className="animate-fade-in overflow-hidden rounded-2xl bg-surface shadow-window">
      <div className="flex min-h-14 flex-wrap items-center gap-3 border-b border-line bg-gradient-to-b from-surface to-subtle px-4 py-2.5 sm:px-5">
        <div className="hidden gap-1.5 pr-2 sm:flex" aria-hidden>
          <span className="size-3 rounded-full border border-black/5 bg-line-strong" />
          <span className="size-3 rounded-full border border-black/5 bg-line-strong" />
          <span className="size-3 rounded-full border border-black/5 bg-line-strong" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {icon}
          <h1 className="truncate text-[15px] font-semibold text-ink">{title}</h1>
        </div>
        {toolbar}
      </div>
      <div className="min-h-[420px] p-3 sm:p-5">{children}</div>
      {status && (
        <div className="border-t border-line bg-subtle px-5 py-2 text-center text-[12px] text-faint tabular-nums">{status}</div>
      )}
    </section>
  )
}

import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, CornerDownLeft, FileCode2, FileText, Hash, Loader2, Search, SearchX } from 'lucide-react'
import Difficulty from '../dsa/Difficulty'
import FolderIcon from '../folders/FolderIcon'
import { allTopics, topicPath } from '@/content/registry'
import { buildContentIndex, isContentIndexed, search, tokenize } from '@/lib/search'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

function Highlight({ text, terms }) {
  if (!terms.length) return text
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const parts = String(text).split(new RegExp(`(${escaped.join('|')})`, 'ig'))
  return parts.map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-[3px] bg-mark px-px text-inherit">{part}</mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

function useSearch(query, active) {
  const [indexed, setIndexed] = useState(isContentIndexed())
  useEffect(() => {
    if (!active || indexed) return
    let alive = true
    buildContentIndex().then(() => alive && setIndexed(true))
    return () => { alive = false }
  }, [active, indexed])

  const results = useMemo(() => {
    const r = search(query)
    return { ...r, flat: [...r.folders, ...r.topics, ...r.sections] }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, indexed])
  return { results, indexed }
}

/** Results list shared by the desktop dropdown and the mobile overlay. */
function Results({ query, results, indexed, active, setActive, onPick }) {
  const terms = tokenize(query)
  const listRef = useRef(null)

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  if (!terms.length) {
    const suggestions = allTopics().slice(0, 6)
    return (
      <div className="p-2">
        <p className="px-3 pt-2 pb-1.5 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Jump to</p>
        {suggestions.map(({ subject, topic }) => {
          const Icon = topic.icon
          return (
            <button
              key={topic.slug}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onPick(topicPath(subject.slug, topic.slug))}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[14px] text-ink-2 transition hover:bg-sunken"
            >
              {Icon && <Icon className="size-4 text-faint" />}
              <span className="flex-1 truncate">{topic.title}</span>
              <span className="text-xs text-faint">{subject.title}</span>
            </button>
          )
        })}
        <p className="px-3 pt-3 pb-1 text-[12px] text-faint">Search titles, descriptions and the full text of every note.</p>
      </div>
    )
  }

  if (!results.flat.length) {
    return (
      <div className="flex flex-col items-center px-6 py-10 text-center">
        <SearchX className="mb-3 size-7 text-faint" strokeWidth={1.6} />
        <p className="text-[14.5px] font-medium text-ink">
          {indexed ? <>No results for “{query}”</> : 'Searching notes…'}
        </p>
        <p className="mt-1 text-[13px] text-muted">
          {indexed ? 'Try a different keyword, like “embeddings” or “pydantic”.' : 'Indexing note content for the first time.'}
        </p>
      </div>
    )
  }

  let n = -1
  const row = (r, content) => {
    n += 1
    const i = n
    return (
      <button
        key={`${r.kind}-${r.to}-${i}`}
        data-index={i}
        onMouseDown={(e) => e.preventDefault()}
        onMouseMove={() => setActive(i)}
        onClick={() => onPick(r.to)}
        className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${active === i ? 'bg-accent-soft' : ''}`}
      >
        {content}
        {active === i && <CornerDownLeft className="mt-1 size-3.5 shrink-0 text-accent" />}
      </button>
    )
  }

  return (
    <div ref={listRef} className="scrollbar-thin max-h-[min(70vh,520px)] overflow-y-auto p-2">
      {results.folders.length > 0 && (
        <Group label="Folders">
          {results.folders.map((r) =>
            row(
              r,
              <>
                <FolderIcon color={r.subject.color} size={26} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium text-ink"><Highlight text={r.subject.title} terms={terms} /></span>
                  <span className="block truncate text-[12.5px] text-muted">{r.subject.topics.length} topics</span>
                </span>
              </>,
            ),
          )}
        </Group>
      )}
      {results.topics.length > 0 && (
        <Group label="Topics &amp; questions">
          {results.topics.map((r) => {
            const Icon = r.page.icon || (r.page.difficulty ? FileCode2 : FileText)
            return row(
              r,
              <>
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-sunken text-muted">
                  <Icon className="size-[15px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="truncate text-[14px] font-medium text-ink"><Highlight text={r.page.title} terms={terms} /></span>
                    <span className="shrink-0 text-[11.5px] text-faint">{r.context}</span>
                    {r.page.difficulty && <Difficulty level={r.page.difficulty} size="xs" />}
                  </span>
                  <span className="line-clamp-1 text-[12.5px] text-muted">
                    <Highlight text={r.page.description || (r.page.tags || []).join(' · ')} terms={terms} />
                  </span>
                </span>
              </>,
            )
          })}
        </Group>
      )}
      {results.sections.length > 0 && (
        <Group label="In notes">
          {results.sections.map((r) =>
            row(
              r,
              <>
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-sunken text-muted">
                  <Hash className="size-[14px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-1.5 text-[13.5px]">
                    <span className="truncate font-medium text-ink"><Highlight text={r.sectionTitle} terms={terms} /></span>
                  </span>
                  <span className="block truncate text-[11.5px] text-faint">{r.context} › {r.title}</span>
                  <span className="mt-0.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted"><Highlight text={r.snippet} terms={terms} /></span>
                </span>
              </>,
            ),
          )}
        </Group>
      )}
      {!indexed && (
        <p className="flex items-center gap-2 px-3 py-2 text-[12px] text-faint">
          <Loader2 className="size-3 animate-spin" /> Indexing note content…
        </p>
      )}
    </div>
  )
}

function Group({ label, children }) {
  return (
    <div className="mb-1">
      <p className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">{label}</p>
      {children}
    </div>
  )
}

function useKeyboard(results, active, setActive, onPick, onEscape) {
  return (e) => {
    const count = results.flat.length
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (count) setActive((a) => (a + 1) % count)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (count) setActive((a) => (a - 1 + count) % count)
    } else if (e.key === 'Enter') {
      const r = results.flat[active]
      if (r) onPick(r.to)
    } else if (e.key === 'Escape') {
      onEscape()
    }
  }
}

/**
 * Global search: inline input + dropdown on desktop, full-screen sheet on
 * mobile. Cmd/Ctrl+K (or "/") focuses it from anywhere.
 */
export default function SearchBox() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const mobileInputRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { results, indexed } = useSearch(query, open || mobileOpen)

  useEffect(() => setActive(0), [query])
  useEffect(() => {
    setOpen(false)
    setMobileOpen(false)
    inputRef.current?.blur()
  }, [location.pathname, location.hash])

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        if (window.matchMedia('(min-width: 768px)').matches) {
          inputRef.current?.focus()
          inputRef.current?.select()
        } else {
          setMobileOpen(true)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (mobileOpen) setTimeout(() => mobileInputRef.current?.focus(), 30)
  }, [mobileOpen])

  const pick = (to) => {
    setQuery('')
    setOpen(false)
    setMobileOpen(false)
    navigate(to)
  }
  const onKeyDown = useKeyboard(results, active, setActive, pick, () => {
    if (query) setQuery('')
    else {
      setOpen(false)
      setMobileOpen(false)
      inputRef.current?.blur()
    }
  })

  return (
    <>
      {/* Desktop */}
      <div className="relative hidden w-full max-w-[420px] md:block">
        <div
          className={`flex h-9 items-center gap-2 rounded-xl border px-3 transition-all ${open ? 'border-blue-line bg-surface shadow-[0_0_0_4px_rgb(47_111_237/0.12)]' : 'border-line bg-surface/70 hover:border-line-strong hover:bg-surface'}`}
        >
          <Search className="size-4 shrink-0 text-faint" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
            placeholder="Search notes…"
            className="h-full min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-faint"
            role="combobox"
            aria-expanded={open}
            aria-controls="search-results"
            aria-label="Search notes"
          />
          <kbd className="hidden shrink-0 rounded-md border border-line bg-sunken px-1.5 py-px font-sans text-[11px] text-muted lg:inline">
            {isMac ? '⌘' : 'Ctrl'} K
          </kbd>
        </div>
        {open && (
          <div
            id="search-results"
            className="absolute top-[calc(100%+8px)] right-0 z-50 w-[520px] max-w-[calc(100vw-2rem)] origin-top-right animate-pop-in overflow-hidden rounded-2xl border border-line bg-surface/95 shadow-pop backdrop-blur-xl"
          >
            <Results query={query} results={results} indexed={indexed} active={active} setActive={setActive} onPick={pick} />
            <div className="flex items-center gap-4 border-t border-line bg-sunken/50 px-4 py-2 text-[11.5px] text-faint">
              <span><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
              <span><Kbd>↵</Kbd> open</span>
              <span><Kbd>esc</Kbd> close</span>
            </div>
          </div>
        )}
      </div>

      {/* Mobile trigger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="grid size-9 place-items-center rounded-xl text-muted transition hover:bg-sunken hover:text-ink md:hidden"
        aria-label="Search"
      >
        <Search className="size-[18px]" />
      </button>

      {mobileOpen &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex animate-fade-in flex-col bg-canvas md:hidden">
            <div className="flex items-center gap-2 border-b border-line bg-surface px-3 py-2.5">
              <button onClick={() => setMobileOpen(false)} className="grid size-9 place-items-center rounded-xl text-muted" aria-label="Close search">
                <ArrowLeft className="size-5" />
              </button>
              <input
                ref={mobileInputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search notes…"
                className="h-10 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint"
                aria-label="Search notes"
              />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto bg-surface">
              <Results query={query} results={results} indexed={indexed} active={active} setActive={setActive} onPick={pick} />
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

function Kbd({ children }) {
  return <kbd className="mr-1 rounded border border-line bg-surface px-1 py-px font-sans text-[10.5px] text-muted">{children}</kbd>
}

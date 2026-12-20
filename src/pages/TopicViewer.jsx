import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CirclePlay,
  Clock,
  Download,
  ImagePlus,
  ListTree,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react'
import Navbar from '@/components/layout/Navbar'
import FolderIcon from '@/components/folders/FolderIcon'
import { TopicProvider, useTopic } from '@/components/notes/TopicContext'
import TableOfContents, { useActiveHeading, useHeadings, scrollToHeading } from '@/components/notes/TableOfContents'
import TopicGallery from '@/components/notes/TopicGallery'
import MediaPanel from '@/components/media/MediaPanel'
import { getTopic, neighbours, subjectPath, topicPath } from '@/content/registry'
import { prettyStamp, youtubeAt } from '@/lib/youtube'
import { exportTopicHtml } from '@/lib/exportHtml'
import { useDocumentTitle } from '@/lib/useDocumentTitle'
import NotFound from './NotFound'

const lazyCache = new Map()
function lazyTopic(subject, topic) {
  const key = `${subject.slug}/${topic.slug}`
  if (!lazyCache.has(key)) lazyCache.set(key, lazy(topic.load))
  return lazyCache.get(key)
}

const TOC_KEY = 'weakend:toc-open'
function usePersistentToggle(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const v = localStorage.getItem(key)
      return v === null ? initial : v === '1'
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, value ? '1' : '0')
    } catch {
      /* storage unavailable */
    }
  }, [key, value])
  return [value, setValue]
}

class ContentBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <div className="my-10 rounded-2xl border border-[#f8d4d0] bg-[#fff3f2] p-5 text-[14px] text-[#a8301f]">
          <p className="font-semibold">These notes failed to load.</p>
          <pre className="mt-2 font-mono text-xs whitespace-pre-wrap opacity-80">{String(this.state.error?.message || this.state.error)}</pre>
        </div>
      )
    }
    return this.props.children
  }
}

function ContentSkeleton() {
  return (
    <div className="mt-10 space-y-4" aria-label="Loading notes">
      {[92, 100, 84, 0, 40, 96, 88, 72].map((w, i) =>
        w ? <div key={i} className="h-4 animate-pulse rounded bg-sunken" style={{ width: `${w}%` }} /> : <div key={i} className="h-6" />,
      )}
    </div>
  )
}

function ReadingProgress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setP(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-14 z-40 h-[2px]" aria-hidden>
      <div className="h-full origin-left bg-accent transition-transform duration-150" style={{ transform: `scaleX(${p})` }} />
    </div>
  )
}

/** Level 3 — the notes reader. */
export default function TopicViewer() {
  const { subjectSlug, topicSlug } = useParams()
  const found = getTopic(subjectSlug, topicSlug)
  if (!found) return <NotFound />
  return (
    <TopicProvider key={`${subjectSlug}/${topicSlug}`} subject={found.subject} topic={found.topic}>
      <TopicView />
    </TopicProvider>
  )
}

function TopicView() {
  const { subject, topic, media } = useTopic()
  const location = useLocation()
  const Content = lazyTopic(subject, topic)
  const articleRef = useRef(null)
  const headerRef = useRef(null)
  const [tocOpen, setTocOpen] = usePersistentToggle(TOC_KEY, true)
  const [mobileToc, setMobileToc] = useState(false)
  const [mediaOpen, setMediaOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const headings = useHeadings(articleRef, topic.slug)
  const active = useActiveHeading(headings)
  const { prev, next } = neighbours(subject.slug, topic.slug)
  const index = subject.topics.indexOf(topic)
  const closeMedia = useCallback(() => setMediaOpen(false), [])
  useDocumentTitle(topic.title)

  // New topic: start at the top unless a section was requested.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0 })
  }, [topic.slug])

  // Deep links (#section) — once the target heading exists.
  const ready = headings.length > 0
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (!ready || !id) return
    const t = setTimeout(() => scrollToHeading(id), 60)
    return () => clearTimeout(t)
  }, [location.hash, location.key, ready])

  const onExport = async () => {
    setExporting(true)
    try {
      await exportTopicHtml({
        header: headerRef.current,
        article: articleRef.current,
        title: `${topic.title} · ${subject.title}`,
        filename: `${subject.slug}-${topic.slug}.html`,
      })
    } finally {
      setExporting(false)
    }
  }

  const sidebarHeader = (
    <div className="px-4 pt-5 pb-3">
      <Link to={subjectPath(subject.slug)} className="inline-flex items-center gap-2 rounded-lg py-1 pr-2 text-[12.5px] font-medium text-muted transition hover:text-ink">
        <FolderIcon color={subject.color} size={18} />
        {subject.title}
      </Link>
      <p className="mt-2 font-serif text-[1.15rem] leading-snug font-medium text-ink">{topic.title}</p>
    </div>
  )

  return (
    <div className="min-h-screen">
      <Navbar
        leading={
          <button
            onClick={() => setMobileToc(true)}
            className="grid size-9 place-items-center rounded-xl text-muted transition hover:bg-sunken hover:text-ink lg:hidden"
            aria-label="Open table of contents"
          >
            <ListTree className="size-[18px]" />
          </button>
        }
      />
      <ReadingProgress />

      <div className="flex">
        {/* Desktop sidebar */}
        <aside
          className={`sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 overflow-hidden border-r border-line/80 bg-[#f3f2ef]/60 transition-[width] duration-300 ease-out lg:block ${tocOpen ? 'w-[284px]' : 'w-0 border-r-0'}`}
          aria-hidden={!tocOpen}
        >
          <div className="flex h-full w-[284px] flex-col">
            <div className="flex items-start justify-between">
              {sidebarHeader}
              <button
                onClick={() => setTocOpen(false)}
                className="mt-4 mr-3 grid size-8 shrink-0 place-items-center rounded-lg text-faint transition hover:bg-[rgb(0_0_0/0.05)] hover:text-ink"
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="size-[17px]" />
              </button>
            </div>
            <p className="px-4 pb-2 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">On this page</p>
            <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-2 pb-4">
              <TableOfContents headings={headings} active={active} />
            </div>
            <div className="border-t border-line/80 p-2">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12.5px] text-muted transition hover:bg-[rgb(0_0_0/0.04)] hover:text-ink"
              >
                <ArrowUp className="size-3.5" /> Back to top
              </button>
            </div>
          </div>
        </aside>

        {!tocOpen && (
          <button
            onClick={() => setTocOpen(true)}
            className="fixed top-[72px] left-4 z-30 hidden animate-fade-in items-center gap-2 rounded-xl border border-line bg-white/90 px-3 py-2 text-[12.5px] font-medium text-ink-2 shadow-window backdrop-blur transition hover:text-ink lg:flex"
            aria-label="Show sidebar"
          >
            <PanelLeftOpen className="size-4" /> Contents
          </button>
        )}

        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-[768px] px-5 pt-10 pb-24 sm:px-8 sm:pt-14">
            <header ref={headerRef} className="animate-rise">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-muted">
                <Link to={subjectPath(subject.slug)} className="inline-flex items-center gap-1.5 font-medium hover:text-ink" data-plain>
                  <FolderIcon color={subject.color} size={16} />
                  {subject.title}
                </Link>
                <span className="text-faint">/</span>
                <span className="tabular-nums">
                  Topic {index + 1} of {subject.topics.length}
                </span>
              </div>
              <h1 className="mt-4 font-serif text-[2.4rem] leading-[1.08] font-medium tracking-[-0.02em] text-ink sm:text-[3.1rem]">
                {topic.title}
              </h1>
              <p className="mt-4 text-[1.1rem] leading-relaxed text-muted">{topic.description}</p>
              <div className="mt-6 flex flex-wrap items-center gap-2 border-y border-line py-3">
                {topic.readingTime && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12.5px] text-muted">
                    <Clock className="size-3.5" /> {topic.readingTime} min read
                  </span>
                )}
                {subject.source &&
                  topic.video?.map((v) => (
                    <a
                      key={v.start}
                      href={youtubeAt(subject.source.id, v.start)}
                      target="_blank"
                      rel="noreferrer"
                      data-plain
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#f3d2d0] bg-[#fff5f4] px-2 py-1 text-[12.5px] font-medium text-[#c0362c] transition hover:bg-[#ffecea]"
                    >
                      <CirclePlay className="size-3.5" />
                      <span className="tabular-nums">
                        {prettyStamp(v.start)} – {prettyStamp(v.end)}
                      </span>
                    </a>
                  ))}
                <span className="ml-auto flex items-center gap-1" data-export-skip>
                  <button
                    onClick={() => setMediaOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-ink-2 transition hover:bg-sunken"
                  >
                    <ImagePlus className="size-3.5" /> Media{media.length > 0 && <span className="text-faint">{media.length}</span>}
                  </button>
                  <button
                    onClick={onExport}
                    disabled={exporting}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-ink-2 transition hover:bg-sunken disabled:opacity-50"
                    title="Download these notes as a standalone HTML file"
                  >
                    <Download className="size-3.5" /> {exporting ? 'Exporting…' : 'Export'}
                  </button>
                </span>
              </div>
            </header>

            <article ref={articleRef} className="note mt-10">
              <ContentBoundary>
                <Suspense fallback={<ContentSkeleton />}>
                  <Content />
                </Suspense>
              </ContentBoundary>
              <TopicGallery headingIds={headings.map((h) => h.id)} />
            </article>

            <nav className="mt-20 grid gap-3 border-t border-line pt-8 sm:grid-cols-2" aria-label="More topics">
              {prev ? (
                <Link to={topicPath(subject.slug, prev.slug)} className="group rounded-2xl border border-line bg-white p-4 transition hover:border-line-strong hover:shadow-[0_8px_24px_-16px_rgb(0_0_0/0.25)]">
                  <span className="flex items-center gap-1.5 text-[12px] text-faint">
                    <ArrowLeft className="size-3.5 transition group-hover:-translate-x-0.5" /> Previous
                  </span>
                  <span className="mt-1 block font-medium text-ink">{prev.title}</span>
                </Link>
              ) : <span className="hidden sm:block" />}
              {next && (
                <Link to={topicPath(subject.slug, next.slug)} className="group rounded-2xl border border-line bg-white p-4 text-right transition hover:border-line-strong hover:shadow-[0_8px_24px_-16px_rgb(0_0_0/0.25)]">
                  <span className="flex items-center justify-end gap-1.5 text-[12px] text-faint">
                    Next <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                  <span className="mt-1 block font-medium text-ink">{next.title}</span>
                </Link>
              )}
            </nav>
          </div>
        </main>
      </div>

      {/* Mobile table of contents */}
      {mobileToc && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-[rgb(20_20_22/0.3)]" onClick={() => setMobileToc(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[86%] max-w-[320px] animate-slide-in flex-col bg-canvas shadow-pop">
            <div className="flex items-start justify-between">
              {sidebarHeader}
              <button onClick={() => setMobileToc(false)} className="mt-4 mr-3 grid size-8 place-items-center rounded-lg text-muted" aria-label="Close table of contents">
                <X className="size-[18px]" />
              </button>
            </div>
            <p className="px-4 pb-2 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">On this page</p>
            <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-6">
              <TableOfContents headings={headings} active={active} onNavigate={() => setMobileToc(false)} />
            </div>
          </aside>
        </div>
      )}

      <MediaPanel open={mediaOpen} onClose={closeMedia} headings={headings} />
    </div>
  )
}

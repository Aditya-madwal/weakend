import { useParams } from 'react-router-dom'
import { CirclePlay, Code2, ExternalLink } from 'lucide-react'
import ExplorerLayout, { FinderWindow } from '@/components/layout/ExplorerLayout'
import ViewToggle, { useViewMode } from '@/components/layout/ViewToggle'
import FolderCollection from '@/components/folders/FolderCollection'
import FolderIcon from '@/components/folders/FolderIcon'
import EmptyState from '@/components/folders/EmptyState'
import { getSubject, isCollection, itemCount, topicPath } from '@/content/registry'
import { useProgress } from '@/lib/progress'
import { prettyStamp, youtubeThumb } from '@/lib/youtube'
import { useDocumentTitle } from '@/lib/useDocumentTitle'
import NotFound from './NotFound'

function SourceStrip({ source }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-subtle p-2.5 sm:flex-nowrap">
      <a href={source.url} target="_blank" rel="noreferrer" className="group relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-sunken sm:w-32">
        <img src={youtubeThumb(source.id)} alt="" className="size-full object-cover" loading="lazy" />
        <span className="absolute inset-0 grid place-items-center bg-black/10 transition group-hover:bg-black/25">
          <CirclePlay className="size-7 text-white drop-shadow" strokeWidth={1.7} />
        </span>
      </a>
      <div className="min-w-0 flex-1 px-1">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">Built from</p>
        <a href={source.url} target="_blank" rel="noreferrer" className="mt-0.5 line-clamp-2 text-[14px] leading-snug font-medium text-ink hover:text-accent-ink">
          {source.title}
        </a>
        <p className="mt-0.5 text-[12.5px] text-muted">
          {source.channel}
          {source.instructor && ` · ${source.instructor}`}
        </p>
      </div>
      <div className="flex w-full shrink-0 gap-2 px-1 pb-1 sm:w-auto sm:pb-0">
        {source.code && (
          <a href={source.code} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[12.5px] font-medium text-ink-2 transition hover:border-line-strong">
            <Code2 className="size-3.5" /> Code
          </a>
        )}
        <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[12.5px] font-medium text-ink-2 transition hover:border-line-strong">
          <ExternalLink className="size-3.5" /> Watch
        </a>
      </div>
    </div>
  )
}

/** Level 2 — the topic folders inside one subject. */
export default function SubjectExplorer() {
  const { subjectSlug } = useParams()
  const subject = getSubject(subjectSlug)
  const [view, setView] = useViewMode()
  const progress = useProgress()
  useDocumentTitle(subject?.title)
  if (!subject) return <NotFound />

  const minutes = subject.topics.reduce((n, t) => n + (t.readingTime || 0), 0)
  const questions = itemCount(subject)
  const solved = subject.topics.reduce((n, t) => n + (isCollection(t) ? progress.countDone(subject, t) : 0), 0)
  const items = subject.topics.map((t) => {
    if (isCollection(t)) {
      const done = progress.countDone(subject, t)
      return {
        to: topicPath(subject.slug, t.slug),
        title: t.title,
        description: t.description,
        icon: t.icon,
        color: subject.color,
        meta: [`${done}/${t.items.length} done`],
        progress: { done, total: t.items.length },
      }
    }
    return {
      to: topicPath(subject.slug, t.slug),
      title: t.title,
      description: t.description,
      icon: t.icon,
      color: subject.color,
      meta: [t.readingTime && `${t.readingTime} min read`, t.video?.[0] && `▶ ${prettyStamp(t.video[0].start)}`].filter(Boolean),
    }
  })
  const status = !subject.topics.length
    ? 'Empty folder'
    : questions
      ? `${subject.topics.length} topics · ${questions} questions · ${solved} done`
      : `${subject.topics.length} topics · ${minutes} min of reading`

  return (
    <ExplorerLayout>
      <div className="mb-5 flex items-end gap-4 px-1 pt-1 sm:mb-6">
        <FolderIcon color={subject.color} size={64} className="hidden sm:block" />
        <div className="min-w-0">
          <h2 className="font-serif text-[2rem] leading-tight font-medium tracking-[-0.015em] text-ink sm:text-[2.4rem]">{subject.title}</h2>
          <p className="mt-1 max-w-2xl text-[14.5px] text-muted">{subject.description}</p>
        </div>
      </div>
      <FinderWindow
        title={subject.title}
        icon={<FolderIcon color={subject.color} size={20} />}
        toolbar={subject.topics.length > 0 && <ViewToggle view={view} onChange={setView} />}
        status={status}
      >
        {subject.source && subject.topics.length > 0 && <SourceStrip source={subject.source} />}
        {subject.topics.length ? (
          <FolderCollection items={items} view={view} />
        ) : (
          <EmptyState title="No topics yet">
            <p>Nothing has been filed in <span className="font-medium text-ink-2">{subject.title}</span> so far. As your agents write notes, they’ll appear here as folders.</p>
            <p className="mt-4 inline-block rounded-lg border border-line bg-sunken px-3 py-1.5 font-mono text-[12px] text-muted">
              src/content/{subject.slug}/subject.js
            </p>
          </EmptyState>
        )}
      </FinderWindow>
    </ExplorerLayout>
  )
}

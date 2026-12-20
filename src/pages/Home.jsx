import { Library } from 'lucide-react'
import ExplorerLayout, { FinderWindow } from '@/components/layout/ExplorerLayout'
import ViewToggle, { useViewMode } from '@/components/layout/ViewToggle'
import FolderCollection from '@/components/folders/FolderCollection'
import { isCollection, subjects, subjectPath } from '@/content/registry'
import { useProgress } from '@/lib/progress'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

/** Level 1 — every subject as a folder. */
export default function Home() {
  const [view, setView] = useViewMode()
  const progress = useProgress()
  useDocumentTitle('Library')
  const topicCount = subjects.reduce((n, s) => n + s.topics.length, 0)

  const items = subjects.map((s) => {
    const collections = s.topics.filter(isCollection)
    const total = collections.reduce((n, t) => n + t.items.length, 0)
    const done = collections.reduce((n, t) => n + progress.countDone(s, t), 0)
    return {
      to: subjectPath(s.slug),
      title: s.title,
      description: s.description,
      color: s.color,
      meta: [s.topics.length ? `${s.topics.length} topics` : 'Empty', total && `${done}/${total} done`].filter(Boolean),
      progress: total ? { done, total } : null,
    }
  })

  return (
    <ExplorerLayout>
      <div className="mb-5 px-1 pt-1 sm:mb-6">
        <h2 className="font-serif text-[2rem] leading-tight font-medium tracking-[-0.015em] text-ink sm:text-[2.4rem]">Your library</h2>
        <p className="mt-1 text-[14.5px] text-muted">
          {subjects.length} subjects · {topicCount} topics — a quiet place to read what you’ve learned.
        </p>
      </div>
      <FinderWindow
        title="Library"
        icon={<Library className="size-[18px] text-accent" />}
        toolbar={<ViewToggle view={view} onChange={setView} />}
        status={`${subjects.length} folders · ${topicCount} topics`}
      >
        <FolderCollection items={items} view={view} />
      </FinderWindow>
    </ExplorerLayout>
  )
}

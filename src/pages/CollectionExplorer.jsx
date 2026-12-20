import { useMemo, useState } from 'react'
import ExplorerLayout, { FinderWindow } from '@/components/layout/ExplorerLayout'
import ViewToggle, { useViewMode } from '@/components/layout/ViewToggle'
import FolderCollection from '@/components/folders/FolderCollection'
import FolderIcon from '@/components/folders/FolderIcon'
import EmptyState from '@/components/folders/EmptyState'
import QuestionItem from '@/components/dsa/QuestionItem'
import ProgressBar from '@/components/dsa/ProgressBar'
import Difficulty from '@/components/dsa/Difficulty'
import { itemPath } from '@/content/registry'
import { useProgress } from '@/lib/progress'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'todo', label: 'Not done' },
  { id: 'done', label: 'Done' },
]

/** Level 3 for collection topics — e.g. the question folders of a DSA pattern. */
export default function CollectionExplorer({ subject, topic }) {
  const [view, setView] = useViewMode()
  const [filter, setFilter] = useState('all')
  const progress = useProgress()
  useDocumentTitle(topic.title)

  const all = topic.items.map((q) => ({
    ...q,
    to: itemPath(subject.slug, topic.slug, q.slug),
    done: progress.isDone(subject, topic, q),
    onToggle: () => progress.toggle(subject, topic, q),
  }))
  const doneCount = all.filter((q) => q.done).length
  const items = all.filter((q) => filter === 'all' || (filter === 'done' ? q.done : !q.done))
  const byDifficulty = useMemo(
    () =>
      ['Easy', 'Medium', 'Hard']
        .map((d) => ({ d, total: all.filter((q) => q.difficulty === d).length, done: all.filter((q) => q.difficulty === d && q.done).length }))
        .filter((x) => x.total),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(all.map((q) => [q.difficulty, q.done]))],
  )

  return (
    <ExplorerLayout>
      <div className="mb-5 flex items-end gap-4 px-1 pt-1 sm:mb-6">
        <FolderIcon color={subject.color} icon={topic.icon} size={64} className="hidden sm:block" />
        <div className="min-w-0">
          <p className="text-[12.5px] font-medium text-muted">{subject.title}</p>
          <h2 className="font-serif text-[2rem] leading-tight font-medium tracking-[-0.015em] text-ink sm:text-[2.4rem]">{topic.title}</h2>
          {topic.description && <p className="mt-1 max-w-2xl text-[14.5px] text-muted">{topic.description}</p>}
        </div>
      </div>
      <FinderWindow
        title={topic.title}
        icon={<FolderIcon color={subject.color} size={20} />}
        toolbar={
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-sunken p-0.5" role="group" aria-label="Filter">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`h-7 rounded-md px-2.5 text-[12.5px] font-medium transition ${filter === f.id ? 'bg-white text-ink shadow-[0_1px_2px_rgb(0_0_0/0.12)]' : 'text-muted hover:text-ink'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <ViewToggle view={view} onChange={setView} />
          </div>
        }
        status={`${all.length} questions · ${doneCount} done · ${all.length - doneCount} to go`}
      >
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-line bg-[#fbfaf9] px-4 py-3 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="text-[13px] font-semibold text-ink">Progress</span>
            <ProgressBar done={doneCount} total={all.length} className="flex-1" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {byDifficulty.map(({ d, done, total }) => (
              <span key={d} className="flex items-center gap-1.5 text-[12.5px] text-muted tabular-nums">
                <Difficulty level={d} size="xs" /> {done}/{total}
              </span>
            ))}
          </div>
        </div>
        {items.length ? (
          <FolderCollection items={items} view={view} Item={QuestionItem} />
        ) : (
          <EmptyState title={filter === 'done' ? 'Nothing done yet' : 'All done!'}>
            {filter === 'done' ? 'Mark a question as done and it will show up here.' : `Every question in ${topic.title} is done.`}
          </EmptyState>
        )}
      </FinderWindow>
    </ExplorerLayout>
  )
}

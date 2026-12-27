import { useParams } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import DocView from './DocView'
import NotFound from './NotFound'
import Difficulty from '@/components/dsa/Difficulty'
import DoneToggle from '@/components/dsa/DoneToggle'
import { getItem, itemPath, neighbours, topicPath } from '@/content/registry'
import { useProgress } from '@/lib/progress'

/** /:subject/:topic/:item — one item (e.g. a DSA question) of a collection topic. */
export default function ItemViewer() {
  const { subjectSlug, topicSlug, itemSlug } = useParams()
  const found = getItem(subjectSlug, topicSlug, itemSlug)
  const progress = useProgress()
  if (!found) return <NotFound />
  const { subject, topic, item } = found
  const { prev, next, index } = neighbours(topic.items, item.slug)
  const to = (i) => i && { to: itemPath(subject.slug, topic.slug, i.slug), title: i.title }
  const done = progress.isDone(subject, topic, item)

  return (
    <DocView
      subject={subject}
      doc={item}
      docKey={`${subject.slug}/${topic.slug}/${item.slug}`}
      mediaFolder={`${subject.slug}/${topic.slug}/${item.slug}`}
      back={{ to: topicPath(subject.slug, topic.slug), label: topic.title, color: subject.color }}
      eyebrow={`Question ${index + 1} of ${topic.items.length}`}
      prev={to(prev)}
      next={to(next)}
      meta={
        <>
          <Difficulty level={item.difficulty} />
          <span data-export-skip>
            <DoneToggle done={done} onToggle={() => progress.toggle(subject, topic, item)} />
          </span>
          {item.leetcode && (
            <a
              href={item.leetcode}
              target="_blank"
              rel="noreferrer"
              data-plain
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-semibold text-ink-2 ring-1 ring-line-strong transition ring-inset hover:text-orange-solid hover:ring-orange-line"
            >
              LeetCode <ExternalLink className="size-3" />
            </a>
          )}
          {item.tags?.map((t) => (
            <span key={t} className="hidden rounded-full bg-sunken px-2 py-0.5 text-[11.5px] text-muted sm:inline">
              {t}
            </span>
          ))}
        </>
      }
    />
  )
}

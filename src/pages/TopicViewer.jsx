import { useParams } from 'react-router-dom'
import { CirclePlay, Clock } from 'lucide-react'
import DocView from './DocView'
import CollectionExplorer from './CollectionExplorer'
import NotFound from './NotFound'
import { getTopic, isCollection, neighbours, subjectPath, topicPath } from '@/content/registry'
import { prettyStamp, youtubeAt } from '@/lib/youtube'

/** /:subject/:topic — a notes page, or a folder of items for collection topics. */
export default function TopicViewer() {
  const { subjectSlug, topicSlug } = useParams()
  const found = getTopic(subjectSlug, topicSlug)
  if (!found) return <NotFound />
  const { subject, topic } = found
  if (isCollection(topic)) return <CollectionExplorer subject={subject} topic={topic} />

  const { prev, next, index } = neighbours(subject.topics, topic.slug)
  const to = (t) => t && { to: topicPath(subject.slug, t.slug), title: t.title }

  return (
    <DocView
      subject={subject}
      doc={topic}
      docKey={`${subject.slug}/${topic.slug}`}
      mediaFolder={`${subject.slug}/${topic.slug}`}
      back={{ to: subjectPath(subject.slug), label: subject.title }}
      eyebrow={`Topic ${index + 1} of ${subject.topics.length}`}
      prev={to(prev)}
      next={to(next)}
      meta={
        <>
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-line bg-rose-soft px-2 py-1 text-[12.5px] font-medium text-rose-solid transition hover:bg-rose-chip"
              >
                <CirclePlay className="size-3.5" />
                <span className="tabular-nums">
                  {prettyStamp(v.start)} – {prettyStamp(v.end)}
                </span>
              </a>
            ))}
        </>
      }
    />
  )
}

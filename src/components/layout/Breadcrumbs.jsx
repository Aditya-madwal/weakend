import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { getItem, getSubject, getTopic, subjectPath, topicPath } from '@/content/registry'
import FolderIcon from '../folders/FolderIcon'

export default function Breadcrumbs() {
  const { pathname } = useLocation()
  const [subjectSlug, topicSlug, itemSlug] = pathname.split('/').filter(Boolean)
  const subject = subjectSlug ? getSubject(subjectSlug) : null
  const topic = subject && topicSlug ? getTopic(subjectSlug, topicSlug)?.topic : null
  const item = topic && itemSlug ? getItem(subjectSlug, topicSlug, itemSlug)?.item : null

  const crumbs = [{ label: 'Library', to: '/' }]
  if (subject) crumbs.push({ label: subject.title, to: subjectPath(subject.slug), color: subject.color })
  if (topic) crumbs.push({ label: topic.title, to: topicPath(subject.slug, topic.slug), color: topic.items ? subject.color : null })
  if (item) crumbs.push({ label: item.title, to: null })

  return (
    <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1 text-[13.5px] md:flex">
      {crumbs.map((c, i) => {
        const last = i === crumbs.length - 1
        return (
          <span key={i} className="flex min-w-0 items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-faint" />}
            {last || !c.to ? (
              <span className="flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 font-medium text-ink" aria-current="page">
                {c.color && <FolderIcon color={c.color} size={16} />}
                <span className="truncate">{c.label}</span>
              </span>
            ) : (
              <Link to={c.to} className="flex shrink-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-muted transition hover:bg-[rgb(0_0_0/0.05)] hover:text-ink">
                {c.color && <FolderIcon color={c.color} size={16} />}
                {c.label}
              </Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}

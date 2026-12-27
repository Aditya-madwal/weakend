import { CheckCircle2, CirclePlay, ExternalLink, FileText, Code2, BookOpen, Newspaper, GraduationCap } from 'lucide-react'
import { useTopic } from './TopicContext'
import { Section } from './Headings'
import { prettyStamp, youtubeAt, youtubeThumb } from '@/lib/youtube'

/** Closing summary list. <KeyTakeaways items={['…', '…']} /> */
export function KeyTakeaways({ items = [], title = 'Key takeaways' }) {
  return (
    <Section title={title} id="key-takeaways">
      <div className="mt-6 rounded-2xl border border-green-line bg-gradient-to-b from-green-soft to-surface p-5 sm:p-6">
        <ul className="!m-0 space-y-3 !pl-0">
          {items.map((item, i) => (
            <li key={i} className="flex gap-3 !pl-0 text-[15.5px] leading-relaxed before:!hidden">
              <CheckCircle2 className="mt-[3px] size-[18px] shrink-0 text-green-solid" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

/** Inline link to a moment in the topic's source video. <VideoMoment at="01:52:16" /> */
export function VideoMoment({ at, children }) {
  const { subject } = useTopic()
  const id = subject?.source?.id
  if (!id) return <span>{children}</span>
  return (
    <a
      href={youtubeAt(id, at)}
      target="_blank"
      rel="noreferrer"
      data-plain
      data-noindex
      title={`Watch from ${prettyStamp(at)}`}
      className="mx-0.5 inline-flex translate-y-[-1px] items-center gap-1 rounded-full border border-rose-line bg-rose-soft py-px pr-2 pl-1 align-middle font-sans text-[12px] font-medium text-rose-solid no-underline transition hover:border-rose-line hover:bg-rose-chip"
    >
      <CirclePlay className="size-3.5" />
      <span className="tabular-nums">{prettyStamp(at)}</span>
      {children && <span className="text-rose-ink">· {children}</span>}
    </a>
  )
}

const KIND_ICONS = { docs: BookOpen, code: Code2, paper: GraduationCap, article: Newspaper, video: CirclePlay }

/**
 * Sources section. The subject's source video is shown first automatically
 * (with this topic's segment), followed by `items`:
 *   [{ title, source, url, description, kind: 'docs' | 'code' | 'paper' | 'article' | 'video' }]
 */
export function References({ items = [], includeVideo = true }) {
  const { subject, topic } = useTopic()
  const video = includeVideo ? subject?.source : null
  return (
    <Section title="Sources & further reading" id="references">
      {video && (
        <a
          href={youtubeAt(video.id, topic?.video?.[0]?.start)}
          target="_blank"
          rel="noreferrer"
          data-plain
          className="group mt-6 flex flex-col gap-4 overflow-hidden rounded-2xl border border-line bg-surface p-3 transition hover:border-line-strong hover:shadow-[0_10px_30px_-18px_rgb(0_0_0/0.25)] sm:flex-row sm:items-center"
        >
          <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-sunken sm:w-52">
            <img src={youtubeThumb(video.id)} alt="" loading="lazy" className="size-full object-cover" />
            <span className="absolute inset-0 grid place-items-center bg-black/10 transition group-hover:bg-black/20">
              <CirclePlay className="size-10 text-white drop-shadow-lg" strokeWidth={1.6} />
            </span>
          </div>
          <div className="min-w-0 px-1 pb-1 sm:py-1">
            <p className="!m-0 text-[11px] font-semibold tracking-[0.14em] text-rose-solid uppercase">Primary source · Video</p>
            <p className="!mt-1 !mb-1 leading-snug font-semibold text-ink">{video.title}</p>
            <p className="!m-0 text-[13.5px] text-muted">
              {video.channel}
              {video.instructor && ` · ${video.instructor}`}
            </p>
            {topic?.video?.length > 0 && (
              <p className="!mt-2 !mb-0 text-[13px] text-ink-2">
                This topic: {topic.video.map((v) => `${prettyStamp(v.start)} – ${prettyStamp(v.end)}`).join(', ')}
              </p>
            )}
          </div>
        </a>
      )}
      <ul className="!mt-3 !mb-0 grid gap-2 !pl-0">
        {items.map((ref, i) => {
          const Icon = KIND_ICONS[ref.kind] || FileText
          return (
            <li key={i} className="!m-0 !pl-0 before:!hidden">
              <a
                href={ref.url}
                target="_blank"
                rel="noreferrer"
                data-plain
                className="group flex gap-3.5 rounded-2xl border border-line bg-surface px-4 py-3.5 transition hover:border-line-strong hover:bg-subtle"
              >
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-sunken text-muted group-hover:text-ink">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-3">
                    <span className="text-[15px] leading-snug font-medium text-ink">{ref.title}</span>
                    <ExternalLink className="mt-1 size-3.5 shrink-0 text-faint transition group-hover:text-accent" />
                  </span>
                  <span className="block text-[13px] text-muted">{ref.source}</span>
                  {ref.description && <span className="mt-1 block text-[13.5px] leading-relaxed text-ink-2">{ref.description}</span>}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

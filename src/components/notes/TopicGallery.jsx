import { Images } from 'lucide-react'
import { useTopic } from './TopicContext'
import { FigureFrame } from './Figure'

/**
 * Images that belong to the topic but aren't placed anywhere in the notes:
 * no `section`, or a `section` id that doesn't exist (anymore).
 */
export default function TopicGallery({ headingIds }) {
  const { media, usedFiles } = useTopic()
  const ids = new Set(headingIds)
  const items = media.filter((m) => !usedFiles.has(m.file) && (!m.section || !ids.has(m.section)))
  if (!items.length) return null
  return (
    <section className="mt-16" aria-labelledby="gallery">
      <h2 id="gallery" className="flex scroll-mt-[84px] items-center gap-2.5 font-serif text-[1.85rem] font-medium text-ink">
        <Images className="size-6 text-faint" strokeWidth={1.7} /> Gallery
      </h2>
      <p className="mt-2 text-[15px] text-muted">Images added to this topic that aren’t placed in a section yet.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {items.map((m) => (
          <FigureFrame key={m.file} compact url={m.url} alt={m.alt} caption={m.caption || m.file} description={m.description} credit={m.credit} />
        ))}
      </div>
    </section>
  )
}

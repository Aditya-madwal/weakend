import { useEffect } from 'react'
import { ImageOff, Maximize2 } from 'lucide-react'
import { useTopic } from './TopicContext'
import { useLightbox } from '../media/Lightbox'

/** Presentational figure used by <Figure>, section slots and the gallery. */
export function FigureFrame({ url, alt, caption, description, credit, compact = false }) {
  const { open } = useLightbox()
  return (
    <figure className={compact ? 'm-0' : 'my-8'}>
      <button
        type="button"
        onClick={() => open(url)}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-line bg-sunken"
        aria-label={`Enlarge image${caption ? `: ${caption}` : ''}`}
      >
        <img
          src={url}
          alt={alt || caption || ''}
          loading="lazy"
          data-lightbox-src={url}
          data-lightbox-alt={alt || ''}
          data-lightbox-caption={caption || ''}
          data-lightbox-description={description || ''}
          data-lightbox-credit={credit || ''}
          className={`transition duration-300 group-hover:scale-[1.01] ${compact ? 'aspect-[4/3] w-full object-cover' : 'mx-auto max-h-[540px] w-auto max-w-full object-contain'}`}
        />
        <span className="absolute top-3 right-3 rounded-lg bg-black/45 p-1.5 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
          <Maximize2 className="size-3.5" />
        </span>
      </button>
      {(caption || description || credit) && (
        <figcaption className="mt-3 px-1 text-[13.5px] leading-relaxed">
          {caption && <span className="font-medium text-ink">{caption}</span>}
          {description && <span className="block text-muted">{description}</span>}
          {credit && <span className="mt-0.5 block text-xs text-faint">Credit: {credit}</span>}
        </figcaption>
      )}
    </figure>
  )
}

/**
 * Inline image inside notes.
 *   <Figure src="architecture.png" caption="…" />    (file in the topic's media folder)
 *   <Figure src="https://…/img.png" credit="…" />    (absolute URL)
 * Props override the metadata stored in media.json.
 */
export default function Figure({ src, alt, caption, description, credit }) {
  const { media, markUsed } = useTopic()
  const external = /^(https?:|data:|\/)/.test(src || '')
  const entry = external ? { url: src } : media.find((m) => m.file === src)

  useEffect(() => {
    if (entry && !external) markUsed(src)
  }, [entry, external, src, markUsed])

  if (!entry) {
    return (
      <div className="my-8 flex items-center gap-3 rounded-2xl border border-dashed border-line-strong bg-sunken/60 px-5 py-4 text-sm text-muted">
        <ImageOff className="size-4 shrink-0" />
        <span>
          Missing image <code>{src}</code> — add it to this topic's media folder.
        </span>
      </div>
    )
  }

  return (
    <FigureFrame
      url={entry.url}
      alt={alt ?? entry.alt}
      caption={caption ?? entry.caption}
      description={description ?? entry.description}
      credit={credit ?? entry.credit}
    />
  )
}

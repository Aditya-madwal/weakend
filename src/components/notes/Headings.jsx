import { Link2 } from 'lucide-react'
import { slugify, textOf } from '@/lib/slugify'
import SectionMedia from './SectionMedia'

function Anchor({ id }) {
  return (
    <a
      href={`#${id}`}
      data-plain
      aria-label="Link to this section"
      className="ml-2 inline-flex translate-y-[-2px] items-center text-faint opacity-0 transition-opacity group-hover:opacity-100 hover:text-accent"
    >
      <Link2 className="size-4" />
    </a>
  )
}

/**
 * A top-level section of a topic. Renders an <h2> (picked up by the table of
 * contents) and any uploaded images assigned to this section.
 */
export function Section({ title, id, eyebrow, children }) {
  const sectionId = id || slugify(textOf(title))
  return (
    <section className="mt-16 first:mt-10" aria-labelledby={sectionId}>
      {eyebrow && (
        <p className="mb-2 text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">{eyebrow}</p>
      )}
      <h2
        id={sectionId}
        className="group font-serif text-[1.85rem] leading-tight font-medium tracking-[-0.01em] text-ink sm:text-[2rem]"
      >
        {title}
        <Anchor id={sectionId} />
      </h2>
      {children}
      <SectionMedia section={sectionId} />
    </section>
  )
}

/** A nested section. Renders an <h3> that appears indented in the TOC. */
export function SubSection({ title, id, children }) {
  const sectionId = id || slugify(textOf(title))
  return (
    <div className="mt-10">
      <h3 id={sectionId} className="group text-[1.2rem] leading-snug font-semibold tracking-[-0.01em] text-ink">
        {title}
        <Anchor id={sectionId} />
      </h3>
      {children}
      <SectionMedia section={sectionId} />
    </div>
  )
}

/** Larger introductory paragraph shown at the start of a topic. */
export function Lead({ children }) {
  return <p className="!mt-0 text-[1.2rem] leading-[1.65] text-ink-2 sm:text-[1.28rem]">{children}</p>
}

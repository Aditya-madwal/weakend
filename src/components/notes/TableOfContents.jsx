import { useEffect, useState } from 'react'

/** Reads the h2/h3 headings inside `articleRef`, staying in sync as content (lazily) renders. */
export function useHeadings(articleRef, key) {
  const [headings, setHeadings] = useState([])
  useEffect(() => {
    const el = articleRef.current
    if (!el) return
    let frame
    const read = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const next = [...el.querySelectorAll('h2[id], h3[id]')].map((h) => ({
          id: h.id,
          text: h.textContent.trim(),
          level: h.tagName === 'H2' ? 2 : 3,
        }))
        setHeadings((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
      })
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(el, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [articleRef, key])
  return headings
}

/** Id of the heading currently at the top of the viewport. */
export function useActiveHeading(headings, offset = 120) {
  const [active, setActive] = useState(null)
  useEffect(() => {
    if (!headings.length) return
    let frame
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        let current = headings[0].id
        for (const h of headings) {
          const el = document.getElementById(h.id)
          if (el && el.getBoundingClientRect().top - offset <= 0) current = h.id
        }
        // At the very bottom, highlight the last heading.
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
          current = headings[headings.length - 1].id
        }
        setActive(current)
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      cancelAnimationFrame(frame)
    }
  }, [headings, offset])
  return active
}

export function scrollToHeading(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  // Keep router state intact while updating the hash.
  window.history.replaceState(window.history.state, '', `#${id}`)
}

export default function TableOfContents({ headings, active, onNavigate }) {
  if (!headings.length) {
    return (
      <div className="space-y-2.5 px-3 py-2" aria-hidden>
        {[70, 85, 60, 78, 66].map((w, i) => (
          <div key={i} className="h-3 animate-pulse rounded bg-sunken" style={{ width: `${w}%` }} />
        ))}
      </div>
    )
  }
  return (
    <nav aria-label="Table of contents">
      <ul className="relative space-y-px">
        {headings.map((h, i) => {
          const isActive = active === h.id
          return (
            <li key={`${h.id}-${i}`}>
              <a
                href={`#${h.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToHeading(h.id)
                  onNavigate?.()
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`relative block rounded-lg py-[5px] pr-2 text-[13.5px] leading-snug transition-colors ${h.level === 3 ? 'pl-7 text-[13px]' : 'pl-3'} ${isActive ? 'bg-accent-soft font-medium text-accent-ink' : 'text-muted hover:bg-[rgb(0_0_0/0.04)] hover:text-ink'}`}
              >
                {h.level === 3 && (
                  <span className={`absolute top-1/2 left-3.5 h-px w-2 ${isActive ? 'bg-accent' : 'bg-line-strong'}`} aria-hidden />
                )}
                {h.text}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react'

const LightboxContext = createContext({ open: () => {} })
export const useLightbox = () => useContext(LightboxContext)

/** Collects every lightbox-able image currently in the document, in order. */
function collectFromDocument() {
  return [...document.querySelectorAll('[data-lightbox-src]')].map((el) => ({
    url: el.dataset.lightboxSrc,
    alt: el.dataset.lightboxAlt || '',
    caption: el.dataset.lightboxCaption || '',
    description: el.dataset.lightboxDescription || '',
    credit: el.dataset.lightboxCredit || '',
  }))
}

export function LightboxProvider({ children }) {
  const [state, setState] = useState(null) // { items, index }

  const open = useCallback((url) => {
    const items = collectFromDocument()
    const index = Math.max(0, items.findIndex((i) => i.url === url))
    setState({ items: items.length ? items : [{ url }], index })
  }, [])

  return (
    <LightboxContext.Provider value={{ open }}>
      {children}
      {state && <LightboxView state={state} setState={setState} />}
    </LightboxContext.Provider>
  )
}

function LightboxView({ state, setState }) {
  const { items, index } = state
  const item = items[index]
  const many = items.length > 1
  const close = () => setState(null)
  const go = (d) => setState((s) => ({ ...s, index: (s.index + d + s.items.length) % s.items.length }))

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setState(null)
      if (e.key === 'ArrowRight' && many) go(1)
      if (e.key === 'ArrowLeft' && many) go(-1)
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [many])

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.caption || 'Image viewer'}
      className="fixed inset-0 z-[100] flex animate-fade-in flex-col bg-[rgb(20_20_22/0.88)] backdrop-blur-md"
      onClick={close}
    >
      <div className="flex items-center justify-between px-4 py-3 text-white/80 sm:px-6" onClick={(e) => e.stopPropagation()}>
        <span className="text-sm tabular-nums">{many ? `${index + 1} / ${items.length}` : ''}</span>
        <div className="flex items-center gap-1">
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg p-2 transition hover:bg-white/10 hover:text-white"
            aria-label="Open original"
            title="Open original"
          >
            <ExternalLink className="size-[18px]" />
          </a>
          <button onClick={close} className="rounded-lg p-2 transition hover:bg-white/10 hover:text-white" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-16">
        {many && (
          <button
            onClick={(e) => { e.stopPropagation(); go(-1) }}
            className="absolute left-2 z-10 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20 sm:left-5"
            aria-label="Previous image"
          >
            <ChevronLeft className="size-5" />
          </button>
        )}
        <img
          key={item.url}
          src={item.url}
          alt={item.alt || item.caption}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full animate-pop-in rounded-lg object-contain shadow-2xl"
        />
        {many && (
          <button
            onClick={(e) => { e.stopPropagation(); go(1) }}
            className="absolute right-2 z-10 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20 sm:right-5"
            aria-label="Next image"
          >
            <ChevronRight className="size-5" />
          </button>
        )}
      </div>

      <div className="mx-auto max-w-2xl px-6 py-5 text-center" onClick={(e) => e.stopPropagation()}>
        {item.caption && <p className="text-[15px] font-medium text-white">{item.caption}</p>}
        {item.description && <p className="mt-1 text-sm leading-relaxed text-white/65">{item.description}</p>}
        {item.credit && <p className="mt-1.5 text-xs text-white/45">Credit: {item.credit}</p>}
      </div>
    </div>,
    document.body,
  )
}

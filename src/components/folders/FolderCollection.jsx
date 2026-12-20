import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FolderItem from './FolderItem'

/**
 * Grid / list of folders with Finder-like keyboard navigation:
 * arrow keys move the selection, Enter opens, Home/End jump.
 */
export default function FolderCollection({ items, view, Item = FolderItem }) {
  const [selected, setSelected] = useState(-1)
  const refs = useRef([])
  const container = useRef(null)
  const navigate = useNavigate()

  useEffect(() => setSelected(-1), [items])

  const columns = () => {
    if (view === 'list') return 1
    const els = refs.current.filter(Boolean)
    if (els.length < 2) return 1
    const top = els[0].offsetTop
    const n = els.findIndex((el) => el.offsetTop !== top)
    return n === -1 ? els.length : n
  }

  const move = (next) => {
    const i = Math.max(0, Math.min(items.length - 1, next))
    setSelected(i)
    refs.current[i]?.focus({ preventScroll: false })
  }

  const onKeyDown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const cur = selected < 0 ? -1 : selected
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns(), ArrowUp: -columns() }[e.key]
    if (step !== undefined) {
      e.preventDefault()
      move(cur < 0 ? 0 : cur + step)
    } else if (e.key === 'Home') {
      e.preventDefault()
      move(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      move(items.length - 1)
    } else if (e.key === 'Enter' && cur >= 0 && !container.current?.contains(document.activeElement)) {
      navigate(items[cur].to)
    }
  }

  // Arrow keys work as soon as the page is shown (Finder-like), not only after tabbing in.
  const handler = useRef(onKeyDown)
  handler.current = onKeyDown
  useEffect(() => {
    const onWindowKey = (e) => {
      const active = document.activeElement
      const idle = !active || active === document.body
      if (idle || container.current?.contains(active)) handler.current(e)
    }
    window.addEventListener('keydown', onWindowKey)
    return () => window.removeEventListener('keydown', onWindowKey)
  }, [])

  return (
    <div
      ref={container}
      onMouseLeave={() => setSelected(-1)}
      className={
        view === 'list'
          ? 'flex flex-col gap-0.5'
          : 'grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5'
      }
      role="list"
    >
      {items.map((item, i) => (
        <Item
          key={item.to}
          ref={(el) => (refs.current[i] = el)}
          item={item}
          view={view}
          selected={selected === i}
          onSelect={() => setSelected(i)}
          style={{ animationDelay: `${Math.min(i, 12) * 28}ms` }}
        />
      ))}
    </div>
  )
}

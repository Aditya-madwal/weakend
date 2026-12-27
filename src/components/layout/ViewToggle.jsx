import { useEffect, useState } from 'react'
import { LayoutGrid, List } from 'lucide-react'

const KEY = 'weakend:view'

export function useViewMode() {
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem(KEY) || 'grid'
    } catch {
      return 'grid'
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(KEY, view)
    } catch {
      /* storage unavailable */
    }
  }, [view])
  return [view, setView]
}

export default function ViewToggle({ view, onChange }) {
  const opt = (value, Icon, label) => (
    <button
      onClick={() => onChange(value)}
      aria-label={label}
      aria-pressed={view === value}
      title={label}
      className={`grid h-7 w-8 place-items-center rounded-md transition ${view === value ? 'bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.12)]' : 'text-muted hover:text-ink'}`}
    >
      <Icon className="size-[15px]" />
    </button>
  )
  return (
    <div className="flex rounded-lg bg-sunken p-0.5" role="group" aria-label="View">
      {opt('grid', LayoutGrid, 'Icon view')}
      {opt('list', List, 'List view')}
    </div>
  )
}

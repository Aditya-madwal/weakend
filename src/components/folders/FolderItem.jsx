import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import FolderIcon from './FolderIcon'
import ProgressBar from '../dsa/ProgressBar'

/**
 * A single folder in grid or list view.
 * item: { to, title, description, meta: string[], icon, color }
 */
const FolderItem = forwardRef(function FolderItem({ item, view, selected, onSelect, style }, ref) {
  if (view === 'list') {
    return (
      <Link
        ref={ref}
        to={item.to}
        onFocus={onSelect}
        onMouseEnter={onSelect}
        style={style}
        className={`group grid animate-rise grid-cols-[auto_1fr_auto] items-center gap-4 rounded-xl px-3 py-2.5 transition-colors outline-none md:grid-cols-[auto_minmax(0,1.1fr)_minmax(0,1.6fr)_auto_auto] ${selected ? 'bg-accent-soft' : 'hover:bg-sunken/70'}`}
      >
        <FolderIcon color={item.color} icon={item.icon} size={40} />
        <div className="min-w-0">
          <p className={`truncate text-[14.5px] font-medium ${selected ? 'text-accent-ink' : 'text-ink'}`}>{item.title}</p>
          <p className="truncate text-[13px] text-muted md:hidden">{item.description}</p>
        </div>
        <p className="hidden truncate text-[13.5px] text-muted md:block">{item.description}</p>
        <div className="hidden items-center gap-3 text-[12.5px] whitespace-nowrap text-faint tabular-nums md:flex">
          {item.progress && <ProgressBar {...item.progress} showLabel={false} className="w-20" />}
          {item.meta?.map((m, i) => <span key={i}>{m}</span>)}
        </div>
        <ChevronRight className={`size-4 transition ${selected ? 'translate-x-0.5 text-accent' : 'text-faint'}`} />
      </Link>
    )
  }

  return (
    <Link
      ref={ref}
      to={item.to}
      onFocus={onSelect}
      onMouseEnter={onSelect}
      style={style}
      className="group flex animate-rise flex-col items-center rounded-2xl px-3 pt-5 pb-4 text-center outline-none"
    >
      <span className={`rounded-2xl p-2.5 transition-colors ${selected ? 'bg-[rgb(0_0_0/0.06)]' : ''}`}>
        <FolderIcon color={item.color} icon={item.icon} size={92} />
      </span>
      <span
        className={`mt-2.5 max-w-full rounded-md px-2 py-0.5 text-[14px] leading-snug font-medium transition-colors ${selected ? 'bg-accent text-white' : 'text-ink'}`}
      >
        {item.title}
      </span>
      {item.description && (
        <span className="mt-1.5 line-clamp-2 max-w-[230px] text-[12.5px] leading-relaxed text-muted">{item.description}</span>
      )}
      {item.meta?.length > 0 && (
        <span className="mt-2 flex flex-wrap items-center justify-center gap-x-2 text-[11.5px] text-faint tabular-nums">
          {item.meta.map((m, i) => (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <span className="size-0.5 rounded-full bg-faint" />}
              {m}
            </span>
          ))}
        </span>
      )}
      {item.progress && <ProgressBar {...item.progress} showLabel={false} className="mt-2.5 w-28" />}
    </Link>
  )
})

export default FolderItem

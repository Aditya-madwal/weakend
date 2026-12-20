import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, ExternalLink, FileCode2 } from 'lucide-react'
import FolderIcon from '../folders/FolderIcon'
import Difficulty, { difficultyColor } from './Difficulty'
import DoneToggle from './DoneToggle'

/**
 * A question folder. item: { to, title, difficulty, done, leetcode, tags, onToggle }
 * The main link carries the ref (for keyboard navigation); controls sit beside it.
 */
const QuestionItem = forwardRef(function QuestionItem({ item, view, selected, onSelect, style }, ref) {
  const leetcode = item.leetcode && (
    <a
      href={item.leetcode}
      target="_blank"
      rel="noreferrer"
      title="Open on LeetCode"
      aria-label={`Open ${item.title} on LeetCode`}
      className="grid size-7 shrink-0 place-items-center rounded-lg text-faint transition hover:bg-[#fff4ec] hover:text-[#c2410c]"
    >
      <ExternalLink className="size-[15px]" />
    </a>
  )

  if (view === 'list') {
    return (
      <div
        style={style}
        onMouseEnter={onSelect}
        className={`group grid animate-rise grid-cols-[auto_1fr_auto_auto] items-center gap-3 rounded-xl px-2 py-1.5 transition-colors sm:gap-4 sm:px-3 ${selected ? 'bg-accent-soft' : 'hover:bg-sunken/70'}`}
      >
        <DoneToggle variant="icon" done={item.done} onToggle={item.onToggle} />
        <div className="flex min-w-0 items-center gap-3">
          <Link ref={ref} to={item.to} onFocus={onSelect} className="flex min-w-0 items-center gap-3 rounded-lg outline-none">
            <FolderIcon color={difficultyColor(item.difficulty)} icon={FileCode2} size={36} />
            <span className={`truncate text-[14.5px] font-medium ${item.done ? 'text-ink-2' : 'text-ink'} ${selected ? 'text-accent-ink' : ''}`}>{item.title}</span>
          </Link>
          {leetcode}
          <span className="hidden min-w-0 gap-1.5 overflow-hidden lg:flex">
            {item.tags?.slice(0, 2).map((t) => (
              <span key={t} className="truncate rounded-full bg-sunken px-2 py-px text-[11px] whitespace-nowrap text-muted">{t}</span>
            ))}
          </span>
        </div>
        <span className="w-[72px] text-center">
          <Difficulty level={item.difficulty} size="xs" />
        </span>
        <Link to={item.to} tabIndex={-1} aria-hidden className="hidden sm:block">
          <ChevronRight className={`size-4 transition ${selected ? 'translate-x-0.5 text-accent' : 'text-faint'}`} />
        </Link>
      </div>
    )
  }

  return (
    <div style={style} onMouseEnter={onSelect} className="group flex animate-rise flex-col items-center rounded-2xl px-2 pt-4 pb-4 text-center">
      <Link ref={ref} to={item.to} onFocus={onSelect} className="flex flex-col items-center outline-none">
        <span className={`relative rounded-2xl p-2.5 transition-colors ${selected ? 'bg-[rgb(0_0_0/0.06)]' : ''}`}>
          <FolderIcon color={difficultyColor(item.difficulty)} icon={FileCode2} size={84} />
        </span>
        <span
          className={`mt-2 max-w-full rounded-md px-2 py-0.5 text-[13.5px] leading-snug font-medium transition-colors ${selected ? 'bg-accent text-white' : 'text-ink'}`}
        >
          {item.title}
        </span>
      </Link>
      <span className="mt-2.5 flex items-center gap-1">
        <Difficulty level={item.difficulty} size="xs" />
        <DoneToggle variant="icon" done={item.done} onToggle={item.onToggle} />
        {leetcode}
      </span>
    </div>
  )
})

export default QuestionItem

const STYLES = {
  Easy: 'bg-green-chip text-green-ink ring-green-line',
  Medium: 'bg-amber-chip text-amber-ink ring-amber-line',
  Hard: 'bg-rose-chip text-rose-ink ring-rose-line',
}

/** Folder colour per difficulty (see FolderIcon palettes). */
export const difficultyColor = (d) => ({ Easy: 'teal', Medium: 'amber', Hard: 'rose' })[d] || 'slate'

export const DIFFICULTY_ORDER = { Easy: 0, Medium: 1, Hard: 2 }

export default function Difficulty({ level, size = 'sm' }) {
  if (!level) return null
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ring-1 ring-inset ${size === 'xs' ? 'px-2 py-px text-[11px]' : 'px-2.5 py-0.5 text-[12px]'} ${STYLES[level] || 'bg-sunken text-muted ring-line'}`}
    >
      {level}
    </span>
  )
}

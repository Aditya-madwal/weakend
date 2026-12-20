const STYLES = {
  Easy: 'bg-[#e4f4ea] text-[#17683a] ring-[#cbe7d5]',
  Medium: 'bg-[#fdf1d8] text-[#8f5a04] ring-[#f3dfb2]',
  Hard: 'bg-[#fde6e3] text-[#a8301f] ring-[#f6d0ca]',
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

import { useId } from 'react'

const PALETTES = {
  blue: { back: '#3f86e4', paper: '#ffffff', top: '#94c6ff', bottom: '#5aa0f5', glyph: '#2b72d4', edge: '#3a85e6' },
  teal: { back: '#1f9c92', paper: '#ffffff', top: '#7fdcd2', bottom: '#38b8ab', glyph: '#13867c', edge: '#22a497' },
  violet: { back: '#7a5ae0', paper: '#ffffff', top: '#c3b0ff', bottom: '#9a7ef5', glyph: '#6644d0', edge: '#7f60e6' },
  amber: { back: '#e0a020', paper: '#ffffff', top: '#ffd77a', bottom: '#f5b93a', glyph: '#c98a0a', edge: '#e6a623' },
  rose: { back: '#e05a6e', paper: '#ffffff', top: '#ffb0bc', bottom: '#f57a8c', glyph: '#cc4458', edge: '#e65f73' },
  slate: { back: '#7c8796', paper: '#ffffff', top: '#cdd5df', bottom: '#a3aebc', glyph: '#6b7684', edge: '#8590a0' },
}

/**
 * macOS-style folder, drawn as two layers so the front flap can tilt open on
 * hover (the parent needs the `group` class). Optional embossed `icon`.
 */
export default function FolderIcon({ color = 'blue', icon: Icon, size = 88, open = false, className = '' }) {
  const p = PALETTES[color] || PALETTES.blue
  const gid = `fg-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: size, height: size * 0.8 }} aria-hidden>
      {/* back panel + tab + paper */}
      <svg viewBox="0 0 120 96" className="absolute inset-0 size-full drop-shadow-[0_2px_3px_rgb(0_0_0/0.12)]">
        <path d="M6 16a8 8 0 0 1 8-8h27.5a8 8 0 0 1 5.66 2.34L53 16h53a8 8 0 0 1 8 8v58a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z" fill={p.back} />
        <rect
          x="13"
          y="21"
          width="94"
          height="40"
          rx="3"
          fill={p.paper}
          className={`origin-bottom transition-transform duration-300 ${open ? '-translate-y-[5px]' : 'group-hover:-translate-y-[4px]'}`}
        />
      </svg>
      {/* front flap */}
      <div
        className={`absolute inset-x-0 bottom-0 h-[72%] origin-bottom transition-transform duration-300 ease-out ${open ? '[transform:perspective(220px)_rotateX(-18deg)]' : 'group-hover:[transform:perspective(220px)_rotateX(-14deg)]'}`}
      >
        <svg viewBox="0 0 120 69" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={p.top} />
              <stop offset="1" stopColor={p.bottom} />
            </linearGradient>
          </defs>
          <rect x="2" y="0" width="116" height="69" rx="8" fill={`url(#${gid})`} />
          <rect x="2" y="0" width="116" height="69" rx="8" fill="none" stroke={p.edge} strokeOpacity="0.35" />
          <rect x="10" y="1" width="100" height="1.4" rx="0.7" fill="#fff" fillOpacity="0.55" />
        </svg>
        {Icon && (
          <div className="absolute inset-0 grid place-items-center pt-[4%]">
            <Icon
              style={{ color: p.glyph, width: size * 0.27, height: size * 0.27 }}
              strokeWidth={1.9}
              className="opacity-80 drop-shadow-[0_1px_0_rgb(255_255_255/0.45)]"
            />
          </div>
        )}
      </div>
    </div>
  )
}

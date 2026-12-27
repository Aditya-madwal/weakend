import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/lib/theme'

/** Light/dark switch shown next to the global search. */
export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={toggle}
      className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-surface/70 text-muted transition hover:border-line-strong hover:text-ink"
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
    >
      <Sun className={`absolute size-[17px] transition-all duration-300 ${dark ? 'scale-50 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'}`} />
      <Moon className={`absolute size-[16px] transition-all duration-300 ${dark ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-90 opacity-0'}`} />
    </button>
  )
}

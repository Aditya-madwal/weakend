import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import SearchBox from '../search/SearchBox'
import Breadcrumbs from './Breadcrumbs'

let maxIndex = 0

/** Tracks whether browser back/forward are possible, Finder-style. */
function useHistoryButtons() {
  const location = useLocation()
  const type = useNavigationType()
  const [state, setState] = useState({ back: false, forward: false })
  useEffect(() => {
    const idx = window.history.state?.idx ?? 0
    if (type === 'PUSH') maxIndex = idx
    else maxIndex = Math.max(maxIndex, idx)
    setState({ back: idx > 0, forward: idx < maxIndex })
  }, [location, type])
  return state
}

export function Logo() {
  return (
    <Link to="/" className="group flex shrink-0 items-center gap-2 rounded-lg pr-1" aria-label="Weakend home">
      <svg viewBox="0 0 32 32" className="size-7 transition-transform duration-300 group-hover:-rotate-6" aria-hidden>
        <defs>
          <linearGradient id="logo-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fc0ff" />
            <stop offset="1" stopColor="#3d86ee" />
          </linearGradient>
        </defs>
        <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h6.6a2.5 2.5 0 0 1 1.77.73L15.5 8.4h11A2.5 2.5 0 0 1 29 10.9V12H3z" fill="#3a7fe0" />
        <rect x="3" y="10.5" width="26" height="16" rx="3" fill="url(#logo-g)" />
        <path d="M10 19.5l3 3 6.5-6.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
      </svg>
      <span className="hidden font-serif text-[1.3rem] leading-none font-medium tracking-[-0.01em] text-ink sm:inline">Weakend</span>
    </Link>
  )
}

export default function Navbar({ leading }) {
  const navigate = useNavigate()
  const { back, forward } = useHistoryButtons()
  const btn =
    'grid size-8 place-items-center rounded-lg text-muted transition enabled:hover:bg-[rgb(0_0_0/0.05)] enabled:hover:text-ink disabled:opacity-35'

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-5">
        {leading}
        <Logo />
        <div className="ml-1 hidden items-center sm:flex">
          <button className={btn} disabled={!back} onClick={() => navigate(-1)} aria-label="Back">
            <ChevronLeft className="size-[18px]" />
          </button>
          <button className={btn} disabled={!forward} onClick={() => navigate(1)} aria-label="Forward">
            <ChevronRight className="size-[18px]" />
          </button>
        </div>
        <Breadcrumbs />
        <div className="ml-auto flex flex-1 justify-end md:max-w-[420px]">
          <SearchBox />
        </div>
      </div>
    </header>
  )
}

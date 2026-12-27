import { useSyncExternalStore } from 'react'

/**
 * Light / dark theme. The choice lives in localStorage ('weakend:theme');
 * with no stored choice the OS preference is used. index.html applies the
 * theme before first paint, so this module only keeps it in sync.
 */
const KEY = 'weakend:theme'
const EVENT = 'weakend:theme'
const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null

function stored() {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'dark' || v === 'light' ? v : null
  } catch {
    return null
  }
}

export function getTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function apply(theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0e0e0e' : '#f6f5f3')
  window.dispatchEvent(new Event(EVENT))
}

export function setTheme(theme) {
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    /* private mode: theme still applies for this session */
  }
  apply(theme)
}

// Follow the OS while the user hasn't picked a theme; sync other tabs.
if (media) {
  media.addEventListener('change', (e) => !stored() && apply(e.matches ? 'dark' : 'light'))
  window.addEventListener('storage', (e) => e.key === KEY && apply(stored() || (media.matches ? 'dark' : 'light')))
}

function subscribe(cb) {
  window.addEventListener(EVENT, cb)
  return () => window.removeEventListener(EVENT, cb)
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'light')
  return { theme, toggle: () => setTheme(theme === 'dark' ? 'light' : 'dark') }
}

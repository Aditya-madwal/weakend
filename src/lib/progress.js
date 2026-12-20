/**
 * Done / not-done status for collection items (e.g. DSA questions).
 *
 * The registry's `done` flag is the default; toggles made in the app are kept
 * in localStorage (per browser) and override it.
 */
import { useSyncExternalStore } from 'react'

const KEY = 'weakend:progress'
const EVENT = 'weakend:progress'

let cache = null
function read() {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    cache = {}
  }
  return cache
}

function write(next) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage unavailable: keep in memory for this session */
  }
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(cb) {
  const onStorage = (e) => {
    if (e.key === KEY) {
      cache = null
      cb()
    }
  }
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', onStorage)
  }
}

export const progressKey = (subject, topic, item) => `${subject.slug}/${topic.slug}/${item.slug}`

/** Returns { isDone(subject, topic, item), toggle(...), set(...) } and re-renders on change. */
export function useProgress() {
  const overrides = useSyncExternalStore(subscribe, read, () => ({}))
  const isDone = (subject, topic, item) => {
    const k = progressKey(subject, topic, item)
    return k in overrides ? overrides[k] : !!item.done
  }
  const set = (subject, topic, item, value) => {
    const k = progressKey(subject, topic, item)
    const next = { ...read() }
    if (value === !!item.done) delete next[k]
    else next[k] = value
    write(next)
  }
  const toggle = (subject, topic, item) => set(subject, topic, item, !isDone(subject, topic, item))
  const countDone = (subject, topic) => topic.items.filter((i) => isDone(subject, topic, i)).length
  return { isDone, set, toggle, countDone }
}

import { useSyncExternalStore } from 'react'
import { Clapperboard, GraduationCap, Link2, Newspaper } from 'lucide-react'
import { configured, getSupabase } from './supabase'

/**
 * Bookmarks — a to-do list of links, stored in Supabase (`public.bookmarks`).
 * No sign-in (single-user site): the publishable key reads/writes the table,
 * and changes sync live across devices through Supabase Realtime.
 */
export const CATEGORIES = [
  { id: 'course', label: 'Course', plural: 'Courses', icon: GraduationCap, tone: 'violet' },
  { id: 'video', label: 'YouTube', plural: 'Videos', icon: Clapperboard, tone: 'rose' },
  { id: 'blog', label: 'Blog', plural: 'Blogs', icon: Newspaper, tone: 'blue' },
  { id: 'other', label: 'Other', plural: 'Other', icon: Link2, tone: 'neutral' },
]
export const categoryOf = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[3]

const EVENT = 'weakend:bookmarks'

/** status: 'unconfigured' | 'loading' | 'ready' */
let state = { status: configured ? 'loading' : 'unconfigured', list: [], error: null, modal: false, pending: 0 }

function emit(patch) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  window.dispatchEvent(new Event(EVENT))
}

const fromRow = (r) => ({ id: r.id, name: r.name, link: r.link, category: r.category, done: r.done, addedAt: r.created_at })
const sortList = (list) => [...list].sort((a, b) => (a.addedAt < b.addedAt ? 1 : -1))
const message = (err) => err?.message || String(err)

// ---------------------------------------------------------------- sync

let channel = null

async function load() {
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('bookmarks').select('id,name,link,category,done,created_at').order('created_at', { ascending: false })
  if (error) return emit({ error: message(error), status: 'ready' })
  emit({ list: data.map(fromRow), status: 'ready', error: null })
}

/** Apply a change from another device (or an echo of our own) idempotently. */
function applyRemote({ eventType, new: row, old }) {
  emit((s) => {
    if (eventType === 'DELETE') return { list: s.list.filter((b) => b.id !== old.id) }
    const b = fromRow(row)
    const exists = s.list.some((x) => x.id === b.id)
    return { list: exists ? s.list.map((x) => (x.id === b.id ? b : x)) : sortList([b, ...s.list]) }
  })
}

async function subscribe() {
  const supabase = await getSupabase()
  channel = supabase
    .channel('bookmarks')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bookmarks' }, applyRemote)
    .subscribe()
}

if (configured) {
  load()
  subscribe()
  // Catch up after the tab was hidden (realtime may have dropped meanwhile).
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && load())
}

// ---------------------------------------------------------------- mutations

/** Optimistic update: apply locally, run the request, roll back on failure. */
async function mutate(optimistic, request, onSuccess) {
  const prev = state.list
  emit((s) => ({ list: optimistic(s.list), error: null, pending: s.pending + 1 }))
  const { data, error } = await request(await getSupabase())
  emit((s) => ({ pending: s.pending - 1 }))
  if (error) return emit({ list: prev, error: message(error) })
  onSuccess?.(data)
}

/** Guess a category from the URL (YouTube → video, course platforms → course). */
export function guessCategory(link) {
  try {
    const host = new URL(link).hostname.replace(/^www\./, '')
    if (/(^|\.)youtube\.com$|^youtu\.be$/.test(host)) return 'video'
    if (/udemy|coursera|edx|frontendmasters|educative|pluralsight|egghead|scrimba|boot\.dev|neetcode/.test(host)) return 'course'
    if (/medium\.com|substack|dev\.to|hashnode|blog/.test(host)) return 'blog'
  } catch {
    /* not a URL yet */
  }
  return null
}

export const hostOf = (link) => {
  try {
    return new URL(link).hostname.replace(/^www\./, '')
  } catch {
    return link
  }
}

export const bookmarks = {
  add: ({ name, link, category }) => {
    const temp = { id: `temp-${Date.now()}`, name: name.trim(), link: link.trim(), category, done: false, addedAt: new Date().toISOString() }
    return mutate(
      (list) => [temp, ...list],
      (supabase) => supabase.from('bookmarks').insert({ name: temp.name, link: temp.link, category }).select('id,name,link,category,done,created_at').single(),
      (row) => emit((s) => {
        const saved = fromRow(row)
        const withoutTemp = s.list.filter((b) => b.id !== temp.id)
        // The realtime echo may already have inserted the saved row.
        return { list: withoutTemp.some((b) => b.id === saved.id) ? withoutTemp : sortList([saved, ...withoutTemp]) }
      }),
    )
  },
  toggle: (id) => {
    const b = state.list.find((x) => x.id === id)
    if (!b || id.startsWith('temp-')) return
    return mutate(
      (list) => list.map((x) => (x.id === id ? { ...x, done: !x.done } : x)),
      (supabase) => supabase.from('bookmarks').update({ done: !b.done }).eq('id', id),
    )
  },
  remove: (id) => {
    if (id.startsWith('temp-')) return
    return mutate(
      (list) => list.filter((x) => x.id !== id),
      (supabase) => supabase.from('bookmarks').delete().eq('id', id),
    )
  },

  open: ({ add = false } = {}) => emit({ modal: add ? 'add' : 'list' }),
  close: () => emit({ modal: false }),
  dismissError: () => emit({ error: null }),
}

function subscribeStore(cb) {
  window.addEventListener(EVENT, cb)
  return () => window.removeEventListener(EVENT, cb)
}

export function useBookmarks() {
  return useSyncExternalStore(subscribeStore, () => state, () => state)
}

/**
 * Topic media discovery.
 *
 * Images live in src/assets/notes/<subject>/<topic>/ next to an optional
 * media.json that holds per-file metadata:
 *
 *   { "rag-flow.png": { "caption": "…", "description": "…", "credit": "…",
 *                       "alt": "…", "section": "how-it-works" } }
 *
 * `section` (a heading id) places an uploaded image at the end of that section;
 * without it the image appears in the topic's gallery. Notes can also place an
 * image explicitly with <Figure src="rag-flow.png" />.
 */
import { useSyncExternalStore } from 'react'

// The store lives on globalThis so that, when this module is hot-replaced after
// an upload, modules holding the old function references still read fresh data.
const store = (globalThis.__weakendMedia ??= { version: 0 })

store.files = import.meta.glob('/src/assets/notes/**/*.{png,jpg,jpeg,webp,gif,svg,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
})

store.manifests = import.meta.glob('/src/assets/notes/**/media.json', {
  eager: true,
  import: 'default',
})
store.version += 1

if (import.meta.hot) {
  import.meta.hot.accept()
  window.dispatchEvent(new Event('weakend:media'))
}

/** Re-renders the caller whenever topic media changes on disk (dev HMR). */
export function useMediaVersion() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener('weakend:media', cb)
      return () => window.removeEventListener('weakend:media', cb)
    },
    () => store.version,
    () => store.version,
  )
}

const PREFIX = '/src/assets/notes/'

function parse(path) {
  const [subject, topic, ...rest] = path.slice(PREFIX.length).split('/')
  return { subject, topic, file: rest.join('/') }
}

/** All media for a topic, sorted by when it was added (then by name). */
export function getTopicMedia(subjectSlug, topicSlug) {
  const manifest = store.manifests[`${PREFIX}${subjectSlug}/${topicSlug}/media.json`] || {}
  return Object.entries(store.files)
    .map(([path, url]) => ({ ...parse(path), url }))
    .filter((m) => m.subject === subjectSlug && m.topic === topicSlug)
    .map((m) => ({ ...m, ...(manifest[m.file] || {}) }))
    .sort((a, b) => (a.addedAt || '').localeCompare(b.addedAt || '') || a.file.localeCompare(b.file))
}

export function resolveTopicImage(subjectSlug, topicSlug, src) {
  if (!src) return null
  if (/^(https?:|data:|\/)/.test(src)) return { url: src, file: src }
  return getTopicMedia(subjectSlug, topicSlug).find((m) => m.file === src) || null
}

export const mediaFolder = (subjectSlug, topicSlug) => `src/assets/notes/${subjectSlug}/${topicSlug}/`

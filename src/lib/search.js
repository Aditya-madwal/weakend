/**
 * Frontend search over the content registry.
 *
 * - Metadata (subjects, topic titles, descriptions, tags) is searchable instantly.
 * - Note content is indexed lazily: each topic component is rendered to static
 *   HTML once, split by its <h2>/<h3> headings, and kept in memory so results
 *   can deep-link to the matching section.
 */
import { createElement } from 'react'
import { subjects, allTopics, topicPath, subjectPath } from '@/content/registry'
import { TopicProvider } from '@/components/notes/TopicContext'

export const normalize = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')

export const tokenize = (q) => normalize(q).split(/[\s,]+/).filter(Boolean)

const BLOCKS = new Set(['P', 'LI', 'DIV', 'TD', 'TH', 'TR', 'PRE', 'FIGCAPTION', 'BLOCKQUOTE', 'H4', 'SECTION', 'ASIDE', 'FIGURE', 'UL', 'OL', 'BR'])

let contentPromise = null
let contentIndex = null

/** Renders every registered topic once and indexes its sections. */
export function buildContentIndex() {
  if (contentIndex) return Promise.resolve(contentIndex)
  contentPromise ??= (async () => {
    const { renderToStaticMarkup } = await import('react-dom/server')
    const parser = new DOMParser()
    const entries = []
    await Promise.all(
      allTopics().map(async ({ subject, topic }) => {
        try {
          const mod = await topic.load()
          const html = renderToStaticMarkup(
            createElement(TopicProvider, { subject, topic }, createElement(mod.default)),
          )
          const doc = parser.parseFromString(`<main>${html}</main>`, 'text/html')
          doc.querySelectorAll('svg, button, [hidden], [data-noindex]').forEach((n) => n.remove())

          let current = { id: '', title: 'Overview', text: [] }
          const sections = [current]
          const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (node.nodeType === 1 && /^H[23]$/.test(node.tagName) && node.id) {
              current = { id: node.id, title: node.textContent.trim(), text: [] }
              sections.push(current)
              // skip the heading's own text nodes
              while (walker.nextNode() && node.contains(walker.currentNode));
              walker.previousNode()
            } else if (node.nodeType === 1 && BLOCKS.has(node.tagName)) {
              current.text.push(' ')
            } else if (node.nodeType === 1 && node.hasAttribute('data-line')) {
              current.text.push(' ')
            } else if (node.nodeType === 3) {
              current.text.push(node.textContent)
            }
          }
          for (const s of sections) {
            const text = s.text.join('').replace(/\s+/g, ' ').trim()
            if (!text && !s.id) continue
            entries.push({
              subject,
              topic,
              sectionId: s.id,
              sectionTitle: s.title,
              text,
              haystack: normalize(`${s.title} ${text}`),
            })
          }
        } catch (err) {
          console.warn(`[search] could not index ${subject.slug}/${topic.slug}`, err)
        }
      }),
    )
    contentIndex = entries
    return entries
  })()
  return contentPromise
}

export const isContentIndexed = () => contentIndex !== null

function snippet(text, terms, radius = 70) {
  const lower = normalize(text)
  let at = -1
  for (const t of terms) {
    at = lower.indexOf(t)
    if (at !== -1) break
  }
  if (at === -1) return text.slice(0, radius * 2) + (text.length > radius * 2 ? '…' : '')
  const start = Math.max(0, at - radius)
  const end = Math.min(text.length, at + radius)
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`
}

/**
 * Returns { folders, topics, sections } for a query.
 * Every result carries `to` (a router path, possibly with #section).
 */
export function search(query) {
  const terms = tokenize(query)
  if (!terms.length) return { folders: [], topics: [], sections: [] }
  const every = (hay) => terms.every((t) => hay.includes(t))

  const folders = subjects
    .filter((s) => every(normalize(`${s.title} ${s.description}`)))
    .map((s) => ({ kind: 'folder', subject: s, to: subjectPath(s.slug) }))

  const topics = allTopics()
    .map(({ subject, topic }) => {
      const title = normalize(topic.title)
      const desc = normalize(topic.description)
      const tags = normalize((topic.tags || []).join(' '))
      const hay = `${title} ${desc} ${tags} ${normalize(subject.title)}`
      if (!every(hay)) return null
      let score = 0
      for (const t of terms) {
        if (title.startsWith(t)) score += 60
        else if (title.includes(t)) score += 40
        if (tags.includes(t)) score += 20
        if (desc.includes(t)) score += 10
      }
      return { kind: 'topic', subject, topic, score, to: topicPath(subject.slug, topic.slug) }
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)

  const sections = []
  if (contentIndex) {
    const perTopic = {}
    const scored = contentIndex
      .filter((e) => every(e.haystack))
      .map((e) => {
        const title = normalize(e.sectionTitle)
        let score = 1
        for (const t of terms) {
          if (title.includes(t)) score += 15
          score += Math.min(5, e.haystack.split(t).length - 1)
        }
        return { ...e, score }
      })
      .sort((a, b) => b.score - a.score)
    for (const e of scored) {
      const key = `${e.subject.slug}/${e.topic.slug}`
      perTopic[key] = (perTopic[key] || 0) + 1
      if (perTopic[key] > 3) continue
      sections.push({
        kind: 'section',
        subject: e.subject,
        topic: e.topic,
        sectionTitle: e.sectionTitle,
        snippet: snippet(e.text || e.sectionTitle, terms),
        to: `${topicPath(e.subject.slug, e.topic.slug)}${e.sectionId ? `#${e.sectionId}` : ''}`,
      })
      if (sections.length >= 8) break
    }
  }

  return { folders, topics: topics.slice(0, 6), sections }
}

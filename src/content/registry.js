/**
 * Central content registry. Every subject is listed here once; the UI, routing
 * and search discover subjects, topics and items exclusively through these helpers.
 *
 * Two kinds of topic:
 *  - a *notes* topic has `load` (one notes component), e.g. Gen AI
 *  - a *collection* topic has `items` (sub-folders, each with its own `load`), e.g. DSA questions
 */
import genai from './genai/subject.js'
import dsa from './dsa/subject.js'
import systemDesign from './system-design/subject.js'

export const subjects = [genai, dsa, systemDesign]

export const isCollection = (topic) => Array.isArray(topic?.items)

export function getSubject(subjectSlug) {
  return subjects.find((s) => s.slug === subjectSlug) || null
}

export function getTopic(subjectSlug, topicSlug) {
  const subject = getSubject(subjectSlug)
  const topic = subject?.topics.find((t) => t.slug === topicSlug)
  return topic ? { subject, topic } : null
}

export function getItem(subjectSlug, topicSlug, itemSlug) {
  const found = getTopic(subjectSlug, topicSlug)
  const item = found && isCollection(found.topic) ? found.topic.items.find((i) => i.slug === itemSlug) : null
  return item ? { ...found, item } : null
}

/** Flat list of { subject, topic, index } across the whole library. */
export function allTopics() {
  return subjects.flatMap((subject) => subject.topics.map((topic, index) => ({ subject, topic, index })))
}

export const topicPath = (subjectSlug, topicSlug) => `/${subjectSlug}/${topicSlug}`
export const subjectPath = (subjectSlug) => `/${subjectSlug}`
export const itemPath = (subjectSlug, topicSlug, itemSlug) => `/${subjectSlug}/${topicSlug}/${itemSlug}`

/**
 * Every readable page (anything with a notes component), as
 * { subject, topic, item?, doc, path, key }. `doc` is the topic or the item.
 */
export function allDocs() {
  return allTopics().flatMap(({ subject, topic }) =>
    isCollection(topic)
      ? topic.items.map((item) => ({
          subject,
          topic,
          item,
          doc: item,
          path: itemPath(subject.slug, topic.slug, item.slug),
          key: `${subject.slug}/${topic.slug}/${item.slug}`,
        }))
      : [{ subject, topic, doc: topic, path: topicPath(subject.slug, topic.slug), key: `${subject.slug}/${topic.slug}` }],
  )
}

/** Previous / next sibling (topics within a subject, or items within a collection). */
export function neighbours(list, slug) {
  const i = list.findIndex((t) => t.slug === slug)
  return { prev: list[i - 1] || null, next: list[i + 1] || null, index: i }
}

/** Number of items across a subject (collections) — used for counts. */
export const itemCount = (subject) => subject.topics.reduce((n, t) => n + (isCollection(t) ? t.items.length : 0), 0)

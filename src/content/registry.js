/**
 * Central content registry. Every subject is listed here once; the UI, routing
 * and search discover subjects and topics exclusively through these helpers.
 */
import genai from './genai/subject.js'
import systemDesign from './system-design/subject.js'

export const subjects = [genai, systemDesign]

export function getSubject(subjectSlug) {
  return subjects.find((s) => s.slug === subjectSlug) || null
}

export function getTopic(subjectSlug, topicSlug) {
  const subject = getSubject(subjectSlug)
  const topic = subject?.topics.find((t) => t.slug === topicSlug)
  return topic ? { subject, topic } : null
}

/** Flat list of { subject, topic, index } across the whole library. */
export function allTopics() {
  return subjects.flatMap((subject) => subject.topics.map((topic, index) => ({ subject, topic, index })))
}

/** Previous / next topic inside the same subject. */
export function neighbours(subjectSlug, topicSlug) {
  const subject = getSubject(subjectSlug)
  if (!subject) return {}
  const i = subject.topics.findIndex((t) => t.slug === topicSlug)
  return { prev: subject.topics[i - 1] || null, next: subject.topics[i + 1] || null }
}

export const topicPath = (subjectSlug, topicSlug) => `/${subjectSlug}/${topicSlug}`
export const subjectPath = (subjectSlug) => `/${subjectSlug}`

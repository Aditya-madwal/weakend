import { useTopic } from './TopicContext'
import { FigureFrame } from './Figure'

/** Uploaded images assigned (via media.json "section") to a heading id. */
export default function SectionMedia({ section }) {
  const { media, usedFiles } = useTopic()
  const items = media.filter((m) => m.section === section && !usedFiles.has(m.file))
  if (!items.length) return null
  return items.map((m) => (
    <FigureFrame key={m.file} url={m.url} alt={m.alt} caption={m.caption} description={m.description} credit={m.credit} />
  ))
}

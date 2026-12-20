import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { getTopicMedia, useMediaVersion } from '@/lib/media'

const TopicContext = createContext({
  subject: null,
  topic: null,
  mediaFolder: '',
  media: [],
  usedFiles: new Set(),
  markUsed: () => {},
})

/**
 * Provides the current subject/topic to every notes component, plus the topic's
 * media and a registry of images that notes place explicitly with <Figure>
 * (so they are not repeated in section slots or the gallery).
 */
export function TopicProvider({ subject, topic, mediaFolder, children }) {
  const folder = mediaFolder || `${subject.slug}/${topic.slug}`
  const [usedFiles, setUsedFiles] = useState(() => new Set())
  const version = useMediaVersion()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const media = useMemo(() => getTopicMedia(folder), [folder, version])

  const markUsed = useCallback((file) => {
    setUsedFiles((prev) => (prev.has(file) ? prev : new Set(prev).add(file)))
  }, [])

  const value = useMemo(
    () => ({ subject, topic, mediaFolder: folder, media, usedFiles, markUsed }),
    [subject, topic, folder, media, usedFiles, markUsed],
  )
  return <TopicContext.Provider value={value}>{children}</TopicContext.Provider>
}

export const useTopic = () => useContext(TopicContext)

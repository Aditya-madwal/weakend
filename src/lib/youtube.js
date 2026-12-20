/** "01:52:16" | "52:16" -> seconds */
export function toSeconds(stamp) {
  return String(stamp)
    .split(':')
    .map(Number)
    .reduce((acc, n) => acc * 60 + n, 0)
}

/** Strip a leading "00:" so short stamps read naturally (00:11:08 -> 11:08). */
export function prettyStamp(stamp) {
  return String(stamp).replace(/^00:/, '')
}

export function youtubeAt(videoId, stamp) {
  const t = stamp ? toSeconds(stamp) : 0
  return `https://www.youtube.com/watch?v=${videoId}${t ? `&t=${t}s` : ''}`
}

export function youtubeThumb(videoId) {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
}

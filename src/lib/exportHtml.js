/**
 * Exports the rendered notes of a topic as a standalone HTML file: the live
 * DOM (including rendered diagrams) + the app's CSS + images inlined as data URLs.
 */
async function toDataUrl(url) {
  try {
    const blob = await (await fetch(url)).blob()
    return await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => resolve(url)
      reader.readAsDataURL(blob)
    })
  } catch {
    return url
  }
}

function collectCss() {
  return [...document.styleSheets]
    .map((sheet) => {
      try {
        return [...sheet.cssRules].map((r) => r.cssText).join('\n')
      } catch {
        return ''
      }
    })
    .join('\n')
}

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export async function exportTopicHtml({ header, article, title, filename }) {
  const wrap = document.createElement('div')
  wrap.append(header.cloneNode(true), article.cloneNode(true))
  wrap.querySelectorAll('button, [data-export-skip]').forEach((n) => n.remove())
  await Promise.all(
    [...wrap.querySelectorAll('img')].map(async (img) => {
      img.removeAttribute('loading')
      if (!img.src.startsWith('data:')) img.src = await toDataUrl(img.src)
    }),
  )
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>${collectCss()}</style>
</head>
<body>
<main class="mx-auto max-w-[760px] px-5 py-14 sm:px-8">${wrap.innerHTML}</main>
</body>
</html>`
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

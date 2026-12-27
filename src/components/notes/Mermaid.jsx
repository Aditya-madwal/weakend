import { useEffect, useId, useState } from 'react'
import { Maximize2 } from 'lucide-react'
import { dedent } from '@/lib/dedent'
import { useLightbox } from '../media/Lightbox'
import { useTheme } from '@/lib/theme'

const PALETTES = {
  light: {
    primaryColor: '#eef3ff', primaryBorderColor: '#bcd0fb', primaryTextColor: '#1c1c1e',
    secondaryColor: '#f3efff', secondaryBorderColor: '#d9cdfa',
    tertiaryColor: '#f6f5f2', tertiaryBorderColor: '#e2dfd8',
    lineColor: '#9a9aa2', textColor: '#3c3c40',
    clusterBkg: '#faf9f7', clusterBorder: '#e2dfd8', edgeLabelBackground: '#ffffff',
    noteBkgColor: '#fff8e6', noteBorderColor: '#f1dca6', noteTextColor: '#3c3c40',
    actorBkg: '#eef3ff', actorBorder: '#bcd0fb', actorTextColor: '#1c1c1e',
    signalColor: '#6e6e73', signalTextColor: '#3c3c40',
  },
  dark: {
    primaryColor: '#222222', primaryBorderColor: '#454545', primaryTextColor: '#ececec',
    secondaryColor: '#262626', secondaryBorderColor: '#4d4d4d',
    tertiaryColor: '#1f1f1f', tertiaryBorderColor: '#3a3a3a',
    lineColor: '#7a7a7a', textColor: '#d0d0d0',
    clusterBkg: '#1a1a1a', clusterBorder: '#333333', edgeLabelBackground: '#171717',
    noteBkgColor: '#2a2414', noteBorderColor: '#5c4c1f', noteTextColor: '#e6dcc0',
    actorBkg: '#222222', actorBorder: '#454545', actorTextColor: '#ececec',
    signalColor: '#9a9a9a', signalTextColor: '#d0d0d0',
  },
}

let mermaidPromise
let configured
let queue = Promise.resolve()

/** Loads mermaid once; renders are serialised so each uses the right theme. */
function renderDiagram(id, source, theme) {
  mermaidPromise ??= import('mermaid').then(({ default: m }) => m)
  const job = queue.then(() =>
    mermaidPromise.then((mermaid) => {
      if (configured !== theme) {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          darkMode: theme === 'dark',
          fontFamily: 'Inter Variable, ui-sans-serif, system-ui, sans-serif',
          themeVariables: { fontSize: '15px', ...PALETTES[theme] },
          flowchart: { curve: 'basis', padding: 14, htmlLabels: true, wrappingWidth: 260 },
          sequence: { mirrorActors: false },
        })
        configured = theme
      }
      return mermaid.render(id, source)
    }),
  )
  queue = job.catch(() => {})
  return job
}

/**
 * A Mermaid diagram (flowchart, sequence, mindmap…), rendered client-side.
 *   <Mermaid caption="…" chart={`flowchart LR\n  A --> B`} />
 */
export default function Mermaid({ chart, caption }) {
  const rawId = useId()
  const id = `mmd-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`
  const [svg, setSvg] = useState(null)
  const [error, setError] = useState(null)
  const { open } = useLightbox()
  const source = dedent(chart)
  const { theme } = useTheme()

  useEffect(() => {
    let alive = true
    renderDiagram(`${id}-${theme}`, source, theme)
      .then(({ svg }) => {
        if (!alive) return
        // Natural width from the viewBox: allow shrinking to 80%, then scroll.
        const vb = svg.match(/viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) [\d.]+"/)
        const minWidth = vb ? Math.round(parseFloat(vb[1]) * 0.8) : 0
        setSvg(
          !minWidth
            ? svg
            : /<svg[^>]*\sstyle="/.test(svg)
              ? svg.replace(/(<svg[^>]*\sstyle=")/, `$1min-width:${minWidth}px;`)
              : svg.replace('<svg ', `<svg style="min-width:${minWidth}px" `),
        )
      })
      .catch((err) => alive && setError(err?.message || String(err)))
    return () => { alive = false }
  }, [id, source, theme])

  const dataUrl = svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : null

  return (
    <figure className="my-8">
      <div className="group relative overflow-hidden rounded-2xl border border-line bg-surface px-4 py-6 sm:px-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(circle,var(--color-line-strong)_1px,transparent_1px)] [background-size:18px_18px]"
          aria-hidden
        />
        {svg ? (
          <>
            <div className="scrollbar-thin relative overflow-x-auto">
              <div className="mermaid-host flex justify-center" dangerouslySetInnerHTML={{ __html: svg }} />
            </div>
            <span hidden data-lightbox-src={dataUrl} data-lightbox-caption={caption || 'Diagram'} />
            <button
              type="button"
              onClick={() => open(dataUrl)}
              className="absolute top-3 right-3 rounded-lg border border-line bg-surface/90 p-1.5 text-muted opacity-0 shadow-sm transition group-hover:opacity-100 hover:text-ink"
              aria-label="Enlarge diagram"
            >
              <Maximize2 className="size-3.5" />
            </button>
          </>
        ) : error ? (
          <div className="relative">
            <p className="mb-2 text-sm font-medium text-rose-ink">Diagram failed to render</p>
            <pre className="overflow-x-auto font-mono text-xs whitespace-pre-wrap text-muted">{error}</pre>
          </div>
        ) : (
          <div className="relative flex h-40 items-center justify-center">
            <div className="h-full w-full max-w-md animate-pulse rounded-xl bg-sunken" />
          </div>
        )}
      </div>
      {caption && <figcaption className="mt-2.5 px-1 text-center text-[13.5px] text-muted">{caption}</figcaption>}
    </figure>
  )
}

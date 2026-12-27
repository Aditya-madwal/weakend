import { dedent } from '@/lib/dedent'
import { CopyButton } from './CodeBlock'

/**
 * Shell session. Lines starting with "$ " are commands (only those are copied);
 * lines starting with "#" are comments; everything else is output.
 */
export default function Terminal({ code, title = 'Terminal', caption }) {
  const lines = dedent(code).split('\n')
  const commands = lines.filter((l) => l.startsWith('$ ')).map((l) => l.slice(2)).join('\n')
  return (
    <figure className="my-7">
      <div className="overflow-hidden rounded-2xl bg-term shadow-[0_10px_30px_-14px_rgb(0_0_0/0.45)] ring-1 ring-black/10 dark:ring-white/8">
        <div className="flex items-center justify-between py-2 pr-2 pl-4">
          <div className="flex items-center gap-3">
            <span className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" />
              <span className="size-2.5 rounded-full bg-[#febc2e]" />
              <span className="size-2.5 rounded-full bg-[#28c840]" />
            </span>
            <span className="text-xs text-white/45">{title}</span>
          </div>
          <CopyButton text={commands || lines.join('\n')} className="text-white/50 hover:bg-white/10 hover:text-white" />
        </div>
        <pre className="scrollbar-thin overflow-x-auto px-4 pt-1 pb-4 font-mono text-[13px] leading-[1.75]">
          {lines.map((line, i) => {
            if (line.startsWith('$ '))
              return (
                <div key={i}>
                  <span data-noindex className="text-[#5ad4a6] select-none">$ </span>
                  <span className="text-[#f2f2f3]">{line.slice(2)}</span>
                </div>
              )
            if (line.startsWith('#')) return <div key={i} className="text-white/35 italic">{line}</div>
            return <div key={i} className="text-white/60">{line || '\u00a0'}</div>
          })}
        </pre>
      </div>
      {caption && <figcaption className="mt-2.5 px-1 text-[13.5px] text-muted">{caption}</figcaption>}
    </figure>
  )
}

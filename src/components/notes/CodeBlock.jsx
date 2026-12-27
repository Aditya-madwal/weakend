import { useState } from 'react'
import { Highlight } from 'prism-react-renderer'
import { Check, Copy } from 'lucide-react'
import { dedent } from '@/lib/dedent'

const theme = {
  plain: { color: 'var(--code-plain)', backgroundColor: 'transparent' },
  styles: [
    { types: ['comment', 'prolog', 'doctype', 'cdata'], style: { color: 'var(--code-comment)', fontStyle: 'italic' } },
    { types: ['string', 'attr-value', 'char', 'triple-quoted-string', 'string-interpolation'], style: { color: 'var(--code-string)' } },
    { types: ['keyword', 'selector', 'important', 'atrule'], style: { color: 'var(--code-keyword)' } },
    { types: ['builtin', 'class-name', 'maybe-class-name'], style: { color: 'var(--code-builtin)' } },
    { types: ['function', 'method'], style: { color: 'var(--code-fn)' } },
    { types: ['number', 'boolean', 'constant', 'symbol'], style: { color: 'var(--code-number)' } },
    { types: ['decorator', 'annotation'], style: { color: 'var(--code-decorator)' } },
    { types: ['property', 'attr-name', 'tag'], style: { color: 'var(--code-fn)' } },
    { types: ['operator', 'punctuation'], style: { color: 'var(--code-punct)' } },
    { types: ['variable', 'parameter'], style: { color: 'var(--code-plain)' } },
  ],
}

const LABELS = { python: 'Python', py: 'Python', json: 'JSON', javascript: 'JavaScript', js: 'JavaScript', jsx: 'JSX', text: 'Text', yaml: 'YAML', markup: 'HTML' }

export function CopyButton({ text, className = '' }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1400)
        })
      }}
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition ${className}`}
      aria-label="Copy code"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

/**
 * Syntax-highlighted code.
 *   <CodeBlock language="python" filename="chat.py" highlight={[3, 4]} code={`...`} />
 * `code` is dedented automatically, so template literals can be indented.
 */
export default function CodeBlock({ code, language = 'python', filename, highlight = [], caption }) {
  const source = dedent(code)
  const lineCount = source.split('\n').length
  const numbered = lineCount > 5
  const hl = new Set(highlight)

  return (
    <figure className="my-7">
      <div className="overflow-hidden rounded-2xl border border-line bg-subtle shadow-[0_1px_0_rgb(0_0_0/0.02)]">
        <div className="flex items-center justify-between border-b border-line bg-surface/70 py-1.5 pr-2 pl-4">
          <span className="flex items-center gap-2 font-mono text-[12.5px] text-muted">
            {filename ? <span className="text-ink-2">{filename}</span> : LABELS[language] || language}
            {filename && <span className="rounded bg-sunken px-1.5 py-px text-[10.5px] text-faint">{LABELS[language] || language}</span>}
          </span>
          <CopyButton text={source} className="text-muted hover:bg-sunken hover:text-ink" />
        </div>
        <Highlight code={source} language={language} theme={theme}>
          {({ tokens, getLineProps, getTokenProps }) => (
            <pre className="scrollbar-thin overflow-x-auto py-3.5 font-mono text-[13.5px] leading-[1.7]">
              <code className="block min-w-max">
                {tokens.map((line, i) => {
                  const { key: _k, className: lineClass, ...lineProps } = getLineProps({ line })
                  return (
                    <span
                      key={i}
                      data-line
                      {...lineProps}
                      className={`${lineClass} flex pr-5 ${hl.has(i + 1) ? 'bg-code-hl/70 shadow-[inset_3px_0_0_var(--color-code-hl-edge)]' : ''}`}
                    >
                      {numbered && (
                        <span data-noindex className="w-10 shrink-0 pr-4 text-right text-[12px] text-faint select-none">{i + 1}</span>
                      )}
                      <span className={numbered ? '' : 'pl-4'}>
                        {line.map((token, j) => {
                          const { key: _t, ...tokenProps } = getTokenProps({ token })
                          return <span key={j} {...tokenProps} />
                        })}
                        {line.length === 1 && line[0].empty ? '\n' : null}
                      </span>
                    </span>
                  )
                })}
              </code>
            </pre>
          )}
        </Highlight>
      </div>
      {caption && <figcaption className="mt-2.5 px-1 text-[13.5px] text-muted">{caption}</figcaption>}
    </figure>
  )
}

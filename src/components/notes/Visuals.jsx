import { ArrowDown, ArrowRight } from 'lucide-react'
import { Children, Fragment } from 'react'

export const TONES = {
  blue: { chip: 'bg-blue-chip text-blue-ink', ring: 'border-blue-line', dot: 'bg-blue-solid', soft: 'bg-blue-soft' },
  green: { chip: 'bg-green-chip text-green-ink', ring: 'border-green-line', dot: 'bg-green-solid', soft: 'bg-green-soft' },
  amber: { chip: 'bg-amber-chip text-amber-ink', ring: 'border-amber-line', dot: 'bg-amber-solid', soft: 'bg-amber-soft' },
  rose: { chip: 'bg-rose-chip text-rose-ink', ring: 'border-rose-line', dot: 'bg-rose-solid', soft: 'bg-rose-soft' },
  violet: { chip: 'bg-violet-chip text-violet-ink', ring: 'border-violet-line', dot: 'bg-violet-solid', soft: 'bg-violet-soft' },
  teal: { chip: 'bg-teal-chip text-teal-ink', ring: 'border-teal-line', dot: 'bg-teal-solid', soft: 'bg-teal-soft' },
  neutral: { chip: 'bg-sunken text-ink-2', ring: 'border-line', dot: 'bg-faint', soft: 'bg-surface' },
}

/**
 * Left-to-right pipeline of steps (stacks vertically on small screens).
 *   <Flow steps={[{ title: 'Text', text: 'raw input', icon: FileText, tone: 'blue' }, …]} caption="…" />
 */
export function Flow({ steps = [], caption }) {
  return (
    <figure className="my-8">
      <div className="flex flex-col items-stretch gap-2 md:flex-row md:items-stretch">
        {steps.map((s, i) => {
          const t = TONES[s.tone || 'neutral']
          const Icon = s.icon
          return (
            <Fragment key={i}>
              <div className={`flex-1 rounded-2xl border bg-surface p-4 ${t.ring}`}>
                <div className="flex items-center gap-2">
                  {Icon ? (
                    <span className={`grid size-7 place-items-center rounded-lg ${t.chip}`}>
                      <Icon className="size-[15px]" strokeWidth={2.2} />
                    </span>
                  ) : (
                    <span className={`grid size-6 place-items-center rounded-full text-[11px] font-semibold ${t.chip}`}>{i + 1}</span>
                  )}
                  <span className="text-[14px] font-semibold text-ink">{s.title}</span>
                </div>
                {s.text && <p className="!mt-2 !mb-0 text-[13.5px] leading-relaxed text-muted">{s.text}</p>}
              </div>
              {i < steps.length - 1 && (
                <div className="flex items-center justify-center text-faint" aria-hidden>
                  <ArrowRight className="hidden size-4 md:block" />
                  <ArrowDown className="size-4 md:hidden" />
                </div>
              )}
            </Fragment>
          )
        })}
      </div>
      {caption && <figcaption className="mt-3 px-1 text-center text-[13.5px] text-muted">{caption}</figcaption>}
    </figure>
  )
}

/** Numbered, vertical walkthrough. <Steps><Step title="…">…</Step></Steps> */
export function Steps({ children }) {
  const items = Children.toArray(children)
  return (
    <ol className="!my-8 !list-none !pl-0">
      {items.map((child, i) => (
        <li key={i} className="relative !my-0 flex gap-4 !pl-0 pb-7 last:pb-0 before:!hidden">
          {i < items.length - 1 && <span className="absolute top-8 bottom-0 left-[13px] w-px bg-line" aria-hidden />}
          <span className="relative z-10 grid size-[27px] shrink-0 place-items-center rounded-full border border-line-strong bg-surface text-[12px] font-semibold text-ink-2 tabular-nums shadow-sm">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1 pt-0.5">{child}</div>
        </li>
      ))}
    </ol>
  )
}

export function Step({ title, children }) {
  return (
    <>
      <p className="!mt-0 !mb-1 font-semibold text-ink">{title}</p>
      <div className="text-[15.5px] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-2">{children}</div>
    </>
  )
}

/**
 * Clean data table.
 *   <DataTable columns={['Model', 'Provider']} rows={[['GPT-4.1', 'OpenAI'], …]} caption="…" />
 */
export function DataTable({ columns = [], rows = [], caption, firstColumnStrong = true }) {
  return (
    <figure className="my-8">
      <div className="scrollbar-thin overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full border-collapse text-left text-[14.5px] leading-relaxed">
          <thead>
            <tr className="bg-sunken/70">
              {columns.map((c, i) => (
                <th key={i} className="border-b border-line px-4 py-2.5 text-[12px] font-semibold tracking-[0.04em] whitespace-nowrap text-muted uppercase">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="transition-colors hover:bg-subtle">
                {row.map((cell, c) => (
                  <td
                    key={c}
                    className={`border-b border-line px-4 py-3 align-top [tr:last-child>&]:border-b-0 ${c === 0 && firstColumnStrong ? 'font-medium whitespace-nowrap text-ink' : 'text-ink-2'}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && <figcaption className="mt-2.5 px-1 text-[13.5px] text-muted">{caption}</figcaption>}
    </figure>
  )
}

/**
 * Side-by-side comparison cards.
 *   <Compare items={[{ title: 'Closed', subtitle: '…', tone: 'blue', icon, points: ['…', '…'] }, …]} />
 */
export function Compare({ items = [], caption }) {
  const cols = items.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
  return (
    <figure className="my-8">
      <div className={`grid gap-3 ${cols}`}>
        {items.map((it, i) => {
          const t = TONES[it.tone || 'neutral']
          const Icon = it.icon
          return (
            <div key={i} className={`rounded-2xl border p-5 ${t.ring} ${t.soft}`}>
              <div className="flex items-center gap-2.5">
                {Icon && (
                  <span className={`grid size-8 place-items-center rounded-xl ${t.chip}`}>
                    <Icon className="size-4" strokeWidth={2.2} />
                  </span>
                )}
                <div>
                  <p className="!m-0 font-semibold text-ink">{it.title}</p>
                  {it.subtitle && <p className="!m-0 text-[13px] text-muted">{it.subtitle}</p>}
                </div>
              </div>
              <ul className="!mt-4 !mb-0 space-y-1.5 !pl-0 text-[14.5px]">
                {it.points?.map((p, j) => (
                  <li key={j} className="flex gap-2.5 !pl-0 leading-relaxed before:!hidden">
                    <span className={`mt-[9px] size-1.5 shrink-0 rounded-full ${t.dot}`} />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
      {caption && <figcaption className="mt-3 px-1 text-center text-[13.5px] text-muted">{caption}</figcaption>}
    </figure>
  )
}

/**
 * Grid of concept cards.
 *   <CardGrid columns={3} items={[{ icon: Brain, title: 'Models', text: '…', tone: 'blue', meta: '01' }]} />
 */
export function CardGrid({ items = [], columns = 3 }) {
  const cols = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }[columns]
  return (
    <div className={`my-8 grid gap-3 ${cols}`}>
      {items.map((it, i) => {
        const t = TONES[it.tone || 'neutral']
        const Icon = it.icon
        return (
          <div key={i} className="rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong hover:shadow-[0_6px_20px_-12px_rgb(0_0_0/0.18)]">
            <div className="flex items-center justify-between">
              {Icon ? (
                <span className={`grid size-8 place-items-center rounded-xl ${t.chip}`}>
                  <Icon className="size-4" strokeWidth={2.2} />
                </span>
              ) : <span />}
              {it.meta && <span className="font-mono text-[11px] text-faint">{it.meta}</span>}
            </div>
            <p className="!mt-3 !mb-1 text-[15px] font-semibold text-ink">{it.title}</p>
            <p className="!m-0 text-[14px] leading-relaxed text-muted">{it.text}</p>
          </div>
        )
      })}
    </div>
  )
}

/** A defined term. <Definition term="Embedding">A list of numbers…</Definition> */
export function Definition({ term, children, aka }) {
  return (
    <div className="my-7 rounded-2xl border border-line bg-surface px-5 py-4">
      <p className="!m-0 flex flex-wrap items-baseline gap-x-2">
        <span className="text-[11px] font-semibold tracking-[0.14em] text-faint uppercase">Definition</span>
      </p>
      <p className="!mt-1 !mb-1.5 font-serif text-[1.35rem] leading-snug font-medium text-ink">
        {term}
        {aka && <span className="ml-2 font-sans text-[13px] font-normal text-muted">also: {aka}</span>}
      </p>
      <div className="text-[15.5px] leading-[1.7] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-2">{children}</div>
    </div>
  )
}

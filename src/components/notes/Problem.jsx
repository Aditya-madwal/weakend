import { Clock, HardDrive } from 'lucide-react'

/**
 * One worked example.
 *   <Example n={1} input="nums = [2,7,11,15], target = 9" output="[0,1]">Because nums[0] + nums[1] == 9.</Example>
 */
export function Example({ n, input, output, children }) {
  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-line bg-surface">
      <p className="!m-0 border-b border-line bg-sunken/60 px-4 py-2 text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">
        Example{n ? ` ${n}` : ''}
      </p>
      <dl className="!m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 px-4 py-3 font-mono text-[13.5px]">
        <dt className="text-faint">Input</dt>
        <dd className="m-0 break-words text-ink">{input}</dd>
        <dt className="text-faint">Output</dt>
        <dd className="m-0 break-words font-semibold text-ink">{output}</dd>
      </dl>
      {children && (
        <div className="border-t border-line px-4 py-2.5 text-[14.5px] leading-relaxed text-ink-2 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-1.5">
          {children}
        </div>
      )}
    </div>
  )
}

/** Time / space complexity badges. <Complexity time="O(n)" space="O(1)" /> */
export function Complexity({ time, space, note }) {
  return (
    <div className="my-6 flex flex-wrap items-center gap-2">
      {time && (
        <span className="inline-flex items-center gap-2 rounded-xl border border-blue-line bg-blue-soft px-3 py-1.5 text-[13px]">
          <Clock className="size-3.5 text-blue-solid" />
          <span className="text-muted">Time</span>
          <code className="!border-0 !bg-transparent !p-0 font-mono !text-[13.5px] font-semibold !text-blue-ink">{time}</code>
        </span>
      )}
      {space && (
        <span className="inline-flex items-center gap-2 rounded-xl border border-violet-line bg-violet-soft px-3 py-1.5 text-[13px]">
          <HardDrive className="size-3.5 text-violet-solid" />
          <span className="text-muted">Space</span>
          <code className="!border-0 !bg-transparent !p-0 font-mono !text-[13.5px] font-semibold !text-violet-ink">{space}</code>
        </span>
      )}
      {note && <span className="text-[13px] text-muted">{note}</span>}
    </div>
  )
}

const inRange = (i, r) => Array.isArray(r) && i >= r[0] && i <= r[1]

/**
 * Step-by-step array/string visual for dry runs.
 *   <ArrayTrace caption="…" steps={[{
 *     array: [2, 7, 11, 15],          // values (or a string's characters)
 *     pointers: { l: 0, r: 3 },       // labels shown under cells
 *     window: [0, 2],                 // shaded range (sliding window)
 *     highlight: [1],                 // cells being compared (blue)
 *     found: [0, 1],                  // answer cells (green)
 *     dim: [3],                       // ignored / eliminated cells
 *     state: 'seen = {2: 0}',         // data-structure state (mono)
 *     note: 'complement 2 is in seen → return [0, 1]',
 *   }]} />
 */
export function ArrayTrace({ steps = [], caption, showIndex = true }) {
  return (
    <figure className="my-8">
      <div className="scrollbar-thin overflow-x-auto rounded-2xl border border-line bg-surface">
        <ol className="!m-0 !list-none divide-y divide-line !p-0">
          {steps.map((s, k) => {
            const values = typeof s.array === 'string' ? [...s.array] : s.array || []
            const ptrAt = {}
            Object.entries(s.pointers || {}).forEach(([name, idx]) => {
              ;(ptrAt[idx] ||= []).push(name)
            })
            return (
              <li key={k} className="!m-0 flex min-w-max gap-4 !pl-0 px-4 py-3.5 before:!hidden sm:px-5">
                <span className="mt-1.5 grid size-6 shrink-0 place-items-center rounded-full bg-sunken font-mono text-[11px] font-semibold text-muted">
                  {k + 1}
                </span>
                <div className="min-w-0">
                  {values.length > 0 && (
                    <div className="flex items-start gap-1">
                      {values.map((v, i) => {
                        const found = s.found?.includes(i)
                        const hl = s.highlight?.includes(i)
                        const dim = s.dim?.includes(i)
                        const win = inRange(i, s.window)
                        return (
                          <div key={i} className="flex w-10 flex-col items-center">
                            {showIndex && <span className="mb-0.5 font-mono text-[10px] text-faint">{i}</span>}
                            <span
                              className={`grid h-9 w-10 place-items-center rounded-lg border font-mono text-[13.5px] transition ${
                                found
                                  ? 'border-green-solid bg-green-chip font-semibold text-green-ink'
                                  : hl
                                    ? 'border-blue-solid bg-blue-chip font-semibold text-blue-ink'
                                    : win
                                      ? 'border-violet-line bg-violet-soft text-ink'
                                      : dim
                                        ? 'border-line bg-sunken/60 text-faint'
                                        : 'border-line bg-surface text-ink'
                              }`}
                            >
                              {String(v)}
                            </span>
                            <span className="mt-1 flex min-h-4 flex-col items-center font-mono text-[10.5px] leading-tight font-semibold text-orange-solid">
                              {(ptrAt[i] || []).map((p) => (
                                <span key={p}>↑{p}</span>
                              ))}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                  {(s.note || s.state) && (
                    <div className="mt-1.5 max-w-[640px] space-y-1">
                      {s.note && <p className="!m-0 text-[14px] leading-relaxed whitespace-normal text-ink-2">{s.note}</p>}
                      {s.state && (
                        <p className="!m-0 inline-block rounded-md bg-sunken px-2 py-0.5 font-mono text-[12.5px] text-ink-2">{s.state}</p>
                      )}
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
      {caption && <figcaption className="mt-2.5 px-1 text-[13.5px] text-muted">{caption}</figcaption>}
    </figure>
  )
}

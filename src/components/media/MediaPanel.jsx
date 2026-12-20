import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Code2, FolderOpen, ImagePlus, Loader2, Trash2, UploadCloud, X } from 'lucide-react'
import { useTopic } from '../notes/TopicContext'
import { mediaFolder } from '@/lib/media'

const ENDPOINT = '/__weakend/media'
const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/avif'
const EMPTY_META = { caption: '', description: '', credit: '', alt: '', section: '' }

function readAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function request(method, body) {
  const res = await fetch(ENDPOINT, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between text-[12.5px] font-medium text-ink-2">
        {label}
        {hint && <span className="font-normal text-faint">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

const input =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-[14px] text-ink outline-none transition placeholder:text-faint focus:border-[#bcd0fb] focus:shadow-[0_0_0_3px_rgb(47_111_237/0.12)]'

/**
 * Media manager for one topic. Adds images to the topic's asset folder through
 * the local dev-server endpoint (see vite-plugins/notes-media.js). It manages
 * media only — notes themselves are never edited here.
 */
export default function MediaPanel({ open, onClose, headings }) {
  const { subject, topic, media } = useTopic()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [meta, setMeta] = useState(EMPTY_META)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [copied, setCopied] = useState(null)
  const fileInput = useRef(null)
  const canUpload = import.meta.env.DEV

  const choose = useCallback((f) => {
    if (!f) return
    if (!f.type.startsWith('image/')) {
      setError('That file is not an image.')
      return
    }
    setError(null)
    setNotice(null)
    setFile(f)
    setMeta((m) => ({ ...EMPTY_META, section: m.section }))
  }, [])

  useEffect(() => {
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  // Esc to close, paste an image from the clipboard to add it.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    const onPaste = (e) => {
      const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'))
      if (item && canUpload) {
        const blob = item.getAsFile()
        const ext = blob.type.split('/')[1]?.replace('svg+xml', 'svg') || 'png'
        choose(new File([blob], `pasted-image.${ext}`, { type: blob.type }))
      }
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    window.addEventListener('paste', onPaste)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('paste', onPaste)
    }
  }, [open, onClose, choose, canUpload])

  if (!open) return null

  const upload = async () => {
    setBusy(true)
    setError(null)
    try {
      const data = await readAsBase64(file)
      const res = await request('POST', { subject: subject.slug, topic: topic.slug, filename: file.name, data, meta })
      setNotice(`Saved as ${res.file}`)
      setFile(null)
      setMeta((m) => ({ ...EMPTY_META, section: m.section }))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const remove = async (m) => {
    if (!window.confirm(`Delete ${m.file}? This removes the file from the repository folder.`)) return
    try {
      await request('DELETE', { subject: subject.slug, topic: topic.slug, file: m.file })
      setNotice(`Deleted ${m.file}`)
    } catch (err) {
      setError(err.message)
    }
  }

  const copySnippet = (m) => {
    navigator.clipboard?.writeText(`<Figure src="${m.file}" />`)
    setCopied(m.file)
    setTimeout(() => setCopied(null), 1400)
  }

  const placementLabel = (id) => headings.find((h) => h.id === id)?.text || (id ? `#${id}` : 'Gallery')

  return createPortal(
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div className="absolute inset-0 animate-fade-in bg-[rgb(20_20_22/0.28)] backdrop-blur-[2px]" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Topic media"
        className="relative flex h-full w-full max-w-[480px] animate-slide-in flex-col bg-canvas shadow-pop"
      >
        <header className="flex items-start gap-3 border-b border-line bg-white px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-semibold text-ink">Topic media</h2>
            <p className="mt-0.5 flex items-center gap-1.5 truncate font-mono text-[11.5px] text-muted">
              <FolderOpen className="size-3.5 shrink-0" /> {mediaFolder(subject.slug, topic.slug)}
            </p>
          </div>
          <button onClick={onClose} className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-sunken hover:text-ink" aria-label="Close">
            <X className="size-[18px]" />
          </button>
        </header>

        <div className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {canUpload ? (
            <section>
              {!file ? (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setDragging(false); choose(e.dataTransfer.files?.[0]) }}
                  className={`flex w-full flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${dragging ? 'border-accent bg-accent-soft' : 'border-line-strong bg-white hover:border-[#bcd0fb] hover:bg-[#fafcff]'}`}
                >
                  <span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent">
                    <UploadCloud className="size-6" />
                  </span>
                  <span className="mt-3 text-[14.5px] font-medium text-ink">Drop an image, or click to browse</span>
                  <span className="mt-1 text-[12.5px] text-muted">PNG, JPG, WebP, GIF, SVG or AVIF · you can also paste a screenshot</span>
                </button>
              ) : (
                <div className="animate-fade-in space-y-4 rounded-2xl border border-line bg-white p-4">
                  <div className="relative overflow-hidden rounded-xl border border-line bg-sunken">
                    <img src={preview} alt="" className="mx-auto max-h-56 object-contain" />
                    <button onClick={() => setFile(null)} className="absolute top-2 right-2 rounded-lg bg-black/50 p-1 text-white backdrop-blur hover:bg-black/70" aria-label="Remove selected image">
                      <X className="size-4" />
                    </button>
                  </div>
                  <p className="truncate text-[12.5px] text-muted">
                    {file.name} · {(file.size / 1024).toFixed(0)} KB
                  </p>
                  <Field label="Caption">
                    <input className={input} value={meta.caption} onChange={(e) => setMeta({ ...meta, caption: e.target.value })} placeholder="What does this image show?" />
                  </Field>
                  <Field label="Description" hint="optional">
                    <textarea rows={2} className={`${input} resize-none`} value={meta.description} onChange={(e) => setMeta({ ...meta, description: e.target.value })} placeholder="Extra context shown under the caption" />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Credit" hint="optional">
                      <input className={input} value={meta.credit} onChange={(e) => setMeta({ ...meta, credit: e.target.value })} placeholder="Source / author" />
                    </Field>
                    <Field label="Alt text" hint="optional">
                      <input className={input} value={meta.alt} onChange={(e) => setMeta({ ...meta, alt: e.target.value })} placeholder="For screen readers" />
                    </Field>
                  </div>
                  <Field label="Show in section">
                    <select className={input} value={meta.section} onChange={(e) => setMeta({ ...meta, section: e.target.value })}>
                      <option value="">Gallery (end of notes)</option>
                      {headings.filter((h) => h.id !== 'gallery').map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.level === 3 ? '\u00a0\u00a0\u00a0\u00a0' : ''}
                          {h.text}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <button
                    onClick={upload}
                    disabled={busy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-[14px] font-medium text-white transition hover:bg-ink-2 disabled:opacity-60"
                  >
                    {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
                    {busy ? 'Saving…' : 'Add to topic'}
                  </button>
                </div>
              )}
              <input ref={fileInput} type="file" accept={ACCEPT} hidden onChange={(e) => { choose(e.target.files?.[0]); e.target.value = '' }} />
            </section>
          ) : (
            <div className="rounded-2xl border border-line bg-white p-5 text-[13.5px] leading-relaxed text-muted">
              <p className="font-medium text-ink">Uploads are available in local development</p>
              <p className="mt-1">
                Run <code className="rounded bg-sunken px-1 font-mono text-[12px]">npm run dev</code> to add images — they are written straight into this topic’s folder in the repository. Agents can also drop files there and reference them with{' '}
                <code className="rounded bg-sunken px-1 font-mono text-[12px]">{'<Figure src="…" />'}</code>.
              </p>
            </div>
          )}

          {error && <p className="rounded-xl border border-[#f8d4d0] bg-[#fff3f2] px-4 py-2.5 text-[13px] text-[#a8301f]">{error}</p>}
          {notice && (
            <p className="flex items-center gap-2 rounded-xl border border-[#cfe8d8] bg-[#f0f8f3] px-4 py-2.5 text-[13px] text-[#17683a]">
              <Check className="size-4" /> {notice}
            </p>
          )}

          <section>
            <h3 className="mb-2.5 text-[11px] font-semibold tracking-[0.12em] text-faint uppercase">
              In this topic · {media.length}
            </h3>
            {media.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line-strong px-4 py-6 text-center text-[13px] text-muted">No images yet.</p>
            ) : (
              <ul className="space-y-2">
                {media.map((m) => (
                  <li key={m.file} className="flex items-center gap-3 rounded-xl border border-line bg-white p-2">
                    <img src={m.url} alt="" className="size-14 shrink-0 rounded-lg border border-line bg-sunken object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-ink">{m.caption || m.file}</p>
                      <p className="truncate font-mono text-[11px] text-faint">{m.file}</p>
                      <p className="truncate text-[11.5px] text-muted">→ {placementLabel(m.section)}</p>
                    </div>
                    <button onClick={() => copySnippet(m)} title="Copy <Figure> snippet" className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-sunken hover:text-ink" aria-label="Copy Figure snippet">
                      {copied === m.file ? <Check className="size-4 text-[#1f8a4c]" /> : <Code2 className="size-4" />}
                    </button>
                    {canUpload && (
                      <button onClick={() => remove(m)} title="Delete image" className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-[#fff3f2] hover:text-[#d6402f]" aria-label="Delete image">
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </aside>
    </div>,
    document.body,
  )
}

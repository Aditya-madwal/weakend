/**
 * Weakend — local media plugin (dev server only).
 *
 * The app is frontend-only. To let the in-app uploader store images in the
 * repository (so notes can reference them and they get committed with the
 * code), the Vite dev server exposes a tiny local endpoint:
 *
 *   POST   /__weakend/media   { folder, filename, data(base64), meta }
 *   PATCH  /__weakend/media   { folder, file, meta }
 *   DELETE /__weakend/media   { folder, file }
 *
 * `folder` is "<subject>/<topic>" or "<subject>/<topic>/<item>".
 * Files land in   src/assets/notes/<folder>/<file>
 * Metadata lives  src/assets/notes/<folder>/media.json
 *
 * Nothing here ships in the production build (`apply: 'serve'`).
 */
import fs from 'node:fs/promises'
import path from 'node:path'

const ROUTE = '/__weakend/media'
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.avif'])
const MAX_BYTES = 25 * 1024 * 1024
const META_FIELDS = ['caption', 'description', 'credit', 'alt', 'section']

function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BYTES * 1.4) {
        reject(new Error('File is too large (25 MB max).'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'))
      } catch {
        reject(new Error('Invalid JSON body.'))
      }
    })
    req.on('error', reject)
  })
}

function cleanMeta(meta = {}) {
  const out = {}
  for (const key of META_FIELDS) {
    const value = typeof meta[key] === 'string' ? meta[key].trim() : ''
    if (value) out[key] = value
  }
  return out
}

function safeFilename(name) {
  const ext = path.extname(name).toLowerCase()
  const base = path
    .basename(name, path.extname(name))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return { base: base || 'image', ext }
}

async function exists(file) {
  try {
    await fs.access(file)
    return true
  } catch {
    return false
  }
}

async function readManifest(dir) {
  try {
    return JSON.parse(await fs.readFile(path.join(dir, 'media.json'), 'utf8'))
  } catch {
    return {}
  }
}

async function writeManifest(dir, manifest) {
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)))
  await fs.writeFile(path.join(dir, 'media.json'), JSON.stringify(sorted, null, 2) + '\n')
}

export default function notesMedia() {
  let root = process.cwd()

  return {
    name: 'weakend-notes-media',
    apply: 'serve',
    configResolved(config) {
      root = config.root
    },
    configureServer(server) {
      server.middlewares.use(ROUTE, async (req, res) => {
        try {
          const body = await readBody(req)
          const parts = String(body.folder || '').split('/')
          if (parts.length < 2 || parts.length > 3 || !parts.every((p) => SLUG.test(p))) {
            return send(res, 400, { error: 'Invalid media folder.' })
          }
          const dir = path.join(root, 'src', 'assets', 'notes', ...parts)

          if (req.method === 'POST') {
            const { base, ext } = safeFilename(body.filename || '')
            if (!EXTENSIONS.has(ext)) {
              return send(res, 400, { error: `Unsupported file type "${ext || 'unknown'}".` })
            }
            const data = Buffer.from(String(body.data || ''), 'base64')
            if (!data.length) return send(res, 400, { error: 'Empty file.' })
            if (data.length > MAX_BYTES) return send(res, 413, { error: 'File is too large (25 MB max).' })

            await fs.mkdir(dir, { recursive: true })
            let file = `${base}${ext}`
            for (let i = 2; await exists(path.join(dir, file)); i++) file = `${base}-${i}${ext}`

            // Manifest first: the image glob and the manifest glob then agree on the next HMR pass.
            const manifest = await readManifest(dir)
            manifest[file] = { ...cleanMeta(body.meta), addedAt: new Date().toISOString() }
            await writeManifest(dir, manifest)
            await fs.writeFile(path.join(dir, file), data)
            return send(res, 201, { file, meta: manifest[file] })
          }

          const file = path.basename(String(body.file || ''))
          if (!file || !(await exists(path.join(dir, file)))) {
            return send(res, 404, { error: 'Image not found.' })
          }

          if (req.method === 'PATCH') {
            const manifest = await readManifest(dir)
            manifest[file] = { ...cleanMeta(body.meta), addedAt: manifest[file]?.addedAt }
            await writeManifest(dir, manifest)
            return send(res, 200, { file, meta: manifest[file] })
          }

          if (req.method === 'DELETE') {
            const manifest = await readManifest(dir)
            delete manifest[file]
            await writeManifest(dir, manifest)
            await fs.unlink(path.join(dir, file))
            return send(res, 200, { file })
          }

          return send(res, 405, { error: 'Method not allowed.' })
        } catch (err) {
          return send(res, 500, { error: err.message || 'Upload failed.' })
        }
      })
    },
  }
}

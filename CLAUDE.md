# Weakend — agent guide

Weakend is a personal, read-only knowledge library (React + Vite + Tailwind v4, JavaScript).
There is **no note editor**: all notes are React components written and maintained by AI agents.

```
npm run dev      # local dev server (also enables the in-app image uploader)
npm run build    # production build → dist/
```

## Where things live

```
src/
├── content/                  ← ALL notes content (no UI logic)
│   ├── registry.js           ← lists subjects; helpers used by routing, search, UI
│   ├── genai/
│   │   ├── subject.js        ← subject metadata + topic registry (order = display order)
│   │   └── topics/*.jsx      ← one component per topic
│   └── system-design/subject.js
├── components/
│   ├── notes/                ← the notes design system (import from '@/components/notes')
│   ├── folders/              ← Finder-style folder icons, grid/list, empty state
│   ├── layout/               ← navbar, breadcrumbs, explorer shell, view toggle
│   ├── search/               ← global search (Cmd/Ctrl+K)
│   └── media/                ← lightbox + media upload panel
├── pages/                    ← Home (subjects) → SubjectExplorer (topics) → TopicViewer (notes)
├── lib/                      ← media discovery, search index, export, helpers
└── assets/notes/<subject>/<topic>/   ← topic images + media.json
vite-plugins/notes-media.js   ← dev-only endpoint the uploader writes through
```

## Adding a subject

1. Create `src/content/<subject-slug>/subject.js` exporting `{ slug, title, description, color, topics: [] }`
   (`color`: blue | teal | violet | amber | rose | slate; optional `source` for a primary video — see genai).
2. Import it in `src/content/registry.js` and add it to `subjects`.

## Adding a topic

1. Create `src/content/<subject>/topics/<PascalName>.jsx` with a default-exported component.
2. Register it in that subject's `subject.js`:

```js
{
  slug: 'kebab-case',            // URL: /<subject>/<slug>
  title: 'Title',
  description: 'One sentence shown on the folder and in search.',
  icon: SomeLucideIcon,          // embossed on the folder
  readingTime: 9,                // minutes
  video: [{ start: '01:52:16', end: '02:08:56' }],   // optional: segment(s) of subject.source
  tags: ['search', 'keywords'],
  load: () => import('./topics/PascalName.jsx'),
}
```

Routing, folders, the table of contents and search all pick the topic up automatically.
Media folder for the topic: `src/assets/notes/<subject>/<slug>/`.

## Collection topics (DSA questions)

A topic with `items` instead of `load` is a **collection**: its page is a folder of questions with progress,
filters (All / Not done / Done) and grid/list views. Example: `src/content/dsa/topics/two-pointers.js`.

```js
{
  slug, title, description, icon,
  items: [{
    slug: 'two-sum',                 // URL: /dsa/<topic>/<slug>  (use the LeetCode slug)
    title: 'Two Sum',
    difficulty: 'Easy',              // Easy | Medium | Hard
    done: true,                      // default status; the user's toggles live in localStorage (src/lib/progress.js)
    leetcode: 'https://leetcode.com/problems/two-sum/',
    tags: ['hash map'],
    load: () => import('../questions/<topic>/TwoSum.jsx'),
  }],
}
```

Question pages follow `src/content/dsa/questions/arrays-and-hashing/TwoSum.jsx`:
Lead → Problem → Examples → Brute force (Mermaid + code + complexity) → Optimal (Intuition, Algorithm flowchart,
Dry run, Code) → Comparison table → KeyTakeaways → References (LeetCode link). Solutions are Python `class Solution`
and must pass the examples. Extra components for questions:

| Component | Use |
| --- | --- |
| `<Example n input output>explanation</Example>` | One test case. |
| `<Complexity time space note?>` | Time/space chips under a solution. |
| `<ArrayTrace steps={[{array, pointers, window, highlight, found, dim, state, note}]} caption? showIndex?>` | Step-by-step dry run over an array or string. |

Media folder for a question: `src/assets/notes/dsa/<topic>/<question>/`.

## Bookmarks

A to-do list of saved links (sidebar section, navbar button, centred modal), stored in **Supabase**
(`public.bookmarks`: `id, name, link, category: course|video|blog|other, done, created_at`).
No sign-in (single-user site): the publishable key can read/write that one table; inserts are capped at 5000 rows.
- Schema + policies: `supabase/migrations/`.
- Client: `src/lib/supabase.js` (lazy-loaded) and `src/lib/bookmarks.js` (store, optimistic updates, Realtime sync).
- Config: `.env.local` (git-ignored) with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` — see `.env.example`.
  Only the publishable key may ever be used in the frontend; never the database connection string or secret key.

## Writing notes — components

Import from `@/components/notes`. Plain semantic HTML (`p`, `ul`, `ol`, `strong`, `em`, `code`, `a`) is styled automatically.

| Component | Use |
| --- | --- |
| `<Lead>` | Opening paragraph (first element of every topic). |
| `<Section title eyebrow? id?>` | Top-level section → `<h2>` + TOC entry. `eyebrow` = small label above (e.g. "Introduction", "How it works"). |
| `<SubSection title id?>` | Nested section → `<h3>` (indented in TOC). Only inside a Section. |
| `<Callout variant title?>` | `note` · `tip` · `warning` · `important` · `analogy` (instructor's analogies) · `insight` (mental model) · `clarify` (context/corrections **beyond the source**). |
| `<Definition term aka?>` | Formal definition card. |
| `<CodeBlock code language? filename? highlight={[lines]} caption?>` | Syntax-highlighted code (python default; also json, javascript, jsx…). `code` is dedented — indent template literals freely. |
| `<Terminal code title? caption?>` | Shell session. `$ ` lines = commands, `#` lines = comments, others = output. |
| `<Mermaid chart caption?>` | Flowcharts, sequence diagrams, mindmaps… Quote labels with `["…"]`; `<br/>` for line breaks. |
| `<Flow steps={[{title,text,icon?,tone?}]} caption?>` | Short left→right pipeline (3–5 steps). |
| `<Steps><Step title>…</Step></Steps>` | Numbered walkthrough. |
| `<DataTable columns rows caption?>` | Comparison/reference tables. Cells may be JSX. |
| `<Compare items={[{title,subtitle?,tone,icon?,points}]}>` | 2–3 side-by-side cards. |
| `<CardGrid columns={2|3|4} items={[{icon,title,text,tone?,meta?}]}>` | Grid of concepts (e.g. "the 6 components"). |
| `<Figure src caption? description? credit? alt?>` | Image: a file in the topic's media folder (`"diagram.png"`) or an absolute URL. Opens in a lightbox. |
| `<VideoMoment at="01:52:36">label?</VideoMoment>` | Inline chip linking to that timestamp of the subject's source video. |
| `<KeyTakeaways items={[…]}>` | Closing summary (renders its own section). |
| `<References items={[{title,source,url,description?,kind}]}>` | Final section. `kind`: docs · code · paper · article · video. The subject's source video is prepended automatically. |

Tones: blue · green · amber · rose · violet · teal · neutral. Icons: `lucide-react`.
**Colours: never hardcode hex/`bg-white`** — the app has light and dark themes. Use the tokens from `src/index.css`
(`bg-surface`, `bg-sunken`, `text-ink`, `text-muted`, `border-line`, and per tone `bg-<tone>-soft|chip`, `border-<tone>-line`,
`text-<tone>-solid|ink`). In SVG/inline styles use `style={{ fill: 'var(--color-ink)' }}`. Check both themes (toggle in the navbar).
A topic may define small local components (e.g. a bespoke SVG illustration) when a diagram library can't express the idea.
See `src/content/genai/topics/Embeddings.jsx` for the reference implementation.

## Writing notes — quality bar

- **Concise, direct study notes.** State the concept plainly. Short paragraphs, tight bullets, no filler.
- **Never narrate the source.** No “the instructor says”, “in the video”, “his analogy”, “beyond the video”.
  Notes teach the topic; the source is credited only in the topic header (video segment) and References.
  No `<VideoMoment>` chips in prose.
- Typical arc (adapt, skip what doesn't apply): What it is → Why it exists → How it works (diagram) → Code →
  Comparison → Where it's used → Key takeaways → References.
- Visualise processes, architectures and relationships (Mermaid, Flow, Steps, tables) — only when it teaches something.
- Analogies go in `<Callout variant="analogy">`; precision/misconceptions in `<Callout variant="clarify">` (labelled “Context”).
- Never fabricate references. Every URL must be real and reachable (check it).
- Code must be correct and runnable; prefer the source's own code.
- Use real typographic quotes/apostrophes (’ “ ”) in prose.

## Images

- Agents: put files in `src/assets/notes/<subject>/<topic>/` and either place them with `<Figure src="file.png" />`
  or add an entry to that folder's `media.json`: `{ "file.png": { "caption", "description", "credit", "alt", "section": "<heading-id>" } }`.
  Images with no `section` (or an unknown one) appear in the topic's Gallery.
- Humans: the **Media** button on a topic page uploads through the dev server into the same folder.

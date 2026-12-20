# Weakend

A personal, read-only knowledge library for technical notes. It combines a Finder-style folder browser with a documentation-quality notes reader.

Weakend has **no note editor**. Every note is a React component written and maintained by AI agents, straight in code. The app is for reading: browse folders, search, and study notes with diagrams, code and tables.

![Library](docs/screenshots/01-library.png)

---

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
```

Tech: React 19 · Vite · Tailwind CSS v4 · React Router · Lucide icons · Mermaid (diagrams) · prism-react-renderer (code highlighting). Frontend only: no backend, database or auth.

---

## A walkthrough of the app

### 1. Library: your subjects

The landing page lists every **subject** as a folder, with a short description and topic count. The left sidebar acts like Finder's sidebar for jumping between subjects. The navbar has back/forward buttons, breadcrumbs and global search on every screen.

### 2. Subject folder: its topics

Opening a subject shows its **topic folders**. Each folder has an embossed icon, a description, a reading time and where the topic starts in the source video. Subjects built from a video also show a "Built from" card linking to the video and its code.

| Icon view | List view |
| --- | --- |
| ![Subject grid](docs/screenshots/02-subject-grid.png) | ![Subject list](docs/screenshots/03-subject-list.png) |

- Toggle **icon / list view** at the top right; the choice is remembered.
- **Keyboard:** arrow keys move the selection, Enter opens, and Home/End jump to the first or last item.
- Folders open slightly on hover.

A subject with no topics yet shows an empty state:

![Empty state](docs/screenshots/04-empty-state.png)

### 3. Notes reader

Opening a topic shows its notes. The header has the title, a summary, the reading time and the matching segment of the source video (click it to watch from there).

![Notes reader](docs/screenshots/05-notes-reader.png)

- **Table of contents** (left) is built automatically from the headings. It highlights the section you're reading and scrolls smoothly when you click an entry.
- A **reading-progress bar** runs under the navbar.
- **Previous / Next** links at the bottom move through the subject's topics.
- Every heading has a link icon, so you can share a URL straight to that section.

Notes are built from a small design system: callouts, definitions, step-by-step walkthroughs, comparison cards, tables, diagrams and code.

| Diagrams (Mermaid) | Code with highlighting & copy |
| --- | --- |
| ![Diagram](docs/screenshots/06-diagram.png) | ![Code](docs/screenshots/07-code.png) |

![Comparison table](docs/screenshots/08-table.png)

Click a diagram or image to open it in a full-screen **lightbox**. Arrow keys move between images.

**Focus mode:** collapse the sidebar for more reading space.

![Focus mode](docs/screenshots/11-focus-mode.png)

### 4. Global search: `Ctrl/Cmd + K`

Search covers subjects, topic titles, descriptions and tags, plus **the full text of every note**. Matches inside notes show the section and a highlighted snippet, and clicking one opens the topic **scrolled to that section**. Use ↑ ↓ to move, ↵ to open and Esc to close. You can also press `/` to focus search.

![Search](docs/screenshots/09-search.png)

### 5. Topic media: adding images

The **Media** button on a topic opens a panel for adding images (architecture diagrams, screenshots, hand-drawn notes):

- Drag and drop, browse, or **paste a screenshot** from the clipboard.
- Add a caption, description, credit and alt text.
- Choose the **section** where the image appears, or leave it in the topic's Gallery.
- Copy a `<Figure src="…" />` snippet to place an image anywhere in the notes code.

![Media upload](docs/screenshots/10-media-upload.png)

Images are saved into the repository at `src/assets/notes/<subject>/<topic>/`, with metadata in `media.json`, so they're committed along with the notes. Uploads go through the local dev server, so they work under `npm run dev`. The panel is for media only and never edits notes.

### 6. Mobile

The whole app works on phones and tablets. Folders reflow, search opens full screen, and the table of contents becomes a slide-in drawer.

| Folders | Notes | Contents drawer |
| --- | --- | --- |
| ![Mobile folders](docs/screenshots/12-mobile-folders.png) | ![Mobile notes](docs/screenshots/13-mobile-notes.png) | ![Mobile contents](docs/screenshots/14-mobile-contents.png) |

### Extras

- **Export:** download any topic as a standalone HTML file, with rendered diagrams and inlined images.
- Every topic ends with **Key takeaways** and **Sources & further reading**. The source video always comes first, and every link has been checked.

---

## Content

| Subject | Topics |
| --- | --- |
| **Gen AI** | The Gen AI Landscape · Large Language Models · LangChain & Its Components · Environment & Project Setup · Chat Models · Hugging Face & Local Models · Embedding Models · Building a Chatbot · Prompt Templates · Structured Output |
| **System Design** | Empty for now |

The Gen AI notes are based on [Generative AI Full Course (Part 1)](https://youtu.be/vwncYfhxbR0) by Sheryians AI School ([code](https://github.com/AkarshVyas/GenAI-Youtube-1)).

---

## Project structure

```
src/
├── content/                 # all notes, no UI logic
│   ├── registry.js          # the list of subjects
│   ├── genai/subject.js     # subject metadata + topic registry
│   ├── genai/topics/*.jsx   # one component per topic
│   └── system-design/subject.js
├── components/
│   ├── notes/               # notes design system (Section, Callout, CodeBlock, Mermaid, Figure…)
│   ├── folders/             # folder icon, grid/list, empty state
│   ├── layout/              # navbar, breadcrumbs, explorer window
│   ├── search/              # global search
│   └── media/               # lightbox + media panel
├── pages/                   # Home → SubjectExplorer → TopicViewer
├── lib/                     # media discovery, search index, export
└── assets/notes/<subject>/<topic>/   # topic images + media.json
vite-plugins/notes-media.js  # dev-only endpoint used by the media panel
```

## Adding notes

Adding a topic takes two steps: create `src/content/<subject>/topics/<Name>.jsx`, then register it in that subject's `subject.js`. Routing, folders, the table of contents and search pick it up automatically.

The full authoring guide for agents (component reference, writing style, images) is in **[CLAUDE.md](CLAUDE.md)**.

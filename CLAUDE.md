# FZMReader — CLAUDE.md

## Project Purpose

Local-first PDF reading application with layered annotations. Readers annotate passages with semantic types (Spark, Reaction, Concept, Question, Argument, Connection) to transform passive reading into structured intellectual exploration.

## Dev Commands

```bash
npm install          # install dependencies
npm run tauri dev    # start dev server + Tauri window
npm run build        # build frontend only
npm run tauri build  # production build
```

## Stack

- **Tauri 2.x** — desktop wrapper, filesystem/dialog access
- **React 18 + TypeScript** — frontend framework
- **Vite 6** — build tool, dev server on port 1420
- **pdfjs-dist 4.x** — PDF rendering and text layer
- **Zustand 5** — client state management
- **idb 8** — IndexedDB wrapper for local persistence

## Architecture

```
src/
├── types/index.ts          # AnnotationType, Annotation, PDFDocument, SelectionInfo
├── lib/db.ts               # IndexedDB (idb): documents + annotations stores
├── store/useStore.ts       # Zustand store: state + actions
└── components/
    ├── PDFViewer/
    │   ├── PDFViewer.tsx   # Loads PDF, renders pages, handles text selection
    │   ├── PDFPage.tsx     # Single page: canvas + TextLayer
    │   └── HighlightLayer.tsx  # Colored div overlays per annotation rect
    ├── AnnotationPopup/
    │   └── AnnotationPopup.tsx  # Appears on selection: type, note, tags
    └── Sidebar/
        └── Sidebar.tsx     # Annotation list, filter by type/tag, jump-to-page
```

## Key Conventions

- **Annotation types** have fixed colors (see `ANNOTATION_COLORS` in `src/types/index.ts`)
- **Highlight rects** are stored in viewport coordinates at scale=1 (unscaled), scaled at render time
- **Tauri**: use `convertFileSrc` to convert local file paths to asset URLs for pdfjs
- **Worker**: pdfjs worker configured in `PDFViewer.tsx` using `new URL(...)` import
- **No inline styles in new files** — prefer CSS modules or App.css for shared styles
- TypeScript strict mode enabled; no `any` without justification

## Annotation Type Colors

| Type       | Color              |
|------------|--------------------|
| spark      | #FFD700 (gold)     |
| reaction   | #FF8C69 (salmon)   |
| concept    | #87CEEB (sky blue) |
| question   | #DDA0DD (plum)     |
| argument   | #F08080 (coral)    |
| connection | #90EE90 (green)    |

## Tauri Permissions Required

- `fs:read-all` — read local PDF files
- `dialog:open` — file picker dialog

## Phases

- Phase 1: PDF viewer (load, navigate, zoom, text selection) ✓
- Phase 2: Annotation creation popup ✓
- Phase 3: Sidebar (list, filter, jump-to) ✓
- Phase 4: Passage linking, tag exploration
- Phase 5: Concept graph visualization

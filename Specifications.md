# Layered Annotation PDF Reader — Project Specification

## 1. Project Overview

A local-first PDF reading application designed to support *layered annotation*, enabling readers to engage with texts as structured intellectual dialogue rather than simple highlighting. The application allows users to annotate passages with semantic annotation types ("layers") such as reactions, concepts, questions, and arguments.

Primary goal: transform passive reading into structured exploration of ideas.

Target users:

* readers of philosophy, literature, and academic texts
* students and researchers
* reflective readers who annotate heavily

Non-goal (initially): full academic reference management system.

---

# 2. Core Design Principles

## 2.1 Layered Thinking

Annotations are categorized by cognitive function rather than formatting.

Examples:

* Spark (interesting passage)
* Reaction (immediate thought)
* Concept (theme or motif)
* Question (interpretive uncertainty)
* Argument (disagreement with author)
* Connection (link to another passage)

## 2.2 Local-First

All documents and annotations are stored locally.

Reasons:

* privacy
* offline usage
* faster interaction

Future optional feature: sync layer.

## 2.3 Minimal Friction

The annotation workflow must be extremely fast:

Selection → choose layer → type note.

Target interaction time: under 2 seconds.

## 2.4 Structured Thought

Annotations are first-class objects with metadata enabling:

* filtering
* searching
* theme analysis
* passage linking

---

# 3. Minimum Viable Product (MVP)

## 3.1 Core Features

### 3.1.1 PDF Viewer

Capabilities:

* load local PDF
* page navigation
* zoom
* text selection

Library recommendation: pdf.js

---

### 3.1.2 Highlight + Annotation Creation

User flow:

1. select text
2. popup appears
3. choose annotation type
4. write note
5. save

Annotation attaches to:

* page
* text position

---

### 3.1.3 Annotation Types

Initial types:

* Spark
* Reaction
* Concept
* Question
* Argument
* Connection

Users may optionally create custom types later.

---

### 3.1.4 Sidebar Annotation Panel

Displays all annotations.

Functions:

* list annotations
* jump to passage
* filter by type
* filter by tag

---

### 3.1.5 Tagging System

Annotations may include tags.

Examples:

* shame
* freedom
* self-consciousness

Tags allow thematic exploration across the text.

---

### 3.1.6 Passage Linking

Annotations may link to other annotations.

Example:

Passage on page 8 links to passage on page 43.

Creates internal conceptual web.

---

# 4. Annotation Data Model

Each annotation is represented as a structured object.

Example:

{
"id": "ann_001",
"documentId": "doc_001",
"page": 14,
"quote": "to be too conscious is an illness",
"selectedText": "too conscious is an illness",
"type": "concept",
"note": "He frames self-awareness as pathology",
"tags": ["self-consciousness", "paralysis"],
"links": ["ann_017"],
"createdAt": "timestamp"
}

---

# 5. System Architecture

## 5.1 Frontend

Recommended stack:

React

Libraries:

* pdf.js (PDF rendering)
* Zustand (state management)

---

## 5.2 Storage

Initial storage:

IndexedDB or local JSON file

Structure:

/documents
/annotations
/tags

---

## 5.3 Desktop Packaging

Recommended wrapper:

Tauri

Advantages:

* lightweight
* local filesystem access
* cross-platform

---

# 6. User Interface Components

## 6.1 Reader View

Main PDF display.

Features:

* highlight overlays
* annotation markers

---

## 6.2 Annotation Popup

Appears when text is selected.

Elements:

* layer selector
* note field
* tag entry

---

## 6.3 Annotation Sidebar

Displays structured list of annotations.

Controls:

* filter
* search
* jump to location

---

# 7. Future Features

## 7.1 Concept Graph

Visualize connections between:

* annotations
* concepts
* passages

Graph nodes represent annotations.

---

## 7.2 Motif Timeline

Shows distribution of tagged concepts across the book.

Example:

"shame" appears frequently in first 30 pages.

---

## 7.3 AI Annotation Assistant

Possible capabilities:

* summarize user annotations
* detect recurring themes
* suggest links between passages

Important constraint:

AI assists reflection but does not replace reading.

---

# 8. Performance Requirements

Annotation operations must feel instantaneous.

Target latency:

<100 ms response for annotation creation.

PDF navigation must remain smooth for documents up to 1000 pages.

---

# 9. Security and Privacy

All reading and annotation occurs locally.

No telemetry in initial release.

---

# 10. Development Phases

Phase 1 — PDF viewer

Phase 2 — highlight + annotations

Phase 3 — sidebar and filtering

Phase 4 — linking and tags

Phase 5 — graph exploration tools

---

# 11. Guided Layered Annotation System

To help readers fully practice layered annotation, the application should include a **Guided Annotation Mode**. This mode encourages users to complete all five annotation layers while reading.

The system should guide without interrupting reading flow.

## 11.1 Annotation Layers

The five recommended layers:

1. **Spark** — a passage that stands out
2. **Reaction** — immediate thought or emotional response
3. **Concept** — thematic idea or motif
4. **Connection** — link to another passage or idea
5. **Dialogue** — argument, critique, or interpretation

These layers correspond to increasing depth of engagement with the text.

---

## 11.2 Annotation Progress Indicator

Each highlighted passage displays a subtle progress indicator showing which layers have been completed.

Example UI representation:

Spark ✓
Reaction ✓
Concept ○
Connection ○
Dialogue ○

The goal is not to force completion but to encourage deeper reflection.

---

## 11.3 Gentle Prompts

When a user returns to a highlighted passage, the app may offer small prompts such as:

* "What concept does this passage represent?"
* "Does this idea appear elsewhere in the book?"
* "Do you agree with the author here?"

Prompts should appear in the annotation panel rather than interrupt reading.

---

## 11.4 Layer Suggestions

When a user writes a note, the system may suggest additional layers.

Example:

If a user writes a reaction note:

"Is there a concept behind this reaction?"

If a user tags a concept:

"Have you seen this theme elsewhere?"

This helps readers move naturally between annotation depths.

---

## 11.5 Reading Reflection Panel

After several annotations, the app may offer periodic reflection prompts such as:

* "Which ideas are appearing most often?"
* "Where do you disagree with the author?"
* "What themes are emerging in your notes?"

This encourages synthesis and deeper engagement.

---

## 11.6 Optional Guided Mode

Users may toggle Guided Annotation Mode.

When enabled:

* prompts appear more frequently
* progress indicators are emphasized

When disabled:

* the reader functions like a normal annotation tool

---

# 12. Success Criteria

A successful MVP allows a reader to:

* read a PDF
* highlight passages
* assign annotation layers
* retrieve annotations by theme
* navigate the conceptual structure they created.

A successful MVP allows a reader to:

* read a PDF
* highlight passages
* assign annotation layers
* retrieve annotations by theme
* navigate the conceptual structure they created.


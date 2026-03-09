import React, { useCallback, useEffect, useRef, useState } from "react";
import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { PDFPage } from "./PDFPage";
import { useStore } from "../../store/useStore";
import type { Annotation, SelectionInfo, HighlightRect } from "../../types";

// Configure worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

interface Props {
  filePath: string;
}

export function PDFViewer({ filePath }: Props) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.2);
  const [currentPage, setCurrentPage] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const { annotations, setSelection, setEditingAnnotationId, jumpToPage, setJumpToPage } = useStore();

  const handleClickAnnotation = useCallback((ann: Annotation) => {
    setEditingAnnotationId(ann.id);
  }, [setEditingAnnotationId]);

  useEffect(() => {
    let loadingTask: ReturnType<typeof pdfjs.getDocument> | null = null;

    async function loadPDF() {
      setPdf(null);
      setNumPages(0);

      // Use convertFileSrc for local files in Tauri
      const { convertFileSrc } = await import("@tauri-apps/api/core");
      const url = convertFileSrc(filePath);

      loadingTask = pdfjs.getDocument(url);
      const doc = await loadingTask.promise;
      setPdf(doc);
      setNumPages(doc.numPages);
    }

    loadPDF();

    return () => {
      loadingTask?.destroy();
    };
  }, [filePath]);

  // Handle jump to page from sidebar
  useEffect(() => {
    if (jumpToPage !== null) {
      const pageEl = document.querySelector(`[data-page="${jumpToPage}"]`);
      pageEl?.scrollIntoView({ behavior: "smooth", block: "start" });
      setJumpToPage(null);
    }
  }, [jumpToPage, setJumpToPage]);

  // Track current page via IntersectionObserver
  useEffect(() => {
    const container = containerRef.current;
    if (!container || numPages === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const pageNum = Number((entry.target as HTMLElement).dataset.page);
            if (pageNum) setCurrentPage(pageNum);
          }
        }
      },
      { root: container, threshold: 0.5 }
    );

    const pages = container.querySelectorAll("[data-page]");
    pages.forEach((p) => observer.observe(p));

    return () => observer.disconnect();
  }, [numPages, pdf]);

  const handleMouseUp = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.toString().trim()) return;

    const range = sel.getRangeAt(0);
    const rects = Array.from(range.getClientRects());

    // Find which page this selection is on
    let pageEl: HTMLElement | null = null;
    let node: Node | null = range.startContainer;
    while (node) {
      if (node instanceof HTMLElement && node.dataset.page) {
        pageEl = node;
        break;
      }
      node = node.parentElement;
    }
    if (!pageEl) return;

    const pageNum = Number(pageEl.dataset.page);
    const pageRect = pageEl.getBoundingClientRect();

    const highlightRects: HighlightRect[] = rects.map((r) => ({
      x: r.left - pageRect.left,
      y: r.top - pageRect.top,
      width: r.width,
      height: r.height,
    }));

    // Extract quote in visual reading order.
    // pdfjs lays out spans in PDF content-stream order, not reading order, so:
    // - range.intersectsNode() alone includes DOM-between spans that are visually elsewhere
    // - visual-overlap alone includes spans whose full text we'd incorrectly capture
    // Combined filter: span must pass BOTH checks.
    const textLayer = pageEl.querySelector(".textLayer");
    const allSpans = textLayer
      ? Array.from(textLayer.querySelectorAll<HTMLSpanElement>("span"))
      : [];
    const selectedSpans = allSpans.filter((s) => {
      if (!range.intersectsNode(s)) return false;
      const sr = s.getBoundingClientRect();
      if (sr.width === 0 || sr.height === 0) return false;
      return rects.some(
        (r) => sr.left < r.right && sr.right > r.left && sr.top < r.bottom && sr.bottom > r.top
      );
    });
    const sortedSpans = selectedSpans.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const lineH = Math.min(ra.height, rb.height) * 0.5;
      if (ra.top - rb.top > lineH) return 1;
      if (rb.top - ra.top > lineH) return -1;
      return ra.left - rb.left;
    });
    // Clip boundary spans only when startContainer/endContainer is inside this span.
    // Do NOT use compareBoundaryPoints for setStart/setEnd — that can make the range
    // cross into sibling spans and pull in extra text.
    const spanText = (s: HTMLSpanElement): string => {
      const r = document.createRange();
      r.selectNodeContents(s);
      if (s.contains(range.startContainer))
        r.setStart(range.startContainer, range.startOffset);
      if (s.contains(range.endContainer))
        r.setEnd(range.endContainer, range.endOffset);
      return r.toString();
    };
    const quote = sortedSpans.length > 0
      ? sortedSpans.map(spanText).join("").trim()
      : sel.toString().trim();

    if (!quote) return;

    const lastRect = rects[rects.length - 1];

    const selInfo: SelectionInfo = {
      quote,
      page: pageNum,
      rects: highlightRects,
      anchorX: lastRect.right,
      anchorY: lastRect.bottom,
    };

    setSelection(selInfo);
  }, [setSelection]);

  const pageAnnotations = (pageNum: number) =>
    annotations.filter((a) => a.page === pageNum);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "6px 12px",
          background: "#2a2a2a",
          borderBottom: "1px solid #444",
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
          style={toolbarBtnStyle}
        >
          −
        </button>
        <span style={{ color: "#ccc", fontSize: 13, minWidth: 45, textAlign: "center" }}>
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={() => setScale((s) => Math.min(3, s + 0.1))}
          style={toolbarBtnStyle}
        >
          +
        </button>
        <span style={{ color: "#888", fontSize: 13, marginLeft: "auto" }}>
          Page {currentPage} / {numPages}
        </span>
      </div>

      {/* Pages */}
      <div
        ref={containerRef}
        onMouseUp={handleMouseUp}
        style={{
          flex: 1,
          overflowY: "auto",
          background: "#1a1a1a",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "16px 0",
        }}
      >
        {!pdf && (
          <div style={{ color: "#888", marginTop: 40 }}>Loading PDF…</div>
        )}
        {pdf &&
          Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
            <PDFPage
              key={pageNum}
              pdf={pdf}
              pageNumber={pageNum}
              scale={scale}
              annotations={pageAnnotations(pageNum)}
              onClickAnnotation={handleClickAnnotation}
            />
          ))}
      </div>
    </div>
  );
}

const toolbarBtnStyle: React.CSSProperties = {
  background: "#3a3a3a",
  border: "1px solid #555",
  color: "#fff",
  borderRadius: 4,
  width: 28,
  height: 28,
  cursor: "pointer",
  fontSize: 16,
  lineHeight: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

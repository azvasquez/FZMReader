import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import { TextLayer } from "pdfjs-dist";
import { HighlightLayer } from "./HighlightLayer";
import type { Annotation } from "../../types";

interface Props {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  scale: number;
  annotations: Annotation[];
  onPageReady?: (pageNum: number, viewport: { width: number; height: number }) => void;
}

export function PDFPage({ pdf, pageNumber, scale, annotations, onPageReady }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const textLayerInstanceRef = useRef<TextLayer | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderPage() {
      const page: PDFPageProxy = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale });

      const canvas = canvasRef.current;
      const textDiv = textLayerRef.current;
      if (!canvas || !textDiv || cancelled) return;

      const ctx = canvas.getContext("2d")!;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      setPageSize({ width: viewport.width, height: viewport.height });
      onPageReady?.(pageNumber, { width: viewport.width, height: viewport.height });

      // Cancel previous render if any
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }

      const renderTask = page.render({ canvasContext: ctx, viewport });
      renderTaskRef.current = renderTask;

      try {
        await renderTask.promise;
      } catch {
        // render cancelled, ignore
        return;
      }

      if (cancelled) return;

      // Text layer
      textDiv.innerHTML = "";
      textDiv.style.width = `${viewport.width}px`;
      textDiv.style.height = `${viewport.height}px`;

      if (textLayerInstanceRef.current) {
        textLayerInstanceRef.current.cancel();
      }

      const textContent = await page.getTextContent();
      if (cancelled) return;

      const textLayer = new TextLayer({
        textContentSource: textContent,
        container: textDiv,
        viewport,
      });
      textLayerInstanceRef.current = textLayer;
      await textLayer.render();
    }

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
      if (textLayerInstanceRef.current) {
        textLayerInstanceRef.current.cancel();
      }
    };
  }, [pdf, pageNumber, scale]);

  return (
    <div
      className="pdf-page"
      data-page={pageNumber}
      style={{
        position: "relative",
        display: "inline-block",
        margin: "8px auto",
        boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
        width: pageSize.width,
        height: pageSize.height,
      }}
    >
      <canvas ref={canvasRef} style={{ display: "block" }} />
      <div
        ref={textLayerRef}
        className="textLayer"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: 1,
        }}
      />
      <HighlightLayer annotations={annotations} scale={1} />
    </div>
  );
}

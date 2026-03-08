export type AnnotationType =
  | "spark"
  | "reaction"
  | "concept"
  | "question"
  | "argument"
  | "connection";

export const ANNOTATION_COLORS: Record<AnnotationType, string> = {
  spark: "#FFD700",
  reaction: "#FF8C69",
  concept: "#87CEEB",
  question: "#DDA0DD",
  argument: "#F08080",
  connection: "#90EE90",
};

export const ANNOTATION_LABELS: Record<AnnotationType, string> = {
  spark: "Spark",
  reaction: "Reaction",
  concept: "Concept",
  question: "Question",
  argument: "Argument",
  connection: "Connection",
};

export interface HighlightRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Annotation {
  id: string;
  documentId: string;
  page: number;
  quote: string;
  type: AnnotationType;
  note: string;
  tags: string[];
  links: string[];
  createdAt: string;
  rects: HighlightRect[];
}

export interface PDFDocument {
  id: string;
  name: string;
  path: string;
  addedAt: string;
}

export interface SelectionInfo {
  quote: string;
  page: number;
  rects: HighlightRect[];
  anchorX: number;
  anchorY: number;
}

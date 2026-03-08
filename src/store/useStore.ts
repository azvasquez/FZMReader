import { create } from "zustand";
import type { Annotation, AnnotationType, PDFDocument, SelectionInfo } from "../types";
import {
  getDocuments,
  saveDocument,
  getAnnotations,
  saveAnnotation,
  deleteAnnotation,
} from "../lib/db";

interface StoreState {
  documents: PDFDocument[];
  currentDocumentId: string | null;
  currentDocumentPath: string | null;
  annotations: Annotation[];
  filterType: AnnotationType | null;
  filterTag: string | null;
  sidebarOpen: boolean;
  selection: SelectionInfo | null;
  jumpToPage: number | null;

  loadDocuments: () => Promise<void>;
  openDocument: (doc: PDFDocument) => Promise<void>;
  loadAnnotations: (docId: string) => Promise<void>;
  addAnnotation: (ann: Annotation) => Promise<void>;
  removeAnnotation: (id: string) => Promise<void>;
  setFilterType: (type: AnnotationType | null) => void;
  setFilterTag: (tag: string | null) => void;
  toggleSidebar: () => void;
  setSelection: (sel: SelectionInfo | null) => void;
  setJumpToPage: (page: number | null) => void;
}

export const useStore = create<StoreState>((set, get) => ({
  documents: [],
  currentDocumentId: null,
  currentDocumentPath: null,
  annotations: [],
  filterType: null,
  filterTag: null,
  sidebarOpen: true,
  selection: null,
  jumpToPage: null,

  loadDocuments: async () => {
    const docs = await getDocuments();
    set({ documents: docs });
  },

  openDocument: async (doc: PDFDocument) => {
    await saveDocument(doc);
    const annotations = await getAnnotations(doc.id);
    set({
      currentDocumentId: doc.id,
      currentDocumentPath: doc.path,
      annotations,
      documents: [...get().documents.filter((d) => d.id !== doc.id), doc],
    });
  },

  loadAnnotations: async (docId: string) => {
    const annotations = await getAnnotations(docId);
    set({ annotations });
  },

  addAnnotation: async (ann: Annotation) => {
    await saveAnnotation(ann);
    set((state) => ({ annotations: [...state.annotations, ann] }));
  },

  removeAnnotation: async (id: string) => {
    await deleteAnnotation(id);
    set((state) => ({
      annotations: state.annotations.filter((a) => a.id !== id),
    }));
  },

  setFilterType: (type) => set({ filterType: type }),
  setFilterTag: (tag) => set({ filterTag: tag }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSelection: (sel) => set({ selection: sel }),
  setJumpToPage: (page) => set({ jumpToPage: page }),
}));

export function useFilteredAnnotations() {
  return useStore((state) => {
    let anns = state.annotations;
    if (state.filterType) {
      anns = anns.filter((a) => a.type === state.filterType);
    }
    if (state.filterTag) {
      const tag = state.filterTag.toLowerCase();
      anns = anns.filter((a) =>
        a.tags.some((t) => t.toLowerCase().includes(tag))
      );
    }
    return anns;
  });
}

import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Annotation, PDFDocument } from "../types";

interface FZMReaderDB extends DBSchema {
  documents: {
    key: string;
    value: PDFDocument;
  };
  annotations: {
    key: string;
    value: Annotation;
    indexes: { "by-document": string };
  };
}

let db: IDBPDatabase<FZMReaderDB> | null = null;

async function getDB(): Promise<IDBPDatabase<FZMReaderDB>> {
  if (!db) {
    db = await openDB<FZMReaderDB>("fzmreader", 1, {
      upgrade(database) {
        database.createObjectStore("documents", { keyPath: "id" });
        const annStore = database.createObjectStore("annotations", {
          keyPath: "id",
        });
        annStore.createIndex("by-document", "documentId");
      },
    });
  }
  return db;
}

export async function getDocuments(): Promise<PDFDocument[]> {
  const database = await getDB();
  return database.getAll("documents");
}

export async function saveDocument(doc: PDFDocument): Promise<void> {
  const database = await getDB();
  await database.put("documents", doc);
}

export async function getAnnotations(documentId: string): Promise<Annotation[]> {
  const database = await getDB();
  return database.getAllFromIndex("annotations", "by-document", documentId);
}

export async function saveAnnotation(ann: Annotation): Promise<void> {
  const database = await getDB();
  await database.put("annotations", ann);
}

export async function deleteAnnotation(id: string): Promise<void> {
  const database = await getDB();
  await database.delete("annotations", id);
}

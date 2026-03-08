import React, { useEffect } from "react";
import "./App.css";
import { PDFViewer } from "./components/PDFViewer/PDFViewer";
import { AnnotationPopup } from "./components/AnnotationPopup/AnnotationPopup";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { useStore } from "./store/useStore";

export default function App() {
  const {
    currentDocumentPath,
    currentDocumentId,
    documents,
    sidebarOpen,
    toggleSidebar,
    openDocument,
    loadDocuments,
  } = useStore();

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  async function handleOpenFile() {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const selected = await open({
      multiple: false,
      filters: [{ name: "PDF", extensions: ["pdf"] }],
    });

    if (!selected || typeof selected !== "string") return;

    const name = selected.split(/[\\/]/).pop() ?? selected;
    const doc = {
      id: `doc_${Date.now()}`,
      name,
      path: selected,
      addedAt: new Date().toISOString(),
    };

    await openDocument(doc);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      {/* Top bar */}
      <div style={topBarStyle}>
        <button onClick={handleOpenFile} style={openBtnStyle}>
          Open PDF
        </button>
        <span style={titleStyle}>
          {currentDocumentId
            ? documents.find((d) => d.id === currentDocumentId)?.name ?? "FZMReader"
            : "FZMReader"}
        </span>
        <button
          onClick={toggleSidebar}
          style={{
            ...iconBtnStyle,
            background: sidebarOpen ? "#3a3a3a" : "#2a2a2a",
          }}
          title="Toggle sidebar"
        >
          ☰
        </button>
      </div>

      {/* Main area */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        <div style={{ flex: 1, overflow: "hidden" }}>
          {currentDocumentPath ? (
            <PDFViewer filePath={currentDocumentPath} />
          ) : (
            <div style={emptyStateStyle}>
              <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>📄</div>
              <div style={{ fontSize: 16, color: "#666" }}>Open a PDF to start reading</div>
              <button
                onClick={handleOpenFile}
                style={{ ...openBtnStyle, marginTop: 20, fontSize: 15, padding: "8px 24px" }}
              >
                Open PDF
              </button>
            </div>
          )}
        </div>

        {sidebarOpen && currentDocumentPath && <Sidebar />}
      </div>

      {/* Annotation popup (rendered at root level) */}
      <AnnotationPopup />
    </div>
  );
}

const topBarStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "6px 12px",
  background: "#1e1e1e",
  borderBottom: "1px solid #333",
  flexShrink: 0,
  height: 44,
};

const openBtnStyle: React.CSSProperties = {
  background: "#2d5a9e",
  border: "none",
  borderRadius: 5,
  color: "#fff",
  padding: "5px 14px",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
};

const titleStyle: React.CSSProperties = {
  flex: 1,
  textAlign: "center",
  fontSize: 13,
  color: "#aaa",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

const iconBtnStyle: React.CSSProperties = {
  background: "#2a2a2a",
  border: "1px solid #444",
  borderRadius: 5,
  color: "#ccc",
  width: 32,
  height: 32,
  cursor: "pointer",
  fontSize: 16,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const emptyStateStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  height: "100%",
  color: "#888",
};

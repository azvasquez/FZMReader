import React, { useState } from "react";
import {
  ANNOTATION_COLORS,
  ANNOTATION_LABELS,
} from "../../types";
import type { AnnotationType, Annotation } from "../../types";
import { useStore, useFilteredAnnotations } from "../../store/useStore";

const ANNOTATION_TYPES: AnnotationType[] = [
  "spark",
  "reaction",
  "concept",
  "question",
  "argument",
  "connection",
];

export function Sidebar() {
  const {
    filterType,
    filterTag,
    setFilterType,
    setFilterTag,
    removeAnnotation,
    setJumpToPage,
  } = useStore();
  const filtered = useFilteredAnnotations();
  const [tagSearch, setTagSearch] = useState(filterTag || "");

  const handleTagSearch = (val: string) => {
    setTagSearch(val);
    setFilterTag(val || null);
  };

  const handleJump = (ann: Annotation) => {
    setJumpToPage(ann.page);
  };

  return (
    <div style={sidebarStyle}>
      <div style={headerStyle}>
        <span style={{ fontWeight: 700, fontSize: 14 }}>Annotations</span>
        <span style={{ color: "#888", fontSize: 12 }}>{filtered.length}</span>
      </div>

      {/* Type filter */}
      <div style={{ padding: "8px 10px", borderBottom: "1px solid #333" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
          <button
            onClick={() => setFilterType(null)}
            style={{
              ...filterBtnStyle,
              background: filterType === null ? "#555" : "#2a2a2a",
              color: "#eee",
            }}
          >
            All
          </button>
          {ANNOTATION_TYPES.map((type) => (
            <button
              key={type}
              onClick={() =>
                setFilterType(filterType === type ? null : type)
              }
              style={{
                ...filterBtnStyle,
                background: ANNOTATION_COLORS[type],
                outline:
                  filterType === type ? "2px solid white" : "none",
                outlineOffset: 2,
                opacity: filterType === type ? 1 : 0.7,
                color: "#000",
              }}
            >
              {ANNOTATION_LABELS[type]}
            </button>
          ))}
        </div>
        <input
          value={tagSearch}
          onChange={(e) => handleTagSearch(e.target.value)}
          placeholder="Filter by tag…"
          style={tagInputStyle}
        />
      </div>

      {/* Annotation list */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {filtered.length === 0 && (
          <div style={{ color: "#666", fontSize: 12, textAlign: "center", marginTop: 24 }}>
            No annotations
          </div>
        )}
        {filtered.map((ann) => (
          <AnnotationCard
            key={ann.id}
            annotation={ann}
            onJump={() => handleJump(ann)}
            onDelete={() => removeAnnotation(ann.id)}
          />
        ))}
      </div>
    </div>
  );
}

interface CardProps {
  annotation: Annotation;
  onJump: () => void;
  onDelete: () => void;
}

function AnnotationCard({ annotation, onJump, onDelete }: CardProps) {
  const [showDelete, setShowDelete] = useState(false);

  return (
    <div
      style={cardStyle}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
        <span
          style={{
            background: ANNOTATION_COLORS[annotation.type],
            borderRadius: 3,
            padding: "1px 6px",
            fontSize: 10,
            fontWeight: 700,
            color: "#000",
          }}
        >
          {ANNOTATION_LABELS[annotation.type]}
        </span>
        <span style={{ fontSize: 11, color: "#888", marginLeft: "auto" }}>
          p.{annotation.page}
        </span>
        {showDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            style={deleteBtnStyle}
            title="Delete annotation"
          >
            ×
          </button>
        )}
      </div>

      <div
        style={{
          fontSize: 12,
          color: "#bbb",
          fontStyle: "italic",
          marginBottom: 4,
          lineHeight: 1.4,
        }}
      >
        "{annotation.quote.slice(0, 100)}{annotation.quote.length > 100 ? "…" : ""}"
      </div>

      {annotation.note && (
        <div style={{ fontSize: 12, color: "#ddd", marginBottom: 4, lineHeight: 1.4 }}>
          {annotation.note.slice(0, 120)}{annotation.note.length > 120 ? "…" : ""}
        </div>
      )}

      {annotation.tags.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginBottom: 4 }}>
          {annotation.tags.map((tag) => (
            <span key={tag} style={tagStyle}>
              #{tag}
            </span>
          ))}
        </div>
      )}

      <button onClick={onJump} style={jumpBtnStyle}>
        Jump to passage →
      </button>
    </div>
  );
}

const sidebarStyle: React.CSSProperties = {
  width: 280,
  minWidth: 280,
  background: "#1a1a1a",
  borderLeft: "1px solid #333",
  display: "flex",
  flexDirection: "column",
  height: "100%",
  overflow: "hidden",
};

const headerStyle: React.CSSProperties = {
  padding: "10px 12px",
  borderBottom: "1px solid #333",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  color: "#eee",
};

const filterBtnStyle: React.CSSProperties = {
  border: "none",
  borderRadius: 4,
  padding: "3px 8px",
  fontSize: 11,
  cursor: "pointer",
  fontWeight: 600,
};

const tagInputStyle: React.CSSProperties = {
  width: "100%",
  background: "#2a2a2a",
  border: "1px solid #444",
  borderRadius: 4,
  color: "#ccc",
  padding: "4px 8px",
  fontSize: 12,
  boxSizing: "border-box",
};

const cardStyle: React.CSSProperties = {
  padding: "10px 12px",
  borderBottom: "1px solid #2a2a2a",
  cursor: "default",
};

const jumpBtnStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "#5a9fd4",
  fontSize: 11,
  cursor: "pointer",
  padding: 0,
};

const tagStyle: React.CSSProperties = {
  fontSize: 10,
  color: "#888",
  background: "#2a2a2a",
  borderRadius: 3,
  padding: "1px 5px",
};

const deleteBtnStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "#f08080",
  cursor: "pointer",
  padding: 0,
  fontSize: 16,
  lineHeight: 1,
};

import React, { useEffect, useRef, useState } from "react";
import { ANNOTATION_COLORS, ANNOTATION_LABELS } from "../../types";
import type { AnnotationType } from "../../types";
import { useStore } from "../../store/useStore";

const ANNOTATION_TYPES: AnnotationType[] = [
  "spark",
  "reaction",
  "concept",
  "question",
  "argument",
  "connection",
];

export function AnnotationPopup() {
  const { selection, setSelection, addAnnotation, currentDocumentId } = useStore();
  const [selectedType, setSelectedType] = useState<AnnotationType>("spark");
  const [note, setNote] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selection) {
      setSelectedType("spark");
      setNote("");
      setTagInput("");
      setTags([]);
    }
  }, [selection]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        setSelection(null);
      }
    }
    if (selection) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selection, setSelection]);

  if (!selection || !currentDocumentId) return null;

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().replace(/,$/, "");
      if (newTag && !tags.includes(newTag)) {
        setTags((prev) => [...prev, newTag]);
      }
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleSave = async () => {
    const ann = {
      id: `ann_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      documentId: currentDocumentId,
      page: selection.page,
      quote: selection.quote,
      type: selectedType,
      note,
      tags,
      links: [],
      createdAt: new Date().toISOString(),
      rects: selection.rects,
    };
    await addAnnotation(ann);
    setSelection(null);
  };

  // Position popup near the selection
  const style: React.CSSProperties = {
    position: "fixed",
    zIndex: 1000,
    left: Math.min(selection.anchorX, window.innerWidth - 340),
    top: Math.min(selection.anchorY + 8, window.innerHeight - 380),
  };

  return (
    <div ref={popupRef} style={{ ...style, ...popupContainerStyle }}>
      {/* Quote preview */}
      <div style={quoteStyle}>
        "{selection.quote.slice(0, 120)}{selection.quote.length > 120 ? "…" : ""}"
      </div>

      {/* Type selector */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {ANNOTATION_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            style={{
              ...typeButtonStyle,
              background: ANNOTATION_COLORS[type],
              outline: selectedType === type ? "2px solid white" : "none",
              outlineOffset: 2,
              opacity: selectedType === type ? 1 : 0.65,
            }}
          >
            {ANNOTATION_LABELS[type]}
          </button>
        ))}
      </div>

      {/* Note textarea */}
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Write a note…"
        style={textareaStyle}
        rows={3}
        autoFocus
      />

      {/* Tags */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 4 }}>
          {tags.map((tag) => (
            <span key={tag} style={tagStyle}>
              {tag}
              <button
                onClick={() => removeTag(tag)}
                style={tagRemoveStyle}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <input
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={handleAddTag}
          placeholder="Add tags (Enter or comma)"
          style={inputStyle}
        />
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button onClick={() => setSelection(null)} style={cancelBtnStyle}>
          Cancel
        </button>
        <button
          onClick={handleSave}
          style={{
            ...saveBtnStyle,
            background: ANNOTATION_COLORS[selectedType],
          }}
        >
          Save
        </button>
      </div>
    </div>
  );
}

const popupContainerStyle: React.CSSProperties = {
  background: "#1e1e1e",
  border: "1px solid #444",
  borderRadius: 8,
  padding: 14,
  width: 320,
  boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
  color: "#eee",
};

const quoteStyle: React.CSSProperties = {
  fontSize: 12,
  color: "#aaa",
  fontStyle: "italic",
  marginBottom: 10,
  lineHeight: 1.4,
  borderLeft: "3px solid #555",
  paddingLeft: 8,
};

const typeButtonStyle: React.CSSProperties = {
  border: "none",
  borderRadius: 4,
  padding: "4px 10px",
  fontSize: 12,
  cursor: "pointer",
  fontWeight: 600,
  color: "#000",
};

const textareaStyle: React.CSSProperties = {
  width: "100%",
  background: "#2a2a2a",
  border: "1px solid #555",
  borderRadius: 4,
  color: "#eee",
  padding: "6px 8px",
  fontSize: 13,
  resize: "vertical",
  marginBottom: 8,
  boxSizing: "border-box",
  fontFamily: "inherit",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "#2a2a2a",
  border: "1px solid #555",
  borderRadius: 4,
  color: "#eee",
  padding: "5px 8px",
  fontSize: 12,
  boxSizing: "border-box",
};

const tagStyle: React.CSSProperties = {
  background: "#3a3a3a",
  borderRadius: 12,
  padding: "2px 8px",
  fontSize: 11,
  color: "#ccc",
  display: "flex",
  alignItems: "center",
  gap: 4,
};

const tagRemoveStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "#888",
  cursor: "pointer",
  padding: 0,
  fontSize: 14,
  lineHeight: 1,
};

const cancelBtnStyle: React.CSSProperties = {
  background: "#333",
  border: "1px solid #555",
  borderRadius: 4,
  color: "#aaa",
  padding: "5px 14px",
  cursor: "pointer",
  fontSize: 13,
};

const saveBtnStyle: React.CSSProperties = {
  border: "none",
  borderRadius: 4,
  color: "#000",
  padding: "5px 14px",
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
};

import { ANNOTATION_COLORS } from "../../types";
import type { Annotation } from "../../types";

interface Props {
  annotations: Annotation[];
  scale: number;
  onClickAnnotation?: (ann: Annotation) => void;
}

export function HighlightLayer({ annotations, scale, onClickAnnotation }: Props) {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 2,
      }}
    >
      {annotations.map((ann) =>
        ann.rects.map((rect, i) => (
          <div
            key={`${ann.id}-${i}`}
            onClick={() => onClickAnnotation?.(ann)}
            style={{
              position: "absolute",
              left: rect.x * scale,
              top: rect.y * scale,
              width: rect.width * scale,
              height: rect.height * scale,
              backgroundColor: ANNOTATION_COLORS[ann.type],
              opacity: 0.35,
              cursor: "pointer",
              pointerEvents: "auto",
              borderRadius: 2,
            }}
            title={`${ann.type}: ${ann.note || ann.quote}`}
          />
        ))
      )}
    </div>
  );
}

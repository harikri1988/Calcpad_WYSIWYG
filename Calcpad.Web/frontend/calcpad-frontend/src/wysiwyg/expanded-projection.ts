import {
  type WysiwygDiagnostic,
  type WysiwygResponse,
  isWysiwygResponse,
} from "./protocol";

export interface ExpandedProjection {
  evaluationId: string | null;
  documentVersion: number | null;
  complete: boolean;
  text: string;
  lines: readonly { number: number; text: string }[];
  diagnostics: readonly WysiwygDiagnostic[];
}

export function projectExpandedResponse(value: unknown): ExpandedProjection | null {
  if (!isWysiwygResponse(value)) return null;
  const complete = value.completeness === "complete";
  return {
    evaluationId: value.evaluationId,
    documentVersion: value.documentVersion,
    complete,
    text: value.expandedLines.map((line) => line.text).join("\n"),
    lines: complete
      ? value.expandedLines.map((line) => ({ number: line.number, text: line.text }))
      : [],
    diagnostics: value.diagnostics,
  };
}

export function isVerifiedExpandedAnchor(
  projection: ExpandedProjection | null,
  evaluationId: string | null,
  expandedLine: number,
): boolean {
  return projection?.complete === true
    && projection.evaluationId === evaluationId
    && Number.isInteger(expandedLine)
    && expandedLine >= 1
    && expandedLine <= projection.lines.length;
}

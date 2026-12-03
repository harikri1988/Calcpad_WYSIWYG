import {
  type Diagnostic,
  type EvaluationClient,
  type EvaluationResult,
  type RenderBlock,
  type RenderBlockKind,
  type RenderDimensions,
  type RenderStatus,
  type SourceLine,
  type SourceSpan,
} from "./protocol";

export interface EngineRenderFragment extends SourceSpan {
  html: string;
  heightHint?: number;
  status: RenderStatus;
  kind?: RenderBlockKind;
  dimensions?: RenderDimensions;
  accessibleLabel?: string;
}

export interface EngineDiagnostic extends SourceSpan {
  severity: Diagnostic["severity"];
  message: string;
}

export interface EngineEvaluationResponse {
  documentVersion: number;
  fragments: readonly EngineRenderFragment[];
  diagnostics: readonly EngineDiagnostic[];
}

/** The small transport seam to be implemented by the existing API client. */
export interface EvaluationTransport {
  evaluate(
    source: string,
    documentVersion: number,
    signal: AbortSignal,
  ): Promise<EngineEvaluationResponse>;
}

/** Finds the owning line for a source range, including a zero-width diagnostic. */
export function lineForSpan(
  lines: readonly SourceLine[],
  span: SourceSpan,
): SourceLine | undefined {
  return lines.find((line) => span.start >= line.start && span.start <= line.end);
}

/**
 * Maps engine source spans to opaque projection identities. Fragments without
 * an owner are excluded rather than being guessed onto an unrelated line.
 */
export function mapEngineResponse(
  response: EngineEvaluationResponse,
  lines: readonly SourceLine[],
): EvaluationResult {
  const blocks: RenderBlock[] = [];
  for (const fragment of response.fragments) {
    const line = lineForSpan(lines, fragment);
    if (line) {
      blocks.push({
        lineId: line.id,
        html: fragment.html,
        heightHint: fragment.heightHint,
        status: fragment.status,
        sourceSpan: { start: fragment.start, end: fragment.end },
        kind: fragment.kind,
        dimensions: fragment.dimensions,
        accessibleLabel: fragment.accessibleLabel,
      });
    }
  }

  const diagnostics: Diagnostic[] = response.diagnostics.map((diagnostic) => ({
    ...diagnostic,
    lineId: lineForSpan(lines, diagnostic)?.id,
  }));
  return { documentVersion: response.documentVersion, blocks, diagnostics };
}

/**
 * Produces the frozen EvaluationClient from the existing host transport. The
 * caller provides the *current* source projection so response spans are mapped
 * against exactly the source that was sent to the engine.
 */
export function createEvaluationClient(
  transport: EvaluationTransport,
  linesForSource: (source: string) => readonly SourceLine[],
): EvaluationClient {
  return {
    async evaluate(source, documentVersion, signal) {
      const response = await transport.evaluate(source, documentVersion, signal);
      return mapEngineResponse(response, linesForSource(source));
    },
  };
}

import type {
  ExpandedLine,
  ExpandedLineFrameMessage,
  ExpandedOrigin,
  SourceLocation,
  SourceTab,
  WysiwygResponse,
} from "./protocol";

export type SourceTabAdapter = {
  open: (path: string) => Promise<{ path: string; content: string; fileRevision: string }>;
};

export function canonicalSourcePath(path: string): string {
  return path.replace(/\//g, "\\").replace(/\\+/g, "\\").toLowerCase();
}

export function sourceOffsetForLine(source: string, line: number): number | null {
  if (!Number.isInteger(line) || line < 1) return null;
  let current = 1;
  if (line === 1) return 0;
  for (let index = 0; index < source.length; index++) {
    if (source[index] !== "\r" && source[index] !== "\n") continue;
    if (source[index] === "\r" && source[index + 1] === "\n") index++;
    if (++current === line) return index + 1;
  }
  return null;
}

export class SourceTabStore {
  private tabs = new Map<string, SourceTab>();
  private activeId: string | null = null;

  getTabs(): readonly SourceTab[] {
    return [...this.tabs.values()];
  }

  getActive(): SourceTab | null {
    return this.activeId ? this.tabs.get(this.activeId) ?? null : null;
  }

  openRoot(source: string, path: string | null, title: string, fileRevision: string | null = null): SourceTab {
    const id = path ? `source:${canonicalSourcePath(path)}` : "source:root";
    const existing = this.tabs.get(id);
    if (existing) {
      existing.title = title;
      existing.fileRevision = fileRevision;
      this.activeId = id;
      return existing;
    }
    const tab: SourceTab = {
      id,
      path,
      title,
      source,
      savedSource: source,
      fileRevision,
      selection: { start: 0, end: 0 },
    };
    this.tabs.set(id, tab);
    this.activeId = id;
    return tab;
  }

  openLoaded(opened: { path: string; content: string; fileRevision: string }): SourceTab {
    const id = `source:${canonicalSourcePath(opened.path)}`;
    const existing = this.tabs.get(id);
    if (existing) {
      existing.selection = { start: 0, end: 0 };
      this.activeId = id;
      return existing;
    }
    const title = opened.path.split(/[\\/]/).pop() || opened.path;
    const tab: SourceTab = {
      id,
      path: opened.path,
      title,
      source: opened.content,
      savedSource: opened.content,
      fileRevision: opened.fileRevision,
      selection: { start: 0, end: 0 },
    };
    this.tabs.set(id, tab);
    this.activeId = id;
    return tab;
  }

  activate(id: string): SourceTab | null {
    if (!this.tabs.has(id)) return null;
    this.activeId = id;
    return this.tabs.get(id) ?? null;
  }

  updateSource(id: string, source: string, selection?: SourceTab["selection"]): SourceTab | null {
    const tab = this.tabs.get(id);
    if (!tab) return null;
    tab.source = source;
    if (selection) tab.selection = selection;
    return tab;
  }

  setSelection(id: string, line: number, column = 1): SourceTab | null {
    const tab = this.tabs.get(id);
    if (!tab) return null;
    const start = sourceOffsetForLine(tab.source, line);
    if (start === null) return null;
    const end = Math.min(tab.source.length, start + Math.max(0, column - 1));
    tab.selection = { start, end };
    return tab;
  }

  markSaved(id: string, source: string, fileRevision: string): SourceTab | null {
    const tab = this.tabs.get(id);
    if (!tab) return null;
    tab.savedSource = source;
    tab.fileRevision = fileRevision;
    return tab;
  }

  reload(id: string, source: string, fileRevision: string): SourceTab | null {
    const tab = this.tabs.get(id);
    if (!tab) return null;
    tab.source = source;
    return this.markSaved(id, source, fileRevision);
  }

  setRevision(id: string, fileRevision: string): SourceTab | null {
    const tab = this.tabs.get(id);
    if (!tab) return null;
    tab.fileRevision = fileRevision;
    return tab;
  }

  close(id: string): boolean {
    if (!this.tabs.has(id)) return false;
    if (this.activeId === id) {
      const remaining = [...this.tabs.keys()].filter((candidate) => candidate !== id);
      this.activeId = remaining[0] ?? null;
    }
    return this.tabs.delete(id);
  }

  isDirty(id: string): boolean {
    const tab = this.tabs.get(id);
    return !!tab && tab.source !== tab.savedSource;
  }

  getByPath(path: string): SourceTab | null {
    const key = canonicalSourcePath(path);
    for (const tab of this.tabs.values()) {
      if (tab.path && canonicalSourcePath(tab.path) === key) return tab;
    }
    return null;
  }
}

export function resolveExpandedNavigation(
  response: WysiwygResponse | null,
  evaluationId: string,
  message: ExpandedLineFrameMessage,
): { line: ExpandedLine; location: SourceLocation } | null {
  if (!response
    || response.evaluationId !== evaluationId
    || response.completeness !== "complete"
    || !Number.isInteger(message.expandedLine)
    || message.expandedLine < 1) return null;
  const line = response.expandedLines.find((item) => item.number === message.expandedLine);
  if (!line) return null;

  let location: SourceLocation | null = null;
  if (message.action === "primary") location = line.origin.primary;
  else if (message.action === "callSite") location = line.origin.callSite;
  else if (message.action === "candidate"
    && Number.isInteger(message.candidateIndex)
    && message.candidateIndex! >= 0
    && message.candidateIndex! < line.origin.candidates.length) {
    location = line.origin.candidates[message.candidateIndex!];
  }
  if (!location || !Number.isInteger(location.line) || location.line < 1) return null;
  return { line, location };
}

export function canInlineEdit(
  activeTab: SourceTab | null,
  rootPath: string | null,
  origin: ExpandedOrigin,
): boolean {
  if (!activeTab || origin.kind !== "source" || !origin.primary) return false;
  const originPath = origin.primary.file;
  if (originPath === null) return activeTab.path === null || rootPath === null
    ? activeTab.path === null
    : canonicalSourcePath(activeTab.path) === canonicalSourcePath(rootPath);
  return activeTab.path !== null && canonicalSourcePath(activeTab.path) === canonicalSourcePath(originPath);
}

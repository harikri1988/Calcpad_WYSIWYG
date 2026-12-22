export interface EditorHandoff {
  destination: 'standard' | 'wysiwyg';
  source: string;
  filePath: string | null;
  title: string;
  dirty: boolean;
}

const key = 'calcpad.editor-handoff';

export function writeEditorHandoff(handoff: EditorHandoff): void {
  sessionStorage.setItem(key, JSON.stringify(handoff));
}

export function takeEditorHandoff(destination: EditorHandoff['destination']): EditorHandoff | undefined {
  const raw = sessionStorage.getItem(key);
  if (raw === null) return undefined;
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object'
    || !('destination' in value) || (value.destination !== 'standard' && value.destination !== 'wysiwyg')
    || !('source' in value) || typeof value.source !== 'string'
    || !('filePath' in value) || (value.filePath !== null && typeof value.filePath !== 'string')
    || !('title' in value) || typeof value.title !== 'string'
    || !('dirty' in value) || typeof value.dirty !== 'boolean') {
    throw new Error('Invalid editor handoff.');
  }
  if (value.destination !== destination) return undefined;
  sessionStorage.removeItem(key);
  return {
    destination: value.destination,
    source: value.source,
    filePath: value.filePath,
    title: value.title,
    dirty: value.dirty,
  };
}

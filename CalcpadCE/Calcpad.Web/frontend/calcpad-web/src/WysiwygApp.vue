<template>
  <div class="app">
    <header>
      <strong>Calcpad WYSIWYG</strong>
      <span class="toolbar" role="toolbar" aria-label="File">
        <button type="button" class="icon-button" title="New" aria-label="New .cpd" @click="newFile"><ToolIcon name="new" /></button>
        <button type="button" class="icon-button" title="Open…" aria-label="Open .cpd" :disabled="opening" @click="openFile"><ToolIcon name="open" /></button>
        <button type="button" class="icon-button" title="Save (Ctrl+S)" aria-label="Save .cpd" @click="saveFile"><ToolIcon name="save" /></button>
        <button type="button" class="icon-button" title="Save As… (Ctrl+Shift+S)" aria-label="Save As .cpd" @click="saveFileAs"><ToolIcon name="saveAs" /></button>
        <button type="button" class="icon-button" title="Download a copy" aria-label="Download .cpd" @click="downloadFile"><ToolIcon name="download" /></button>
        <button type="button" class="icon-button" title="Export to PDF" aria-label="Export to PDF" :disabled="exportingPdf" @click="exportPdf"><ToolIcon name="pdf" /></button>
      </span>
      <span class="toolbar" role="toolbar" aria-label="Insert">
        <button type="button" class="icon-button" title="Insert image…" aria-label="Insert image" @mousedown.prevent @click="insertImage"><ToolIcon name="image" /></button>
        <span class="popover-anchor">
          <button type="button" class="icon-button" title="Insert table…" aria-label="Insert table" :aria-expanded="tableDialog" @mousedown.prevent @click="tableDialog = !tableDialog"><ToolIcon name="table" /></button>
          <form v-if="tableDialog" class="popover" aria-label="Insert table" @submit.prevent="insertTable" @keydown.esc="tableDialog = false">
            <label>Rows <input v-model.number="tableRows" type="number" min="1" max="50" autofocus></label>
            <label>Columns <input v-model.number="tableColumns" type="number" min="1" max="20"></label>
            <button type="submit">Insert</button>
          </form>
        </span>
      </span>
      <span class="toolbar" role="toolbar" aria-label="Headings">
        <button
          v-for="level in 5"
          :key="level"
          type="button"
          :title="`Heading ${level} (Ctrl+${level})`"
          :aria-label="`Heading ${level}`"
          @mousedown.prevent
          @click="insertHeading(level)"
        >H{{ level }}</button>
      </span>
      <label>Display mode
        <select :value="displayMode" @change="changeDisplayMode">
          <option value="source-all">Full code</option>
          <option value="focused-rendered">Working</option>
          <option value="default">Default</option>
          <option value="report">Report</option>
        </select>
      </label>
      <label v-if="showCode"><input v-model="unwrappedCode" type="checkbox"> Unwrapped code</label>
      <label>Equation style
        <select v-model="equationStyle">
          <option value="worksheet">Worksheet</option>
          <option value="classic">Classic Calcpad</option>
        </select>
      </label>
      <label title="Insert a contents page (headings to level 3) with estimated page numbers"><input v-model="autoContents" type="checkbox"> Auto contents</label>
      <label v-if="displayMode === 'report'"><input v-model="reportPageView" type="checkbox" @change="updateReport"> Page view</label>
      <span class="filename">{{ filename }}<span v-if="dirty" title="Unsaved changes"> ●</span></span>
      <span class="spacer"></span>
      <span class="toolbar" role="toolbar" aria-label="View and help">
        <button type="button" class="icon-button" title="Toggle left pane" aria-label="Toggle left pane" :aria-pressed="leftOpen" @click="togglePane('left')"><ToolIcon name="paneLeft" /></button>
        <button type="button" class="icon-button" title="Toggle right pane" aria-label="Toggle right pane" :aria-pressed="rightOpen" @click="togglePane('right')"><ToolIcon name="paneRight" /></button>
        <span class="popover-anchor">
          <button type="button" class="icon-button" title="Keyboard shortcuts" aria-label="Keyboard shortcuts" :aria-expanded="shortcutsOpen" @click="shortcutsOpen = !shortcutsOpen"><ToolIcon name="keyboard" /></button>
          <div v-if="shortcutsOpen" class="popover shortcuts" role="dialog" aria-label="Keyboard shortcuts" @keydown.esc="shortcutsOpen = false">
            <table>
              <tr v-for="[keys, action] in shortcuts" :key="keys"><th scope="row">{{ keys }}</th><td>{{ action }}</td></tr>
            </table>
          </div>
        </span>
        <a class="icon-button" :href="docsUrl" target="_blank" rel="noopener" title="Open the Calcpad documentation" aria-label="Help"><ToolIcon name="help" /></a>
      </span>
      <a href="/" @click.prevent="openStandardEditor">Standard editor</a>
    </header>
    <p class="notice">Experimental view. Remote images are blocked in the isolated preview.</p>
    <p v-if="switchError" class="error" role="alert">{{ switchError }}</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-else-if="state.evaluating" class="status" role="status">{{ awaitingCommit ? 'Editing; calculation paused' : 'Calculating…' }}</p>
    <p v-else class="status" role="status">Ready</p>
    <p v-if="showCode && highlightError" class="error" role="alert">{{ highlightError }}</p>
    <div class="body">
      <aside v-if="leftOpen" class="side" aria-label="Document pane">
        <div class="pane-head">
          <span>Document</span>
          <button type="button" class="icon-button" title="Collapse left pane" aria-label="Collapse left pane" @click="togglePane('left')"><ToolIcon name="close" /></button>
        </div>
        <nav aria-label="Document outline">
          <h2>Outline</h2>
          <p v-if="!outline.length" class="empty">No headings (levels 1–5).</p>
          <ul v-else>
            <li v-for="(item, index) in outline" :key="index">
              <button type="button" :style="{ paddingLeft: `${(item.level - 1) * 14 + 6}px` }" :title="item.text" @click="goToHeading(index)">{{ item.text }}</button>
            </li>
          </ul>
        </nav>
        <section aria-label="Variables">
          <h2>Variables</h2>
          <p v-if="!variables.length" class="empty">No variables defined.</p>
          <ul v-else>
            <li v-for="item in variables" :key="`${item.file ?? ''}:${item.name}`">
              <button type="button" :disabled="item.line === undefined" :title="item.file ? `${item.name} (${item.file})` : `${item.name} = ${item.expression}`" @click="goToLine(item.line!)">
                <strong>{{ item.name }}</strong>
                <code v-if="item.expression">= {{ item.expression }}</code>
              </button>
            </li>
          </ul>
        </section>
      </aside>
      <button v-else type="button" class="rail" title="Expand left pane" aria-label="Expand left pane" @click="togglePane('left')">Outline · Variables</button>
      <div v-show="showCode" class="source-view" :class="{ 'source-wrapped': !unwrappedCode }">
        <div ref="sourceGutter" class="source-gutter" aria-hidden="true">
          <div v-for="(_, index) in state.lines" :key="index" :style="!unwrappedCode && lineHeights[index] ? { height: `${lineHeights[index]}px` } : undefined">{{ index + 1 }}</div>
        </div>
        <div class="source-editor-stack">
          <div v-if="!unwrappedCode" ref="sourceMirror" class="source-mirror" aria-hidden="true" :style="{ width: `${sourceWidth}px` }"><div v-for="(line, index) in state.lines" :key="index">{{ line.text || ' ' }}</div></div>
          <pre ref="sourceHighlight" class="source-highlight" aria-hidden="true" :style="!unwrappedCode ? { width: `${sourceWidth}px` } : undefined" v-html="highlightedSource"></pre>
          <textarea
            ref="sourceEditor"
            class="source-editor"
            aria-label="Worksheet source"
            spellcheck="false"
            :wrap="unwrappedCode ? 'off' : 'soft'"
            :value="textareaText(state.source)"
            @input="editAll"
            @scroll="syncSourceScroll"
            @select="rememberSelection"
            @blur="commitAll"
          ></textarea>
        </div>
      </div>
      <iframe
        v-show="displayMode === 'focused-rendered' || displayMode === 'default' || showCode"
        ref="frame"
        :class="{ 'split-preview': showCode }"
        title="Rendered worksheet"
        sandbox="allow-scripts"
        :srcdoc="frameHtml"
        @load="sendFrame"
      ></iframe>
      <iframe v-if="displayMode === 'report' && reportHtml" :key="reportPageView ? 'pages' : 'html'" title="Worksheet report" :sandbox="reportPageView ? 'allow-scripts' : ''" :srcdoc="reportHtml"></iframe>
      <div v-else-if="displayMode === 'report'" class="report-placeholder"></div>
      <aside v-if="rightOpen" class="side right" aria-label="Files pane">
        <div class="pane-head">
          <span>Files</span>
          <button type="button" class="icon-button" title="Collapse right pane" aria-label="Collapse right pane" @click="togglePane('right')"><ToolIcon name="close" /></button>
        </div>
        <FileBrowser :current="currentFile" :folder="folderOf(currentFile)" @open="openPath" />
      </aside>
      <button v-else type="button" class="rail" title="Expand right pane" aria-label="Expand right pane" @click="togglePane('right')">Files</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import DOMPurify from 'dompurify';
import { prepareWorksheetControls } from './worksheet-controls';
import FileBrowser from './FileBrowser.vue';
import ToolIcon from './ToolIcon.vue';
import { takeEditorHandoff, writeEditorHandoff } from './editor-handoff';
import { autoContentsOptions, estimateTocPages, populateWorksheetToc, worksheetTocOptions } from './worksheet-toc';
import { pdfViewerHtml } from 'calcpad-frontend/services/pdf-viewer';
import frameTemplate from './wysiwyg-frame.html?raw';
import engineTemplate from '../../../backend/template.html?raw';
import classicEquationsCss from './classic-equations.css?raw';
import { FocusedEditorController } from '@wysiwyg/focused-editor';
import { controlBlocks } from '@wysiwyg/control-blocks';
import { cellSources, tableBlocks } from '@wysiwyg/table-blocks';
import { runTextCommand, type TextCommand } from '@wysiwyg/text-commands';
import { relativePath, snippetCompletions, STOP, type CompletionItem, type SnippetInfo } from '@wysiwyg/completions';
import { PresentationController } from '@wysiwyg/presentation';
import { applyTextareaEdit, highlightSourceHtml, matchLineEndings, sourceOffset, textareaOffset, textareaText, type HighlightToken } from '@wysiwyg/source-textarea';
import { WorksheetController, type WorksheetState } from '@wysiwyg/worksheet';
import type { DisplayMode, EvaluationClient, RenderBlock, RenderContainer } from '@wysiwyg/protocol';

const frame = ref<HTMLIFrameElement>();
const sourceEditor = ref<HTMLTextAreaElement>();
const sourceGutter = ref<HTMLElement>();
const sourceHighlight = ref<HTMLElement>();
const sourceMirror = ref<HTMLElement>();
const sourceWidth = ref(0);
const lineHeights = ref<number[]>([]);
const highlightedSource = ref('');
const highlightError = ref('');
const error = ref('');
const switchError = ref('');
const opening = ref(false);
const filename = ref('Untitled.cpd');
const presentation = new PresentationController();
const displayMode = ref<DisplayMode>(presentation.snapshot().mode);
type EquationStyle = 'worksheet' | 'classic';
const equationStyleKey = 'calcpad.wysiwyg.equation-style';
const equationStyle = ref<EquationStyle>(localStorage.getItem(equationStyleKey) === 'classic' ? 'classic' : 'worksheet');
const autoContentsKey = 'calcpad.wysiwyg.auto-contents';
const autoContents = ref(localStorage.getItem(autoContentsKey) === 'true');
const showCode = computed(() => displayMode.value === 'source-all');
const unwrappedCode = ref(true);
const reportHtml = ref('');
const reportPageView = ref(false);
const exportingPdf = ref(false);
let reportRequest = 0;
let reportSource: string | undefined;
let reportPath: string | undefined;
const awaitingCommit = ref(false);
interface OutlineItem { level: number; text: string; lineId: string }
interface VariableItem { name: string; expression: string; line?: number; file?: string }
const outline = ref<OutlineItem[]>([]);
const variables = ref<VariableItem[]>([]);
let snippetItems: CompletionItem[] = [];
let definedCompletions: CompletionItem[] = [];
let variablesVersion = -1;
let variablesAbort: AbortController | undefined;
let editing = true;
let frameReady = false;
let frameUpdateQueued = false;
let lineEdit: { session: string; start: number; end: number } | undefined;
let lastEditAck: { session: string; sequence: number } | undefined;
const handoff = takeEditorHandoff('wysiwyg');
const currentFile = ref<string | undefined>(handoff?.filePath ?? undefined);
let lastBlocks: readonly RenderBlock[] = [];
let lastStyles: string[] = [];
let evaluatedLines = new Map<string, string>();
let evaluatedStyles: { version: number; css: string[] } | undefined;
let worksheet: WorksheetController;

const templateCss = /<style>([\s\S]*?)<\/style>/i.exec(engineTemplate)?.[1];
if (!templateCss) throw new Error('Calcpad preview styles are missing.');
const frameHtml = frameTemplate.replace('/* CALCPAD_RENDER_CSS */', templateCss);

DOMPurify.addHook('uponSanitizeAttribute', (_node, data) => {
  const name = data.attrName.toLowerCase();
  if (name === 'src' && !/^data:image\/(?:png|jpeg|gif|webp|svg\+xml)(?:;|,)/i.test(data.attrValue))
    data.keepAttr = false;
  if ((name === 'href' || name === 'xlink:href') && !/^#[\w:.-]+$/.test(data.attrValue))
    data.keepAttr = false;
});

function anchorSvg(html: string): string {
  let sourceLine: string | undefined;
  // Macro output may put its last anchor inside an HTML comment before an unanchored SVG.
  return html.replace(/<!--[\s\S]*?(?:-->|--!>)|<(?:[^>"']|"[^"]*"|'[^']*')*>/g, token => {
    const anchors = [...token.matchAll(/\bdata-source-line\s*=\s*"(\d+)"/gi)];
    if (anchors.length) sourceLine = anchors[anchors.length - 1][1];
    if (/^<svg\b/i.test(token) && anchors.length === 0 && sourceLine)
      return token.replace(/^<svg\b/i, `$& data-source-line="${sourceLine}"`);
    return token;
  });
}

const client: EvaluationClient = {
  async evaluate(source, version, signal) {
    const lines = worksheet.snapshot().lines;
    if (!source.trim()) {
      evaluatedStyles = { version, css: [] };
      error.value = '';
      return { documentVersion: version, blocks: [], diagnostics: [] };
    }
    try {
      const base = import.meta.env.VITE_SERVER_URL || window.location.origin;
      const response = await fetch(`${base}/api/calcpad/convert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: source, sourceFilePath: currentFile.value, includeLineAnchors: true, inlineLocalImages: true }),
        signal,
      });
      if (!response.ok) throw new Error(await response.text() || `Calcpad server returned ${response.status}.`);
      const html = await response.text();
      const tocOptions = worksheetTocOptions(html);
      const clean = DOMPurify.sanitize(anchorSvg(html), {
        WHOLE_DOCUMENT: true,
        USE_PROFILES: { html: true, svg: true, svgFilters: true },
        ADD_TAGS: ['a1', 'a2', 'a3', 'a4'],
        FORBID_TAGS: ['script', 'link', 'iframe', 'form', 'button', 'object', 'embed', 'foreignObject'],
        FORBID_ATTR: ['srcset', 'action', 'formaction'],
      });
      const document = new DOMParser().parseFromString(clean, 'text/html');
      prepareWorksheetControls(document);
      populateWorksheetToc(document, tocOptions ?? (autoContents.value ? autoContentsOptions : undefined));
      if (autoContents.value) await estimateTocPages(document);
      const blocks: RenderBlock[] = [];
      const tables = new Map(tableBlocks(lines).map(table => [table.start + 1, table.end + 1]));
      // Each <style> stays a separate sheet: an unbalanced rule in one must not swallow the next.
      const css = [...document.body.querySelectorAll('style')].map(style => style.textContent ?? '');
      // Raw HTML can contain text or elements before the first engine source anchor.
      let owner: string | undefined = lines[0]?.id;
      const containers = new WeakMap<Element, RenderContainer>();
      function containerFor(element: Element): RenderContainer {
        let container = containers.get(element);
        if (!container) {
          container = {
            id: String(containersCreated++),
            name: element.localName,
            namespace: element.namespaceURI ?? 'http://www.w3.org/1999/xhtml',
            attributes: [...element.attributes].map(attribute => ({
              name: attribute.name, namespace: attribute.namespaceURI, value: attribute.value,
            })),
          };
          containers.set(element, container);
        }
        return container;
      }
      let containersCreated = 0;
      function collectChildren(element: Element, ancestors: readonly RenderContainer[]) {
        for (const child of element.childNodes) {
          if (child instanceof Element) {
            collect(child, ancestors);
          } else if (child.nodeType === Node.TEXT_NODE && owner && child.nodeValue) {
            const escaped = document.createElement('span');
            escaped.textContent = child.nodeValue;
            blocks.push({ lineId: owner, html: escaped.innerHTML, text: child.nodeValue, containers: ancestors, status: 'ok' });
          }
        }
      }
      function collect(element: Element, ancestors: readonly RenderContainer[] = []) {
        if (element.tagName.toLowerCase() === 'style') return;
        if (element.hasAttribute('data-source-line')) {
          const number = Number(element.getAttribute('data-source-line'));
          const line = Number.isInteger(number) ? lines[number - 1] : undefined;
          if (!line) return;
          const tableEnd = tables.get(number) ?? number;
          if (element.matches('select') || (element.matches('p') && element.querySelector('select, input'))) {
            const anchors = [...element.querySelectorAll('[data-source-line]')]
              .map(child => Number(child.getAttribute('data-source-line')));
            if (anchors.every(childLine => Number.isInteger(childLine) && childLine >= number && childLine <= lines.length)) {
              let end = Math.max(number, ...anchors);
              const open: string[] = [];
              const tags = /<(\/?)(p|select)\b[^>]*>/gi;
              for (const match of lines.slice(number - 1, end).map(item => item.text).join('\n').matchAll(tags)) {
                const tag = match[2].toLowerCase();
                if (!match[1]) open.push(tag);
                else if (open.at(-1) === tag) open.pop();
              }
              while (end < lines.length && /^\s*'\s*(?:<\/(?:p|select)\s*>\s*)+$/i.test(lines[end].text)) {
                const pending = [...open];
                for (const match of lines[end].text.matchAll(tags)) {
                  if (pending.at(-1) !== match[2].toLowerCase()) break;
                  pending.pop();
                }
                const count = [...lines[end].text.matchAll(tags)].length;
                if (open.length - pending.length !== count) break;
                open.splice(0, open.length, ...pending);
                end++;
              }
              owner = line.id;
              blocks.push({ lineId: owner, html: element.outerHTML, containers: ancestors, status: 'ok',
                sourceSpan: { start: line.start, end: lines[end - 1].end } });
              return;
            }
          }
          if ([...element.querySelectorAll('[data-source-line]')].some(child => {
            const childLine = Number(child.getAttribute('data-source-line'));
            return childLine < number || childLine > tableEnd;
          })) {
            owner = line.id;
            const path = [...ancestors, containerFor(element)];
            collectChildren(element, path);
            return;
          }
          owner = line.id;
          blocks.push({ lineId: owner, html: element.outerHTML, containers: ancestors, status: element.classList.contains('err') ? 'error' : 'ok' });
        } else if (element.querySelector('[data-source-line]')) {
          const anchors = [...element.querySelectorAll('[data-source-line]')];
          const number = Number(anchors[0].getAttribute('data-source-line'));
          const line = Number.isInteger(number) ? lines[number - 1] : undefined;
          if (line && anchors.every(anchor => Number(anchor.getAttribute('data-source-line')) === number)) {
            owner = line.id;
            blocks.push({ lineId: owner, html: element.outerHTML, containers: ancestors,
              status: element.querySelector('.err') ? 'error' : 'ok' });
          } else {
            const path = [...ancestors, containerFor(element)];
            collectChildren(element, path);
          }
        } else if (owner && (element.textContent?.trim() || element.matches('svg, img, table, hr, br') ||
          element.querySelector('svg, img, table, hr'))) {
          blocks.push({ lineId: owner, html: element.outerHTML, containers: ancestors, status: 'ok' });
        }
      }
      collectChildren(document.body, []);
      const errorHeader = response.headers.get('X-Calcpad-Errors');
      if (errorHeader) {
        const diagnostics: Array<{ sourceLine: number; message: string; severity: string }> = JSON.parse(decodeURIComponent(errorHeader));
        for (const diagnostic of diagnostics) {
          if (diagnostic.severity !== 'Error') continue;
          const line = lines[diagnostic.sourceLine - 1];
          if (!line || blocks.some(block => block.lineId === line.id && block.status === 'error')) continue;
          const element = document.createElement('p');
          element.className = 'err';
          element.textContent = diagnostic.message;
          blocks.push({ lineId: line.id, html: element.outerHTML, status: 'error' });
        }
      }
      if (!signal.aborted && worksheet.snapshot().documentVersion === version) {
        evaluatedStyles = { version, css };
        error.value = '';
      }
      return { documentVersion: version, blocks, diagnostics: [] };
    } catch (cause) {
      if (!signal.aborted && worksheet.snapshot().documentVersion === version) {
        error.value = `Unable to calculate: ${cause instanceof Error ? cause.message : String(cause)}`;
      }
      throw cause;
    }
  },
};

worksheet = new WorksheetController(handoff?.source ?? "'Open a .cpd file to begin.", client);
const editor = new FocusedEditorController({ worksheet, presentation, evaluateOnCommit: true });
const state = shallowRef<Readonly<WorksheetState>>(worksheet.snapshot());
if (handoff) filename.value = handoff.title;
const savedSource = ref<string | undefined>(handoff?.dirty ? undefined : state.value.source);
const dirty = computed(() => state.value.source !== savedSource.value);
editor.activate(state.value.lines[0].id);

function frameRows() {
  const current = state.value;
  const blocks = current.result?.blocks ?? lastBlocks;
  const ranges = controlBlocks(current.lines);
  const htmlRanges = new Set<number>();
  for (const block of blocks) {
    if (!block.sourceSpan) continue;
    const start = current.lines.findIndex(line => line.id === block.lineId);
    const end = current.lines.findIndex(line => line.end === block.sourceSpan!.end);
    if (start < 0 || end <= start || ranges.some(range => range.start <= end && range.end >= start)) continue;
    ranges.push({ start, end });
    htmlRanges.add(start);
  }
  const tables = new Set<number>();
  for (const table of tableBlocks(current.lines)) {
    if (ranges.some(range => range.start <= table.end && range.end >= table.start)) continue;
    ranges.push(table);
    tables.add(table.start);
  }
  ranges.sort((a, b) => a.start - b.start);
  if (lineEdit) {
    const start = current.lines.findIndex(line => line.start === lineEdit!.start);
    const end = current.lines.findIndex(line => line.end === lineEdit!.end);
    if (start >= 0 && end >= start) {
      for (let i = ranges.length - 1; i >= 0; i--) {
        if (ranges[i].start <= end && ranges[i].end >= start) ranges.splice(i, 1);
      }
      ranges.push({ start, end });
    }
  }
  const byStart = new Map(ranges.map(range => [range.start, range.end]));
  const rows: Array<{ id: string; text: string; html: string; parts: Array<{ html: string; text?: string; containers: readonly RenderContainer[]; order: number; lineNumber: number }>;
    start: number; end: number; lineNumber: number; control: boolean; table: boolean;
    evaluated: boolean; rawText: boolean; htmlDirective: boolean;
    cells?: Record<number, string[]>; hiddenLines?: Array<{ number: number; text: string }> }> = [];
  let insideHtml = false;
  const rawHtmlLines = current.lines.map(line => {
    const directive = /^\s*#(?:html|end\s+html)\b/i.test(line.text);
    if (/^\s*#end\s+html\b/i.test(line.text)) insideHtml = false;
    const text = insideHtml && !!line.text.trim() && !/^\s*</.test(line.text);
    if (/^\s*#html\b/i.test(line.text)) insideHtml = true;
    return { text, directive };
  });
  const rowByLine = new Map<string, number>();
  const lineNumbers = new Map(current.lines.map((line, index) => [line.id, index + 1]));
  const controlDirectives = new Set<string>();
  for (let i = 0; i < current.lines.length; i++) {
    const endIndex = byStart.get(i) ?? i;
    const first = current.lines[i];
    const last = current.lines[endIndex];
    const table = tables.has(i) && endIndex > i;
    const control = !table && (endIndex !== i || byStart.has(i));
    let cells: Record<number, string[]> | undefined;
    for (const line of current.lines.slice(i, endIndex + 1)) {
      rowByLine.set(line.id, rows.length);
      if (control && /^\s*#(?:if|else|end\s+if|for|while|repeat|loop)\b/i.test(line.text))
        controlDirectives.add(line.id);
      if (table) {
        const found = cellSources(line.text);
        if (found) (cells ??= {})[current.lines.indexOf(line) + 1] = found.map(cell => line.text.slice(cell.start, cell.end));
      }
    }
    rows.push({ id: first.id, text: textareaText(current.source.slice(first.start, last.end)),
      html: '', parts: [], start: first.start, end: last.end, lineNumber: i + 1, control, table, cells,
      rawText: endIndex === i && rawHtmlLines[i].text, htmlDirective: endIndex === i && rawHtmlLines[i].directive,
      evaluated: current.lines.slice(i, endIndex + 1).every(line => evaluatedLines.get(line.id) === line.text) });
    i = endIndex;
  }
  for (const [order, block] of blocks.entries()) {
    const index = rowByLine.get(block.lineId);
    if (index !== undefined && (!controlDirectives.has(block.lineId) || block.status === 'error')) {
      rows[index].html += block.html;
      rows[index].parts.push({ html: block.html, text: block.text, containers: block.containers ?? [], order,
        lineNumber: lineNumbers.get(block.lineId)! });
    }
  }
  const outputLines = new Set(blocks.filter(block => !controlDirectives.has(block.lineId) || block.status === 'error').map(block => block.lineId));
  current.lines.forEach((line, index) => {
    const rowIndex = rowByLine.get(line.id);
    const row = rowIndex === undefined ? undefined : rows[rowIndex];
    if (row?.control && !htmlRanges.has(row.lineNumber - 1) && row.html.trim() && line.text.trim() && !outputLines.has(line.id))
      (row.hiddenLines ??= []).push({ number: index + 1, text: line.text });
  });
  return rows;
}

function sendFrame() {
  if (!frameReady || !frame.value?.contentWindow) return;
  const current = state.value;
  const rows = frameRows();
  const selection = presentation.snapshot().selection;
  const activeId = presentation.snapshot().activeLineId;
  const activeIndex = Math.max(0, rows.findIndex(row => row.id === activeId ||
    (selection && selection.end >= row.start && selection.end <= row.end)));
  const active = rows[activeIndex];
  frame.value.contentWindow.postMessage({
    type: 'update',
    rows,
    activeIndex,
    editing: !showCode.value && editing,
    readOnly: showCode.value,
    caret: active && selection ? textareaOffset(current.source.slice(active.start, active.end), Math.max(0, selection.end - active.start)) : 0,
    anchor: active && selection ? textareaOffset(current.source.slice(active.start, active.end), Math.max(0, selection.start - active.start)) : 0,
    pending: current.evaluating && !awaitingCommit.value,
    collapseHidden: displayMode.value === 'default' || showCode.value,
    css: equationStyle.value === 'classic' ? [...lastStyles, classicEquationsCss] : lastStyles,
    ackSession: lastEditAck?.session,
    ackSequence: lastEditAck?.sequence,
  }, '*');
}

function buildOutline(blocks: readonly RenderBlock[]): OutlineItem[] {
  const items: OutlineItem[] = [];
  for (const block of blocks) {
    if (!/<h[1-5]\b/i.test(block.html)) continue;
    const parsed = new DOMParser().parseFromString(block.html, 'text/html');
    for (const heading of parsed.body.querySelectorAll('h1, h2, h3, h4, h5')) {
      const text = (heading.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (text) items.push({ level: Number(heading.tagName[1]), text, lineId: block.lineId });
    }
  }
  return items;
}

function sendCompletions() {
  if (!frameReady || !frame.value?.contentWindow) return;
  frame.value.contentWindow.postMessage({ type: 'completions', items: [...definedCompletions, ...snippetItems] }, '*');
}

async function loadSnippets() {
  try {
    const base = import.meta.env.VITE_SERVER_URL || window.location.origin;
    const response = await fetch(`${base}/api/calcpad/snippets`);
    if (!response.ok) return;
    const data: { snippets?: SnippetInfo[] } = await response.json();
    snippetItems = snippetCompletions(data.snippets ?? []);
    sendCompletions();
  } catch {
    // Completion is optional; the editor works without it.
  }
}
void loadSnippets();

async function loadVariables(source: string) {
  variablesAbort?.abort();
  if (!source.trim()) {
    variables.value = [];
    definedCompletions = [];
    sendCompletions();
    return;
  }
  const controller = variablesAbort = new AbortController();
  try {
    const base = import.meta.env.VITE_SERVER_URL || window.location.origin;
    const response = await fetch(`${base}/api/calcpad/definitions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: source, sourceFilePath: currentFile.value }),
      signal: controller.signal,
    });
    if (!response.ok) return;
    const data: {
      variables?: Array<{ name: string; expression?: string; lineNumber: number; source?: string; sourceFile?: string }>;
      functions?: Array<{ name: string; parameters?: string[] }>;
      macros?: Array<{ name: string; parameters?: string[] }>;
    } = await response.json();
    variables.value = (data.variables ?? []).map(item => {
      const local = (item.source ?? 'local') === 'local';
      return {
        name: item.name,
        expression: item.expression ?? '',
        line: local ? item.lineNumber + 1 : undefined,
        file: local ? undefined : item.sourceFile?.split(/[\\/]/).pop() || 'include',
      };
    }).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    definedCompletions = [
      ...variables.value.map(item => ({ label: item.name, insert: item.name, detail: 'variable', line: item.line, user: true })),
      ...(data.functions ?? []).map(item => ({
        label: item.name,
        insert: `${item.name}(${STOP})`,
        display: `${item.name}(${(item.parameters ?? []).join('; ')})`,
        detail: 'function',
        user: true,
      })),
      ...(data.macros ?? []).map(item => ({
        label: item.name,
        insert: item.parameters?.length ? `${item.name}(${STOP})` : item.name,
        display: item.parameters?.length ? `${item.name}(${item.parameters.join('; ')})` : item.name,
        detail: 'macro',
        user: true,
      })),
    ];
    sendCompletions();
  } catch {
    // Variables are informational; a failed or superseded request keeps the previous list.
  }
}

const unsubscribe = worksheet.subscribe(value => {
  state.value = value;
  if (value.result) {
    lastBlocks = value.result.blocks;
    evaluatedLines = new Map(value.lines.map(line => [line.id, line.text]));
    outline.value = buildOutline(value.result.blocks);
    if (variablesVersion !== value.documentVersion) {
      variablesVersion = value.documentVersion;
      void loadVariables(value.source);
    }
    if (evaluatedStyles?.version === value.documentVersion) lastStyles = evaluatedStyles.css;
  }
  if (!frameUpdateQueued) {
    frameUpdateQueued = true;
    queueMicrotask(() => {
      frameUpdateQueued = false;
      sendFrame();
    });
  }
});

function message(event: MessageEvent) {
  if (event.source !== frame.value?.contentWindow || !event.data || typeof event.data.type !== 'string') return;
  const data = event.data;
  if (data.type === 'ready') {
    frameReady = true;
    sendFrame();
    sendCompletions();
  } else if (showCode.value && !['save', 'heading'].includes(data.type)) {
    return;
  } else if (data.type === 'activate' && typeof data.id === 'string') {
    if (editing) editor.commit();
    awaitingCommit.value = false;
    editing = true;
    lineEdit = undefined;
    editor.activate(data.id);
    sendFrame();
  } else if (data.type === 'commit') {
    editor.commit();
    awaitingCommit.value = false;
    editing = false;
    lineEdit = undefined;
    sendFrame();
  } else if (data.type === 'cell' && Number.isInteger(data.line) && Number.isInteger(data.index) && typeof data.text === 'string') {
    const line = state.value.lines[data.line - 1];
    const cell = line && cellSources(line.text)?.[data.index];
    if (!line || !cell) return;
    if (editing) editor.commit();
    const text = data.text.replace(/[\r\n]+/g, ' ');
    const source = state.value.source.slice(0, line.start + cell.start) + text + state.value.source.slice(line.start + cell.end);
    awaitingCommit.value = false;
    editing = false;
    lineEdit = undefined;
    editor.applyEditorSource(source, { start: line.start, end: line.start });
    editor.commit();
    sendFrame();
  } else if (data.type === 'heading' && Number.isInteger(data.level)) {
    insertHeading(data.level);
  } else if (data.type === 'save') {
    void (data.as === true ? saveFileAs() : saveFile());
  } else if (data.type === 'move' && (data.delta === -1 || data.delta === 1)) {
    const rows = frameRows();
    const selection = presentation.snapshot().selection;
    const index = rows.findIndex(row => selection && selection.end >= row.start && selection.end <= row.end);
    const next = rows[index + data.delta];
    if (next) {
      editor.commit();
      awaitingCommit.value = false;
      lineEdit = undefined;
      editor.activate(next.id, data.delta < 0 ? next.end : next.start);
      sendFrame();
    } else if (data.append === true && index >= 0 && rows[index].text.trim()) {
      // Enter on the last line starts a new line.
      const eol = state.value.source.includes('\r\n') ? '\r\n' : '\n';
      const source = state.value.source.slice(0, rows[index].end) + eol + state.value.source.slice(rows[index].end);
      const caret = rows[index].end + eol.length;
      awaitingCommit.value = false;
      lineEdit = undefined;
      editor.applyEditorSource(source, { start: caret, end: caret });
      editor.commit();
      const target = worksheet.snapshot().lines.find(item => caret >= item.start && caret <= item.end);
      if (target) editor.activate(target.id, caret);
      sendFrame();
    }
  } else if (data.type === 'selection' && typeof data.id === 'string' &&
    Number.isInteger(data.start) && Number.isInteger(data.end)) {
    const row = frameRows().find(item => item.id === data.id);
    if (row && data.start >= 0 && data.end >= data.start && data.end <= row.text.length) {
      const source = state.value.source.slice(row.start, row.end);
      presentation.setSelection({ start: row.start + sourceOffset(source, data.start), end: row.start + sourceOffset(source, data.end) });
    }
  } else if (data.type === 'edit' && typeof data.id === 'string' && typeof data.session === 'string' && typeof data.text === 'string' &&
    Number.isInteger(data.sequence) && data.sequence > 0 && Number.isInteger(data.start) && Number.isInteger(data.end)) {
    applyLineEdit(data.id, data.session, data.sequence, data.text, data.start, data.end);
  } else if (data.type === 'command' && ['greek', 'bold', 'italic'].includes(data.name) && typeof data.id === 'string' &&
    typeof data.session === 'string' && typeof data.text === 'string' && Number.isInteger(data.sequence) && data.sequence > 0 &&
    Number.isInteger(data.start) && Number.isInteger(data.end) && data.start >= 0 && data.end >= data.start && data.end <= data.text.length) {
    // An unchanged result is still applied so the frame's pending sequence is acknowledged.
    const result = runTextCommand(data.name, { text: data.text, start: data.start, end: data.end });
    applyLineEdit(data.id, data.session, data.sequence, result?.text ?? data.text, result?.start ?? data.start, result?.end ?? data.end);
  }
}

function applyLineEdit(id: string, session: string, sequence: number, frameText: string, start: number, end: number) {
  if (start < 0 || end < start || end > frameText.length) return;
  if (!lineEdit || lineEdit.session !== session) {
    const row = frameRows().find(item => item.id === id);
    if (!row) return;
    lineEdit = { session, start: row.start, end: row.end };
  }
  const text = matchLineEndings(frameText, state.value.source);
  const source = state.value.source.slice(0, lineEdit.start) + text + state.value.source.slice(lineEdit.end);
  lineEdit.end = lineEdit.start + text.length;
  lastEditAck = { session, sequence };
  awaitingCommit.value = true;
  editor.applyEditorSource(source, {
    start: lineEdit.start + sourceOffset(text, start),
    end: lineEdit.start + sourceOffset(text, end),
  });
  sendFrame();
}
window.addEventListener('message', message);
worksheet.evaluate();

// Row that owns a 1-based source line: the last row starting at or before it.
function rowForLine(rows: ReturnType<typeof frameRows>, line: number) {
  let found = rows[0];
  for (const row of rows) if (row.lineNumber <= line) found = row;
  return found;
}

function goToLine(line: number, nth?: number) {
  if (showCode.value) {
    const target = state.value.lines[line - 1];
    const area = sourceEditor.value;
    if (!target || !area) return;
    const offset = textareaOffset(state.value.source, target.start);
    area.focus();
    area.setSelectionRange(offset, offset);
    const lineHeight = parseFloat(getComputedStyle(area).lineHeight) || 20;
    const lineTop = unwrappedCode.value ? (line - 1) * lineHeight
      : lineHeights.value.slice(0, line - 1).reduce((sum, height) => sum + height, 0);
    area.scrollTop = Math.max(0, lineTop - 2 * lineHeight);
    return;
  }
  const row = rowForLine(frameRows(), line);
  if (row) frame.value?.contentWindow?.postMessage({ type: 'scrollTo', id: row.id, nth }, '*');
}

function goToHeading(index: number) {
  const item = outline.value[index];
  const lineIndex = state.value.lines.findIndex(line => line.id === item?.lineId);
  if (lineIndex < 0) return;
  if (showCode.value) {
    goToLine(lineIndex + 1);
    return;
  }
  const rows = frameRows();
  const row = rowForLine(rows, lineIndex + 1);
  const lineOf = (id: string) => state.value.lines.findIndex(line => line.id === id) + 1;
  const nth = outline.value.slice(0, index).filter(other => rowForLine(rows, lineOf(other.lineId)) === row).length;
  goToLine(lineIndex + 1, nth);
}

function insertHeading(level: number) {
  if (!Number.isInteger(level) || level < 1 || level > 6) return;
  const current = state.value;
  const selection = presentation.snapshot().selection;
  const line = (selection && current.lines.find(item => selection.end >= item.start && selection.end <= item.end)) ?? current.lines[0];
  const eol = current.source.includes('\r\n') ? '\r\n' : '\n';
  const open = `<h${level}>`;
  const close = `</h${level}>`;
  const existing = /^(\s*['"]\s*)<h[1-6](\s[^>]*)?>([\s\S]*?)<\/h[1-6]>\s*$/i.exec(line.text);
  const comment = /^(\s*)(['"])([^'"]*)$/.exec(line.text);
  let start = line.start;
  let end = line.end;
  let replacement: string;
  let caret: number;
  if (existing) {
    replacement = `${existing[1]}<h${level}${existing[2] ?? ''}>${existing[3]}${close}`;
    caret = start + replacement.length - close.length;
  } else if (!line.text.trim()) {
    replacement = `'${open}${close}`;
    caret = start + 1 + open.length;
  } else if (comment) {
    replacement = `${comment[1]}${comment[2]}${open}${comment[3].trim()}${close}`;
    caret = start + replacement.length - close.length;
  } else {
    start = end = line.end;
    replacement = `${eol}'${open}${close}`;
    caret = start + eol.length + 1 + open.length;
  }
  const source = current.source.slice(0, start) + replacement + current.source.slice(end);
  awaitingCommit.value = true;
  lineEdit = undefined;
  editor.applyEditorSource(source, { start: caret, end: caret });
  focusCaret(source, caret);
}

function focusCaret(source: string, caret: number) {
  const target = worksheet.snapshot().lines.find(item => caret >= item.start && caret <= item.end);
  if (target) editor.activate(target.id, caret);
  if (showCode.value) {
    void nextTick(() => {
      const offset = textareaOffset(source, caret);
      sourceEditor.value?.focus();
      sourceEditor.value?.setSelectionRange(offset, offset);
    });
  } else {
    editing = true;
    sendFrame();
  }
}

// Inserts whole lines below the current line (or in place of it when blank) and moves the caret to the line after them.
function insertBlock(lines: string[]) {
  const current = state.value;
  const selection = presentation.snapshot().selection;
  const index = Math.max(0, current.lines.findIndex(item => selection && selection.end >= item.start && selection.end <= item.end));
  const line = current.lines[index];
  const eol = current.source.includes('\r\n') ? '\r\n' : '\n';
  const block = lines.join(eol);
  const blank = !line.text.trim();
  const hasNext = index + 1 < current.lines.length;
  const start = blank ? line.start : line.end;
  let replacement = (blank ? '' : eol) + block;
  if (!hasNext) replacement += eol;
  const source = current.source.slice(0, start) + replacement + current.source.slice(line.end);
  const caret = start + replacement.length + (hasNext ? eol.length : 0);
  editor.commit();
  lineEdit = undefined;
  editor.applyEditorSource(source, { start: caret, end: caret });
  editor.commit();
  awaitingCommit.value = false;
  focusCaret(source, caret);
}

function textareaCommand(name: TextCommand) {
  const area = sourceEditor.value;
  if (!area) return;
  const result = runTextCommand(name, { text: area.value, start: area.selectionStart, end: area.selectionEnd });
  if (!result) return;
  area.value = result.text;
  area.setSelectionRange(result.start, result.end);
  editAll({ target: area } as unknown as Event);
}

const commandKeys: Record<string, TextCommand> = { g: 'greek', b: 'bold', i: 'italic' };

function headingShortcut(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 's') {
    event.preventDefault();
    if (showCode.value) rememberSelection();
    void (event.shiftKey ? saveFileAs() : saveFile());
    return;
  }
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
  const command = commandKeys[event.key.toLowerCase()];
  if (command) {
    if (showCode.value && document.activeElement === sourceEditor.value) {
      event.preventDefault();
      textareaCommand(command);
    }
    return;
  }
  if (!/^[1-6]$/.test(event.key)) return;
  event.preventDefault();
  if (showCode.value) rememberSelection();
  insertHeading(Number(event.key));
}
window.addEventListener('keydown', headingShortcut);

function editAll(event: Event) {
  const input = event.target as HTMLTextAreaElement;
  editing = true;
  lineEdit = undefined;
  awaitingCommit.value = true;
  const edit = applyTextareaEdit(state.value.source, input.value, { start: input.selectionStart, end: input.selectionEnd });
  editor.applyEditorSource(edit.source, edit.selection);
}

function rememberSelection() {
  if (!sourceEditor.value) return;
  presentation.setSelection({
    start: sourceOffset(state.value.source, sourceEditor.value.selectionStart),
    end: sourceOffset(state.value.source, sourceEditor.value.selectionEnd),
  });
}

function commitAll() {
  if (!showCode.value) return;
  editor.commit();
  awaitingCommit.value = false;
  editing = false;
}

function syncSourceScroll() {
  if (!sourceEditor.value) return;
  if (sourceGutter.value) sourceGutter.value.scrollTop = sourceEditor.value.scrollTop;
  if (sourceHighlight.value) {
    sourceHighlight.value.scrollTop = sourceEditor.value.scrollTop;
    sourceHighlight.value.scrollLeft = sourceEditor.value.scrollLeft;
  }
}

async function updateSourceLayout() {
  if (!showCode.value || !sourceEditor.value) return;
  if (unwrappedCode.value) {
    syncSourceScroll();
    return;
  }
  sourceWidth.value = sourceEditor.value.clientWidth;
  await nextTick();
  if (!showCode.value || unwrappedCode.value || !sourceMirror.value) return;
  lineHeights.value = Array.from(sourceMirror.value.children, child => child.getBoundingClientRect().height);
  await nextTick();
  syncSourceScroll();
}

const sourceResizeObserver = new ResizeObserver(() => { void updateSourceLayout(); });
watch(sourceEditor, (element, previous) => {
  if (previous) sourceResizeObserver.unobserve(previous);
  if (element) sourceResizeObserver.observe(element);
});
watch([() => state.value.source, unwrappedCode, showCode], () => { void nextTick(updateSourceLayout); });

async function changeDisplayMode(event: Event) {
  const mode = (event.target as HTMLSelectElement).value;
  if (mode !== 'source-all' && mode !== 'focused-rendered' && mode !== 'default' && mode !== 'report') return;
  const previous = displayMode.value;
  if (previous === 'source-all') rememberSelection();
  editor.commit();
  awaitingCommit.value = false;
  editing = false;
  lineEdit = undefined;
  displayMode.value = mode;
  presentation.setMode(mode);
  if (showCode.value) {
    sendFrame();
    await nextTick();
    const selection = presentation.snapshot().selection;
    if (selection && sourceEditor.value) {
      sourceEditor.value.setSelectionRange(
        textareaOffset(state.value.source, selection.start),
        textareaOffset(state.value.source, selection.end),
      );
    }
    sourceEditor.value?.focus();
    syncSourceScroll();
  } else if (mode === 'focused-rendered' || mode === 'default') {
    const selection = presentation.snapshot().selection;
    const line = state.value.lines.find(item => selection && selection.end >= item.start && selection.end <= item.end)
      ?? state.value.lines[0];
    if (line) editor.activate(line.id, selection?.end);
    editing = previous === 'source-all';
    sendFrame();
  } else {
    await updateReport();
  }
}

function newFile() {
  if (dirty.value && !window.confirm('Discard the current unsaved changes and start a new file?')) return;
  editor.commit();
  currentFile.value = undefined;
  lastBlocks = [];
  evaluatedLines.clear();
  lastStyles = [];
  evaluatedStyles = undefined;
  awaitingCommit.value = false;
  error.value = '';
  filename.value = 'Untitled.cpd';
  editing = true;
  lineEdit = undefined;
  savedSource.value = '';
  displayMode.value = 'default';
  presentation.setMode('default');
  reportRequest++;
  reportHtml.value = '';
  worksheet.replaceSource('', { evaluate: false });
  editor.activate(worksheet.snapshot().lines[0].id);
  worksheet.evaluate();
  sendFrame();
}

const serverBase = () => import.meta.env.VITE_SERVER_URL || window.location.origin;

async function post(path: string, body: unknown) {
  return fetch(`${serverBase()}/api/calcpad/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

async function renderReport(source: string, sourceFilePath: string | undefined, style: EquationStyle): Promise<string> {
  if (!source.trim()) return '';
  const response = await post('convert', { content: source, sourceFilePath, forPrint: true, inlineLocalImages: true });
  if (!response.ok) throw new Error(await response.text() || `Calcpad server returned ${response.status}.`);
  const html = await response.text();
  const tocOptions = worksheetTocOptions(html);
  const clean = DOMPurify.sanitize(html, {
    WHOLE_DOCUMENT: true,
    USE_PROFILES: { html: true, svg: true, svgFilters: true },
    ADD_TAGS: ['a1', 'a2', 'a3', 'a4'],
    FORBID_TAGS: ['script', 'link', 'meta', 'base', 'iframe', 'form', 'button', 'object', 'embed', 'foreignObject'],
    FORBID_ATTR: ['srcset', 'action', 'formaction'],
  });
  const document = new DOMParser().parseFromString(clean, 'text/html');
  const baseStyles = document.createElement('style');
  baseStyles.textContent = templateCss;
  document.head.prepend(baseStyles);
  prepareWorksheetControls(document);
  populateWorksheetToc(document, tocOptions ?? (autoContents.value ? autoContentsOptions : undefined));
  const tables = document.createElement('style');
  tables.textContent = 'table{border-collapse:collapse}table.header{border-collapse:collapse;border-spacing:0}';
  document.body.prepend(tables);
  if (autoContents.value) await estimateTocPages(document);
  if (style === 'classic') {
    const equations = document.createElement('style');
    equations.dataset.equationStyle = 'classic';
    equations.textContent = classicEquationsCss;
    document.body.appendChild(equations);
  }
  const policy = document.createElement('meta');
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'";
  document.head.prepend(policy);
  return `<!doctype html>\n${document.documentElement.outerHTML}`;
}

async function updateReport() {
  const request = ++reportRequest;
  const source = state.value.source;
  const path = currentFile.value;
  const paginated = reportPageView.value;
  const style = equationStyle.value;
  reportSource = source;
  reportPath = path;
  reportHtml.value = '';
  try {
    let html = await renderReport(source, path, style);
    if (html && paginated) {
      const [pdf, lib, worker] = await Promise.all([
        generatePdf(html),
        import('pdfjs-dist/legacy/build/pdf.min.mjs?raw'),
        import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?raw'),
      ]);
      html = pdfViewerHtml({ pdf: await pdf.arrayBuffer(), libSource: lib.default, workerSource: worker.default, theme: 'light' });
    }
    if (request === reportRequest && displayMode.value === 'report') {
      reportHtml.value = html;
      error.value = '';
    }
  } catch (cause) {
    if (request === reportRequest && displayMode.value === 'report')
      error.value = `Unable to render report: ${cause instanceof Error ? cause.message : String(cause)}`;
  }
}

async function generatePdf(html: string): Promise<Blob> {
  const response = await post('pdf', { html, staticHtml: true });
  if (!response.ok) {
    const text = await response.text();
    let message = text;
    try {
      const detail: { message?: string; error?: string } = JSON.parse(text);
      message = detail.message || detail.error || text;
    } catch {
      // The server may return a plain-text error.
    }
    throw new Error(message || `Calcpad server returned ${response.status}.`);
  }
  return response.blob();
}

async function exportPdf() {
  if (exportingPdf.value) return;
  editor.commit();
  awaitingCommit.value = false;
  editing = false;
  lineEdit = undefined;
  sendFrame();
  exportingPdf.value = true;
  try {
    const html = await renderReport(state.value.source, currentFile.value, equationStyle.value);
    if (!html) throw new Error('The worksheet is empty.');
    const url = URL.createObjectURL(await generatePdf(html));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.value.replace(/\.cpd$/i, '') + '.pdf';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    error.value = '';
  } catch (cause) {
    error.value = `Unable to export PDF: ${cause instanceof Error ? cause.message : String(cause)}`;
  } finally {
    exportingPdf.value = false;
  }
}

const folderOf = (path: string | undefined) => path?.replace(/[\\/][^\\/]*$/, '');

function loadWorksheet(file: { path: string; content: string }) {
  editor.commit();
  currentFile.value = file.path;
  lastBlocks = [];
  evaluatedLines.clear();
  lastStyles = [];
  evaluatedStyles = undefined;
  awaitingCommit.value = false;
  error.value = '';
  filename.value = file.path.split(/[\\/]/).pop() || file.path;
  editing = false;
  lineEdit = undefined;
  savedSource.value = file.content;
  worksheet.replaceSource(file.content, { evaluate: false });
  editor.activate(worksheet.snapshot().lines[0].id);
  worksheet.evaluate();
  sendFrame();
  if (displayMode.value === 'report') void updateReport();
}

async function openFile() {
  if (dirty.value && !window.confirm('Discard the current unsaved changes and open another file?')) return;
  opening.value = true;
  try {
    const response = await post('local-worksheet/pick', {});
    if (response.status === 204) return;
    if (!response.ok) throw new Error(await response.text());
    loadWorksheet(await response.json());
  } catch (cause) {
    error.value = `Unable to open file: ${cause instanceof Error ? cause.message : String(cause)}`;
  } finally {
    opening.value = false;
  }
}

async function openPath(path: string) {
  if (path === currentFile.value) return;
  if (dirty.value && !window.confirm('Discard the current unsaved changes and open another file?')) return;
  try {
    const response = await post('local-worksheet', { path });
    if (!response.ok) throw new Error(await response.text());
    loadWorksheet(await response.json());
  } catch (cause) {
    error.value = `Unable to open file: ${cause instanceof Error ? cause.message : String(cause)}`;
  }
}

function downloadFile() {
  const url = URL.createObjectURL(new Blob([state.value.source], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.value;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function writeFile(path: string) {
  editor.commit();
  const source = state.value.source;
  const response = await post('local-worksheet/save', { path, content: source });
  if (!response.ok) throw new Error(await response.text());
  const reevaluate = path !== currentFile.value;
  currentFile.value = path;
  filename.value = path.split(/[\\/]/).pop() || path;
  savedSource.value = source;
  error.value = '';
  if (reevaluate) worksheet.evaluate();
}

async function saveFile() {
  try {
    if (currentFile.value) await writeFile(currentFile.value);
    else await saveFileAs();
  } catch (cause) {
    error.value = `Unable to save file: ${cause instanceof Error ? cause.message : String(cause)}`;
  }
}

async function saveFileAs() {
  try {
    const response = await post('local-file/pick', { kind: 'save', directory: folderOf(currentFile.value), name: filename.value });
    if (response.status === 501) {
      downloadFile();
      return;
    }
    if (response.status === 204) return;
    if (!response.ok) throw new Error(await response.text());
    await writeFile((await response.json()).path);
  } catch (cause) {
    error.value = `Unable to save file: ${cause instanceof Error ? cause.message : String(cause)}`;
  }
}

async function insertImage() {
  try {
    const response = await post('local-file/pick', { kind: 'image', directory: folderOf(currentFile.value) });
    let path: string | null | undefined;
    if (response.status === 501) {
      path = window.prompt('Image path or URL');
    } else if (response.status === 204) {
      return;
    } else if (!response.ok) {
      throw new Error(await response.text());
    } else {
      path = (await response.json()).path;
    }
    if (!path?.trim()) return;
    const folder = folderOf(currentFile.value);
    const src = (folder && /^[a-z]:[\\/]/i.test(path) ? relativePath(folder, path) : path.trim()).replace(/\\/g, '/');
    const alt = (src.split('/').pop() ?? '').replace(/"/g, '&quot;');
    insertBlock([`'<img style="width:60vw;" src="${src.replace(/"/g, '&quot;')}" alt="${alt}">`]);
  } catch (cause) {
    error.value = `Unable to insert image: ${cause instanceof Error ? cause.message : String(cause)}`;
  }
}

const tableDialog = ref(false);
const tableRows = ref(3);
const tableColumns = ref(3);

function insertTable() {
  const rows = Math.min(50, Math.max(1, Math.floor(tableRows.value) || 1));
  const columns = Math.min(20, Math.max(1, Math.floor(tableColumns.value) || 1));
  const lines = ["'<table class=\"bordered\">", "'<thead>",
    `'<tr>${Array.from({ length: columns }, (_, c) => `<th>col ${c + 1}</th>`).join('')}</tr>`, "'</thead>", "'<tbody>"];
  for (let r = 1; r <= rows; r++)
    lines.push(`'<tr>${Array.from({ length: columns }, (_, c) => `<td>'${r}${c + 1}'</td>`).join('')}</tr>`);
  lines.push("'</tbody>", "'</table>");
  tableDialog.value = false;
  insertBlock(lines);
}

const panesKey = 'calcpad.wysiwyg.panes';
const savedPanes = (() => {
  try {
    return JSON.parse(localStorage.getItem(panesKey) ?? '{}') as { left?: boolean; right?: boolean };
  } catch {
    return {};
  }
})();
const leftOpen = ref(savedPanes.left !== false);
const rightOpen = ref(savedPanes.right !== false);
function togglePane(side: 'left' | 'right') {
  (side === 'left' ? leftOpen : rightOpen).value = !(side === 'left' ? leftOpen : rightOpen).value;
  localStorage.setItem(panesKey, JSON.stringify({ left: leftOpen.value, right: rightOpen.value }));
}

const shortcutsOpen = ref(false);
const docsUrl = 'https://imartincei.github.io/CalcpadCE/';
const shortcuts: Array<[string, string]> = [
  ['Enter', 'Finish the line and go to the next'],
  ['Shift+Enter', 'New line inside the same box'],
  ['Esc', 'Close suggestions, then finish editing'],
  ['Tab / ↑ ↓', 'Accept / move through suggestions; Tab jumps between placeholders'],
  ['Ctrl+1 … Ctrl+6', 'Heading 1 … 6'],
  ['Ctrl+G', 'Latin ↔ Greek letter'],
  ['Ctrl+B / Ctrl+I', 'Bold / italic'],
  ['Ctrl+S', 'Save'],
  ['Ctrl+Shift+S', 'Save as'],
];

function confirmUnload(event: BeforeUnloadEvent) {
  if (!dirty.value) return;
  event.preventDefault();
  event.returnValue = '';
}
function openStandardEditor() {
  editor.commit();
  switchError.value = '';
  try {
    writeEditorHandoff({
      destination: 'standard',
      source: state.value.source,
      filePath: currentFile.value ?? null,
      title: filename.value,
      dirty: dirty.value,
    });
  } catch (cause) {
    switchError.value = `Unable to switch editor: ${cause instanceof Error ? cause.message : String(cause)}`;
    return;
  }
  window.removeEventListener('beforeunload', confirmUnload);
  window.location.assign('/');
}
window.addEventListener('beforeunload', confirmUnload);
watch(equationStyle, style => {
  localStorage.setItem(equationStyleKey, style);
  sendFrame();
  if (displayMode.value === 'report') void updateReport();
});
watch(autoContents, enabled => {
  localStorage.setItem(autoContentsKey, String(enabled));
  worksheet.evaluate();
  if (displayMode.value === 'report') void updateReport();
});

let highlightTimer: ReturnType<typeof setTimeout> | undefined;
let highlightAbort: AbortController | undefined;

async function refreshSourceHighlight(source: string, path: string | undefined, controller: AbortController) {
  try {
    const base = import.meta.env.VITE_SERVER_URL || window.location.origin;
    const response = await fetch(`${base}/api/calcpad/highlight`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: source, includeText: false, sourceFilePath: path }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`server returned ${response.status}`);
    const payload = await response.json() as { tokens?: HighlightToken[] };
    if (!Array.isArray(payload.tokens)) throw new Error('invalid response');
    if (!controller.signal.aborted) highlightedSource.value = highlightSourceHtml(source, payload.tokens);
  } catch (err) {
    if (!controller.signal.aborted)
      highlightError.value = `Syntax highlighting unavailable: ${err instanceof Error ? err.message : String(err)}`;
  }
}

watch([() => state.value.source, currentFile, showCode], ([source, path, visible]) => {
  if (highlightTimer !== undefined) clearTimeout(highlightTimer);
  highlightAbort?.abort();
  highlightedSource.value = highlightSourceHtml(source, []);
  highlightError.value = '';
  if (visible && source.trim()) {
    const controller = new AbortController();
    highlightAbort = controller;
    highlightTimer = setTimeout(() => void refreshSourceHighlight(source, path, controller), 120);
  }
}, { immediate: true });
watch(highlightedSource, () => { void nextTick(syncSourceScroll); });
watch([() => state.value.source, currentFile], ([source, path]) => {
  if (displayMode.value === 'report' && (source !== reportSource || path !== reportPath)) void updateReport();
});
if (displayMode.value === 'report') void updateReport();

onBeforeUnmount(() => {
  window.removeEventListener('message', message);
  window.removeEventListener('keydown', headingShortcut);
  variablesAbort?.abort();
  sourceResizeObserver.disconnect();
  highlightAbort?.abort();
  if (highlightTimer !== undefined) clearTimeout(highlightTimer);
  window.removeEventListener('beforeunload', confirmUnload);
  unsubscribe();
  editor.dispose();
  worksheet.dispose();
});
</script>

<style scoped>
.app { height: 100vh; display: flex; flex-direction: column; font: 14px system-ui, sans-serif; color: #172033; }
header { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 8px 16px; background: #eaf0f8; border-bottom: 1px solid #cbd6e5; }
header label { white-space: nowrap; }
button { cursor: pointer; padding: 5px 8px; }
.icon-button { display: inline-flex; align-items: center; justify-content: center; padding: 5px; color: #172033; background: #fff; border: 1px solid #b7c3d6; border-radius: 4px; text-decoration: none; }
.icon-button:hover:not(:disabled) { background: #dbe8fb; }
.icon-button:disabled { opacity: .5; cursor: default; }
.icon-button[aria-pressed="false"] { background: #eaf0f8; color: #6b7789; }
.spacer { flex: 1; }
.popover-anchor { position: relative; display: inline-flex; }
.popover { position: absolute; z-index: 50; top: calc(100% + 6px); right: 0; display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; background: #fff; border: 1px solid #b7c3d6; box-shadow: 0 4px 12px rgba(0, 0, 0, .2); }
.popover label { display: flex; justify-content: space-between; gap: 10px; }
.popover input { width: 64px; }
.shortcuts { min-width: 360px; }
.shortcuts table { border-collapse: collapse; }
.shortcuts th { text-align: left; white-space: nowrap; padding: 3px 14px 3px 0; font-weight: 600; }
.shortcuts td { padding: 3px 0; color: #536178; }
.filename { color: #536178; }
.notice, .status, .error { margin: 0; padding: 6px 16px; }
.notice { background: #fff8df; color: #604d16; }
.status { color: #536178; }
.error { background: #fff1f1; color: #9a2020; }
iframe, .source-view, .report-placeholder { flex: 1; min-width: 0; min-height: 0; border: 0; box-sizing: border-box; }
.body { flex: 1; display: flex; min-height: 0; }
.toolbar { display: inline-flex; gap: 4px; }
.side { flex: 0 0 260px; display: flex; flex-direction: column; overflow: auto; border-right: 1px solid #cbd6e5; background: #f6f8fc; box-sizing: border-box; }
.side.right { border-right: 0; border-left: 1px solid #cbd6e5; }
.pane-head { display: flex; align-items: center; justify-content: space-between; padding: 4px 6px 4px 10px; font-weight: 600; color: #536178; border-bottom: 1px solid #dde5f0; }
.pane-head .icon-button { background: none; border-color: transparent; padding: 2px; }
.rail { flex: 0 0 28px; writing-mode: vertical-rl; padding: 10px 0; border: 0; border-right: 1px solid #cbd6e5; background: #eaf0f8; color: #536178; font: inherit; }
.rail:last-child { border-right: 0; border-left: 1px solid #cbd6e5; }
.rail:hover { background: #dbe8fb; }
.side h2 { margin: 0; padding: 8px 10px 4px; font-size: 12px; letter-spacing: .05em; text-transform: uppercase; color: #536178; }
.side ul { list-style: none; margin: 0; padding: 0 0 8px; }
.side li button { display: flex; align-items: baseline; gap: 6px; width: 100%; text-align: left; border: 0; background: none; padding: 3px 6px; font: inherit; overflow: hidden; white-space: nowrap; }
.side li button:hover:not(:disabled) { background: #e3ebf7; }
.side li button:disabled { cursor: default; }
.side li button > :not(strong) { min-width: 0; }
.side li button strong { flex: none; }
.side li button code { flex: 1; overflow: hidden; text-overflow: ellipsis; color: #536178; font-size: 12px; }
.side nav li button { display: block; overflow: hidden; text-overflow: ellipsis; }
.side .empty { margin: 0; padding: 2px 10px 8px; color: #7a869a; }
.source-view { display: flex; overflow: hidden; }
.split-preview { border-left: 1px solid #cbd6e5; }
.source-gutter { flex: none; overflow: hidden; padding: 24px 8px; text-align: right; white-space: pre; color: #788493; background: #f1f3f6; font: 14px/1.55 Consolas, monospace; }
.source-editor-stack { position: relative; flex: 1; min-width: 0; min-height: 0; overflow: hidden; background: #fff; }
.source-highlight,
.source-editor,
.source-mirror { position: absolute; inset: 0; box-sizing: border-box; width: 100%; height: 100%; margin: 0; border: 0; padding: 24px 12px; font: 14px/1.55 Consolas, monospace; tab-size: 4; white-space: pre; overflow: auto; }
.source-mirror { height: auto; visibility: hidden; pointer-events: none; overflow: visible; }
.source-wrapped :is(.source-editor, .source-highlight, .source-mirror) { white-space: pre-wrap; overflow-wrap: break-word; }
.source-wrapped .source-highlight { overflow: hidden; }
.source-wrapped .source-highlight :deep(span) { font-weight: normal; font-style: normal; }
.source-highlight { z-index: 0; pointer-events: none; color: #000; }
.source-editor { z-index: 1; resize: none; color: transparent; caret-color: #172033; background: transparent; -webkit-text-fill-color: transparent; }
.source-editor::selection { color: transparent; -webkit-text-fill-color: transparent; background: rgba(38, 79, 120, 0.35); }

.source-highlight :deep(.cp-const) { color: #000; }
.source-highlight :deep(.cp-operator), .source-highlight :deep(.cp-line-continuation), .source-highlight :deep(.cp-javascript) { color: #947016; }
.source-highlight :deep(.cp-bracket) { color: #e01281; }
.source-highlight :deep(.cp-variable) { color: #0000ff; }
.source-highlight :deep(.cp-local-variable) { color: #4169e1; font-weight: bold; }
.source-highlight :deep(.cp-function) { color: #000; font-weight: bold; }
.source-highlight :deep(.cp-macro) { color: #8b008b; }
.source-highlight :deep(.cp-macro-parameter) { color: #b01fb0; font-style: italic; }
.source-highlight :deep(.cp-units) { color: #007fa8; }
.source-highlight :deep(.cp-setting), .source-highlight :deep(.cp-settings-json) { color: #0070c1; }
.source-highlight :deep(.cp-keyword), .source-highlight :deep(.cp-control-block), .source-highlight :deep(.cp-end-keyword), .source-highlight :deep(.cp-command), .source-highlight :deep(.cp-data-keyword) { color: #cf00cf; }
.source-highlight :deep(.cp-include), .source-highlight :deep(.cp-file-path) { color: #6a00d6; }
.source-highlight :deep(.cp-comment), .source-highlight :deep(.cp-html-content) { color: #008000; }
.source-highlight :deep(.cp-html-comment) { color: #5f6b7a; font-style: italic; }
.source-highlight :deep(.cp-tag) { color: #9932cc; }
.source-highlight :deep(.cp-css) { color: #0000ff; }
.source-highlight :deep(.cp-svg) { color: #008383; }
.source-highlight :deep(.cp-input) { color: #ec0000; }
.source-highlight :deep(.cp-format) { color: #61686f; }
.source-highlight :deep(.cp-heading) { font-weight: bold; }

</style>

<style>
html[data-theme="dark"] .source-view .source-editor-stack { background: #1e1e1e; }
html[data-theme="dark"] .source-view .source-gutter { background: #252526; color: #858585; }
html[data-theme="dark"] .source-view .source-highlight { color: #d4d4d4; }
html[data-theme="dark"] .source-view .source-editor { caret-color: #d4d4d4; }
html[data-theme="dark"] .source-view .source-highlight .cp-const { color: #d4d4d4; }
html[data-theme="dark"] .source-view .source-highlight :is(.cp-operator, .cp-line-continuation, .cp-javascript) { color: #ecc860; }
html[data-theme="dark"] .source-view .source-highlight .cp-bracket { color: #ff69b4; }
html[data-theme="dark"] .source-view .source-highlight .cp-variable { color: #6b9fff; }
html[data-theme="dark"] .source-view .source-highlight .cp-local-variable { color: #8bb4ff; }
html[data-theme="dark"] .source-view .source-highlight .cp-function { color: #d4d4d4; }
html[data-theme="dark"] .source-view .source-highlight .cp-macro { color: #d355d3; }
html[data-theme="dark"] .source-view .source-highlight .cp-macro-parameter { color: #e07be0; }
html[data-theme="dark"] .source-view .source-highlight .cp-units { color: #00ced1; }
html[data-theme="dark"] .source-view .source-highlight :is(.cp-setting, .cp-settings-json) { color: #4fc1ff; }
html[data-theme="dark"] .source-view .source-highlight :is(.cp-keyword, .cp-control-block, .cp-end-keyword, .cp-command, .cp-data-keyword) { color: #ff80ff; }
html[data-theme="dark"] .source-view .source-highlight :is(.cp-include, .cp-file-path) { color: #a57adb; }
html[data-theme="dark"] .source-view .source-highlight :is(.cp-comment, .cp-html-content) { color: #57a64a; }
html[data-theme="dark"] .source-view .source-highlight .cp-html-comment { color: #a0a0a0; }
html[data-theme="dark"] .source-view .source-highlight .cp-tag { color: #cc66ff; }
html[data-theme="dark"] .source-view .source-highlight .cp-css { color: #6b9fff; }
html[data-theme="dark"] .source-view .source-highlight .cp-svg { color: #00ced1; }
html[data-theme="dark"] .source-view .source-highlight .cp-input { color: #ff5555; }
html[data-theme="dark"] .source-view .source-highlight .cp-format { color: #a9a9a9; }
</style>

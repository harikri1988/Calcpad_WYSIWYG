<template>
  <section class="browser" aria-label="File browser" @click="menu = undefined" @keydown.esc="menu = undefined">
    <div class="bar">
      <button type="button" title="Parent folder" aria-label="Parent folder" :disabled="!parent" @click="parent && setRoot(parent)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
      </button>
      <button type="button" title="Refresh" aria-label="Refresh files" :disabled="!root" @click="refresh">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 4v6h-6M1 20v-6h6M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15" /></svg>
      </button>
      <span class="root" :title="root">{{ rootName }}</span>
    </div>
    <p v-if="error" class="message error" role="alert">{{ error }}</p>
    <p v-else-if="!root" class="message">Open or save a worksheet to browse its folder.</p>
    <ul v-else role="tree" aria-label="Folder contents">
      <li
        v-for="row in rows"
        :key="row.entry.path"
        role="treeitem"
        :aria-expanded="row.entry.isDirectory ? expanded.has(row.entry.path) : undefined"
        :aria-selected="row.entry.path === current"
      >
        <button
          type="button"
          :class="{ current: row.entry.path === current }"
          :style="{ paddingLeft: `${row.depth * 14 + 6}px` }"
          :title="row.entry.path"
          @click.stop="activate(row.entry)"
          @dblclick.stop="openEntry(row.entry)"
          @contextmenu.prevent.stop="showMenu($event, row.entry)"
        >
          <span class="twisty" aria-hidden="true">{{ row.entry.isDirectory ? (expanded.has(row.entry.path) ? '▾' : '▸') : '' }}</span>
          <span class="kind" aria-hidden="true">{{ row.entry.isDirectory ? '📁' : /\.cpd$/i.test(row.entry.name) ? '📄' : '▫' }}</span>
          <span class="name">{{ row.entry.name }}</span>
        </button>
      </li>
      <li v-if="loading" class="message">Loading…</li>
    </ul>
    <ul v-if="menu" class="menu" role="menu" aria-label="File actions" :style="{ left: `${menu.x}px`, top: `${menu.y}px` }" @click.stop>
      <li v-if="isWorksheet(menu.entry)" role="none"><button type="button" role="menuitem" @click="run(entry => openEntry(entry))">Open</button></li>
      <li v-if="menu.entry.isDirectory" role="none"><button type="button" role="menuitem" @click="run(entry => setRoot(entry.path))">Open as root</button></li>
      <li role="none"><button type="button" role="menuitem" @click="run(entry => copy(entry.path, 'absolute'))">Copy absolute path</button></li>
      <li role="none"><button type="button" role="menuitem" @click="run(entry => copy(relative(entry.path), 'relative'))">Copy relative path</button></li>
    </ul>
    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { relativePath } from '@wysiwyg/completions';

interface Entry { name: string; path: string; isDirectory: boolean }

const props = defineProps<{ current?: string; folder?: string }>();
const emit = defineEmits<{ open: [path: string] }>();

const root = ref('');
const parent = ref<string | undefined>();
const error = ref('');
const loading = ref(false);
const notice = ref('');
const expanded = ref(new Set<string>());
const children = ref(new Map<string, Entry[]>());
const menu = ref<{ x: number; y: number; entry: Entry } | undefined>();
let noticeTimer: ReturnType<typeof setTimeout> | undefined;

const rootName = computed(() => root.value.split(/[\\/]/).filter(Boolean).pop() || root.value || 'No folder');
// Relative paths are measured from the open worksheet's folder, falling back to the browsed folder.
const baseFolder = computed(() => props.folder || root.value);

const rows = computed(() => {
  const result: Array<{ entry: Entry; depth: number }> = [];
  const walk = (path: string, depth: number) => {
    for (const entry of children.value.get(path) ?? []) {
      result.push({ entry, depth });
      if (entry.isDirectory && expanded.value.has(entry.path)) walk(entry.path, depth + 1);
    }
  };
  walk(root.value, 0);
  return result;
});

async function list(path: string): Promise<{ path: string; parent?: string; entries: Entry[] } | undefined> {
  const base = import.meta.env.VITE_SERVER_URL || window.location.origin;
  const response = await fetch(`${base}/api/calcpad/local-files/list`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path }),
  });
  if (!response.ok) {
    error.value = response.status === 501 ? 'The file browser needs the Windows WYSIWYG launcher.' : await response.text();
    return undefined;
  }
  error.value = '';
  return response.json();
}

async function setRoot(path: string) {
  loading.value = true;
  try {
    const listing = await list(path);
    if (!listing) return;
    root.value = listing.path;
    parent.value = listing.parent ?? undefined;
    expanded.value = new Set();
    children.value = new Map([[listing.path, listing.entries]]);
  } catch (cause) {
    error.value = `Unable to read folder: ${cause instanceof Error ? cause.message : String(cause)}`;
  } finally {
    loading.value = false;
  }
}

async function loadChildren(path: string) {
  try {
    const listing = await list(path);
    if (listing) children.value = new Map(children.value).set(path, listing.entries);
  } catch (cause) {
    error.value = `Unable to read folder: ${cause instanceof Error ? cause.message : String(cause)}`;
  }
}

async function refresh() {
  if (!root.value) return;
  const open = [...expanded.value];
  await setRoot(root.value);
  for (const path of open) {
    if (!children.value.get(path) && ![...children.value.values()].some(entries => entries.some(entry => entry.path === path))) continue;
    expanded.value = new Set(expanded.value).add(path);
    await loadChildren(path);
  }
}

async function activate(entry: Entry) {
  if (!entry.isDirectory) return;
  const next = new Set(expanded.value);
  if (next.has(entry.path)) {
    next.delete(entry.path);
  } else {
    next.add(entry.path);
    if (!children.value.has(entry.path)) await loadChildren(entry.path);
  }
  expanded.value = next;
}

const isWorksheet = (entry: Entry) => !entry.isDirectory && /\.cpd$/i.test(entry.name);

function openEntry(entry: Entry) {
  if (isWorksheet(entry)) emit('open', entry.path);
  else if (entry.isDirectory) void activate(entry);
}

function relative(path: string) {
  return baseFolder.value ? relativePath(baseFolder.value, path) : path;
}

function showMenu(event: MouseEvent, entry: Entry) {
  menu.value = { x: event.clientX, y: event.clientY, entry };
}

function run(action: (entry: Entry) => void) {
  const entry = menu.value!.entry;
  menu.value = undefined;
  action(entry);
}

async function copy(text: string, kind: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  notice.value = `Copied ${kind} path`;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.value = ''; }, 2000);
}

watch(() => props.folder, folder => {
  if (folder && folder !== root.value) void setRoot(folder);
}, { immediate: true });

const close = () => { menu.value = undefined; };
window.addEventListener('click', close);
window.addEventListener('blur', close);
onBeforeUnmount(() => {
  window.removeEventListener('click', close);
  window.removeEventListener('blur', close);
  clearTimeout(noticeTimer);
});
</script>

<style scoped>
.browser { position: relative; display: flex; flex-direction: column; min-height: 0; flex: 1; }
.bar { display: flex; align-items: center; gap: 4px; padding: 4px 8px; }
.bar button { display: inline-flex; padding: 3px; border: 1px solid transparent; background: none; cursor: pointer; border-radius: 3px; }
.bar button:hover:not(:disabled) { background: #e3ebf7; border-color: #cbd6e5; }
.bar button:disabled { opacity: .4; cursor: default; }
svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.root { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; color: #536178; }
ul[role="tree"] { list-style: none; margin: 0; padding: 0 0 8px; overflow: auto; flex: 1; }
li button { display: flex; align-items: center; gap: 4px; width: 100%; text-align: left; border: 0; background: none; padding: 2px 6px; font: inherit; white-space: nowrap; overflow: hidden; cursor: pointer; }
li button:hover { background: #e3ebf7; }
li button.current { background: #dbe8fb; font-weight: 600; }
.twisty { flex: none; width: 10px; color: #6b7789; }
.kind { flex: none; font-size: 12px; }
.name { overflow: hidden; text-overflow: ellipsis; }
.message { margin: 0; padding: 4px 10px; color: #7a869a; }
.message.error { color: #9a2020; white-space: pre-wrap; }
.notice { position: absolute; left: 8px; bottom: 8px; margin: 0; padding: 4px 8px; background: #172033; color: #fff; border-radius: 3px; }
.menu { position: fixed; z-index: 100; list-style: none; margin: 0; padding: 4px 0; min-width: 170px; background: #fff; border: 1px solid #b7c3d6; box-shadow: 0 4px 12px rgba(0, 0, 0, .2); }
.menu button { padding: 5px 14px; }
</style>

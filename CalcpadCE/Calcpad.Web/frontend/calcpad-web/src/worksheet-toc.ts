export interface TocOptions {
  maxLevel: number;
  // Generated without a toc.js include: adds a titled contents page with page-number slots.
  auto?: boolean;
}

export const autoContentsOptions: TocOptions = { maxLevel: 3, auto: true };

// Default PDF export is Letter with 0.5in side and 0.75in vertical margins.
const PAGE_WIDTH = 720;
const PAGE_HEIGHT = 912;

export function worksheetTocOptions(html: string): TocOptions | undefined {
  if (!/<script\b[^>]*\bsrc\s*=\s*["'](?:[^"']*[\\/])?toc\.js(?:[?#][^"']*)?["']/i.test(html)) return;
  const index = html.indexOf('makeList');
  if (index < 0 || html.lastIndexOf('<script', index) < html.lastIndexOf('</script', index)) return;
  const call = /^makeList\s*\(\s*\{([^{}]*)\}\s*\)/.exec(html.slice(index, index + 1000));
  if (!call) return;
  const options = call[1];
  const target = /["']?target["']?\s*:\s*["']([^"']+)["']/.exec(options)?.[1] ?? '#toc';
  const parent = /["']?parent["']?\s*:\s*["']([^"']+)["']/.exec(options)?.[1] ?? 'article';
  const maxLevel = Number(/["']?maxLevel["']?\s*:\s*(\d+)/.exec(options)?.[1] ?? 3);
  if (target !== '#toc' || parent.toLowerCase() !== 'article' || maxLevel < 1 || maxLevel > 6) return;
  return { maxLevel };
}

export function populateWorksheetToc(document: Document, options: TocOptions | undefined): void {
  if (!options) return;
  let target = document.querySelector('#toc');
  const parent = document.querySelector('article') ?? (options.auto ? document.body : null);
  if (!parent || target?.querySelector('ul, ol')) return;
  if (options.auto && target) return;
  const headings = parent.querySelectorAll('h1, h2, h3, h4, h5, h6, a1, a2, a3');
  if (!target) {
    const first = [...headings].find(heading => Number(heading.tagName[1]) <= options.maxLevel);
    if (!first) return;
    target = document.createElement('div');
    target.id = 'toc';
    const anchor = first.closest('[data-source-line]') ?? document.querySelector('[data-source-line]');
    const line = anchor?.getAttribute('data-source-line');
    if (line) target.setAttribute('data-source-line', line);
    target.setAttribute('style', 'break-after:page;page-break-after:always;margin:0 0 1em');
    const title = document.createElement('p');
    title.setAttribute('style', 'font-size:1.4em;font-weight:bold;margin:0.5em 0');
    title.textContent = 'Contents';
    target.appendChild(title);
    first.before(target);
  }
  const normal = [0, 0, 0, 0, 0, 0, 0];
  const appendix = [0, 0, 0, 0, 0, 0, 0];
  const list = document.createElement('ul');
  list.style.paddingLeft = '0px';
  let nextId = 1;
  for (const heading of headings) {
    const tag = heading.tagName.toLowerCase();
    const level = Number(tag[1]);
    if (level > options.maxLevel) continue;
    const isAppendix = tag[0] === 'a';
    const counters = isAppendix ? appendix : normal;
    counters[level]++;
    counters.fill(0, level + 1);
    const number = isAppendix
      ? level === 1 ? `Appendix ${String.fromCharCode(64 + counters[1])}`
        : `${String.fromCharCode(64 + counters[1])}${counters[2]}${level === 3 ? `.${counters[3]}` : ''}`
      : counters.slice(1, level + 1).join('.');
    if (!heading.id) {
      let id: string;
      do { id = `wysiwyg-toc-${nextId++}`; } while (document.getElementById(id));
      heading.id = id;
    }
    const item = document.createElement('li');
    item.style.marginLeft = `${(level - 1) * 20}px`;
    const link = document.createElement('a');
    link.href = `#${heading.id}`;
    link.textContent = `${number}. ${(heading.textContent ?? '').trim()}`;
    item.appendChild(link);
    if (options.auto) {
      item.style.cssText += ';display:flex;align-items:baseline;list-style:none';
      const leader = document.createElement('span');
      leader.setAttribute('style', 'flex:1;border-bottom:1px dotted #888;margin:0 4px');
      const page = document.createElement('span');
      page.className = 'toc-page';
      page.title = 'Estimated page number';
      page.textContent = '–';
      item.append(leader, page);
    }
    list.appendChild(item);
  }
  if (list.childElementCount) target.appendChild(list);
}

// Lays the worksheet out at the PDF content width and fills the contents page numbers from
// heading positions, honouring forced page breaks. The result is an estimate: the PDF engine
// may paginate slightly differently.
export async function estimateTocPages(document: Document): Promise<void> {
  const slots = [...document.querySelectorAll<HTMLElement>('#toc .toc-page')];
  if (!slots.length) return;
  const frame = window.document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-same-origin');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${PAGE_WIDTH}px;height:${PAGE_HEIGHT}px;border:0;visibility:hidden`;
  const loaded = new Promise<void>(resolve => { frame.onload = () => resolve(); });
  frame.srcdoc = `<!doctype html>\n${document.documentElement.outerHTML}`;
  window.document.body.appendChild(frame);
  try {
    await loaded;
    const doc = frame.contentDocument;
    const view = frame.contentWindow;
    if (!doc || !view) return;
    await Promise.race([
      Promise.all([...doc.images].filter(image => !image.complete).map(image =>
        new Promise<void>(resolve => { image.onload = image.onerror = () => resolve(); }))),
      new Promise(resolve => setTimeout(resolve, 5000)),
    ]);
    const marks: Array<{ y: number; rank: number; slot?: HTMLElement }> = [];
    const forced = (value: string) => ['page', 'always', 'left', 'right'].includes(value);
    for (const element of doc.body.querySelectorAll('*')) {
      const style = view.getComputedStyle(element);
      const before = forced(style.breakBefore) || forced(style.getPropertyValue('page-break-before'));
      const after = forced(style.breakAfter) || forced(style.getPropertyValue('page-break-after'));
      if (!before && !after) continue;
      const box = element.getBoundingClientRect();
      if (before) marks.push({ y: box.top + view.scrollY, rank: 0 });
      if (after) marks.push({ y: box.bottom + view.scrollY, rank: 2 });
    }
    for (const slot of slots) {
      const id = slot.parentElement?.querySelector('a')?.getAttribute('href')?.slice(1);
      const heading = id ? doc.getElementById(id) : null;
      if (heading) marks.push({ y: heading.getBoundingClientRect().top + view.scrollY, rank: 1, slot });
    }
    marks.sort((a, b) => a.y - b.y || a.rank - b.rank);
    let shift = 0;
    const slotMap = new Map<HTMLElement, number>();
    for (const mark of marks) {
      const position = mark.y + shift;
      if (!mark.slot) {
        const offset = position % PAGE_HEIGHT;
        if (position > 2 && offset > 2) shift += PAGE_HEIGHT - offset;
      } else {
        slotMap.set(mark.slot, Math.floor((position + 2) / PAGE_HEIGHT) + 1);
      }
    }
    for (const [slot, page] of slotMap) slot.textContent = String(page);
  } finally {
    frame.remove();
  }
}

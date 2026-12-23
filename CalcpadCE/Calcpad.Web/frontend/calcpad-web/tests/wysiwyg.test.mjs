import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { chromium } from 'playwright';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const baseUrl = process.env.WYSIWYG_BASE_URL;
const browserPath = process.env.BROWSER_PATH
  || (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);
const samplePath = fileURLToPath(new URL('../../../../../Examples/Sample file.cpd', import.meta.url));

const lineText = (frame, number) => frame.locator(`[data-line="${number}"]`).evaluateAll(nodes => nodes.map(node => node.innerText).join('\n'));
const lineCount = (frame, number, selector) =>
  frame.locator(`[data-line="${number}"] ${selector}, ${selector}[data-line="${number}"]`).count();

// The first Escape only dismisses an open suggestion list.
async function escapeEditor(frame, editor) {
  if (await frame.getByRole('listbox', { name: 'Suggestions' }).count()) await editor.press('Escape');
  await editor.press('Escape');
}

async function mockPicker(page, path) {
  const content = (await readFile(path, 'utf8')).replace(/^\uFEFF/, '');
  await page.route('**/api/calcpad/local-worksheet/pick', route => route.fulfill({ json: { path, content } }));
}

test('opens in Default mode regardless of the previous display choice', { timeout: 30000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('report');
    await page.reload();
    assert.equal(await mode.inputValue(), 'default');
    await page.evaluate(() => localStorage.setItem('calcpad.wysiwyg.display-mode', 'source-all'));
    await page.reload();
    assert.equal(await mode.inputValue(), 'default');
  } finally {
    await browser.close();
  }
});

test('transfers the active worksheet and unsaved edits between editors', { timeout: 90000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, samplePath);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    const sourceEditor = page.getByRole('textbox', { name: 'Worksheet source' });
    const source = (await sourceEditor.inputValue()).replace('?{3}m', '?{5}m');
    await sourceEditor.fill(source);
    const standardConversion = page.waitForRequest(request => {
      if (request.frame().url() !== `${baseUrl}/` || !request.url().endsWith('/api/calcpad/convert') || request.method() !== 'POST') return false;
      const body = request.postDataJSON();
      return body.sourceFilePath === samplePath && body.content?.includes('?{5}m');
    }, { timeout: 30000 });
    await page.getByRole('link', { name: 'Standard editor' }).click();
    await page.waitForURL(`${baseUrl}/`);
    await page.waitForFunction(() => window.monaco?.editor.getModels().length > 0);
    await standardConversion;
    assert.equal((await page.evaluate(() => window.monaco.editor.getModels()[0].getValue())).replace(/\r\n/g, '\n'), source.replace(/\r\n/g, '\n'));
    assert.ok(await page.getByText('Sample file.cpd', { exact: false }).count());
    await page.evaluate(() => {
      const model = window.monaco.editor.getModels()[0];
      model.setValue(model.getValue().replace('?{5}m', '?{4}m'));
    });
    await page.getByRole('link', { name: 'WYSIWYG', exact: true }).click();
    await page.waitForURL(`${baseUrl}/wysiwyg.html`);
    assert.equal(await page.getByRole('combobox', { name: 'Display mode' }).inputValue(), 'default');
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByText('Floor area of box,', { exact: false }).filter({ hasText: /= 24\s*m2/ }).waitFor();
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    assert.match(await sourceEditor.inputValue(), /\?\{4\}m/);
    assert.equal(await page.locator('.filename [title="Unsaved changes"]').count(), 1);
    assert.match(await page.locator('.filename').innerText(), /Sample file\.cpd/);
  } finally {
    await browser.close();
  }
});

test('keeps the worksheet open when the editor handoff cannot be stored', { timeout: 30000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    const editor = page.getByRole('textbox', { name: 'Worksheet source' });
    await editor.fill('x = 5m');
    await page.evaluate(() => {
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        if (key === 'calcpad.editor-handoff') throw new Error('storage unavailable');
        return setItem.call(this, key, value);
      };
    });
    await page.getByRole('link', { name: 'Standard editor' }).click();
    await page.getByRole('alert').filter({ hasText: 'Unable to switch editor: storage unavailable' }).waitFor({ timeout: 5000 });
    assert.equal(await editor.inputValue(), 'x = 5m');
    assert.match(page.url(), /\/wysiwyg\.html$/);
  } finally {
    await browser.close();
  }
});

test('Full code shows an equal, read-only rendered preview beside the source', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    await mockPicker(page, samplePath);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frameElement = page.locator('iframe[title="Rendered worksheet"]');
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const floor = frame.getByText('Floor area of box,', { exact: false });
    await floor.filter({ hasText: /= 18\s*m2/ }).waitFor();
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    const editor = page.getByRole('textbox', { name: 'Worksheet source' });
    await editor.waitFor();
    await floor.filter({ hasText: /= 18\s*m2/ }).waitFor();

    async function checkSplit() {
      const sourceBox = await page.locator('.source-view').boundingBox();
      const previewBox = await frameElement.boundingBox();
      assert.ok(sourceBox && previewBox);
      assert.ok(Math.abs(sourceBox.width - previewBox.width) <= 1);
      assert.ok(Math.abs(sourceBox.x + sourceBox.width - previewBox.x) <= 1);
    }
    await checkSplit();
    await page.getByRole('button', { name: 'Toggle left pane' }).click();
    await page.getByRole('button', { name: 'Toggle right pane' }).click();
    await checkSplit();

    await floor.click();
    assert.equal(await frame.locator('textarea').count(), 0);
    const source = await editor.inputValue();
    await editor.fill(source.replace('?{3}m', '?{5}m'));
    await editor.blur();
    await floor.filter({ hasText: /= 30\s*m2/ }).waitFor();
    assert.equal(await frame.locator('textarea').count(), 0);

    await mode.selectOption('focused-rendered');
    assert.equal(await editor.isVisible(), false);
    await floor.click();
    await frame.locator('textarea').waitFor();
    await mode.selectOption('source-all');
    await floor.filter({ hasText: /= 30\s*m2/ }).waitFor();
    assert.equal(await frame.locator('textarea').count(), 0);
    assert.match(await editor.inputValue(), /\?\{5\}m/);
  } finally {
    await browser.close();
  }
});

test('Full code can wrap long lines without changing source or misaligning line numbers', { timeout: 30000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    const toggle = page.getByRole('checkbox', { name: 'Unwrapped code' });
    const editor = page.getByRole('textbox', { name: 'Worksheet source' });
    const source = `'${'longword '.repeat(80)}\n'second line\n\n'end`;
    await editor.fill(source);
    assert.equal(await toggle.isChecked(), true);
    assert.equal(await editor.getAttribute('wrap'), 'off');
    assert.ok(await editor.evaluate(element => element.scrollWidth > element.clientWidth));

    await toggle.uncheck();
    assert.equal(await editor.getAttribute('wrap'), 'soft');
    assert.equal(await editor.inputValue(), source);
    await page.waitForFunction(() => {
      const gutter = document.querySelector('.source-gutter');
      return gutter && gutter.children[0].getBoundingClientRect().height > 40;
    });
    async function checkAlignment() {
      const positions = await page.evaluate(() => {
        const gutter = document.querySelector('.source-gutter');
        const highlight = document.querySelector('.source-highlight');
        const walker = document.createTreeWalker(highlight, NodeFilter.SHOW_TEXT);
        const tops = {};
        let text;
        while ((text = walker.nextNode())) {
          for (const word of ['longword', 'second line']) {
            const index = text.textContent.indexOf(word);
            if (index < 0 || tops[word] !== undefined) continue;
            const range = document.createRange();
            range.setStart(text, index);
            range.setEnd(text, index + 1);
            tops[word] = range.getBoundingClientRect().top;
          }
        }
        if (tops.longword === undefined || tops['second line'] === undefined)
          throw new Error('Source lines were not highlighted');
        return [
          gutter.children[1].getBoundingClientRect().top - gutter.children[0].getBoundingClientRect().top,
          tops['second line'] - tops.longword,
        ];
      });
      assert.ok(Math.abs(positions[0] - positions[1]) < 2, `Line number and source differ: ${positions}`);
    }
    await checkAlignment();
    await page.setViewportSize({ width: 1500, height: 900 });
    await page.waitForTimeout(100);
    await checkAlignment();
    const longSource = Array.from({ length: 60 }, (_, index) => `'${index} ${'longword '.repeat(20)}`).join('\n');
    await editor.fill(longSource);
    await page.waitForFunction(() => document.querySelector('.source-gutter').children.length === 60);
    await editor.evaluate(element => {
      element.scrollTop = 1000;
      element.dispatchEvent(new Event('scroll'));
    });
    await page.waitForFunction(() => {
      const editor = document.querySelector('.source-editor');
      return editor.scrollTop > 0
        && document.querySelector('.source-gutter').scrollTop === editor.scrollTop
        && document.querySelector('.source-highlight').scrollTop === editor.scrollTop;
    });
    await editor.fill(source);
    await toggle.check();
    assert.equal(await editor.inputValue(), source);
    assert.ok(await editor.evaluate(element => element.scrollWidth > element.clientWidth));
    await mode.selectOption('default');
    assert.equal(await toggle.count(), 0);
    await mode.selectOption('source-all');
    assert.equal(await toggle.isChecked(), true);
  } finally {
    await browser.close();
  }
});

test('current-line highlight follows the cursor in expanded and original code', { timeout: 45000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
    await mockPicker(page, samplePath);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    await page.locator('.source-tab-strip > button').filter({ hasText: 'Sample file.cpd' }).click();
    const original = page.getByRole('textbox', { name: 'Original source: Sample file.cpd' });
    const text = `'${'longword '.repeat(60)}\n${Array.from({ length: 60 }, (_, i) => `value${i} = ${i}`).join('\n')}`;
    await original.fill(text);
    await original.press('Control+Home');
    await original.press('ArrowDown');
    await page.waitForFunction(() => document.querySelector('.physical-source-view .active-source-line')?.textContent === '2');
    await original.press('End');
    await original.press('Shift+ArrowUp');
    await page.waitForFunction(() => document.querySelector('.physical-source-view .active-source-line')?.textContent === '1');
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
    assert.equal(await page.locator('.physical-source-stack').evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(30, 30, 30)');
    assert.notEqual(await page.locator('.physical-source-current-line').evaluate(node => getComputedStyle(node).backgroundColor), 'rgba(0, 0, 0, 0)');
    await page.evaluate(() => { delete document.documentElement.dataset.theme; });

    await page.getByRole('button', { name: 'Expanded code' }).click();
    const expanded = page.getByRole('textbox', { name: 'Worksheet source' });
    await page.waitForFunction(() => document.querySelector('textarea[aria-label="Worksheet source"]')?.value.includes('value59 = 59'));
    await expanded.click({ position: { x: 20, y: 58 } });
    await page.waitForFunction(() => document.querySelector('.source-view:not(.physical-source-view) .active-source-line')?.textContent === '2');
    await expanded.press('ArrowDown');
    await page.waitForFunction(() => document.querySelector('.source-view:not(.physical-source-view) .active-source-line')?.textContent === '3');

    await page.getByRole('checkbox', { name: 'Unwrapped code' }).uncheck();
    await expanded.press('Control+Home');
    await page.waitForFunction(() => {
      const marker = document.querySelector('.source-current-line');
      const first = document.querySelector('.source-view:not(.physical-source-view) .source-gutter > div');
      return first && first.getBoundingClientRect().height > 40
        && Math.abs(marker.getBoundingClientRect().height - first.getBoundingClientRect().height) < 2;
    });
    await expanded.evaluate(editor => {
      editor.setSelectionRange(editor.value.length, editor.value.length);
      editor.dispatchEvent(new Event('select'));
      editor.scrollTop = editor.scrollHeight;
      editor.dispatchEvent(new Event('scroll'));
    });
    await page.waitForFunction(() => {
      const editor = document.querySelector('textarea[aria-label="Worksheet source"]');
      const marker = document.querySelector('.source-current-line');
      const line = document.querySelector('.source-view:not(.physical-source-view) .active-source-line');
      return editor.scrollTop > 0 && line?.textContent === '61'
        && Math.abs(marker.getBoundingClientRect().top - line.getBoundingClientRect().top) < 2;
    });
  } finally {
    await browser.close();
  }
});

test('Full code displays Calcpad syntax colors in expanded and original source tabs', { timeout: 30000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, samplePath);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    await page.locator('.source-tab-strip > button').filter({ hasText: 'Sample file.cpd' }).click();
    const editor = page.getByRole('textbox', { name: 'Original source: Sample file.cpd' });
    const source = "#hide\nx = 2m\n'Comment";
    await editor.fill(source);
    const physicalHighlight = page.locator('.physical-source-highlight');
    const physicalVariable = physicalHighlight.locator('.cp-variable', { hasText: 'x' });
    await physicalVariable.waitFor();
    assert.equal(await physicalVariable.evaluate(node => getComputedStyle(node).color), 'rgb(0, 0, 255)');
    await physicalHighlight.locator('.cp-comment', { hasText: 'Comment' }).waitFor();
    await physicalHighlight.locator('.cp-keyword', { hasText: '#hide' }).waitFor();

    await page.getByRole('button', { name: 'Expanded code' }).click();
    const highlight = page.locator('.source-highlight');
    const variable = highlight.locator('.cp-variable', { hasText: 'x' });
    const comment = highlight.locator('.cp-comment', { hasText: 'Comment' });
    const directive = highlight.locator('.cp-keyword', { hasText: '#hide' });
    await variable.waitFor();
    await comment.waitFor();
    await directive.waitFor();
    assert.equal(await variable.evaluate(node => getComputedStyle(node).color), 'rgb(0, 0, 255)');
    assert.equal(await comment.evaluate(node => getComputedStyle(node).color), 'rgb(0, 128, 0)');
    assert.equal(await directive.evaluate(node => getComputedStyle(node).color), 'rgb(207, 0, 207)');
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
    assert.equal(await variable.evaluate(node => getComputedStyle(node).color), 'rgb(107, 159, 255)');
    await page.evaluate(() => { delete document.documentElement.dataset.theme; });
    await page.locator('.source-tab-strip > button').filter({ hasText: 'Sample file.cpd' }).click();
    assert.equal(await editor.inputValue(), source);
  } finally {
    await browser.close();
  }
});

test('Full code reports highlighting failures without hiding the source and recovers on edit', { timeout: 30000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.route('**/api/calcpad/highlight', route => route.fulfill({ status: 500, body: 'error' }));
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    const editor = page.getByRole('textbox', { name: 'Worksheet source' });
    await editor.fill('x = 2m');
    await page.getByText('Syntax highlighting unavailable: server returned 500').waitFor();
    assert.equal(await page.locator('.source-highlight').textContent(), 'x = 2m\n');
    await page.unrouteAll({ behavior: 'wait' });
    await editor.fill('y = 3m');
    await page.locator('.source-highlight .cp-variable', { hasText: 'y' }).waitFor();
    assert.equal(await page.getByText('Syntax highlighting unavailable:', { exact: false }).count(), 0);
  } finally {
    await browser.close();
  }
});

test('renders calculated HTML controls and preserves their multiline source', { timeout: 60000 }, async () => {
  const source = [
    `'<p>Select an option: <select name="target1">`,
    `'<option value="11;12">x1; y1</option>`,
    `'<option value="21;22">x2; y2</option>`,
    `'<option value="31;32">x3; y3</option>`,
    `'</select></p>`,
    `'<p id="target1"> Values:'x = ?{21}','y = ?{22}'</p>`,
    '',
    `'<p>Select:`,
    `'<input name="target2" type="radio" id="opt1" value="1"/>`,
    `'<label for="opt1">option 1</label>`,
    `'<input name="target2" type="radio" id="opt2" value="2"/>`,
    `'<label for="opt2">option 2</label>`,
    `'<p id="target2">Value -'opt = ?{2}'</p>`,
    '',
    `'<p><input name="target3" type="checkbox" id="chk1" value="3"/>`,
    `'<label for="chk1">Checkbox 1</label></p>`,
    `'<p id="target3">Value -'chk = ?{3}'</p>`,
    `'<p><input data-target="target3" type="checkbox" id="unchecked" value="4"/> Unchecked</p>`,
    `'<p><input type="checkbox" id="standalone" checked/> Standalone</p>`,
    `'<select data-target="target1">`,
    `'<option value="21;22">Second</option>`,
    `'<option value="31;32">Third</option>`,
    `'</select>`,
    `'<img src=x onerror="parent.wysiwygInjected=1">`,
  ].join('\n');
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    await page.getByRole('textbox', { name: 'Worksheet source' }).fill(source);
    await page.getByRole('textbox', { name: 'Worksheet source' }).blur();
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('focused-rendered');
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const select = frame.locator('select[name="target1"]');
    await select.waitFor();
    assert.equal(await select.inputValue(), '21;22');
    assert.equal(await select.locator('option').count(), 3);
    assert.equal(await select.isDisabled(), true);
    assert.equal(await frame.locator('#opt1').isChecked(), false);
    assert.equal(await frame.locator('#opt2').isChecked(), true);
    assert.equal(await frame.locator('#chk1').isChecked(), true);
    assert.equal(await frame.locator('#unchecked').isChecked(), false);
    assert.equal(await frame.locator('#standalone').isChecked(), true);
    assert.equal(await frame.locator('select[data-target="target1"]').inputValue(), '21;22');
    assert.equal(await frame.locator('#opt2').isDisabled(), true);
    assert.equal(await frame.locator('#chk1').isDisabled(), true);
    assert.equal(await frame.locator('label[for="opt2"]').innerText(), 'option 2');
    assert.equal(await frame.locator('[onerror], img[src="x"]').count(), 0);
    assert.equal(await page.evaluate(() => window.wysiwygInjected), undefined);
    await frame.getByText('Select an option:').click();
    const editor = frame.getByRole('textbox', { name: 'Edit block starting at line 1' });
    assert.equal(await editor.inputValue(), source.split('\n').slice(0, 5).join('\n'));
    await editor.press('Escape');
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('report');
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.locator('select[name="target1"]').waitFor();
    assert.equal(await report.locator('select[name="target1"]').inputValue(), '21;22');
    assert.equal(await report.locator('#opt2').isChecked(), true);
    assert.equal(await report.locator('#chk1').isChecked(), true);
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    const sourceEditor = page.getByRole('textbox', { name: 'Worksheet source' });
    await sourceEditor.fill(source.replace('?{21}', '?{31}').replace('?{22}', '?{32}').replace('?{2}', '?{1}').replace('?{3}', '?{0}'));
    await sourceEditor.blur();
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('focused-rendered');
    await page.waitForFunction(() => !document.querySelector('[role="alert"]'));
    await select.waitFor();
    await frame.locator('select[name="target1"] option[value="31;32"][selected]').waitFor({ state: 'attached' });
    assert.equal(await select.inputValue(), '31;32');
    assert.equal(await frame.locator('#opt1').isChecked(), true);
    assert.equal(await frame.locator('#opt2').isChecked(), false);
    assert.equal(await frame.locator('#chk1').isChecked(), false);
    assert.equal(await frame.locator('select[data-target="target1"]').inputValue(), '31;32');
  } finally {
    await browser.close();
  }
});

test('opens, edits, recalculates and toggles the sample worksheet', { timeout: 60000 }, async () => {
  assert.ok(baseUrl, 'Set WYSIWYG_BASE_URL to the running local web editor URL.');
  const original = await readFile(samplePath, 'utf8');
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    let conversions = 0;
    page.on('request', request => {
      if (request.url().includes('/api/calcpad/wysiwyg/evaluate')) conversions++;
    });
    await mockPicker(page, samplePath);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByText('Floor area of box,', { exact: false }).waitFor();
    assert.match(await frame.getByText('Floor area of box,', { exact: false }).innerText(), /= 18\s*m2/);
    assert.match(await frame.getByText('Total wall area,', { exact: false }).innerText(), /= 54\s*m2/);

    await frame.getByText('Length of box,', { exact: false }).click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 6' });
    const beforeEdit = conversions;
    await editor.fill("'Length of box,'L_box = ?{4}m");
    await page.waitForTimeout(300);
    assert.equal(conversions, beforeEdit);
    await editor.press('Escape');
    await frame.getByText('Floor area of box,', { exact: false }).filter({ hasText: /= 24\s*m2/ }).waitFor();
    assert.match(await frame.getByText('Floor area of box,', { exact: false }).innerText(), /= 24\s*m2/);
    assert.match(await frame.getByText('Total wall area,', { exact: false }).innerText(), /= 60\s*m2/);

    const requestsBeforeToggle = conversions;
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    await page.locator('.source-tab-strip > button').filter({ hasText: 'Sample file.cpd' }).click();
    const sourceEditor = page.getByRole('textbox', { name: 'Original source: Sample file.cpd' });
    assert.equal(await sourceEditor.inputValue(), original.replace('?{3}m', '?{4}m').replace(/\r\n/g, '\n'));
    const physicalHighlight = page.locator('.physical-source-highlight');
    const physicalVariable = physicalHighlight.locator('.cp-variable').first();
    await physicalVariable.waitFor();
    assert.equal(await physicalVariable.evaluate(node => getComputedStyle(node).color), 'rgb(0, 0, 255)');
    await sourceEditor.focus();
    await sourceEditor.press('Control+Home');
    await sourceEditor.press('ArrowDown');
    await page.waitForFunction(() => document.querySelector('.physical-source-view .source-gutter > div.active-source-line')?.textContent === '2');
    assert.notEqual(
      await page.locator('.physical-source-current-line').evaluate(node => getComputedStyle(node).backgroundColor),
      'rgba(0, 0, 0, 0)',
    );
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('focused-rendered');
    assert.equal(await frame.getByRole('textbox', { name: 'Edit line 6' }).inputValue(),
      "'Length of box,'L_box = ?{4}m");
    await page.waitForTimeout(300);
    assert.equal(conversions, requestsBeforeToggle);

    const active = frame.getByRole('textbox', { name: 'Edit line 6' });
    await active.focus();
    await page.keyboard.press('End');
    await page.keyboard.type(' + 1m + 2m + 3m');
    await active.press('Escape');
    await frame.getByText('Floor area of box,', { exact: false }).filter({ hasText: /= 60\s*m2/ }).waitFor();
    assert.match(await frame.getByText('Floor area of box,', { exact: false }).innerText(), /= 60\s*m2/);
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    assert.equal(await sourceEditor.inputValue(), original.replace('?{3}m', '?{4}m + 1m + 2m + 3m').replace(/\r\n/g, '\n'));
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download .cpd' }).click();
    const download = await downloadPromise;
    assert.equal(await readFile(await download.path(), 'utf8'), original.replace('?{3}m', '?{4}m + 1m + 2m + 3m'));

    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('focused-rendered');
    const line = frame.getByRole('textbox', { name: 'Edit line 6' });
    await line.focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type("'Extra comment");
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    assert.equal(await sourceEditor.inputValue(),
      original.replace('?{3}m', '?{4}m + 1m + 2m + 3m\n\'Extra comment').replace(/\r\n/g, '\n'));
    await sourceEditor.focus();
    await page.keyboard.press('Control+End');
    await page.keyboard.type(' ');
    const secondDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download .cpd' }).click();
    assert.equal(await readFile(await (await secondDownload).path(), 'utf8'),
      original.replace('?{3}m', '?{4}m + 1m + 2m + 3m\r\n\'Extra comment') + ' ');
    assert.equal(await readFile(samplePath, 'utf8'), original);

    await sourceEditor.fill("'Error test\nbad = )\n'<img src=x onerror=\"parent.wysiwygInjected=1\">");
    await sourceEditor.press('Control+Home');
    await sourceEditor.dispatchEvent('select');
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('focused-rendered');
    await frame.locator('[data-line="2"]').filter({ hasText: /error/i }).first().waitFor();
    assert.equal(await frame.locator('[onerror], img[src="x"]').count(), 0);
    assert.equal(await page.evaluate(() => window.wysiwygInjected), undefined);

    await page.route('**/api/calcpad/wysiwyg/evaluate', route => route.fulfill({ status: 503, body: 'unavailable' }));
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    await sourceEditor.fill("'Still here\nx = 1");
    await sourceEditor.blur();
    await page.getByRole('alert').getByText(/Unable to calculate/).waitFor();
    assert.equal(await sourceEditor.inputValue(), "'Still here\nx = 1");
  } finally {
    await browser.close();
  }
});

test('opens nested relative includes and edits whole control blocks', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('./fixtures/main.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    let conversions = 0;
    page.on('request', request => {
      if (request.url().includes('/api/calcpad/convert')) conversions++;
    });
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('focused-rendered');
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByText('True branch', { exact: false }).waitFor();
    assert.match(await lineText(frame, 4), /= 7/);
    assert.equal(await frame.locator('.hidden-line[data-line="8"]').innerText(), "'False branch");
    assert.equal(await frame.locator('.hidden-line[data-line="7"]').innerText(), '#else');
    assert.equal(await frame.locator('.hidden-line[data-line="9"]').innerText(), '#end if');
    assert.equal(await frame.locator('[data-line="12"]').count(), 0);
    assert.match(await lineText(frame, 10), /Iteration\s+Next\s+Iteration\s+Next/);
    await frame.getByText('Edit control block').click();
    assert.match(await frame.getByRole('textbox', { name: 'Edit block starting at line 14' }).inputValue(),
      /#if 0\n'Invisible\n#end if/);
    await frame.getByRole('textbox', { name: 'Edit block starting at line 14' }).press('Escape');
    await frame.getByText('True branch', { exact: false }).click();
    const block = frame.getByRole('textbox', { name: 'Edit block starting at line 5' });
    assert.equal(await block.inputValue(), "#if result > 5\n'True branch\n#else\n'False branch\n#end if");
    const before = conversions;
    await block.fill("#if result < 5\n'True branch\n#else\n'False branch\n#end if");
    await page.waitForTimeout(300);
    assert.equal(conversions, before);
    await escapeEditor(frame, block);
    await frame.locator('[data-line="5"]:not(.hidden-line)').filter({ hasText: 'False branch' }).waitFor();
    assert.equal(await frame.locator('.hidden-line[data-line="6"]').innerText(), "'True branch");
    await frame.getByText('Iteration', { exact: false }).first().click();
    const loop = frame.getByRole('textbox', { name: 'Edit block starting at line 10' });
    assert.match(await loop.inputValue(), /#for[\s\S]*#loop/);
    const beforeBlur = conversions;
    await loop.fill("#for i = 1 : 1\n'Iteration\n'Next\n#loop");
    await page.getByText('Calcpad WYSIWYG', { exact: true }).click();
    const documentFrame = page.frames().find(item => item !== page.mainFrame());
    await documentFrame.waitForFunction(() =>
      [...document.querySelectorAll('p[data-line="10"], [data-line="10"] p')].filter(p => p.textContent.trim() === 'Next').length === 1);
    assert.equal(conversions, beforeBlur + 1);
    assert.equal(await frame.locator('p[data-line="10"], [data-line="10"] p').filter({ hasText: /^\s*Next\s*$/ }).count(), 1);
    await frame.locator('[data-line="5"]:not(.hidden-line)').filter({ hasText: 'False branch' }).click();
    const invalid = frame.getByRole('textbox', { name: 'Edit block starting at line 5' });
    await invalid.fill("#if )\n'True branch\n#else\n'False branch\n#end if");
    await escapeEditor(frame, invalid);
    await frame.locator('[data-line="5"]').filter({ hasText: /Missing left bracket/ }).first().waitFor();
  } finally {
    await browser.close();
  }
});

test('renders included images, plot output and worksheet CSS in the isolated preview', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('./fixtures/rich.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    const externalRequests = [];
    page.on('requestfinished', request => {
      if (request.url().includes('/untrusted-css-test')) externalRequests.push('completed');
    });
    page.on('requestfailed', request => {
      if (request.url().includes('/untrusted-css-test')) externalRequests.push(request.failure()?.errorText);
    });
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    assert.equal(await page.getByRole('button', { name: /Open/ }).count(), 1);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const image = frame.locator('img[alt="Included diagram"]');
    await image.waitFor();
    await image.evaluate(img => new Promise((resolve, reject) => {
      if (img.complete) return img.naturalWidth ? resolve() : reject(new Error('Image did not load'));
      img.onload = resolve;
      img.onerror = reject;
    }));
    assert.match(await image.getAttribute('src'), /^data:image\/svg\+xml;base64,/);
    await frame.locator('img[data-plot="png"], svg[data-plot="svg"]').first().waitFor();
    assert.equal(await frame.getByText('Styled text').evaluate(el => getComputedStyle(el).color), 'rgb(12, 34, 56)');
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('report');
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.locator('img[alt="Included diagram"]').waitFor();
    assert.match(await report.locator('img[alt="Included diagram"]').getAttribute('src'), /^data:image\/svg\+xml;base64,/);
    assert.equal(await report.getByText('Styled text').evaluate(el => getComputedStyle(el).color), 'rgb(12, 34, 56)');
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    await page.locator('.source-tab-strip > button').filter({ hasText: 'rich.cpd' }).click();
    const source = page.getByRole('textbox', { name: 'Original source: rich.cpd' });
    await source.fill("'Header\n'<style>@import url(\"http://127.0.0.1:9/untrusted-css-test\");</style>\n'<svg xmlns=\"http://www.w3.org/2000/svg\" onload=\"parent.wysiwygInjected=1\"><circle cx=\"5\" cy=\"5\" r=\"5\"/></svg>");
    await source.press('Control+Home');
    await source.dispatchEvent('select');
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('focused-rendered');
    await frame.locator('svg circle').waitFor();
    assert.equal(await frame.locator('#rows svg[onload], #rows [onclick], #rows script, #rows foreignObject').count(), 0);
    assert.equal(await page.evaluate(() => window.wysiwygInjected), undefined);
    await page.waitForTimeout(300);
    assert.ok(externalRequests.every(result => result === 'csp'));
  } finally {
    await browser.close();
  }
});

test('preserves cross-line macro wrappers around plots and subsequent output', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    const path = fileURLToPath(new URL('./fixtures/white-wrapper-main.cpd', import.meta.url));
    const content = `#include white-wrapper.cpd
'<style>body{background-color:lavender}.white-area p{color:rgb(12,34,56)}</style>
StartWhiteDiv$
$Plot{x @ x = 0 : 1}
'<section class="inner" style="border:2px solid red">
'Inside
'</section>
'</div>
'Outside`;
    await page.route('**/api/calcpad/local-worksheet/pick', route => route.fulfill({ json: { path, content } }));
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    const source = page.getByRole('textbox', { name: 'Worksheet source' });
    await source.waitFor();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.locator('.white-area img[data-plot="png"]').waitFor();
    await source.press('Control+Home');
    await source.dispatchEvent('select');
    await mode.selectOption('default');
    const inside = frame.getByText('Inside', { exact: true });
    await inside.waitFor();
    assert.equal(await inside.evaluate(el => getComputedStyle(el).color), 'rgb(12, 34, 56)');
    assert.equal(await inside.evaluate(el => getComputedStyle(el.closest('.white-area')).backgroundColor), 'rgb(255, 255, 255)');
    assert.equal(await inside.evaluate(el => getComputedStyle(el.closest('.inner')).borderTopWidth), '2px');
    assert.equal(await frame.locator('.white-area img[data-plot="png"]').count(), 1);
    assert.equal(await frame.getByText('Outside', { exact: true }).evaluate(el => !!el.closest('.white-area')), false);
    await inside.click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 6' });
    await editor.fill("'Changed");
    await escapeEditor(frame, editor);
    await frame.locator('.white-area').getByText('Changed', { exact: true }).waitFor();
    await mode.selectOption('report');
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.locator('.white-area').getByText('Changed', { exact: true }).waitFor();
    assert.equal(await report.locator('.white-area img[data-plot="png"]').count(), 1);
  } finally {
    await browser.close();
  }
});

test('preserves shared macro containers, sibling selectors and nested list structure', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    const source = page.getByRole('textbox', { name: 'Worksheet source' });
    await source.fill(`#def OpenBox$ = '<div id="shared-box" class="box">
#def CloseBox$ = '</div>
'<style>.box > p + p{color:rgb(17, 34, 51)}</style>
OpenBox$
'<p>First paragraph</p>
#hide
temporary = 3
#show
'<p>Second paragraph</p>
'<ul class="items">
'<li>First item</li>
'<li>Second item</li>
'</ul>
CloseBox$
'After box`);
    await source.blur();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const box = frame.locator('#shared-box');
    await frame.getByText('Second item', { exact: true }).waitFor();
    assert.equal(await box.count(), 1);
    assert.equal(await box.locator(':scope > p').count(), 2);
    assert.equal(await box.getByText('Second paragraph', { exact: true }).evaluate(el => getComputedStyle(el).color), 'rgb(17, 34, 51)');
    assert.equal(await box.locator('ul.items > li').count(), 2);
    assert.equal(await frame.getByText('After box', { exact: true }).evaluate(el => !!el.closest('#shared-box')), false);
    await source.press('Control+Home');
    await source.dispatchEvent('select');
    await mode.selectOption('focused-rendered');
    await frame.getByText('Second paragraph', { exact: true }).click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 9' });
    await editor.fill("'<p>Updated paragraph</p>");
    await escapeEditor(frame, editor);
    await box.getByText('Updated paragraph', { exact: true }).waitFor();
    assert.equal(await box.count(), 1);
    assert.equal(await box.locator('ul.items > li').count(), 2);
    assert.equal(await frame.locator('#rows .hidden-line', { hasText: 'temporary = 3' }).count(), 1);
    await mode.selectOption('default');
    await page.getByRole('region', { name: 'Variables' }).getByRole('button', { name: /^temporary/ }).click();
    await frame.locator('#rows .hidden-line[data-line="7"]:visible').waitFor();
  } finally {
    await browser.close();
  }
});

test('preserves mixed text, generated tables and multiline SVG macros', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    const source = page.getByRole('textbox', { name: 'Worksheet source' });
    await source.fill(`#def Rows$(Count$)
'<table id="macro-table">
#for i = 1 : Count$
'<tr><td>'i'</td></tr>
#loop
'</table>
#end def
'<div id="mixed">Before
'<span>Middle</span>
'After
'</div>
Rows$(3)
#def StartSvg$ = '<svg id="macro-svg" xmlns="http://www.w3.org/2000/svg" width="100" height="50">
StartSvg$
'<g>
'<circle cx="10" cy="10" r="5"/>
'<circle cx="25" cy="10" r="5"/>
'</g>
'</svg>`);
    await source.blur();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.locator('#macro-table tr').nth(2).waitFor();
    let previewText = await frame.locator('#mixed').textContent();
    const previewRows = await frame.locator('#macro-table tr').allTextContents();
    assert.match(previewText, /Before\s*Middle\s*After/);
    assert.deepEqual(previewRows.map(text => text.trim()), ['i = 1', 'i = 2', 'i = 3']);
    const circles = frame.locator('#macro-svg g > circle');
    assert.equal(await circles.count(), 2);
    assert.equal(await circles.first().evaluate(el => el.namespaceURI), 'http://www.w3.org/2000/svg');
    await mode.selectOption('focused-rendered');
    await frame.locator('#rows .source-line[data-line="8"]').click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 8' });
    await editor.fill(`'<div id="mixed">Changed`);
    await escapeEditor(frame, editor);
    await frame.locator('#mixed').filter({ hasText: 'Changed' }).waitFor();
    previewText = await frame.locator('#mixed').textContent();
    await mode.selectOption('report');
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.locator('#macro-table tr').nth(2).waitFor();
    assert.equal(await report.locator('#mixed').textContent(), previewText);
    assert.deepEqual(await report.locator('#macro-table tr').allTextContents(), previewRows);
    assert.equal(await report.locator('#macro-svg g > circle').count(), 2);
  } finally {
    await browser.close();
  }
});

test('preserves unanchored raw HTML text and keeps its source editable', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    const source = page.getByRole('textbox', { name: 'Worksheet source' });
    await source.fill('#html\nPlain text at body level\n<p>Paragraph</p>\n#end html');
    await source.press('Control+End');
    await source.dispatchEvent('select');
    await mode.selectOption('focused-rendered');
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.locator('#rows').getByText('Plain text at body level', { exact: false }).waitFor();
    assert.equal(await frame.locator('#rows .source-line[data-line="2"]').evaluate(el => getComputedStyle(el).color), 'rgb(23, 32, 51)');
    await frame.locator('#rows .source-line[data-line="2"]').click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 2' });
    await editor.fill('Updated plain text');
    await escapeEditor(frame, editor);
    await frame.locator('#rows').getByText('Updated plain text', { exact: false }).waitFor();
    await mode.selectOption('report');
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.getByText('Updated plain text', { exact: false }).waitFor();
  } finally {
    await browser.close();
  }
});

test('renders graphics and macros from the nested ramp example', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('../../../../../Examples/Nested Files Example/187 - 2026 - Waipa Civil - New Ramp_Stiffener Check.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByText('Overall depth required,', { exact: false }).waitFor();
    assert.match(await frame.getByText('Overall depth required,', { exact: false }).innerText(), /111\s*mm/);
    assert.equal(await frame.locator('svg').count(), 2);
    assert.equal(await lineCount(frame, 35, 'svg'), 1);
    assert.equal(await lineCount(frame, 58, 'svg'), 1);
    assert.equal(await lineCount(frame, 35, 'img[data-plot="png"]'), 2);
    assert.equal(await lineCount(frame, 58, 'img[data-plot="png"]'), 2);
    const plotCount = await frame.locator('img[data-plot="png"]').count();
    const label = await frame.locator('[data-line="35"], [data-line="35"] *').filter({ hasText: /^SFD$/ }).last().boundingBox();
    const plot = await frame.locator('[data-line="35"] img[data-plot="png"], img[data-plot="png"][data-line="35"]').first().boundingBox();
    assert.ok(label && plot && label.y + label.height <= plot.y);
    await frame.getByText('Span of Stiffener,', { exact: false }).click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 9' });
    await editor.fill("'Span of Stiffener,'L_stiffener = 300mm");
    await escapeEditor(frame, editor);
    await frame.getByText('Overall depth required,', { exact: false }).filter({ hasText: /121\s*mm/ }).waitFor();
    assert.equal(await frame.locator('svg').count(), 2);
    assert.equal(await frame.locator('img[data-plot="png"]').count(), plotCount);
  } finally {
    await browser.close();
  }
});

test('resolves included images, isolates worksheet CSS sheets and keeps heading counters', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('./fixtures/image-style.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const image = frame.locator('img[alt="Module image"]');
    await image.waitFor();
    assert.match(await image.getAttribute('src'), /^data:image\/svg\+xml;base64,/);
    const second = frame.locator('h2', { hasText: 'Second' });
    await second.waitFor();
    assert.equal(await second.evaluate(el => getComputedStyle(el).color), 'rgb(4, 5, 6)');
  } finally {
    await browser.close();
  }
});

test('keeps the startup editor in the worksheet while evaluation is pending', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  try {
    const page = await browser.newPage();
    await page.route('**/api/calcpad/convert', async route => {
      await gate;
      await route.continue();
    });
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const editor = frame.getByRole('textbox', { name: 'Edit line 1' });
    await editor.waitFor();
    assert.equal(await editor.inputValue(), "'Open a .cpd file to begin.");
    assert.equal(await editor.evaluate(node => !!node.closest('#rows')), true);
    assert.equal(await frame.locator('.hidden-head, .hidden-line').count(), 0);
    release();
    await page.waitForResponse(response => response.url().endsWith('/api/calcpad/convert'));
    await frame.locator('#rows .editing textarea').waitFor();
    assert.equal(await frame.locator('.hidden-head').count(), 0);
    assert.equal(await frame.locator('.hidden-line').count(), 0);
  } finally {
    release();
    await browser.close();
  }
});

test('classifies the startup line as hidden after evaluation confirms it', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => sessionStorage.setItem('calcpad.editor-handoff', JSON.stringify({
      destination: 'wysiwyg', source: "#hide\nx = 2\n#show\n'Visible", filePath: null, title: 'Untitled.cpd', dirty: true,
    })));
    await page.route('**/api/calcpad/convert', async route => {
      await gate;
      await route.continue();
    });
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const editor = frame.getByRole('textbox', { name: 'Edit line 1' });
    await editor.waitFor();
    assert.equal(await editor.evaluate(node => !!node.closest('#rows')), true);
    assert.equal(await frame.locator('.hidden-head, .hidden-line').count(), 0);
    release();
    await frame.getByText('Visible', { exact: true }).waitFor();
    await frame.locator('#rows .editing textarea').waitFor();
    assert.equal(await editor.inputValue(), '#hide');
    await frame.getByRole('button', { name: /Hidden:.*lines 1.3/ }).waitFor();
  } finally {
    release();
    await browser.close();
  }
});

test('creates a new blank worksheet', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'New .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const editor = frame.getByRole('textbox', { name: 'Edit line 1' });
    assert.equal(await editor.inputValue(), '');
    await editor.fill('x = 2 + 3');
    await editor.press('Escape');
    await frame.locator('[data-line="1"]').filter({ hasText: /5/ }).first().waitFor();
    assert.equal(await page.getByRole('alert').count(), 0);
    await page.getByRole('button', { name: 'New .cpd' }).click();
    await frame.getByRole('textbox', { name: 'Edit line 1' }).waitFor();
    assert.equal(await frame.getByRole('textbox', { name: 'Edit line 1' }).inputValue(), '');
    assert.equal(await frame.locator('[data-line="1"]').filter({ hasText: /5/ }).count(), 0);
  } finally {
    await browser.close();
  }
});

test('places hidden groups and working lines between their surrounding content', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    const source = page.getByRole('textbox', { name: 'Worksheet source' });
    await source.fill("'First\n#hide\nx = 2\n#show\n\n'Middle\n#hide\ny = 3\n#show\n'Last");
    await source.blur();
    await mode.selectOption('default');
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByRole('textbox', { name: 'Edit line 10' }).press('Escape');
    const first = frame.getByText('First', { exact: true });
    const middle = frame.getByText('Middle', { exact: true });
    const last = frame.getByText('Last', { exact: true });
    await last.waitFor();
    const groups = frame.locator('#rows .hidden-head');
    assert.equal(await groups.count(), 2);
    let positions = await Promise.all([first, groups.nth(0), middle, groups.nth(1), last].map(item => item.boundingBox()));
    assert.ok(positions.every((box, index) => !index || positions[index - 1].y < box.y));
    const blank = frame.locator('#rows [data-line="5"]');
    assert.equal(await blank.isVisible(), true);
    assert.ok((await groups.first().boundingBox()).y < (await blank.boundingBox()).y &&
      (await blank.boundingBox()).y < (await middle.boundingBox()).y);
    await groups.first().click();
    const hidden = frame.locator('.hidden-line[data-line="3"]');
    assert.equal(await hidden.isVisible(), true);
    positions = await Promise.all([first, hidden, middle].map(item => item.boundingBox()));
    assert.ok(positions[0].y < positions[1].y && positions[1].y < positions[2].y);
    await mode.selectOption('focused-rendered');
    positions = await Promise.all([first, hidden, middle, frame.locator('.hidden-line[data-line="8"]'), last].map(item => item.boundingBox()));
    assert.ok(positions.every((box, index) => !index || positions[index - 1].y < box.y));
    await hidden.click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 3' });
    positions = await Promise.all([first, editor, middle].map(item => item.boundingBox()));
    assert.ok(positions[0].y < positions[1].y && positions[1].y < positions[2].y);
    await escapeEditor(frame, editor);
    await mode.selectOption('report');
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.getByText('Last', { exact: true }).waitFor();
    assert.equal(await report.getByText('x = 2', { exact: true }).count(), 0);
    assert.equal(await report.getByText('y = 3', { exact: true }).count(), 0);
  } finally {
    await browser.close();
  }
});

test('shows hidden lines in gray and keeps them editable', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('./fixtures/hidden.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('focused-rendered');
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByText('Tail').waitFor();
    assert.equal(await frame.locator('.hidden-line').count(), 4);
    assert.equal(await frame.locator('.hidden-line').first().evaluate(el => getComputedStyle(el).color), 'rgb(138, 143, 152)');
    await frame.locator('.hidden-line', { hasText: 'a = 1' }).click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 2' });
    assert.equal(await editor.inputValue(), 'a = 1');
    await editor.fill('a = 5');
    await editor.press('Escape');
    await frame.locator('.hidden-line', { hasText: 'a = 5' }).waitFor();
  } finally {
    await browser.close();
  }
});

test('Default mode groups hidden lines and allows expanding and editing them', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('./fixtures/hidden.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByText('Tail').waitFor();
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    assert.equal(await mode.inputValue(), 'default');
    await mode.selectOption('default');
    const group = frame.getByRole('button', { name: /Hidden:.*lines 1.4/ });
    await group.waitFor();
    assert.equal(await group.getAttribute('aria-expanded'), 'false');
    assert.equal(await frame.locator('.hidden-line:visible').count(), 0);
    await group.click();
    assert.equal(await group.getAttribute('aria-expanded'), 'true');
    assert.equal(await frame.locator('.hidden-line:visible').count(), 4);
    await frame.locator('.hidden-line', { hasText: 'a = 1' }).click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 2' });
    await editor.fill('a = 5');
    await editor.press('Escape');
    await frame.locator('.hidden-line', { hasText: 'a = 5' }).waitFor();
    await group.click();
    assert.equal(await frame.locator('.hidden-line:visible').count(), 0);
    await mode.selectOption('focused-rendered');
    assert.equal(await frame.locator('.hidden-line:visible').count(), 4);
    await mode.selectOption('default');
    await page.reload();
    assert.equal(await mode.inputValue(), 'default');
  } finally {
    await browser.close();
  }
});

test('Default mode groups long runs and hidden lines inside control blocks', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    const hidden = Array.from({ length: 122 }, (_, i) => `a${i} = ${i}`);
    hidden.splice(20, 0, '');
    const lines = ['#hide', ...hidden, '#show',
      '#if 1', "'Visible branch", '#else', "'Hidden branch", '#end if'];
    await page.getByRole('textbox', { name: 'Worksheet source' }).fill(lines.join('\n'));
    await mode.selectOption('default');
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByRole('textbox', { name: 'Edit block starting at line 126' }).press('Escape');
    await frame.getByText('Visible branch', { exact: true }).waitFor();
    const groups = frame.locator('.hidden-head');
    assert.equal(await groups.count(), 3);
    assert.match(await groups.first().innerText(), /lines 1.21/);
    await groups.first().click();
    assert.equal(await frame.locator('.empty[data-line="22"]:visible').count(), 1);
    await frame.getByRole('button', { name: /lines 126.130/ }).click();
    assert.equal(await frame.locator('.hidden-line[data-line="129"]').innerText(), "'Hidden branch");
    await mode.selectOption('focused-rendered');
    const positions = await Promise.all([
      frame.locator('.hidden-line[data-line="126"]'),
      frame.getByText('Visible branch', { exact: true }),
      frame.locator('.hidden-line[data-line="129"]'),
    ].map(item => item.boundingBox()));
    assert.ok(positions[0].y < positions[1].y && positions[1].y < positions[2].y);
    await frame.locator('.hidden-line[data-line="129"]').click();
    assert.match(await frame.getByRole('textbox', { name: 'Edit block starting at line 126' }).inputValue(), /Hidden branch/);
  } finally {
    await browser.close();
  }
});

test('switches modes with source line numbers and print-specific visibility', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    assert.equal(await mode.inputValue(), 'default');
    await mode.selectOption('source-all');
    const source = page.getByRole('textbox', { name: 'Worksheet source' });
    const lines = ["#pre", "'Screen only", '#end pre', '#post', "'Print only", '#end post', '#hide', 'x = 2', '#show'];
    lines.push(...Array.from({ length: 100 }, (_, i) => `'Line ${i + 10}`));
    await source.fill(lines.join('\n'));
    const gutter = page.locator('.source-gutter');
    assert.equal((await gutter.innerText()).split('\n').length, lines.length);
    await source.evaluate(el => { el.scrollTop = 500; el.dispatchEvent(new Event('scroll')); });
    assert.equal(await gutter.evaluate(el => el.scrollTop), await source.evaluate(el => el.scrollTop));
    await mode.selectOption('focused-rendered');
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByText('Screen only', { exact: true }).waitFor();
    await frame.locator('.line-number[data-number="8"]').waitFor();
    assert.equal(await frame.locator('.hidden-line[data-line="8"]').innerText(), 'x = 2');
    await mode.selectOption('report');
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.getByText('Print only', { exact: true }).waitFor();
    assert.equal(await report.getByText('Screen only', { exact: true }).count(), 0);
    assert.equal(await report.getByText('x = 2', { exact: true }).count(), 0);
    assert.equal(await report.locator('.line-number, .hidden-line').count(), 0);
    await page.reload();
    assert.equal(await mode.inputValue(), 'report');
    await report.getByText('Open a .cpd file to begin.', { exact: false }).waitFor();
  } finally {
    await browser.close();
  }
});

test('renders fractions and radicals consistently in the report and PDF', { timeout: 90000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    await page.getByRole('textbox', { name: 'Worksheet source' }).fill(
      "'<style>.eq var{color:rgb(12, 34, 56)}</style>\nx = 3\ny = 5\n#hide\nsecret = 7\n#show\nz = sqrt(x^2+y^2)/(1.5*x)",
    );
    await mode.selectOption('focused-rendered');
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await escapeEditor(frame, frame.getByRole('textbox', { name: 'Edit line 7' }));
    await frame.locator('.dvl').first().waitFor({ state: 'attached' });
    const styles = async view => ({
      fraction: await view.locator('.dvc').first().evaluate(el => getComputedStyle(el).display),
      bar: await view.locator('.dvl').first().evaluate(el => {
        const style = getComputedStyle(el);
        return [style.display, style.borderBottomStyle, style.borderBottomWidth];
      }),
      radical: await view.locator('.o0').first().evaluate(el => getComputedStyle(el).borderTopStyle),
      variable: await view.locator('.eq var').first().evaluate(el => getComputedStyle(el).color),
    });
    const expected = await styles(frame);
    assert.equal(expected.fraction, 'inline-block');
    assert.deepEqual(expected.bar.slice(0, 2), ['block', 'solid']);
    assert.equal(expected.radical, 'solid');
    assert.equal(expected.variable, 'rgb(12, 34, 56)');

    await mode.selectOption('report');
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.locator('.dvl').first().waitFor({ state: 'attached' });
    assert.deepEqual(await styles(report), expected);
    assert.equal(await report.getByText('secret', { exact: false }).count(), 0);

    const pdfResponse = page.waitForResponse(response => response.url().endsWith('/api/calcpad/pdf'));
    await page.getByRole('checkbox', { name: 'Page view' }).check();
    const response = await pdfResponse;
    assert.equal(response.status(), 200);
    assert.match(response.request().postDataJSON().html, /\.dvl\s*\{/);
    const loading = getDocument({ data: new Uint8Array(await response.body()), useSystemFonts: true });
    try {
      const pdf = await loading.promise;
      const items = (await (await pdf.getPage(1)).getTextContent()).items;
      const numerator = items.find(item => item.str?.includes('+ 5'));
      const denominator = items.find(item => item.str?.includes('1.5') && item.str.includes('3'));
      assert.ok(numerator && denominator, 'fraction numerator and denominator are present in PDF');
      assert.ok(numerator.transform[5] > denominator.transform[5], 'PDF numerator is above denominator');
      assert.doesNotMatch(items.map(item => item.str || '').join(' '), /secret/);
    } finally {
      await loading.destroy();
    }
    await report.locator('.cpd-pdf-page canvas').first().waitFor();
  } finally {
    await browser.close();
  }
});

test('preserves included headers, worksheet fonts, contents and page breaks', { timeout: 90000 }, async () => {
  const path = fileURLToPath(new URL('./fixtures/report-layout.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.locator('table.header th').getByText('Project header').waitFor();
    assert.match(await frame.locator('table.header th').evaluate(el => getComputedStyle(el).fontFamily), /Tahoma/i);
    assert.match(await frame.locator('.eq').first().evaluate(el => getComputedStyle(el).fontFamily), /Tahoma/i);
    assert.deepEqual(await frame.locator('#toc a').allTextContents(), ['1. First heading', '1.1. Second heading']);
    await frame.locator('.page-break-marker').first().waitFor({ state: 'attached' });
    const marker = await frame.locator('.page-break-marker').first().evaluate(el => {
      const { x, width } = el.getBoundingClientRect();
      return { x, width };
    });
    const viewport = await frame.locator('body').evaluate(() => document.documentElement.clientWidth);
    assert.ok(marker.x <= 1 && marker.width >= viewport - 2, 'page break spans the canvas');
    await frame.locator('#toc a').last().click();
    assert.equal(await frame.getByRole('textbox').count(), 0);
    assert.equal(await page.evaluate(() => window.wysiwygInjected), undefined);

    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('report');
    let report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.locator('#toc a').first().waitFor();
    assert.deepEqual(await report.locator('#toc a').allTextContents(), ['1. First heading', '1.1. Second heading']);
    assert.match(await report.locator('table.header th').evaluate(el => getComputedStyle(el).fontFamily), /Tahoma/i);
    assert.equal(await report.locator('table.header').evaluate(el => getComputedStyle(el).borderCollapse), 'collapse');
    assert.match(await report.locator('.eq').first().evaluate(el => getComputedStyle(el).fontFamily), /Tahoma/i);
    const pdfResponse = page.waitForResponse(response => response.url().endsWith('/api/calcpad/pdf'));
    await page.getByRole('checkbox', { name: 'Page view' }).check();
    const response = await pdfResponse;
    assert.equal(response.status(), 200);
    const loading = getDocument({ data: new Uint8Array(await response.body()), useSystemFonts: true });
    const pdf = await loading.promise;
    assert.ok(pdf.numPages >= 2);
    const firstPageText = (await (await pdf.getPage(1)).getTextContent()).items.map(item => item.str || '').join(' ');
    assert.match(firstPageText, /1\.\s+First heading/);
    report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.locator('.cpd-pdf-page canvas').first().waitFor();
    assert.equal(await report.locator('.cpd-pdf-page').count(), pdf.numPages);
    assert.equal(await report.locator('#cpd-pdf-page').textContent(), `Page 1 of ${pdf.numPages}`);
    await loading.destroy();
    await page.getByRole('checkbox', { name: 'Page view' }).uncheck();
    await report.locator('#toc a').first().waitFor();
  } finally {
    await browser.close();
  }
});

test('inserts an automatic contents page with estimated page numbers', { timeout: 90000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    await page.getByRole('textbox', { name: 'Worksheet source' }).fill(`'<h1>Alpha</h1>
a = 1
'<h2>Beta</h2>
'<h3>Gamma</h3>
'<h4>Too deep</h4>
'<style>.brk{break-before:page}</style><h1 class="brk">Delta</h1>`);
    await mode.selectOption('default');
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.locator('h1').first().waitFor();
    assert.equal(await frame.locator('#toc').count(), 0);
    await page.getByRole('checkbox', { name: 'Auto contents' }).check();
    await frame.locator('#toc a').first().waitFor();
    assert.deepEqual(await frame.locator('#toc a').allTextContents(), ['1. Alpha', '1.1. Beta', '1.1.1. Gamma', '2. Delta']);
    await frame.locator('#toc .toc-page').nth(3).waitFor();
    const pages = await frame.locator('#toc .toc-page').allTextContents();
    assert.ok(pages.every(page => /^\d+$/.test(page)));
    assert.equal(pages[0], '2');
    assert.ok(Number(pages[3]) > Number(pages[2]));
    await mode.selectOption('report');
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.locator('#toc a').first().waitFor();
    assert.equal(await report.locator('#toc a').count(), 4);
    await page.getByRole('checkbox', { name: 'Auto contents' }).uncheck();
    await page.waitForFunction(() => !document.querySelector('iframe[title="Worksheet report"]')?.getAttribute('srcdoc')?.includes('id="toc"'));
  } finally {
    await browser.close();
  }
});

test('switches classic equation styling across editable view, report and PDF', { timeout: 90000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    const style = page.getByRole('combobox', { name: 'Equation style' });
    assert.equal(await style.inputValue(), 'worksheet');
    await mode.selectOption('source-all');
    const source = page.getByRole('textbox', { name: 'Worksheet source' });
    const content = `'<style>.eq,.eq sub{font-family:Tahoma!important}.eq var{color:red!important}</style>
L_box = 3m
Area = L_box^2`;
    await source.fill(content);
    await mode.selectOption('default');
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByRole('textbox', { name: 'Edit line 3' }).press('Escape');
    await frame.locator('.eq var').first().waitFor();
    assert.match(await frame.locator('.eq').first().evaluate(el => getComputedStyle(el).fontFamily), /Tahoma/i);
    assert.equal(await frame.locator('.eq var').first().evaluate(el => getComputedStyle(el).color), 'rgb(255, 0, 0)');

    await style.selectOption('classic');
    await frame.locator('.eq').first().evaluate(el => new Promise(resolve => {
      const check = () => getComputedStyle(el).fontFamily.includes('Georgia Pro') ? resolve() : requestAnimationFrame(check);
      check();
    }));
    assert.match(await frame.locator('.eq').first().evaluate(el => getComputedStyle(el).fontFamily), /Georgia Pro/);
    assert.equal(await frame.locator('.eq var').first().evaluate(el => getComputedStyle(el).color), 'rgb(0, 102, 221)');
    assert.equal(await frame.locator('.eq i').first().evaluate(el => getComputedStyle(el).color), 'rgb(0, 136, 102)');
    assert.match(await frame.locator('.eq sub').first().evaluate(el => getComputedStyle(el).fontFamily), /Calibri/);
    assert.match(await frame.locator('.eq sup.unit').first().evaluate(el => getComputedStyle(el).fontFamily), /Calibri/);

    await mode.selectOption('report');
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.locator('.eq').first().waitFor();
    assert.match(await report.locator('.eq').first().evaluate(el => getComputedStyle(el).fontFamily), /Georgia Pro/);
    assert.equal(await report.locator('.eq var').first().evaluate(el => getComputedStyle(el).color), 'rgb(0, 102, 221)');
    const pdfRequest = page.waitForRequest(request => request.url().endsWith('/api/calcpad/pdf'));
    await page.getByRole('checkbox', { name: 'Page view' }).check();
    assert.match((await pdfRequest).postDataJSON().html, /font-family: 'Georgia Pro'/);
    await report.locator('.cpd-pdf-page canvas').first().waitFor();
    await page.getByRole('checkbox', { name: 'Page view' }).uncheck();
    await report.locator('.eq').first().waitFor();

    const exportRequest = page.waitForRequest(request => request.url().endsWith('/api/calcpad/pdf'));
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to PDF' }).click();
    assert.match((await exportRequest).postDataJSON().html, /font-family: 'Georgia Pro'/);
    await download;
    await style.selectOption('worksheet');
    await page.waitForFunction(() => {
      const report = document.querySelector('iframe[title="Worksheet report"]');
      return report && !report.getAttribute('srcdoc').includes('data-equation-style="classic"');
    });
    await report.locator('.eq').first().waitFor();
    assert.match(await report.locator('.eq').first().evaluate(el => getComputedStyle(el).fontFamily), /Tahoma/i);
    assert.equal(await report.locator('.eq var').first().evaluate(el => getComputedStyle(el).color), 'rgb(255, 0, 0)');
    const worksheetPdf = page.waitForRequest(request => request.url().endsWith('/api/calcpad/pdf'));
    const worksheetDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to PDF' }).click();
    assert.doesNotMatch((await worksheetPdf).postDataJSON().html, /data-equation-style="classic"/);
    await worksheetDownload;
    await mode.selectOption('source-all');
    assert.equal(await source.inputValue(), content);
    await style.selectOption('classic');
    await page.reload();
    assert.equal(await style.inputValue(), 'classic');
  } finally {
    await browser.close();
  }
});

test('exports the current source to PDF and reports export failures', { timeout: 90000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    const source = page.getByRole('textbox', { name: 'Worksheet source' });
    await source.fill("#pre\n'Screen only\n#end pre\n#post\n'PDF current unsaved content\n#end post\n#hide\nhidden_value = 7\n#show");
    const request = page.waitForRequest(req => req.url().endsWith('/api/calcpad/convert') && req.postDataJSON().forPrint);
    const pdfRequest = page.waitForRequest(req => req.url().endsWith('/api/calcpad/pdf'));
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to PDF' }).click();
    assert.match((await request).postDataJSON().content, /PDF current unsaved content/);
    assert.equal((await pdfRequest).postDataJSON().staticHtml, true);
    const file = await download;
    assert.equal(file.suggestedFilename(), 'Untitled.pdf');
    const bytes = await readFile(await file.path());
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
    const loading = getDocument({ data: new Uint8Array(bytes), useSystemFonts: true });
    const pdf = await loading.promise;
    const content = await (await pdf.getPage(1)).getTextContent();
    const text = content.items.map(item => item.str || '').join(' ');
    assert.match(text, /PDF current unsaved content/);
    assert.doesNotMatch(text, /Screen only|hidden_value/);
    await loading.destroy();
    await page.route('**/api/calcpad/pdf', route => route.fulfill({
      status: 503, json: { error: 'Browser unavailable', message: 'Install a browser to export.' },
    }));
    await page.getByRole('button', { name: 'Export to PDF' }).click();
    await page.getByRole('alert').getByText('Unable to export PDF: Install a browser to export.').waitFor();
  } finally {
    await browser.close();
  }
});

test('exports large static reports with embedded images and rejects broken images', { timeout: 90000 }, async () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">' +
    '<rect width="10" height="10" fill="red"/><!--' + 'a'.repeat(6500000) + '--></svg>';
  const image = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  const html = `<html><body><p>Large static report</p>${Array(3).fill(`<img src="${image}">`).join('')}</body></html>`;
  const response = await fetch(`${baseUrl}/api/calcpad/pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ html, staticHtml: true }),
    signal: AbortSignal.timeout(45000),
  });
  assert.equal(response.status, 200);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const loading = getDocument({ data: bytes, useSystemFonts: true });
  const pdf = await loading.promise;
  const text = (await (await pdf.getPage(1)).getTextContent()).items.map(item => item.str || '').join(' ');
  assert.match(text, /Large static report/);
  await loading.destroy();

  const broken = await fetch(`${baseUrl}/api/calcpad/pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ html: '<img src="data:image/png;base64,AAAA">', staticHtml: true }),
    signal: AbortSignal.timeout(45000),
  });
  assert.equal(broken.status, 500);
  assert.match((await broken.json()).message, /Unable to render 1 image/);
});

test('does not replace a newer report with a delayed response', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    let releaseOld;
    let markOldStarted;
    const oldStarted = new Promise(resolve => { markOldStarted = resolve; });
    const oldReleased = new Promise(resolve => { releaseOld = resolve; });
    await page.route('**/api/calcpad/convert', async route => {
      const request = route.request().postDataJSON();
      if (!request.forPrint) return route.continue();
      if (request.content.includes('Old report')) {
        markOldStarted();
        await oldReleased;
        return route.fulfill({ contentType: 'text/html', body: '<html><body>Old report</body></html>' });
      }
      return route.fulfill({ contentType: 'text/html', body: '<html><body>New report</body></html>' });
    });
    await page.route('**/api/calcpad/local-worksheet/pick', route => route.fulfill({
      json: { path: 'C:\\worksheet.cpd', content: "'New report" },
    }));
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const mode = page.getByRole('combobox', { name: 'Display mode' });
    await mode.selectOption('source-all');
    await page.getByRole('textbox', { name: 'Worksheet source' }).fill("'Old report");
    await mode.selectOption('report');
    await oldStarted;
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const report = page.frameLocator('iframe[title="Worksheet report"]');
    await report.getByText('New report', { exact: true }).waitFor();
    releaseOld();
    await page.waitForTimeout(300);
    assert.equal(await report.getByText('Old report', { exact: true }).count(), 0);
    assert.equal(await report.getByText('New report', { exact: true }).count(), 1);
  } finally {
    await browser.close();
  }
});

test('keeps later lines separate when an included header leaves a table open', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('../../../../../Examples/Nested Files Example/187 - 2026 - Waipa Civil - New Ramp.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const heading = frame.locator('[data-line="20"] h1, h1[data-line="20"]');
    await heading.waitFor();
    await heading.click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 20' });
    assert.equal(await editor.inputValue(), "'<h1>Introduction</h1>");
    assert.equal(await frame.locator('[data-line="24"] h1, h1[data-line="24"]').count(), 1);
  } finally {
    await browser.close();
  }
});

test('edits a single table cell from its rendered cell', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('./fixtures/table.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const table = frame.locator('table.bordered');
    await table.waitFor();
    assert.equal(await table.locator('td').count(), 4);
    await table.locator('td', { hasText: '12 = 12' }).click();
    const input = frame.getByRole('textbox', { name: 'Edit cell 2 of line 6' });
    assert.equal(await input.inputValue(), "'12'");
    await input.fill("'15'");
    await input.press('Enter');
    await table.locator('td', { hasText: '15 = 15' }).waitFor();
    assert.equal(await table.locator('td').count(), 4);
    await frame.getByText('Edit table code').click();
    const block = frame.getByRole('textbox', { name: 'Edit block starting at line 1' });
    assert.match(await block.inputValue(), /<tr><td>'11'<\/td><td>'15'<\/td><\/tr>\n'<tr><td>'21'<\/td><td>'22'<\/td><\/tr>/);
  } finally {
    await browser.close();
  }
});

test('inserts headings with Ctrl+digit and lists outline and variables', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'New .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    let editor = frame.getByRole('textbox', { name: 'Edit line 1' });
    await editor.press('Control+1');
    editor = frame.getByRole('textbox', { name: 'Edit line 1' });
    await editor.waitFor();
    assert.equal(await editor.inputValue(), "'<h1></h1>");
    await editor.pressSequentially('Intro');
    assert.equal(await editor.inputValue(), "'<h1>Intro</h1>");
    await editor.press('Control+2');
    assert.equal(await frame.getByRole('textbox', { name: 'Edit line 1' }).inputValue(), "'<h2>Intro</h2>");
    await page.getByRole('button', { name: 'Heading 3' }).click();
    assert.equal(await frame.getByRole('textbox', { name: 'Edit line 1' }).inputValue(), "'<h3>Intro</h3>");
    await frame.getByRole('textbox', { name: 'Edit line 1' }).fill("'<h3>Intro</h3>\nx = 3");
    await frame.getByRole('textbox').press('Escape');
    await frame.getByText('x = 3').click();
    const code = frame.getByRole('textbox', { name: 'Edit line 2' });
    await code.waitFor();
    await code.press('Control+1');
    const third = frame.getByRole('textbox', { name: 'Edit line 3' });
    await third.waitFor();
    assert.equal(await third.inputValue(), "'<h1></h1>");
    await third.pressSequentially('Next');
    await third.press('Escape');
    await frame.locator('h1', { hasText: 'Next' }).waitFor();
    const nav = page.getByRole('navigation', { name: 'Document outline' });
    await nav.getByRole('button', { name: 'Next' }).waitFor();
    assert.equal(await nav.getByRole('button', { name: 'Intro' }).count(), 1);
    await page.getByRole('region', { name: 'Variables' }).getByRole('button', { name: /^x/ }).waitFor();
  } finally {
    await browser.close();
  }
});

test('outline navigates and the variables pane lists definitions', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('../../../../../Examples/Sample file.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const nav = page.getByRole('navigation', { name: 'Document outline' });
    await nav.getByRole('button', { name: 'Area', exact: true }).waitFor();
    const variables = page.getByRole('region', { name: 'Variables' });
    await variables.locator('li').first().waitFor();
    assert.ok(await variables.getByRole('button', { name: /A_floor/ }).count() > 0);
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await nav.getByRole('button', { name: 'Area', exact: true }).click();
    await frame.locator('h2.flash', { hasText: 'Area' }).waitFor();
  } finally {
    await browser.close();
  }
});

test('places blank lines and their editors in worksheet order', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'New .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    let editor = frame.getByRole('textbox', { name: 'Edit line 1' });
    for (const [index, text] of ["'First line entered", "'Second line entered", "'This is the third line"].entries()) {
      await editor.fill(text);
      await editor.press('Enter');
      editor = frame.getByRole('textbox', { name: `Edit line ${index + 2}` });
      await editor.waitFor();
    }
    await frame.getByText('This is the third line', { exact: true }).waitFor();
    assert.equal(await frame.locator('.hidden-head, .hidden-line').count(), 0);
    assert.equal(await editor.evaluate(node => node.closest('#rows') !== null), true);
    assert.ok((await editor.boundingBox()).y > (await frame.getByText('This is the third line', { exact: true }).boundingBox()).y);
    await editor.fill("'Fourth line");
    assert.equal(await editor.evaluate(node => node.closest('#rows') !== null), true);

    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    const source = page.getByRole('textbox', { name: 'Worksheet source' });
    await source.fill("'Before\n\n'After");
    await source.blur();
    await frame.getByText('After', { exact: true }).waitFor();
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('focused-rendered');
    await frame.locator('#rows [data-line="2"]').click();
    editor = frame.getByRole('textbox', { name: 'Edit line 2' });
    const before = await frame.getByText('Before', { exact: true }).boundingBox();
    const middle = await editor.boundingBox();
    const after = await frame.getByText('After', { exact: true }).boundingBox();
    assert.ok(before.y < middle.y && middle.y < after.y);
    assert.equal(await frame.locator('.hidden-head, .hidden-line').count(), 0);

    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('source-all');
    await source.fill("'<div id=\"box\">\n'<p>First</p>\n\n'<p>Last</p>\n'</div>");
    await source.blur();
    await frame.locator('#box').getByText('Last', { exact: true }).waitFor();
    await page.getByRole('combobox', { name: 'Display mode' }).selectOption('focused-rendered');
    await frame.locator('#box [data-line="3"]').click();
    editor = frame.getByRole('textbox', { name: 'Edit line 3' });
    assert.equal(await editor.evaluate(node => node.closest('#box') !== null), true);
    const first = await frame.getByText('First', { exact: true }).boundingBox();
    const nestedMiddle = await editor.boundingBox();
    const last = await frame.getByText('Last', { exact: true }).boundingBox();
    assert.ok(first.y < nestedMiddle.y && nestedMiddle.y < last.y);
  } finally {
    await browser.close();
  }
});

test('Greek, bold and italic shortcuts, Enter navigation and autocomplete', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'New .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const first = frame.getByRole('textbox', { name: 'Edit line 1' });
    await first.pressSequentially('A = p');
    await first.press('Control+g');
    await first.waitFor();
    await frame.getByRole('textbox', { name: 'Edit line 1' }).and(frame.locator('textarea')).evaluate(node => node.value === 'A = π' || Promise.reject(new Error(node.value)));
    await first.press('Control+g');
    assert.equal(await first.inputValue(), 'A = p');
    await first.press('Control+a');
    await first.pressSequentially("'text");
    await first.press('Control+a');
    await first.press('Control+b');
    assert.equal(await first.inputValue(), "<strong>'text</strong>");
    await first.press('Control+b');
    await first.press('Control+i');
    assert.equal(await first.inputValue(), "<em>'text</em>");
    await first.press('Control+a');
    await first.pressSequentially('width = 3');
    await first.press('Shift+Enter');
    await first.pressSequentially('w');
    assert.equal(await first.inputValue(), 'width = 3\nw');
    await first.press('Control+a');
    await first.pressSequentially('width = 3');
    await first.press('Enter');
    const second = frame.getByRole('textbox', { name: 'Edit line 2' });
    await second.waitFor();
    await second.pressSequentially('wid');
    const options = frame.getByRole('listbox', { name: 'Suggestions' });
    await options.getByText('width').first().waitFor();
    await second.press('Tab');
    assert.equal(await second.inputValue(), 'width');
    await second.press('Control+a');
    await second.pressSequentially('sqr');
    await options.getByText('sqrt(x)').waitFor();
    await options.getByText('sqrt(x)').click();
    assert.equal(await second.inputValue(), 'sqrt()');
    await second.pressSequentially('4');
    await second.press('Enter');
    await frame.getByRole('textbox', { name: 'Edit line 3' }).waitFor();
  } finally {
    await browser.close();
  }
});

test('autocompletes $-methods, macros and blocks; panes collapse; file browser and inserts work', { timeout: 90000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
    const page = await context.newPage();
    page.on('dialog', dialog => dialog.accept());
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'New .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const options = frame.getByRole('listbox', { name: 'Suggestions' });
    const first = frame.getByRole('textbox', { name: 'Edit line 1' });
    await first.pressSequentially('$Pl');
    await options.getByText('$Plot{f(x) @ x = a : b}').waitFor();
    await first.press('Control+a');
    await first.pressSequentially('root');
    await options.getByText('$Root{f(x) @ x = a : b}').waitFor();
    await options.getByText('$Root{f(x) @ x = a : b}').click();
    assert.equal(await first.inputValue(), '$Root{ @  =  : }');
    assert.equal(await first.evaluate(node => node.selectionStart), 6);
    await first.press('Tab');
    assert.equal(await first.evaluate(node => node.selectionStart), 9);
    await first.press('Control+a');
    await first.pressSequentially('#def tw$ = 2');
    await first.press('Enter');
    const second = frame.getByRole('textbox', { name: 'Edit line 2' });
    await second.pressSequentially('tw');
    // Definitions arrive after the first line is evaluated, so retype until they do.
    for (let attempt = 0; attempt < 20 && !(await options.getByText('tw$').count()); attempt++) {
      await page.waitForTimeout(500);
      await second.press('Backspace');
      await second.pressSequentially('w');
    }
    await options.getByText('tw$').waitFor();
    await second.press('Control+a');
    await second.pressSequentially('#if x > 1');
    await second.press('Enter');
    assert.equal(await second.inputValue(), '#if x > 1\n\t\n#end if');
    assert.equal(await second.evaluate(node => node.selectionStart), 11);
    await second.press('Control+a');
    await second.pressSequentially('#fo');
    await options.getByText('#for...#loop').click();
    assert.equal(await second.inputValue(), '#for  =  : \n\t\n#loop');
    await second.press('Control+a');
    await second.press('Delete');

    await page.getByRole('button', { name: 'Insert table' }).click();
    await page.getByRole('button', { name: 'Insert', exact: true }).click();
    await frame.locator('table.bordered').waitFor();

    await page.getByRole('button', { name: 'Collapse left pane' }).click();
    assert.equal(await page.getByRole('navigation', { name: 'Document outline' }).count(), 0);
    await page.getByRole('button', { name: 'Expand left pane' }).click();
    await page.getByRole('navigation', { name: 'Document outline' }).waitFor();
    await page.getByRole('button', { name: 'Collapse right pane' }).click();
    await page.getByRole('button', { name: 'Expand right pane' }).click();

    const nested = fileURLToPath(new URL('./fixtures/nested', import.meta.url));
    const files = page.getByRole('region', { name: 'File browser' });
    await page.route('**/api/calcpad/local-worksheet/pick', route =>
      route.fulfill({ json: { path: `${nested}\\main.cpd`, content: "'hello" } }));
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    await files.getByRole('treeitem').first().waitFor();
    const item = files.getByRole('treeitem').first().getByRole('button');
    await item.click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Copy relative path' }).click();
    await page.getByText('Copied relative path').waitFor();
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^\.\\/);
    await item.click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Copy absolute path' }).click();
    await page.getByText('Copied absolute path').waitFor();
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^[A-Za-z]:\\/);
    assert.equal(await page.getByRole('link', { name: 'Help' }).getAttribute('href'), 'https://imartincei.github.io/CalcpadCE/');
  } finally {
    await browser.close();
  }
});

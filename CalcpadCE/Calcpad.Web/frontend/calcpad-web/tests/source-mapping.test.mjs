import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright';

const baseUrl = process.env.WYSIWYG_BASE_URL;
const browserPath = process.env.BROWSER_PATH
  || (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : undefined);

test('opening an included file preserves independent display modes', { timeout: 90000 }, async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'calcpad-source-map-'));
  const root = path.join(directory, 'main.cpd');
  const include = path.join(directory, 'part.cpd');
  const source = "'Root\n#include part.cpd\n'End";
  await writeFile(root, source);
  await writeFile(include, 'u = 3\nv = 4');
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    const opened = await page.request.post(`${baseUrl}/api/calcpad/local-worksheet`, { data: { path: root } });
    assert.ok(opened.ok());
    const rootFile = await opened.json();
    await page.route('**/api/calcpad/local-worksheet/pick', route => route.fulfill({ json: rootFile }));
    await page.goto(`${baseUrl}/wysiwyg.html`);
    const evaluation = page.waitForResponse(response => response.url().endsWith('/api/calcpad/wysiwyg/evaluate')
      && response.request().postDataJSON().content === source);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const result = await (await evaluation).json();
    assert.equal(result.completeness, 'complete', JSON.stringify(result.diagnostics));
    const includedLine = result.expandedLines.find(line => line.text === 'v = 4').number;
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const popup = page.waitForEvent('popup');
    await frame.locator(`[data-expanded-line="${includedLine}"]`).first().click();
    const includedPage = await popup;
    await includedPage.getByRole('combobox', { name: 'Display mode' }).waitFor();
    const originalMode = page.getByRole('combobox', { name: 'Display mode' });
    const includedMode = includedPage.getByRole('combobox', { name: 'Display mode' });
    assert.equal(await originalMode.inputValue(), 'default');
    assert.equal(await includedMode.inputValue(), 'default');
    await includedPage.waitForFunction(() => document.querySelector('.filename')?.textContent?.includes('part.cpd'));
    assert.match(await includedPage.locator('.filename').innerText(), /part\.cpd/);
    assert.match(await page.locator('.filename').innerText(), /main\.cpd/);

    await includedMode.selectOption('focused-rendered');
    assert.equal(await originalMode.inputValue(), 'default');
    await originalMode.selectOption('source-all');
    assert.equal(await includedMode.inputValue(), 'focused-rendered');
    await includedMode.selectOption('source-all');
    assert.equal(await originalMode.inputValue(), 'source-all');
    const sourceEditor = includedPage.getByRole('textbox', { name: 'Worksheet source' });
    await sourceEditor.waitFor();
    await includedPage.waitForFunction(target => {
      const editor = document.querySelector('textarea[aria-label="Worksheet source"]');
      return editor && editor.selectionStart === target;
    }, 'u = 3\n'.length);
    assert.equal(await sourceEditor.evaluate(element => element.selectionStart), 'u = 3\n'.length);
  } finally {
    await browser.close();
    await rm(directory, { recursive: true, force: true });
  }
});

test('ordinary rendered lines remain editable through multiple keystrokes', { timeout: 30000 }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await page.route('**/api/calcpad/local-worksheet/pick', route => route.fulfill({
      json: { path: path.join(os.tmpdir(), 'calcpad-inline-test.cpd'), content: 'x = 1\ny = x*2' },
    }));
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    const x = frame.locator('[data-source-line="1"]').first();
    await x.waitFor();
    await x.click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 1' });
    await editor.press('End');
    await editor.pressSequentially(' + 2');
    await editor.press('Escape');
    await frame.locator('[data-source-line="2"]').filter({ hasText: /=\s*6/ }).waitFor();
  } finally {
    await browser.close();
  }
});

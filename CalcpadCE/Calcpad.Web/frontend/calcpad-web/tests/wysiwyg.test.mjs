import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { chromium } from 'playwright';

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
  const content = await readFile(path, 'utf8');
  await page.route('**/api/calcpad/local-worksheet/pick', route => route.fulfill({ json: { path, content } }));
}

test('opens, edits, recalculates and toggles the sample worksheet', { timeout: 60000 }, async () => {
  assert.ok(baseUrl, 'Set WYSIWYG_BASE_URL to the running local web editor URL.');
  const original = await readFile(samplePath, 'utf8');
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    page.on('dialog', dialog => dialog.accept());
    let conversions = 0;
    page.on('request', request => {
      if (request.url().includes('/api/calcpad/convert')) conversions++;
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
    await page.getByRole('checkbox', { name: 'Show code everywhere' }).check();
    const sourceEditor = page.getByRole('textbox', { name: 'Worksheet source' });
    assert.equal(await sourceEditor.inputValue(), original.replace('?{3}m', '?{4}m').replace(/\r\n/g, '\n'));
    await page.getByRole('checkbox', { name: 'Show code everywhere' }).uncheck();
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
    await page.getByRole('checkbox', { name: 'Show code everywhere' }).check();
    assert.equal(await sourceEditor.inputValue(), original.replace('?{3}m', '?{4}m + 1m + 2m + 3m').replace(/\r\n/g, '\n'));
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download .cpd' }).click();
    const download = await downloadPromise;
    assert.equal(await readFile(await download.path(), 'utf8'), original.replace('?{3}m', '?{4}m + 1m + 2m + 3m'));

    await page.getByRole('checkbox', { name: 'Show code everywhere' }).uncheck();
    const line = frame.getByRole('textbox', { name: 'Edit line 6' });
    await line.focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type("'Extra comment");
    await page.getByRole('checkbox', { name: 'Show code everywhere' }).check();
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
    await page.getByRole('checkbox', { name: 'Show code everywhere' }).uncheck();
    await frame.locator('[data-line="2"]').filter({ hasText: /error/i }).first().waitFor();
    assert.equal(await frame.locator('[onerror], img[src="x"]').count(), 0);
    assert.equal(await page.evaluate(() => window.wysiwygInjected), undefined);

    await page.route('**/api/calcpad/convert', route => route.fulfill({ status: 503, body: 'unavailable' }));
    await page.getByRole('checkbox', { name: 'Show code everywhere' }).check();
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
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByText('True branch', { exact: false }).waitFor();
    assert.match(await lineText(frame, 4), /= 7/);
    assert.equal(await frame.getByText('False branch', { exact: false }).count(), 0);
    assert.equal(await frame.locator('[data-line="7"]').count(), 0);
    assert.equal(await frame.locator('[data-line="9"]').count(), 0);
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
    await frame.getByText('False branch', { exact: false }).waitFor();
    assert.equal(await frame.getByText('True branch', { exact: false }).count(), 0);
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
    await frame.getByText('False branch', { exact: false }).click();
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
    await page.getByRole('checkbox', { name: 'Show code everywhere' }).check();
    const source = page.getByRole('textbox', { name: 'Worksheet source' });
    await source.fill("'Header\n'<style>@import url(\"http://127.0.0.1:9/untrusted-css-test\");</style>\n'<svg xmlns=\"http://www.w3.org/2000/svg\" onload=\"parent.wysiwygInjected=1\"><circle cx=\"5\" cy=\"5\" r=\"5\"/></svg>");
    await source.press('Control+Home');
    await source.dispatchEvent('select');
    await page.getByRole('checkbox', { name: 'Show code everywhere' }).uncheck();
    await frame.locator('svg circle').waitFor();
    assert.equal(await frame.locator('#rows svg[onload], #rows [onclick], #rows script, #rows foreignObject').count(), 0);
    assert.equal(await page.evaluate(() => window.wysiwygInjected), undefined);
    await page.waitForTimeout(300);
    assert.ok(externalRequests.every(result => result === 'csp'));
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
    assert.equal(await frame.locator('img[data-plot="png"]').count(), 4);
    const label = await frame.locator('[data-line="35"], [data-line="35"] *').filter({ hasText: /^SFD$/ }).last().boundingBox();
    const plot = await frame.locator('[data-line="35"] img[data-plot="png"], img[data-plot="png"][data-line="35"]').first().boundingBox();
    assert.ok(label && plot && label.y + label.height <= plot.y);
    await frame.getByText('Span of Stiffener,', { exact: false }).click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 9' });
    await editor.fill("'Span of Stiffener,'L_stiffener = 300mm");
    await escapeEditor(frame, editor);
    await frame.getByText('Overall depth required,', { exact: false }).filter({ hasText: /121\s*mm/ }).waitFor();
    assert.equal(await frame.locator('svg').count(), 2);
    assert.equal(await frame.locator('img[data-plot="png"]').count(), 4);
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

test('groups hidden lines into collapsed editable sections and keeps blank lines blank', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('./fixtures/hidden.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.getByText('Tail').waitFor();
    const head = frame.locator('.hidden-head');
    assert.equal(await head.count(), 1);
    assert.match(await head.innerText(), /not printed in the final output \(lines 1.4\)/);
    assert.equal(await frame.locator('.hidden-line').count(), 0);
    await head.click();
    await frame.locator('.hidden-line').first().waitFor();
    assert.equal(await frame.locator('.hidden-line').count(), 4);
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

test('keeps later lines separate when an included header leaves a table open', { timeout: 60000 }, async () => {
  const path = fileURLToPath(new URL('../../../../../Examples/Nested Files Example/187 - 2026 - Waipa Civil - New Ramp.cpd', import.meta.url));
  const browser = await chromium.launch({ executablePath: browserPath, headless: true });
  try {
    const page = await browser.newPage();
    await mockPicker(page, path);
    await page.goto(`${baseUrl}/wysiwyg.html`);
    await page.getByRole('button', { name: 'Open .cpd' }).click();
    const frame = page.frameLocator('iframe[title="Rendered worksheet"]');
    await frame.locator('h1[data-line="20"]').waitFor();
    await frame.locator('h1[data-line="20"]').click();
    const editor = frame.getByRole('textbox', { name: 'Edit line 20' });
    assert.equal(await editor.inputValue(), "'<h1>Introduction</h1>");
    assert.equal(await frame.locator('h1[data-line="24"]').count(), 1);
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

import assert from 'node:assert/strict';
import test from 'node:test';
import { applyTextareaEdit, highlightSourceHtml, matchLineEndings, sourceOffset, textareaOffset } from '../source-textarea';

test('preserves untouched mixed line endings and maps the source selection', () => {
  const source = 'one\r\ntwo\nthree\r\nfour';
  const result = applyTextareaEdit(source, 'one\ntwenty\nthree\nfour', { start: 10, end: 10 });
  assert.equal(result.source, 'one\r\ntwenty\nthree\r\nfour');
  assert.equal(result.selection.start, 11);
  assert.equal(textareaOffset(result.source, result.selection.start), 10);
  assert.equal(sourceOffset(result.source, 10), 11);
});

test('uses the worksheet line ending for pasted or newly inserted lines', () => {
  assert.equal(matchLineEndings('a\nb', 'x\r\ny'), 'a\r\nb');
  const result = applyTextareaEdit('one\r\ntwo', 'one\nnew\ntwo', { start: 8, end: 8 });
  assert.equal(result.source, 'one\r\nnew\r\ntwo');
  assert.equal(result.selection.start, 10);
});

test('builds escaped semantic-highlight markup for Full Code', () => {
  const html = highlightSourceHtml('x = 2 <tag>\n"Heading', [
    { line: 0, column: 0, length: 1, typeId: 5 },
    { line: 0, column: 4, length: 1, typeId: 1 },
    { line: 1, column: 0, length: 8, typeId: 19 },
  ]);
  assert.match(html, /<span class="cp-variable">x<\/span>/);
  assert.match(html, /<span class="cp-const">2<\/span>/);
  assert.match(html, /&lt;tag&gt;/);
  assert.match(html, /<span class="cp-comment cp-heading">"Heading<\/span>/);
});

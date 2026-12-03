import assert from 'node:assert/strict';
import test from 'node:test';
import { insideText, relativePath, snippetCompletions } from '../completions';

test('keeps numerical methods, plots and block templates, with tab stops for placeholders', () => {
  const items = snippetCompletions([
    { insert: '$Plot{\u00a7 @ \u00a7 = \u00a7 : \u00a7}', label: '$Plot{f(x) @ x = a : b}', category: 'Plotting' },
    { insert: '$Root{\u00a7 @ \u00a7 = \u00a7 : \u00a7}', label: '$Root{f(x) @ x = a : b}', category: 'Numerical Methods' },
    { insert: '#if', category: 'Program Flow Control' },
    { insert: '#if condition\n\texpression\n#end if', label: '#if...#end if', category: 'Program Flow Control' },
    { insert: '#for i = 1 : n\n\texpression\n#loop', label: '#for...#loop', category: 'Iteration Blocks' },
    { insert: '#def name$(param$) = expression', label: '#def macro$(params) = ...', category: 'Modules and Macros' },
    { insert: 'root(\u00a7; \u00a7)', category: 'Functions', parameters: [{ name: 'x' }, { name: 'n' }] },
    { insert: '\u03b1', category: 'Symbols/Greek Lowercase' },
  ]);
  assert.deepEqual(items.map(item => item.label), ['$Plot', '$Root', '#if', '#for', '#def', 'root']);
  assert.equal(items[2].insert, '#if \u00a7\n\t\u00a7\n#end if');
  assert.equal(items[3].insert, '#for \u00a7 = \u00a7 : \u00a7\n\t\u00a7\n#loop');
  assert.equal(items[4].insert, '#def \u00a7$(\u00a7$) = \u00a7');
  assert.equal(items[5].display, 'root(x; n)');
});

test('detects caret inside quoted text', () => {
  assert.equal(insideText("x = 1 'a note"), true);
  assert.equal(insideText("'<b>x</b>' + y"), false);
});

test('builds relative paths in Calcpad style', () => {
  assert.equal(relativePath('C:\\work\\job', 'C:\\work\\job\\Modules\\a b.cpd'), '.\\Modules\\a b.cpd');
  assert.equal(relativePath('C:\\work\\job', 'c:\\work\\Images\\x.png'), '..\\Images\\x.png');
  assert.equal(relativePath('C:\\work', 'D:\\x.png'), 'D:\\x.png');
});

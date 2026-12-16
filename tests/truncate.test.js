import { test } from 'node:test';
import assert from 'node:assert/strict';
import { charCount, ELLIPSIS, graphemes, truncateToWidth, wrapToLines } from '../js/lib/truncate.js';

/** Every character is 10px wide. */
const mono = (text) => graphemes(text).length * 10;

test('charCount treats emoji and combined characters as one', () => {
  assert.equal(charCount('abc'), 3);
  assert.equal(charCount('👍🏽 ok'), 4);
  assert.equal(charCount('café'), 4);
  assert.equal(charCount(''), 0);
});

test('text that fits is returned unchanged', () => {
  assert.deepEqual(truncateToWidth('Short title', 200, mono), { text: 'Short title', truncated: false, width: 110 });
});

test('long text is cut at a word boundary with an ellipsis', () => {
  const result = truncateToWidth('The quick brown fox jumps over the lazy dog', 200, mono);
  assert.equal(result.truncated, true);
  assert.equal(result.width, 430);
  assert.equal(result.text, `The quick brown${ELLIPSIS}`);
  assert.ok(mono(result.text) <= 200);
});

test('a single long word is cut by character', () => {
  const result = truncateToWidth('Supercalifragilisticexpialidocious', 100, mono);
  assert.equal(result.text, `Superc${ELLIPSIS}`);
  assert.ok(mono(result.text) <= 100);
});

test('emoji are never split', () => {
  const result = truncateToWidth('👍🏽'.repeat(10), 80, mono);
  assert.equal(result.text, `👍🏽👍🏽👍🏽👍🏽${ELLIPSIS}`);
});

test('respects a real proportional measurer', () => {
  const widths = { i: 4, m: 14, ' ': 5, '.': 4 };
  const measure = (text) => [...text].reduce((sum, ch) => sum + (widths[ch] ?? 9), 0);
  const result = truncateToWidth('iiii mmmm iiii mmmm', 80, measure);
  assert.ok(measure(result.text) <= 80);
  assert.equal(result.truncated, true);
});

test('wrapToLines wraps at spaces', () => {
  assert.deepEqual(wrapToLines('one two three four', 100, 3, mono), {
    lines: ['one two', 'three four'],
    truncated: false,
  });
});

test('wrapToLines truncates the last line when text is left over', () => {
  const result = wrapToLines('alpha beta gamma delta epsilon zeta eta theta', 110, 2, mono);
  assert.equal(result.truncated, true);
  assert.equal(result.lines.length, 2);
  assert.equal(result.lines[0], 'alpha beta');
  assert.ok(result.lines[1].endsWith(ELLIPSIS));
  assert.ok(result.lines.every((line) => mono(line) <= 110));
});

test('wrapToLines breaks words longer than a line', () => {
  const result = wrapToLines('abcdefghijklmnop qr', 50, 4, mono);
  assert.deepEqual(result, { lines: ['abcde', 'fghij', 'klmno', 'p qr'], truncated: false });
});

test('wrapToLines handles empty text', () => {
  assert.deepEqual(wrapToLines('   ', 100, 2, mono), { lines: [], truncated: false });
});

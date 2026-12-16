import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escapeAttr, escapeText, normalizeSpace } from '../js/lib/escape.js';

test('escapeText escapes &, < and >', () => {
  assert.equal(escapeText('Fish & Chips <best> "deal"'), 'Fish &amp; Chips &lt;best&gt; "deal"');
  assert.equal(escapeText('&amp;'), '&amp;amp;');
  assert.equal(escapeText(null), '');
  assert.equal(escapeText(undefined), '');
});

test('escapeAttr also escapes quotes', () => {
  assert.equal(escapeAttr(`"Rock" & 'Roll' <3`), '&quot;Rock&quot; &amp; &#39;Roll&#39; &lt;3');
  assert.equal(escapeAttr('"><script>alert(1)</script>'), '&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;');
});

test('normalizeSpace collapses whitespace', () => {
  assert.equal(normalizeSpace('  Hello \n\t  world  '), 'Hello world');
  assert.equal(normalizeSpace(''), '');
  assert.equal(normalizeSpace(42), '42');
});

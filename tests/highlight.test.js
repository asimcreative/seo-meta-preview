import { test } from 'node:test';
import assert from 'node:assert/strict';
import { highlightHtml } from '../js/lib/highlight.js';
import { buildSnippet } from '../js/lib/snippet.js';

test('wraps tags, attributes, values and comments', () => {
  assert.equal(
    highlightHtml('<meta name="description" content="Hi">'),
    '<span class="tok-punct">&lt;</span><span class="tok-tag">meta</span> <span class="tok-attr">name</span>' +
      '<span class="tok-punct">=</span><span class="tok-value">"description"</span> <span class="tok-attr">content</span>' +
      '<span class="tok-punct">=</span><span class="tok-value">"Hi"</span><span class="tok-punct">&gt;</span>',
  );
  assert.equal(highlightHtml('<!-- Open Graph -->'), '<span class="tok-comment">&lt;!-- Open Graph --&gt;</span>');
});

test('text content and entities are shown literally', () => {
  assert.equal(
    highlightHtml('<title>A &amp; B</title>'),
    '<span class="tok-punct">&lt;</span><span class="tok-tag">title</span><span class="tok-punct">&gt;</span>' +
      'A &amp;amp; B' +
      '<span class="tok-punct">&lt;/</span><span class="tok-tag">title</span><span class="tok-punct">&gt;</span>',
  );
});

test('never emits raw markup from the source', () => {
  const html = highlightHtml(buildSnippet({ title: '"><img src=x onerror=alert(1)>', description: '<script>' }));
  const stripped = html.replace(/<span class="tok-[a-z]+">|<\/span>/g, '');
  assert.doesNotMatch(stripped, /[<>]/);
});

test('a stray < is escaped', () => {
  assert.equal(highlightHtml('a < b'), 'a &lt; b');
});

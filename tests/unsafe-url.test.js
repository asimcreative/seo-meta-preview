import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditMeta, buildSnippet } from '../js/lib/snippet.js';

const UNSAFE = [
  ['javascript:alert(1)', 'javascript:'],
  ['JavaScript:alert(1)', 'javascript:'],
  ['  JAVASCRIPT:alert(1)', 'javascript:'],
  ['\u0000\u0001\u001f javascript:alert(1)', 'javascript:'],
  ['java\tscr\nipt:alert(1)', 'javascript:'],
  [' javascript:alert(1)', 'javascript:'],
  ['data:text/html,<script>alert(1)</script>', 'data:'],
  ['  DATA:text/html;base64,PHNjcmlwdD4=', 'data:'],
];

/** @param {string} url */
const urlIssues = (url) => auditMeta({ title: 'T', description: 'D', url }).filter((issue) => issue.field === 'url');

test('warns when the canonical URL / og:url uses a javascript: or data: scheme', () => {
  for (const [url, scheme] of UNSAFE) {
    const issues = urlIssues(url);
    assert.equal(issues.length, 1, JSON.stringify(url));
    assert.equal(issues[0].level, 'error');
    assert.match(issues[0].message, new RegExp(`uses the ${scheme} scheme`), JSON.stringify(url));
  }
});

test('leaves javascript: and data: URLs out of the canonical link and og:url', () => {
  for (const [url, scheme] of UNSAFE) {
    const snippet = buildSnippet({ title: 'T', url });
    assert.doesNotMatch(snippet, /rel="canonical"/, JSON.stringify(url));
    assert.doesNotMatch(snippet, /property="og:url"/, JSON.stringify(url));
    assert.doesNotMatch(snippet, /alert|base64/i, JSON.stringify(url));
    assert.match(snippet, new RegExp(`left out: a ${scheme} URL`));
  }
});

test('does not flag ordinary URLs that merely contain the words', () => {
  assert.deepEqual(urlIssues('https://example.com/javascript:tips'), []);
  assert.deepEqual(urlIssues('https://example.com/data:report'), []);
  assert.match(urlIssues('example.com/data')[0].message, /No scheme was typed/);
  assert.match(buildSnippet({ url: 'https://example.com/javascript:tips' }), /rel="canonical" href="https:\/\/example.com\/javascript:tips"/);
});

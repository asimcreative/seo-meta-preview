import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditMeta, buildSnippet, normalizeHandle } from '../js/lib/snippet.js';

const FULL = {
  title: 'Karachi Biryani House | Order Online',
  description: 'Fresh biryani delivered across Karachi.',
  url: 'https://www.example.com/menu',
  image: 'https://www.example.com/og.jpg',
  imageAlt: 'A plate of biryani',
  siteName: 'Karachi Biryani House',
  type: 'website',
  twitterSite: '@example',
};

test('builds a complete head snippet', () => {
  assert.equal(
    buildSnippet(FULL),
    [
      '<title>Karachi Biryani House | Order Online</title>',
      '<meta name="description" content="Fresh biryani delivered across Karachi.">',
      '<link rel="canonical" href="https://www.example.com/menu">',
      '',
      '<!-- Open Graph -->',
      '<meta property="og:type" content="website">',
      '<meta property="og:site_name" content="Karachi Biryani House">',
      '<meta property="og:title" content="Karachi Biryani House | Order Online">',
      '<meta property="og:description" content="Fresh biryani delivered across Karachi.">',
      '<meta property="og:url" content="https://www.example.com/menu">',
      '<meta property="og:image" content="https://www.example.com/og.jpg">',
      '<meta property="og:image:alt" content="A plate of biryani">',
      '',
      '<!-- X (Twitter) -->',
      '<meta name="twitter:card" content="summary_large_image">',
      '<meta name="twitter:site" content="@example">',
      '<meta name="twitter:title" content="Karachi Biryani House | Order Online">',
      '<meta name="twitter:description" content="Fresh biryani delivered across Karachi.">',
      '<meta name="twitter:image" content="https://www.example.com/og.jpg">',
      '<meta name="twitter:image:alt" content="A plate of biryani">',
      '',
    ].join('\n'),
  );
});

test('escapes HTML in every value', () => {
  const snippet = buildSnippet({
    title: 'Tips & Tricks: <head> tags',
    description: 'Say "hello" to \'quotes\'',
    url: 'https://example.com/?a=1&b=2',
  });

  assert.match(snippet, /<title>Tips &amp; Tricks: &lt;head&gt; tags<\/title>/);
  assert.match(snippet, /content="Say &quot;hello&quot; to &#39;quotes&#39;"/);
  assert.match(snippet, /href="https:\/\/example.com\/\?a=1&amp;b=2"/);
  assert.doesNotMatch(snippet, /<head>/);
});

test('blocks attribute break-out attempts', () => {
  const snippet = buildSnippet({ title: '"><script>alert(1)</script>' });
  assert.doesNotMatch(snippet, /<script>/);
  assert.match(snippet, /content="&quot;&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt;"/);
});

test('leaves out empty fields and uses a summary card without an image', () => {
  const snippet = buildSnippet({ title: 'Only a title' });

  assert.doesNotMatch(snippet, /description|canonical|og:url|og:image|twitter:site/);
  assert.match(snippet, /<meta property="og:type" content="website">/);
  assert.match(snippet, /<meta name="twitter:card" content="summary">/);
});

test('collapses whitespace and normalises the URL', () => {
  const snippet = buildSnippet({ title: '  Hello\n  world ', url: 'example.com/page' });
  assert.match(snippet, /<title>Hello world<\/title>/);
  assert.match(snippet, /href="https:\/\/example.com\/page"/);
});

test('a local image becomes a reminder comment, never a data URL', () => {
  const snippet = buildSnippet({ title: 'T' }, { localImageName: 'cover--final<1>.png' });
  assert.match(snippet, /<!-- Upload "cover- -final1.png" and add its absolute URL: -->/);
  assert.match(snippet, /summary_large_image/);
  assert.doesNotMatch(snippet, /data:/);
});

test('normalizeHandle', () => {
  assert.equal(normalizeHandle('asimcreative'), '@asimcreative');
  assert.equal(normalizeHandle('@asim_c'), '@asim_c');
  assert.equal(normalizeHandle('https://x.com/asim'), '@asim');
  assert.equal(normalizeHandle('https://twitter.com/asim?lang=en'), '@asim');
  assert.equal(normalizeHandle('x.com/asim'), '@asim');
  assert.equal(normalizeHandle('www.twitter.com/asim/'), '@asim');
  assert.equal(normalizeHandle('https://mobile.twitter.com/asim/status/1'), '@asim');
  assert.equal(normalizeHandle('x.com'), '');
  assert.equal(normalizeHandle('example.com/asim'), '');
  assert.equal(normalizeHandle('this_handle_is_too_long'), '');
  assert.equal(normalizeHandle('bad-handle'), '');
  assert.equal(normalizeHandle(''), '');
});

test('auditMeta is quiet for a complete set of tags', () => {
  assert.deepEqual(auditMeta(FULL), []);
});

test('auditMeta flags missing and malformed values', () => {
  const fields = (state, options) => auditMeta(state, options).map((issue) => `${issue.level}:${issue.field}`);

  assert.deepEqual(fields({}), ['error:title', 'warning:description', 'warning:url', 'warning:image']);
  assert.deepEqual(fields({ ...FULL, url: 'not a url' }), ['error:url']);
  assert.deepEqual(fields({ ...FULL, url: 'example.com' }), ['info:url']);
  assert.deepEqual(fields({ ...FULL, url: 'http://example.com' }), ['warning:url']);
  assert.deepEqual(fields({ ...FULL, url: 'https://example.com/?utm_source=x&page=2' }), ['warning:url']);
  assert.deepEqual(fields({ ...FULL, url: 'https://example.com/?page=2' }), []);
  assert.deepEqual(fields({ ...FULL, image: '/og.jpg' }), ['error:image']);
  assert.deepEqual(fields({ ...FULL, image: 'http://example.com/og.jpg' }), ['warning:image']);
  assert.deepEqual(fields({ ...FULL, imageAlt: '' }), ['info:imageAlt']);
  assert.deepEqual(fields({ ...FULL, image: '', imageAlt: '' }, { hasLocalImage: true }), ['warning:image']);
  assert.deepEqual(fields({ ...FULL, twitterSite: 'bad handle!' }), ['error:twitterSite']);
});

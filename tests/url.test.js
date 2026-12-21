import { test } from 'node:test';
import assert from 'node:assert/strict';
import { breadcrumb, isAbsoluteHttpUrl, nonCanonicalParts, parseUrl } from '../js/lib/url.js';

test('parses absolute URLs and strips www from the host', () => {
  const info = parseUrl('https://www.example.com/blog/my-first-post?ref=x#top');
  assert.equal(info.valid, true);
  assert.equal(info.assumedScheme, false);
  assert.equal(info.host, 'example.com');
  assert.equal(info.protocol, 'https:');
  assert.deepEqual(info.path, ['blog', 'my-first-post']);
  assert.equal(info.href, 'https://www.example.com/blog/my-first-post?ref=x#top');
});

test('assumes https when no scheme is typed', () => {
  const info = parseUrl('example.com/about');
  assert.equal(info.valid, true);
  assert.equal(info.assumedScheme, true);
  assert.equal(info.href, 'https://example.com/about');
  assert.equal(parseUrl('//cdn.example.com/x').href, 'https://cdn.example.com/x');
});

test('keeps ports and decodes path segments', () => {
  const info = parseUrl('http://localhost:8080/caf%C3%A9/men%FCu');
  assert.equal(info.host, 'localhost:8080');
  assert.deepEqual(info.path, ['café', 'men%FCu']);
});

test('a host with a port but no scheme gets https', () => {
  const info = parseUrl('example.com:8080/blog');
  assert.equal(info.valid, true);
  assert.equal(info.assumedScheme, true);
  assert.equal(info.href, 'https://example.com:8080/blog');
  assert.equal(info.host, 'example.com:8080');
  assert.deepEqual(info.path, ['blog']);
  assert.equal(parseUrl('localhost:3000').href, 'https://localhost:3000/');
  assert.equal(parseUrl('www.example.com:443?q=1').valid, true);
});

test('rejects non-web and malformed URLs', () => {
  assert.equal(parseUrl('').empty, true);
  assert.equal(parseUrl('').valid, false);
  assert.equal(parseUrl('ftp://example.com/file').valid, false);
  assert.equal(parseUrl('javascript:alert(1)').valid, false);
  assert.equal(parseUrl('not a url').valid, false);
  assert.equal(parseUrl('https://intranet').valid, false);
  assert.equal(parseUrl('not a url').href, 'not a url');
});

test('breadcrumb uses › between segments', () => {
  assert.equal(breadcrumb(parseUrl('https://www.example.com/blog/post')), 'https://example.com › blog › post');
  assert.equal(breadcrumb(parseUrl('example.com')), 'https://example.com');
  assert.equal(breadcrumb(parseUrl('nope nope')), 'nope nope');
});

test('isAbsoluteHttpUrl requires an explicit scheme', () => {
  assert.equal(isAbsoluteHttpUrl('https://example.com/a.jpg'), true);
  assert.equal(isAbsoluteHttpUrl('http://example.com/a.jpg'), true);
  assert.equal(isAbsoluteHttpUrl('example.com/a.jpg'), false);
  assert.equal(isAbsoluteHttpUrl('/images/a.jpg'), false);
  assert.equal(isAbsoluteHttpUrl('data:image/png;base64,AAAA'), false);
  assert.equal(isAbsoluteHttpUrl(''), false);
});

test('nonCanonicalParts lists tracking parameters and the fragment', () => {
  assert.deepEqual(nonCanonicalParts('https://example.com/shoes?color=red&page=2'), []);
  assert.deepEqual(nonCanonicalParts('https://example.com/?utm_source=x&utm_medium=social&color=red&fbclid=abc'), [
    'utm_source',
    'utm_medium',
    'fbclid',
  ]);
  assert.deepEqual(nonCanonicalParts('https://example.com/docs#install'), ['#install']);
  assert.deepEqual(nonCanonicalParts('https://example.com/docs#'), []);
  assert.deepEqual(nonCanonicalParts('not a url'), []);
});

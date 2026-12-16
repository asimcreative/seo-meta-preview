import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeState, emptyState, encodeState, hasState, MAX_FIELD_LENGTH } from '../js/lib/state.js';

const SAMPLE = {
  title: 'Biryani & Karahi | Order "online"',
  description: 'Line one\nLine two, with commas; and = signs?',
  url: 'https://example.com/menu?a=1&b=2#x',
  image: 'https://example.com/og.jpg',
  imageAlt: 'Plate of biryani',
  siteName: 'Example Kitchen',
  type: 'article',
  twitterSite: '@example',
};

test('round-trips every field, including tricky characters', () => {
  assert.deepEqual(decodeState(`#${encodeState(SAMPLE)}`), SAMPLE);
  assert.deepEqual(decodeState(encodeState(SAMPLE)), SAMPLE);
});

test('round-trips Urdu and emoji', () => {
  const state = { ...emptyState(), title: 'کراچی بریانی 🍛' };
  assert.deepEqual(decodeState(encodeState(state)), state);
});

test('leaves out empty fields and the default type, and uses %20 for spaces', () => {
  assert.equal(encodeState({ ...emptyState(), title: 'Hello world' }), 't=Hello%20world');
  assert.equal(encodeState(emptyState()), '');
});

test('decoding ignores unknown keys and fills defaults', () => {
  assert.deepEqual(decodeState('#t=Hi&zzz=1'), { ...emptyState(), title: 'Hi' });
  assert.deepEqual(decodeState(''), emptyState());
});

test('unknown og:type falls back to website', () => {
  assert.equal(decodeState('y=<script>').type, 'website');
  assert.equal(decodeState('y=product').type, 'product');
});

test('caps very long values', () => {
  const state = decodeState(`t=${'a'.repeat(MAX_FIELD_LENGTH + 500)}`);
  assert.equal(state.title.length, MAX_FIELD_LENGTH);
});

test('hasState', () => {
  assert.equal(hasState('#t=x'), true);
  assert.equal(hasState('#main'), false);
  assert.equal(hasState(''), false);
});

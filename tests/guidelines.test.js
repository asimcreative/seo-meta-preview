import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessImage, GUIDELINES, IMAGE_GUIDELINE, rate } from '../js/lib/guidelines.js';

test('guideline values', () => {
  assert.deepEqual(
    { ...GUIDELINES.title },
    { minChars: 30, idealMin: 50, idealMax: 60, maxPixels: 580, font: '20px Arial' },
  );
  assert.equal(GUIDELINES.description.idealMin, 150);
  assert.equal(GUIDELINES.description.idealMax, 160);
  assert.equal(GUIDELINES.description.maxPixels, 920);
});

test('empty text', () => {
  assert.deepEqual(rate('title', 0, 0), { chars: 'empty', pixels: 'empty', tone: 'none', message: 'Title is empty.' });
});

test('title ratings', () => {
  assert.equal(rate('title', 55, 500).tone, 'good');
  assert.match(rate('title', 55, 500).message, /Within the guideline of 50 to 60/);

  const short = rate('title', 20, 200);
  assert.equal(short.chars, 'short');
  assert.equal(short.tone, 'warn');
  assert.match(short.message, /Quite short/);

  assert.match(rate('title', 40, 380).message, /room to spare/);

  const longChars = rate('title', 64, 560);
  assert.equal(longChars.chars, 'long');
  assert.equal(longChars.pixels, 'good');
  assert.match(longChars.message, /should still fit/);

  const wide = rate('title', 58, 612.4);
  assert.equal(wide.pixels, 'long');
  assert.equal(wide.tone, 'warn');
  assert.equal(wide.message, 'Likely to be cut off: about 612 px, over the ~580 px guideline.');
});

test('description ratings', () => {
  assert.equal(rate('description', 155, 880).tone, 'good');
  assert.equal(rate('description', 120, 700).chars, 'short');
  assert.equal(rate('description', 50, 300).message.startsWith('Quite short'), true);
  assert.equal(rate('description', 170, 960).pixels, 'long');
});

test('assessImage accepts the recommended size', () => {
  assert.deepEqual(assessImage(1200, 630), { ratio: 1200 / 630, label: '1200 × 630 px, 1.90:1', notes: [], tone: 'good' });
  assert.equal(IMAGE_GUIDELINE.ratio, 1.91);
});

test('assessImage flags small and oddly shaped images', () => {
  const small = assessImage(400, 210);
  assert.equal(small.tone, 'warn');
  assert.match(small.notes[0], /Smaller than 600 × 315 px/);

  const square = assessImage(1080, 1080);
  assert.equal(square.notes.length, 1);
  assert.match(square.notes[0], /will crop it/);

  assert.equal(assessImage(0, 0).label, 'Unknown size');
});

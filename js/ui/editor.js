import { normalizeSpace } from '../lib/escape.js';
import { GUIDELINES, rate } from '../lib/guidelines.js';
import { auditMeta } from '../lib/snippet.js';
import { emptyState } from '../lib/state.js';
import { charCount } from '../lib/truncate.js';
import { el, icon } from './dom.js';
import { measurer } from './measure.js';

/** @typedef {import('../lib/snippet.js').MetaState} MetaState */

const FIELDS = /** @type {(keyof MetaState)[]} */ (Object.keys(emptyState()));

/**
 * @param {HTMLFormElement} form
 * @returns {MetaState}
 */
export function readForm(form) {
  const state = emptyState();

  for (const field of FIELDS) {
    const control = /** @type {HTMLInputElement | null} */ (form.elements.namedItem(field));
    if (control) state[field] = control.value;
  }

  return state;
}

/**
 * @param {HTMLFormElement} form
 * @param {MetaState} state
 */
export function writeForm(form, state) {
  for (const field of FIELDS) {
    const control = /** @type {HTMLInputElement | null} */ (form.elements.namedItem(field));
    if (control) control.value = state[field];
  }
}

/**
 * Updates the character / pixel meter under the title or description.
 *
 * @param {HTMLElement} meter
 * @param {'title' | 'description'} kind
 * @param {string} value
 * @returns {string} A short summary for screen readers.
 */
export function updateMeter(meter, kind, value) {
  const text = normalizeSpace(value);
  const g = GUIDELINES[kind];
  const chars = charCount(text);
  const pixels = text ? measurer(g.font)(text) : 0;
  const rating = rate(kind, chars, pixels);

  meter.dataset.tone = rating.tone;
  const bar = /** @type {HTMLElement} */ (meter.querySelector('.meter-bar span'));
  bar.style.width = `${Math.min(100, (pixels / g.maxPixels) * 100)}%`;

  const charsEl = /** @type {HTMLElement} */ (meter.querySelector('[data-stat="chars"]'));
  const pixelsEl = /** @type {HTMLElement} */ (meter.querySelector('[data-stat="pixels"]'));
  const textEl = /** @type {HTMLElement} */ (meter.querySelector('.meter-text'));

  charsEl.textContent = `${chars} ${chars === 1 ? 'character' : 'characters'}`;
  charsEl.dataset.level = rating.chars;
  pixelsEl.textContent = `~${Math.round(pixels)} / ${g.maxPixels} px`;
  pixelsEl.dataset.level = rating.pixels;
  textEl.textContent =
    chars === 0
      ? `Guideline: ${g.idealMin} to ${g.idealMax} characters, about ${g.maxPixels} px wide.`
      : rating.message;

  return `${kind === 'title' ? 'Title' : 'Description'}: ${chars} characters. ${rating.message}`;
}

/**
 * Renders the list of checks under the form.
 *
 * @param {HTMLElement} list
 * @param {MetaState} state
 * @param {boolean} hasLocalImage
 */
export function renderIssues(list, state, hasLocalImage) {
  const issues = auditMeta(state, { hasLocalImage });

  if (issues.length === 0) {
    list.replaceChildren(
      el('li', { class: 'issue issue-ok' }, icon('check'), el('span', { text: 'All the main tags are filled in.' })),
    );
    return;
  }

  const icons = { error: 'x', warning: 'alert', info: 'info' };
  const labels = { error: 'Problem', warning: 'Suggestion', info: 'Note' };

  list.replaceChildren(
    ...issues.map((issue) =>
      el(
        'li',
        { class: `issue issue-${issue.level}` },
        icon(icons[issue.level]),
        el('span', {}, el('span', { class: 'sr-only', text: `${labels[issue.level]}: ` }), issue.message),
      ),
    ),
  );
}

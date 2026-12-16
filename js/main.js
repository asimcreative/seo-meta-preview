import { normalizeSpace } from './lib/escape.js';
import { emptyState } from './lib/state.js';
import { breadcrumb, isAbsoluteHttpUrl, parseUrl } from './lib/url.js';
import { debounce } from './ui/dom.js';
import { readForm, renderIssues, updateMeter, writeForm } from './ui/editor.js';
import { createPreviews } from './ui/previews.js';
import { initTheme } from './ui/theme.js';

initTheme(/** @type {HTMLButtonElement | null} */ (document.getElementById('theme-toggle')));

const form = /** @type {HTMLFormElement} */ (document.getElementById('meta-form'));
const titleMeter = /** @type {HTMLElement} */ (document.getElementById('title-meter'));
const descriptionMeter = /** @type {HTMLElement} */ (document.getElementById('description-meter'));
const issues = /** @type {HTMLElement} */ (document.getElementById('issues'));
const announcer = /** @type {HTMLElement} */ (document.getElementById('announcer'));
const updatePreviews = createPreviews(/** @type {HTMLElement} */ (document.getElementById('preview-grid')));

const EXAMPLE = {
  ...emptyState(),
  title: 'Karachi Biryani House | Order Biryani Online in Karachi',
  description:
    'Fresh dum biryani and karahi, cooked to order and delivered hot across Karachi. Order online, pay cash on delivery and eat within 45 minutes.',
  url: 'https://www.example.com/menu/biryani',
  // Served from this site, so the example works offline and on any host.
  image: new URL('assets/example-card.png', location.href).href,
  imageAlt: 'A plate of chicken biryani with raita and salad',
  siteName: 'Karachi Biryani House',
  twitterSite: '@example',
};

const announce = debounce((/** @type {string} */ message) => {
  announcer.textContent = message;
}, 900);

/**
 * @param {import('./lib/snippet.js').MetaState} state
 * @returns {import('./ui/previews.js').PreviewModel}
 */
function previewModel(state) {
  const url = parseUrl(state.url);

  return {
    title: normalizeSpace(state.title),
    description: normalizeSpace(state.description),
    siteName: normalizeSpace(state.siteName),
    host: url.valid ? url.host : '',
    href: url.valid ? url.href : '',
    breadcrumb: url.valid ? breadcrumb(url) : '',
    imageSrc: isAbsoluteHttpUrl(state.image) ? state.image.trim() : null,
    imageAlt: normalizeSpace(state.imageAlt),
  };
}

function update() {
  const state = readForm(form);
  const titleSummary = updateMeter(titleMeter, 'title', state.title);
  const descriptionSummary = updateMeter(descriptionMeter, 'description', state.description);
  renderIssues(issues, state, false);
  updatePreviews(previewModel(state));

  const active = document.activeElement?.id;
  if (active === 'f-title') announce(titleSummary);
  if (active === 'f-description') announce(descriptionSummary);
}

form.addEventListener('input', update);
form.addEventListener('change', update);
window.addEventListener('resize', debounce(update, 150));

document.getElementById('load-example')?.addEventListener('click', () => {
  writeForm(form, EXAMPLE);
  update();
});

document.getElementById('clear-all')?.addEventListener('click', () => {
  writeForm(form, emptyState());
  update();
  document.getElementById('f-title')?.focus();
});

update();

import { normalizeSpace } from './lib/escape.js';
import { highlightHtml } from './lib/highlight.js';
import { buildSnippet } from './lib/snippet.js';
import { emptyState } from './lib/state.js';
import { breadcrumb, isAbsoluteHttpUrl, parseUrl } from './lib/url.js';
import { copyText, debounce, showToast } from './ui/dom.js';
import { readForm, renderIssues, updateMeter, writeForm } from './ui/editor.js';
import { bindFilePicker, createImageInfo } from './ui/image.js';
import { createPreviews } from './ui/previews.js';
import { initTheme } from './ui/theme.js';

initTheme(/** @type {HTMLButtonElement | null} */ (document.getElementById('theme-toggle')));

const form = /** @type {HTMLFormElement} */ (document.getElementById('meta-form'));
const titleMeter = /** @type {HTMLElement} */ (document.getElementById('title-meter'));
const descriptionMeter = /** @type {HTMLElement} */ (document.getElementById('description-meter'));
const issues = /** @type {HTMLElement} */ (document.getElementById('issues'));
const announcer = /** @type {HTMLElement} */ (document.getElementById('announcer'));
const updatePreviews = createPreviews(/** @type {HTMLElement} */ (document.getElementById('preview-grid')));
const snippetCode = /** @type {HTMLElement} */ (document.querySelector('#snippet code'));
const fileInput = /** @type {HTMLInputElement} */ (document.getElementById('f-file'));

/** @type {import('./ui/image.js').LocalImage | null} */
let localImage = null;

/** The latest snippet, for the copy button. */
let snippet = '';

const updateImageInfo = createImageInfo(/** @type {HTMLElement} */ (document.getElementById('image-info')), {
  onRemove: () => {
    localImage = null;
    fileInput.value = '';
    update();
    fileInput.focus();
  },
});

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
  const remote = isAbsoluteHttpUrl(state.image) ? state.image.trim() : null;

  return {
    title: normalizeSpace(state.title),
    description: normalizeSpace(state.description),
    siteName: normalizeSpace(state.siteName),
    host: url.valid ? url.host : '',
    href: url.valid ? url.href : '',
    breadcrumb: url.valid ? breadcrumb(url) : '',
    // A typed URL wins over a picked file, matching what the tags will say.
    imageSrc: remote ?? localImage?.dataUrl ?? null,
    imageAlt: normalizeSpace(state.imageAlt),
  };
}

function update() {
  const state = readForm(form);
  const titleSummary = updateMeter(titleMeter, 'title', state.title);
  const descriptionSummary = updateMeter(descriptionMeter, 'description', state.description);
  renderIssues(issues, state, localImage !== null);

  const model = previewModel(state);
  updatePreviews(model);

  const isLocal = model.imageSrc !== null && model.imageSrc === localImage?.dataUrl;
  const source = isLocal ? `From your device: ${localImage?.name}` : parseUrl(state.image).host || state.image;
  updateImageInfo(model.imageSrc, source, isLocal);

  snippet = buildSnippet(state, { localImageName: localImage && !state.image.trim() ? localImage.name : '' });
  // highlightHtml escapes every character of the snippet before wrapping it.
  snippetCode.innerHTML = highlightHtml(snippet);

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

document.getElementById('copy-snippet')?.addEventListener('click', async () => {
  const ok = await copyText(snippet);
  showToast(ok ? 'Copied the tags' : 'Copy failed. Select the code and copy it manually.', ok ? 'ok' : 'bad');
});

bindFilePicker(fileInput, (image) => {
  localImage = image;
  update();
});

document.getElementById('clear-all')?.addEventListener('click', () => {
  writeForm(form, emptyState());
  localImage = null;
  fileInput.value = '';
  update();
  document.getElementById('f-title')?.focus();
});

update();

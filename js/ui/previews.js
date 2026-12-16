import { GUIDELINES } from '../lib/guidelines.js';
import { truncateToWidth, wrapToLines } from '../lib/truncate.js';
import { el, icon } from './dom.js';
import { measurer } from './measure.js';

/**
 * Everything the previews need, already cleaned up by main.js.
 *
 * @typedef {object} PreviewModel
 * @property {string} title
 * @property {string} description
 * @property {string} siteName
 * @property {string} host         example.com (no www), or "" when there is no valid URL
 * @property {string} href         Normalised URL, or ""
 * @property {string} breadcrumb   https://example.com › blog › post
 * @property {string | null} imageSrc  Remote URL or local data URL
 * @property {string} imageAlt
 */

/**
 * Mobile result sizes. Like the desktop guideline these are estimates
 * picked to resemble a phone-width result, not published values.
 */
const MOBILE = Object.freeze({
  lineWidth: 308,
  title: { font: '18px Arial', lines: 2 },
  description: { font: '14px Arial', lines: 3 },
});

const PLACEHOLDER = Object.freeze({
  title: 'Your page title appears here',
  description: 'Your meta description appears here. Write one or two sentences that tell people what they will find on the page.',
  host: 'example.com',
});

/**
 * A labelled frame around one platform preview.
 *
 * @param {string} platform
 * @param {string} variant
 * @param {string} className
 * @param {HTMLElement} body
 * @param {HTMLElement | null} [flags]
 */
function frame(platform, variant, className, body, flags = null) {
  return el(
    'figure',
    { class: `preview ${className}` },
    el(
      'figcaption',
      { class: 'preview-label' },
      el('strong', { text: platform }),
      variant ? el('span', { text: variant }) : null,
      flags,
    ),
    body,
  );
}

/**
 * @param {HTMLElement} node
 * @param {string} value
 * @param {string} placeholder
 */
function setText(node, value, placeholder) {
  node.textContent = value || placeholder;
  node.classList.toggle('is-placeholder', !value);
}

/**
 * Builds the preview cards once and returns an update function, so typing
 * only changes text and the image is not reloaded on every key press.
 *
 * @param {HTMLElement} grid
 * @returns {(model: PreviewModel) => void}
 */
export function createPreviews(grid) {
  const updaters = [googleDesktop(grid), googleMobile(grid)];

  return (model) => {
    for (const update of updaters) update(model);
  };
}

/**
 * @param {HTMLElement} flags
 * @param {{ title: boolean, description: boolean }} cut
 */
function setFlags(flags, cut) {
  const parts = [];
  if (cut.title) parts.push('title');
  if (cut.description) parts.push('description');

  flags.hidden = parts.length === 0;
  flags.textContent = parts.length ? `${parts.join(' and ')} cut off` : '';
}

/**
 * @param {PreviewModel} model
 */
function siteLabel(model) {
  return model.siteName || model.host || PLACEHOLDER.host;
}

/**
 * Shared markup for the site line of a search result.
 */
function googleSite() {
  const favicon = el('span', { class: 'g-favicon', 'aria-hidden': 'true' });
  const name = el('span', { class: 'g-name' });
  const url = el('span', { class: 'g-url' });
  const node = el(
    'div',
    { class: 'g-site' },
    favicon,
    el('span', { class: 'g-site-text' }, name, el('span', { class: 'g-url-row' }, url, icon('dots', 'icon g-dots'))),
  );

  /** @param {PreviewModel} model */
  const update = (model) => {
    const label = siteLabel(model);
    favicon.textContent = label.charAt(0).toUpperCase();
    name.textContent = label;
    url.textContent = model.breadcrumb || `https://${PLACEHOLDER.host}`;
  };

  return { node, update };
}

/** @param {HTMLElement} grid */
function googleDesktop(grid) {
  const site = googleSite();
  const title = el('h3', { class: 'g-title' });
  const description = el('p', { class: 'g-desc' });
  const flags = el('span', { class: 'preview-flag', hidden: true });

  grid.append(
    frame('Google', 'Desktop', 'preview-google preview-wide', el('div', { class: 'g-body' }, el('div', { class: 'g-result' }, site.node, title, description)), flags),
  );

  /** @param {PreviewModel} model */
  return (model) => {
    site.update(model);

    const t = truncateToWidth(model.title, GUIDELINES.title.maxPixels, measurer(GUIDELINES.title.font));
    const d = truncateToWidth(model.description, GUIDELINES.description.maxPixels, measurer(GUIDELINES.description.font));

    setText(title, model.title ? t.text : '', PLACEHOLDER.title);
    setText(description, model.description ? d.text : '', PLACEHOLDER.description);
    setFlags(flags, { title: Boolean(model.title) && t.truncated, description: Boolean(model.description) && d.truncated });
  };
}

/** @param {HTMLElement} grid */
function googleMobile(grid) {
  const site = googleSite();
  const title = el('h3', { class: 'g-title' });
  const description = el('p', { class: 'g-desc' });
  const flags = el('span', { class: 'preview-flag', hidden: true });

  grid.append(
    frame('Google', 'Mobile', 'preview-google preview-google-mobile', el('div', { class: 'g-body' }, el('div', { class: 'g-result g-card' }, site.node, title, description)), flags),
  );

  /**
   * @param {HTMLElement} node
   * @param {string[]} lines
   */
  const setLines = (node, lines) => {
    node.replaceChildren(...lines.map((line) => el('span', { class: 'line', text: line })));
    node.classList.remove('is-placeholder');
  };

  /** @param {PreviewModel} model */
  return (model) => {
    site.update(model);

    // Narrow screens show a narrower card, so wrap to the space actually available.
    const width = Math.min(MOBILE.lineWidth, title.clientWidth || MOBILE.lineWidth);
    const t = wrapToLines(model.title, width, MOBILE.title.lines, measurer(MOBILE.title.font));
    const d = wrapToLines(model.description, width, MOBILE.description.lines, measurer(MOBILE.description.font));

    if (model.title) setLines(title, t.lines);
    else setText(title, '', PLACEHOLDER.title);

    if (model.description) setLines(description, d.lines);
    else setText(description, '', PLACEHOLDER.description);

    setFlags(flags, { title: Boolean(model.title) && t.truncated, description: Boolean(model.description) && d.truncated });
  };
}

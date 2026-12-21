import { escapeAttr, escapeText, normalizeSpace } from './escape.js';
import { isAbsoluteHttpUrl, nonCanonicalParts, parseUrl, unsafeScheme } from './url.js';

/**
 * @typedef {object} MetaState
 * @property {string} title
 * @property {string} description
 * @property {string} url
 * @property {string} image        Absolute image URL
 * @property {string} imageAlt
 * @property {string} siteName
 * @property {string} type         og:type, e.g. "website" or "article"
 * @property {string} twitterSite  @handle of the site on X
 */

/**
 * Normalises an X handle: "asim", "@asim", "https://x.com/asim" and
 * "x.com/asim" (as browsers show the address) all become "@asim". Returns "" when the value is not a valid handle
 * (1 to 15 letters, digits or underscores).
 *
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeHandle(value) {
  const text = String(value ?? '')
    .trim()
    .replace(/^(?:https?:\/\/)?(?:(?:www|mobile|m)\.)?(?:twitter|x)\.com\//i, '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '');

  return /^\w{1,15}$/.test(text) ? `@${text}` : '';
}

/**
 * Builds the copy-ready <head> snippet. Empty fields are left out, every
 * value is HTML-escaped, and whitespace inside text is collapsed.
 *
 * @param {Partial<MetaState>} state
 * @param {{ localImageName?: string }} [options]  Name of an image picked from disk, which has no public URL yet.
 * @returns {string}
 */
export function buildSnippet(state, { localImageName = '' } = {}) {
  const title = normalizeSpace(state.title);
  const description = normalizeSpace(state.description);
  const urlInfo = parseUrl(state.url);
  const blockedScheme = unsafeScheme(state.url);
  // A javascript: or data: address is never written into the tags.
  const url = blockedScheme ? '' : urlInfo.valid ? urlInfo.href : normalizeSpace(state.url);
  const image = normalizeSpace(state.image);
  const imageAlt = normalizeSpace(state.imageAlt);
  const siteName = normalizeSpace(state.siteName);
  const type = normalizeSpace(state.type) || 'website';
  const handle = normalizeHandle(state.twitterSite);

  /** @type {string[]} */
  const lines = [];
  /** @param {string} name @param {string} content */
  const meta = (name, content) => lines.push(`<meta name="${name}" content="${escapeAttr(content)}">`);
  /** @param {string} property @param {string} content */
  const og = (property, content) => lines.push(`<meta property="${property}" content="${escapeAttr(content)}">`);

  if (title) lines.push(`<title>${escapeText(title)}</title>`);
  if (description) meta('description', description);
  if (url) lines.push(`<link rel="canonical" href="${escapeAttr(url)}">`);
  if (blockedScheme) lines.push(`<!-- Canonical link and og:url left out: a ${blockedScheme} URL is not a page address. -->`);

  lines.push('', '<!-- Open Graph -->');
  og('og:type', type);
  if (siteName) og('og:site_name', siteName);
  if (title) og('og:title', title);
  if (description) og('og:description', description);
  if (url) og('og:url', url);

  if (image) {
    og('og:image', image);
    if (imageAlt) og('og:image:alt', imageAlt);
  } else if (localImageName) {
    lines.push(`<!-- Upload "${escapeComment(localImageName)}" and add its absolute URL: -->`);
    lines.push('<!-- <meta property="og:image" content="https://example.com/your-image.jpg"> -->');
  }

  lines.push('', '<!-- X (Twitter) -->');
  meta('twitter:card', image || localImageName ? 'summary_large_image' : 'summary');
  if (handle) meta('twitter:site', handle);
  if (title) meta('twitter:title', title);
  if (description) meta('twitter:description', description);
  if (image) {
    meta('twitter:image', image);
    if (imageAlt) meta('twitter:image:alt', imageAlt);
  }

  return `${lines.join('\n')}\n`;
}

/**
 * Keeps a file name from closing an HTML comment early.
 *
 * @param {string} value
 * @returns {string}
 */
function escapeComment(value) {
  return value.replace(/--/g, '- -').replace(/[<>]/g, '');
}

/**
 * @typedef {object} Issue
 * @property {'error' | 'warning' | 'info'} level
 * @property {keyof MetaState} field
 * @property {string} message
 */

/**
 * Plain-English checks on the entered values. These are about the tags
 * being usable, not about ranking.
 *
 * @param {Partial<MetaState>} state
 * @param {{ hasLocalImage?: boolean }} [options]
 * @returns {Issue[]}
 */
export function auditMeta(state, { hasLocalImage = false } = {}) {
  /** @type {Issue[]} */
  const issues = [];
  const urlInfo = parseUrl(state.url);
  const blockedScheme = unsafeScheme(state.url);
  const image = normalizeSpace(state.image);

  if (!normalizeSpace(state.title)) {
    issues.push({ level: 'error', field: 'title', message: 'Add a title. It is the headline in search results and link cards.' });
  }

  if (!normalizeSpace(state.description)) {
    issues.push({
      level: 'warning',
      field: 'description',
      message: 'Add a description. Without one, search engines and social sites pick text from the page themselves.',
    });
  }

  if (blockedScheme) {
    issues.push({
      level: 'error',
      field: 'url',
      message: `The URL uses the ${blockedScheme} scheme, which is not a page address and is unsafe in a canonical link or og:url. It is left out of the tags; use the page's https:// address.`,
    });
  } else if (urlInfo.empty) {
    issues.push({ level: 'warning', field: 'url', message: 'Add the page URL for the canonical link and og:url.' });
  } else if (!urlInfo.valid) {
    issues.push({ level: 'error', field: 'url', message: 'The URL is not a valid http or https address.' });
  } else if (urlInfo.assumedScheme) {
    issues.push({ level: 'info', field: 'url', message: `No scheme was typed, so ${urlInfo.href} is used.` });
  } else if (urlInfo.protocol === 'http:') {
    issues.push({ level: 'warning', field: 'url', message: 'The URL uses http. Use https if the site supports it.' });
  }

  const extras = urlInfo.valid ? nonCanonicalParts(urlInfo.href) : [];
  if (extras.length) {
    issues.push({
      level: 'warning',
      field: 'url',
      message: `The URL contains ${extras.join(', ')}. Leave tracking parameters and #fragments out, so the canonical link and og:url name the page itself.`,
    });
  }

  if (image) {
    if (!isAbsoluteHttpUrl(image)) {
      issues.push({ level: 'error', field: 'image', message: 'og:image must be an absolute URL starting with https:// (or http://).' });
    } else if (/^http:/i.test(image)) {
      issues.push({ level: 'warning', field: 'image', message: 'The image uses http. Some platforms only show https images.' });
    }

    if (!normalizeSpace(state.imageAlt)) {
      issues.push({ level: 'info', field: 'imageAlt', message: 'Add alt text so people using screen readers know what the image shows.' });
    }
  } else if (hasLocalImage) {
    issues.push({
      level: 'warning',
      field: 'image',
      message: 'The picked image is only on your device. Upload it to your site and paste its URL to include it in the tags.',
    });
  } else {
    issues.push({ level: 'warning', field: 'image', message: 'Add an image. Link cards without one are small and easy to miss.' });
  }

  if (normalizeSpace(state.twitterSite) && !normalizeHandle(state.twitterSite)) {
    issues.push({ level: 'error', field: 'twitterSite', message: 'An X handle has 1 to 15 letters, digits or underscores.' });
  }

  return issues;
}

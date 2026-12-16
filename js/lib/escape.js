/**
 * HTML escaping for the <head> snippet.
 */

/**
 * Escapes text placed between tags, e.g. inside <title>.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function escapeText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Escapes a value for a double-quoted attribute. Single quotes are escaped
 * too, so the result is also safe if someone switches to single quotes.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function escapeAttr(value) {
  return escapeText(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/**
 * Collapses runs of whitespace (including new lines and tabs) into single
 * spaces and trims the ends. Search engines and social sites render meta
 * text this way, so the previews and the snippet use it as well.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeSpace(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

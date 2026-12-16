import { escapeText } from './escape.js';

/**
 * Minimal syntax highlighting for the snippet. Returns HTML in
 * which every piece of the source is escaped and wrapped in a span with a
 * class (tok-tag, tok-attr, tok-value, tok-comment, tok-punct). Meant for
 * the tags this tool writes, not for arbitrary HTML.
 *
 * @param {string} source
 * @returns {string}
 */
export function highlightHtml(source) {
  const token = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)(\s*\/?>)|([^<]+|<)/g;
  let out = '';
  let match;

  while ((match = token.exec(source)) !== null) {
    const [, comment, open, name, attrs, close, text] = match;

    if (comment !== undefined) {
      out += span('comment', comment);
    } else if (name !== undefined) {
      out += span('punct', open) + span('tag', name) + highlightAttrs(attrs) + span('punct', close);
    } else {
      out += escapeText(text);
    }
  }

  return out;
}

/**
 * @param {string} attrs
 * @returns {string}
 */
function highlightAttrs(attrs) {
  return attrs.replace(/(\s+)([\w:-]+)(?:(=)("[^"]*"))?/g, (_, space, name, equals, value) => {
    let html = space + span('attr', name);
    if (equals) html += span('punct', equals) + span('value', value);
    return html;
  });
}

/**
 * @param {string} kind
 * @param {string} text
 * @returns {string}
 */
function span(kind, text) {
  return `<span class="tok-${kind}">${escapeText(text)}</span>`;
}

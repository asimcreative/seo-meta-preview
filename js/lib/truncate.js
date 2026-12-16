/**
 * Pixel-width truncation, the way search results cut long titles and
 * descriptions. The text measurer is passed in: the page uses canvas
 * measureText(), tests use a fake. Results are estimates, because the
 * real fonts, sizes and limits differ by device and change over time.
 */

/** @typedef {(text: string) => number} Measure */

export const ELLIPSIS = ' ...';

/**
 * Splits text into user-perceived characters, so emoji and accented
 * letters are never cut in half.
 *
 * @param {string} text
 * @returns {string[]}
 */
export function graphemes(text) {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }

  return Array.from(text);
}

/**
 * Counts characters the way people do (emoji count as one).
 *
 * @param {string} text
 * @returns {number}
 */
export function charCount(text) {
  return graphemes(text).length;
}

/**
 * Longest prefix of `chars` whose width plus the suffix fits `maxWidth`,
 * found with a binary search over the measurer.
 *
 * @param {string[]} chars
 * @param {number} maxWidth
 * @param {Measure} measure
 * @param {string} suffix
 * @returns {number} Number of characters that fit.
 */
function fitCount(chars, maxWidth, measure, suffix) {
  let low = 0;
  let high = chars.length;

  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (measure(chars.slice(0, mid).join('') + suffix) <= maxWidth) low = mid;
    else high = mid - 1;
  }

  return low;
}

/**
 * Cuts text to fit a pixel width, preferring to break between words, and
 * adds " ..." when anything was removed.
 *
 * @param {string} text
 * @param {number} maxWidth
 * @param {Measure} measure
 * @param {{ ellipsis?: string }} [options]
 * @returns {{ text: string, truncated: boolean, width: number }}
 */
export function truncateToWidth(text, maxWidth, measure, { ellipsis = ELLIPSIS } = {}) {
  const width = measure(text);

  if (width <= maxWidth) {
    return { text, truncated: false, width };
  }

  const chars = graphemes(text);
  let count = fitCount(chars, maxWidth, measure, ellipsis);

  // Step back to the last space so a word is not split, unless that would
  // throw away most of the line.
  const prefix = chars.slice(0, count).join('');
  const lastSpace = prefix.lastIndexOf(' ');
  if (lastSpace > prefix.length * 0.6) {
    count = graphemes(prefix.slice(0, lastSpace)).length;
  }

  const cut = chars.slice(0, count).join('').trimEnd() + ellipsis;
  return { text: cut, truncated: true, width };
}

/**
 * Wraps text into lines of at most `lineWidth` pixels, breaking at spaces,
 * and truncates the last allowed line with " ..." when text is left over.
 * Words longer than a line are broken by character.
 *
 * @param {string} text
 * @param {number} lineWidth
 * @param {number} maxLines
 * @param {Measure} measure
 * @returns {{ lines: string[], truncated: boolean }}
 */
export function wrapToLines(text, lineWidth, maxLines, measure) {
  const words = text.split(/\s+/).filter(Boolean);
  /** @type {string[]} */
  const lines = [];
  let current = '';
  let index = 0;

  while (index < words.length && lines.length < maxLines) {
    const word = words[index];
    const candidate = current ? `${current} ${word}` : word;

    if (measure(candidate) <= lineWidth) {
      current = candidate;
      index++;
      continue;
    }

    if (current) {
      lines.push(current);
      current = '';
      continue;
    }

    // A single word wider than the line: split it.
    const chars = graphemes(word);
    const count = Math.max(1, fitCount(chars, lineWidth, measure, ''));
    lines.push(chars.slice(0, count).join(''));
    words[index] = chars.slice(count).join('');
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
    current = '';
  }

  const leftover = current !== '' || index < words.length;

  if (!leftover) {
    return { lines, truncated: false };
  }

  const rest = [lines.pop() ?? '', current, ...words.slice(index)].filter(Boolean).join(' ');
  const last = truncateToWidth(rest, lineWidth, measure);
  lines.push(last.truncated ? last.text : `${last.text}${ELLIPSIS}`);

  return { lines, truncated: true };
}

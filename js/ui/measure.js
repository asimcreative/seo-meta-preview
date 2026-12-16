/**
 * Text width measurement with canvas measureText(). The width depends on
 * the fonts installed on this device, so every pixel figure on the page is
 * an estimate.
 */

/** @type {CanvasRenderingContext2D | null} */
let context = null;

/** @type {Map<string, (text: string) => number>} */
const cache = new Map();

/**
 * Returns a function that measures text in the given CSS font, for example
 * "20px Arial".
 *
 * @param {string} font
 * @returns {(text: string) => number}
 */
export function measurer(font) {
  const known = cache.get(font);
  if (known) return known;

  if (!context) {
    context = document.createElement('canvas').getContext('2d');
  }

  const ctx = context;
  const measure = (/** @type {string} */ text) => {
    if (!ctx) return text.length * 8;
    ctx.font = font;
    return ctx.measureText(text).width;
  };

  cache.set(font, measure);
  return measure;
}

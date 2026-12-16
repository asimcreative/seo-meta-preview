/**
 * Length guidelines for titles and descriptions.
 *
 * These are common rules of thumb, not limits published by any search
 * engine. Search engines cut text by pixel width (which depends on the
 * letters used and the device), and they sometimes rewrite titles and
 * descriptions altogether.
 */

/**
 * @typedef {object} Guideline
 * @property {number} minChars    Below this the text is likely too short
 * @property {number} idealMin    Start of the recommended range
 * @property {number} idealMax    End of the recommended range
 * @property {number} maxPixels   Approximate desktop display width before truncation
 * @property {string} font        Canvas font used for the pixel estimate
 */

/** @type {Readonly<Record<'title' | 'description', Guideline>>} */
export const GUIDELINES = Object.freeze({
  title: Object.freeze({ minChars: 30, idealMin: 50, idealMax: 60, maxPixels: 580, font: '20px Arial' }),
  description: Object.freeze({ minChars: 70, idealMin: 150, idealMax: 160, maxPixels: 920, font: '14px Arial' }),
});

/** @typedef {'empty' | 'short' | 'good' | 'long'} Level */

/**
 * @typedef {object} Rating
 * @property {Level} chars    Rating of the character count
 * @property {Level} pixels   Rating of the estimated pixel width
 * @property {'none' | 'good' | 'warn'} tone  Overall colour for the UI
 * @property {string} message
 */

/**
 * Rates a title or description against the guideline.
 *
 * @param {'title' | 'description'} kind
 * @param {number} chars   Character count
 * @param {number} pixels  Estimated pixel width
 * @returns {Rating}
 */
export function rate(kind, chars, pixels) {
  const g = GUIDELINES[kind];
  const name = kind === 'title' ? 'Title' : 'Description';

  if (chars === 0) {
    return { chars: 'empty', pixels: 'empty', tone: 'none', message: `${name} is empty.` };
  }

  /** @type {Level} */
  let charLevel = 'good';
  if (chars < g.idealMin) charLevel = 'short';
  else if (chars > g.idealMax) charLevel = 'long';

  /** @type {Level} */
  const pixelLevel = pixels > g.maxPixels ? 'long' : 'good';

  let message;
  if (pixelLevel === 'long') {
    message = `Likely to be cut off: about ${Math.round(pixels)} px, over the ~${g.maxPixels} px guideline.`;
  } else if (charLevel === 'long') {
    message = `Longer than ${g.idealMax} characters, but it should still fit by width.`;
  } else if (chars < g.minChars) {
    message = `Quite short. Around ${g.idealMin} to ${g.idealMax} characters gives you more room to describe the page.`;
  } else if (charLevel === 'short') {
    message = `Fits, with room to spare. The guideline is ${g.idealMin} to ${g.idealMax} characters.`;
  } else {
    message = `Within the guideline of ${g.idealMin} to ${g.idealMax} characters and ~${g.maxPixels} px.`;
  }

  const tone = pixelLevel === 'long' || charLevel !== 'good' ? 'warn' : 'good';

  return { chars: charLevel, pixels: pixelLevel, tone, message };
}

/** Commonly recommended share image size (1.91:1). */
export const IMAGE_GUIDELINE = Object.freeze({ width: 1200, height: 630, minWidth: 600, minHeight: 315, ratio: 1.91 });

/**
 * Describes an image's size against the share image guideline.
 *
 * @param {number} width   Natural width in pixels
 * @param {number} height  Natural height in pixels
 * @returns {{ ratio: number, label: string, notes: string[], tone: 'good' | 'warn' }}
 */
export function assessImage(width, height) {
  const g = IMAGE_GUIDELINE;

  if (!(width > 0 && height > 0)) {
    return { ratio: 0, label: 'Unknown size', notes: [], tone: 'warn' };
  }

  const ratio = width / height;
  const notes = [];

  if (width < g.minWidth || height < g.minHeight) {
    notes.push(`Smaller than ${g.minWidth} × ${g.minHeight} px, so some platforms show it as a small thumbnail.`);
  }

  if (Math.abs(ratio - g.ratio) > 0.1) {
    notes.push(`Not ${g.ratio}:1, so link cards will crop it. ${g.width} × ${g.height} px avoids cropping.`);
  }

  return {
    ratio,
    label: `${width} × ${height} px, ${ratio.toFixed(2)}:1`,
    notes,
    tone: notes.length ? 'warn' : 'good',
  };
}

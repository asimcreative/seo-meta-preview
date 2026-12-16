/**
 * Shareable state in the URL hash. Everything stays in the link itself:
 * the hash is never sent to a server when the page is requested.
 */

/** @typedef {import('./snippet.js').MetaState} MetaState */

/** Short keys keep shared links compact. */
const KEYS = /** @type {const} */ ({
  title: 't',
  description: 'd',
  url: 'u',
  image: 'i',
  imageAlt: 'a',
  siteName: 's',
  type: 'y',
  twitterSite: 'x',
});

export const OG_TYPES = Object.freeze(['website', 'article', 'product', 'profile', 'book', 'video.other', 'music.song']);

/** Longest value read back from a link, so a hostile link cannot freeze the page. */
export const MAX_FIELD_LENGTH = 2000;

/** @returns {MetaState} */
export function emptyState() {
  return {
    title: '',
    description: '',
    url: '',
    image: '',
    imageAlt: '',
    siteName: '',
    type: 'website',
    twitterSite: '',
  };
}

/**
 * Serialises the non-empty fields, e.g. "t=Hello%20world&u=https%3A%2F%2F...".
 * The default og:type is left out.
 *
 * @param {Partial<MetaState>} state
 * @returns {string}
 */
export function encodeState(state) {
  const params = new URLSearchParams();

  for (const [field, key] of Object.entries(KEYS)) {
    const value = state[/** @type {keyof MetaState} */ (field)];
    if (typeof value !== 'string' || value === '') continue;
    if (field === 'type' && value === 'website') continue;
    params.set(key, value);
  }

  // URLSearchParams writes spaces as "+"; %20 survives more chat apps intact.
  return params.toString().replace(/\+/g, '%20');
}

/**
 * Reads state from a hash such as "#t=...&d=...". Unknown keys are ignored,
 * values are capped at MAX_FIELD_LENGTH and an unknown og:type falls back
 * to "website".
 *
 * @param {string} hash
 * @returns {MetaState}
 */
export function decodeState(hash) {
  const state = emptyState();
  const params = new URLSearchParams(String(hash ?? '').replace(/^#/, ''));

  for (const [field, key] of Object.entries(KEYS)) {
    const value = params.get(key);
    if (value === null) continue;
    state[/** @type {keyof MetaState} */ (field)] = value.slice(0, MAX_FIELD_LENGTH);
  }

  if (!OG_TYPES.includes(state.type)) state.type = 'website';

  return state;
}

/**
 * True when the hash holds at least one known field.
 *
 * @param {string} hash
 * @returns {boolean}
 */
export function hasState(hash) {
  const params = new URLSearchParams(String(hash ?? '').replace(/^#/, ''));
  return Object.values(KEYS).some((key) => params.has(key));
}

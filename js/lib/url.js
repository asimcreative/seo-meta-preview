/**
 * Helpers for showing a URL the way search results and link cards do.
 */

/**
 * @typedef {object} UrlInfo
 * @property {boolean} empty
 * @property {boolean} valid          Parsed as an absolute http(s) URL
 * @property {boolean} assumedScheme  "https://" was added because none was typed
 * @property {string} href            Normalised URL, or the raw text when invalid
 * @property {string} host            example.com:8080 (with www. removed)
 * @property {string} protocol        "https:" or "http:"
 * @property {string[]} path          Decoded, non-empty path segments
 */

/**
 * Parses what someone typed into the URL field. A missing scheme is
 * treated as https, because that is what people almost always mean.
 *
 * @param {unknown} input
 * @returns {UrlInfo}
 */
export function parseUrl(input) {
  const raw = String(input ?? '').trim();
  const info = { empty: raw === '', valid: false, assumedScheme: false, href: raw, host: '', protocol: '', path: [] };

  if (info.empty) return info;

  let text = raw;
  // "example.com:8080/blog" and "localhost:3000" look like a scheme followed
  // by a colon, but a port number after the colon means no scheme was typed.
  const hostWithPort = /^[^\s/?#:]+:\d+(?:[/?#]|$)/.test(text);
  if (hostWithPort || !/^[a-z][a-z\d+.-]*:/i.test(text)) {
    text = `https://${text.replace(/^\/\//, '')}`;
    info.assumedScheme = true;
  }

  let url;
  try {
    url = new URL(text);
  } catch {
    return info;
  }

  const httpScheme = url.protocol === 'http:' || url.protocol === 'https:';
  const realHost = url.hostname.includes('.') || url.hostname === 'localhost';

  if (!httpScheme || !realHost) {
    return info;
  }

  return {
    ...info,
    valid: true,
    href: url.href,
    host: url.host.replace(/^www\./i, ''),
    protocol: url.protocol,
    path: url.pathname
      .split('/')
      .filter(Boolean)
      .map((segment) => safeDecode(segment)),
  };
}

/**
 * @param {string} segment
 * @returns {string}
 */
function safeDecode(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/**
 * The breadcrumb line shown under the site name in a search result:
 * "https://example.com › blog › my-post".
 *
 * @param {UrlInfo} info
 * @returns {string}
 */
export function breadcrumb(info) {
  if (!info.valid) return info.href;

  return [`${info.protocol}//${info.host}`, ...info.path].join(' › ');
}

/**
 * Checks that a value is an absolute http(s) URL, as Open Graph requires for
 * og:url and og:image. Unlike parseUrl, no scheme is assumed.
 *
 * @param {unknown} input
 * @returns {boolean}
 */
export function isAbsoluteHttpUrl(input) {
  const text = String(input ?? '').trim();
  if (!/^https?:\/\//i.test(text)) return false;

  try {
    const url = new URL(text);
    return url.hostname !== '';
  } catch {
    return false;
  }
}

/** Parameters that only say where a visitor came from. */
const TRACKING_PARAMS = /^(utm_[a-z_]+|gclid|gbraid|wbraid|dclid|fbclid|msclkid|ttclid|twclid|igshid|yclid|mc_cid|mc_eid)$/i;

/**
 * Lists the parts of a page URL that do not belong in a canonical link or
 * og:url: tracking parameters (usually left over from a copied ad or share
 * link) and the #fragment.
 *
 * @param {string} href  Absolute URL
 * @returns {string[]} For example ["utm_source", "#pricing"]
 */
export function nonCanonicalParts(href) {
  let url;
  try {
    url = new URL(href);
  } catch {
    return [];
  }

  const names = [...new Set(url.searchParams.keys())].filter((name) => TRACKING_PARAMS.test(name));
  const fragment = url.hash.length > 40 ? `${url.hash.slice(0, 39)}…` : url.hash;
  return fragment ? [...names, fragment] : names;
}

/** Schemes that run code or embed a document instead of pointing at a page. */
const UNSAFE_SCHEMES = /^(javascript|data):/i;

/**
 * Returns "javascript:" or "data:" when a value would be read by a browser
 * as a URL with that scheme, otherwise "". Browsers drop leading control
 * characters and spaces and ignore tabs and new lines anywhere in a URL, so
 * "  JavaScript:...", "\u0001javascript:..." and "java\tscript:..." all
 * count. Leading Unicode spaces are dropped too, because the snippet trims
 * them before writing the value out.
 *
 * @param {unknown} input
 * @returns {'' | 'javascript:' | 'data:'}
 */
export function unsafeScheme(input) {
  const text = String(input ?? '')
    .replace(/^[\u0000- \s]+/, '')
    .replace(/[\t\n\r]/g, '');
  const match = UNSAFE_SCHEMES.exec(text);
  return match ? /** @type {'javascript:' | 'data:'} */ (`${match[1].toLowerCase()}:`) : '';
}

import { assessImage } from '../lib/guidelines.js';
import { el, icon, showToast } from './dom.js';

/** Files larger than this are refused to keep the tab responsive. */
const MAX_FILE_BYTES = 15 * 1024 * 1024;

/**
 * @typedef {object} LocalImage
 * @property {string} dataUrl
 * @property {string} name
 */

/**
 * Reads a picked image with FileReader. The file never leaves the browser:
 * it becomes a data: URL held in memory for the previews only.
 *
 * @param {HTMLInputElement} input
 * @param {(image: LocalImage | null) => void} onChange
 */
export function bindFilePicker(input, onChange) {
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('That file is not an image.', 'bad');
      input.value = '';
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      showToast('Images up to 15 MB are supported.', 'bad');
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      onChange({ dataUrl: String(reader.result), name: file.name });
    });
    reader.addEventListener('error', () => {
      showToast('The image could not be read.', 'bad');
    });
    reader.readAsDataURL(file);
  });
}

/**
 * Shows the current image source, its size and any size notes under the
 * image field.
 *
 * @param {HTMLElement} box
 * @param {{ onRemove: () => void }} options
 */
export function createImageInfo(box, { onRemove }) {
  let current = '';

  /**
   * @param {string | null} src
   * @param {string} source  "From your device: photo.png" or the image host
   * @param {boolean} isLocal
   */
  return (src, source, isLocal) => {
    if (!src) {
      current = '';
      box.hidden = true;
      box.replaceChildren();
      return;
    }

    if (src === current) return;
    current = src;

    const thumb = /** @type {HTMLImageElement} */ (el('img', { alt: '', referrerpolicy: 'no-referrer' }));
    const size = el('span', { text: 'Loading…' });
    const notes = el('span', { class: 'note-warn' });
    const remove = isLocal
      ? el('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'aria-label': 'Remove the picked image', onclick: onRemove }, icon('x'))
      : null;

    box.replaceChildren(thumb, el('div', {}, el('strong', { text: source }), size, el('br'), notes), remove ?? '');
    box.hidden = false;

    thumb.addEventListener('load', () => {
      if (current !== src) return;
      const result = assessImage(thumb.naturalWidth, thumb.naturalHeight);
      size.textContent = result.label;
      notes.textContent = result.notes.join(' ');
    });

    thumb.addEventListener('error', () => {
      if (current !== src) return;
      size.textContent = 'Could not be loaded. Check the address and that the server allows hotlinking.';
    });

    thumb.src = src;
  };
}

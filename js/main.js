import { emptyState } from './lib/state.js';
import { debounce } from './ui/dom.js';
import { readForm, renderIssues, updateMeter, writeForm } from './ui/editor.js';
import { initTheme } from './ui/theme.js';

initTheme(/** @type {HTMLButtonElement | null} */ (document.getElementById('theme-toggle')));

const form = /** @type {HTMLFormElement} */ (document.getElementById('meta-form'));
const titleMeter = /** @type {HTMLElement} */ (document.getElementById('title-meter'));
const descriptionMeter = /** @type {HTMLElement} */ (document.getElementById('description-meter'));
const issues = /** @type {HTMLElement} */ (document.getElementById('issues'));
const announcer = /** @type {HTMLElement} */ (document.getElementById('announcer'));

const EXAMPLE = {
  ...emptyState(),
  title: 'Karachi Biryani House | Order Biryani Online in Karachi',
  description:
    'Fresh dum biryani and karahi, cooked to order and delivered hot across Karachi. Order online, pay cash on delivery and eat within 45 minutes.',
  url: 'https://www.example.com/menu/biryani',
  imageAlt: 'A plate of chicken biryani with raita and salad',
  siteName: 'Karachi Biryani House',
  twitterSite: '@example',
};

const announce = debounce((/** @type {string} */ message) => {
  announcer.textContent = message;
}, 900);

function update() {
  const state = readForm(form);
  const titleSummary = updateMeter(titleMeter, 'title', state.title);
  const descriptionSummary = updateMeter(descriptionMeter, 'description', state.description);
  renderIssues(issues, state, false);

  const active = document.activeElement?.id;
  if (active === 'f-title') announce(titleSummary);
  if (active === 'f-description') announce(descriptionSummary);
}

form.addEventListener('input', update);
form.addEventListener('change', update);

document.getElementById('load-example')?.addEventListener('click', () => {
  writeForm(form, EXAMPLE);
  update();
});

document.getElementById('clear-all')?.addEventListener('click', () => {
  writeForm(form, emptyState());
  update();
  document.getElementById('f-title')?.focus();
});

update();

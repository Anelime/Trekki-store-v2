// Progressive enhancement: page content is already present in each HTML file.
import { createOrderStore, fields, quantityChoices, rowsFor, textFor, type OrderField } from "../state/order-core";
import { messageLink, type Channel } from "../utils/contacts";
import { enhancePage } from "../utils/enhancements";
import { track, initAnalytics } from "../utils/analytics";
import type { PageId } from "../types";

const page = document.body.dataset.page as PageId;
const config = { product: document.body.dataset.product || "" };
const builder = document.querySelector<HTMLElement>('#smart-brief');
const content = builder?.querySelector<HTMLElement>('.builder-content');
const quantity = document.querySelector<HTMLInputElement>('#custom-quantity');
const deadline = document.querySelector<HTMLInputElement>('#order-deadline');
const feedback = builder?.querySelector<HTMLElement>('.builder-feedback');
const next = builder?.querySelector<HTMLButtonElement>('[data-next]');
let step = 0;
let started = false;
let quantityDraft: string | null = null;
let editedText: string | null = null;
const stages = ['Задача','Изделие','Детали','Заказ','Связь'];
const titles = ['Где будете носить форму?','Что и сколько шьём?','Добавим детали?','Проверим ваш заказ','Отправьте заказ Виктору'];
const store = createOrderStore(undefined, () => { editedText = null; renderOrder(); });
const { order, setField, setContext } = store;
const messageText = (card?: Element | null) => card?.hasAttribute('data-embedded') ? editedText ?? textFor(order) : textFor(order, config);
function renderRows(list: Element | null, rows: {label: string; value: string}[]) {
  if (!list) return;
  const elements = rows.map(row => {
    const item = document.createElement('div');
    const term = document.createElement('dt'); term.textContent = row.label;
    const value = document.createElement('dd'); value.textContent = row.value;
    item.append(term, value); return item;
  });
  list.replaceChildren(...elements);
  (list as HTMLElement).hidden = !rows.length;
}
function updateLinks() {
  document.querySelectorAll<HTMLAnchorElement>('[data-channel]').forEach(link => {
    link.href = messageLink(link.dataset.channel as Channel, messageText(link.closest('[data-message-card]')));
  });
}
function renderOrder() {
  const rows = rowsFor(order);
  const filled = fields.filter(field => order[field]).length;
  document.querySelectorAll<HTMLButtonElement>('[data-order-field]').forEach(button => {
    const selected = order[button.dataset.orderField as OrderField] === button.dataset.value;
    button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', String(selected));
  });
  if (quantity && document.activeElement !== quantity) quantity.value = quantityDraft ?? (quantityChoices.includes(order.quantity) ? '' : order.quantity.replace(/ (?:штук|шт\.)$/, ''));
  if (deadline && document.activeElement !== deadline) deadline.value = order.deadline;
  renderRows(document.querySelector('.final-order'), rows);
  const empty = document.querySelector<HTMLElement>('.empty-order'); if (empty) empty.hidden = !!rows.length;
  const summary = document.querySelector('[data-filled]'); if (summary) summary.textContent = filled ? `Выбрано параметров: ${filled}` : 'Начните с того, что уже знаете';
  document.querySelectorAll<HTMLButtonElement>('[data-reset-order]').forEach(button => { button.hidden = !rows.length; });
  document.querySelectorAll<HTMLElement>('[data-message-card]').forEach(card => {
    const area = card.querySelector<HTMLTextAreaElement>('.message-draft');
    if (area) area.value = messageText(card);
    if (card.hasAttribute('data-embedded')) return;
    const preview = [...rows];
    if (config.product && !order.product) preview.unshift({ label: 'Интересует', value: config.product });
    renderRows(card.querySelector('.order-preview'), preview);
    const intro = card.querySelector<HTMLElement>('.message-intro'); if (intro) intro.hidden = !!preview.length;
    const edit = card.querySelector<HTMLElement>('[data-edit-link]'); if (edit) edit.hidden = !preview.length;
    const label = card.querySelector('.message-label'); if (label) label.textContent = preview.length ? 'Ваш выбор уже в сообщении' : 'Можно начать с вопроса';
    const status = card.querySelector<HTMLElement>('.message-status'); if (status) { status.hidden = true; status.textContent = ''; }
    const fallback = card.querySelector<HTMLTextAreaElement>('.copy-fallback'); if (fallback) fallback.hidden = true;
  });
  updateLinks();
}
function quantityError() {
  const raw = quantityDraft ?? quantity?.value ?? '';
  if (!raw) return '';
  const amount = Number(raw);
  return !/^\d+$/.test(raw) || !Number.isInteger(amount) || amount < 5 || amount > 99999 ? 'Укажите целое количество от 5 до 99 999 или выберите «Пока не знаю».' : '';
}
function renderQuantityError() {
  const error = quantityError();
  const node = document.querySelector<HTMLElement>('#quantity-error');
  if (node) { node.textContent = error; node.hidden = !error; }
  quantity?.setAttribute('aria-invalid', String(!!error));
  if (next) next.disabled = step === 1 && !!error;
}
function begin() { if (!started) { track('builder_start'); started = true; } }
function go(target: number, focus = true) {
  begin();
  step = quantityError() && target > 1 ? 1 : target;
  builder?.querySelectorAll<HTMLElement>('[data-step]').forEach(panel => { panel.hidden = Number(panel.dataset.step) !== step; });
  builder?.querySelectorAll<HTMLElement>('[data-step-target]').forEach(button => {
    const index = Number(button.dataset.stepTarget);
    button.classList.toggle('active', index === step); button.classList.toggle('complete', index < step);
    if (index === step) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
  });
  const label = builder?.querySelector('.builder-step-label'); if (label) label.textContent = `Шаг ${step + 1} из 5`;
  const heading = builder?.querySelector<HTMLElement>('.builder-panel-heading h3'); if (heading) heading.textContent = titles[step];
  if (next) next.textContent = ['Дальше','Дальше','Проверить заказ','К связи','Скопировать'][step];
  const back = builder?.querySelector('[data-back]'); if (back) back.textContent = step ? 'Назад' : 'Сразу к связи';
  content?.classList.toggle('builder-content-contact', step === 4);
  if (content) content.scrollTop = 0;
  if (feedback) feedback.textContent = '';
  renderQuantityError();
  if (focus) heading?.focus({ preventScroll: true });
  track('builder_step', { step: stages[step] });
  if (step === 4) track('builder_ready', { hasOrder: rowsFor(order).length > 0 });
}
function reset() {
  quantityDraft = null; editedText = null; store.resetOrder(); started = false;
  if (builder) go(0);
}
function notice(card: Element | null, text: string) {
  if (card?.hasAttribute('data-embedded')) { if (feedback) feedback.textContent = text; }
  else { const status = card?.querySelector<HTMLElement>('.message-status'); if (status) { status.textContent = text; status.hidden = false; } }
}
async function copy(card: Element | null) {
  const text = messageText(card);
  try {
    await navigator.clipboard.writeText(text);
    notice(card, card?.hasAttribute('data-embedded') ? 'Текст скопирован — вставьте его в чат.' : 'Текст скопирован. Вставьте его в чат и отправьте Виктору.');
    track('order_copy');
  } catch {
    const area = card?.querySelector<HTMLTextAreaElement>('.message-draft,.copy-fallback');
    if (area) { area.hidden = false; area.value = text; area.focus({ preventScroll: true }); area.select(); }
    notice(card, card?.hasAttribute('data-embedded') ? 'Выделите текст выше и скопируйте вручную.' : 'Скопируйте выделенный текст и вставьте в чат.');
  }
}

document.addEventListener('click', event => {
  const target = event.target as Element;
  const choice = target.closest<HTMLButtonElement>('[data-order-field]');
  if (choice) { begin(); const field = choice.dataset.orderField as OrderField; if (field === 'quantity') quantityDraft = null; setField(field, order[field] === choice.dataset.value ? '' : choice.dataset.value || ''); renderQuantityError(); }
  const tab = target.closest<HTMLElement>('[data-step-target]'); if (tab) go(Number(tab.dataset.stepTarget));
  if (target.closest('[data-next]')) { if (step === 4) void copy(builder?.querySelector('[data-embedded]') || null); else go(step + 1); }
  if (target.closest('[data-back]')) go(step ? step - 1 : 4);
  if (target.closest('[data-edit-order]')) go(3);
  if (target.closest('[data-reset-order]')) reset();
  if (target.closest('[data-copy-message]')) void copy(target.closest('[data-message-card]'));
  const channel = target.closest<HTMLAnchorElement>('[data-channel]');
  if (channel) {
    const card = channel.closest('[data-message-card]');
    track('messenger_open', { channel: channel.dataset.channel, hasOrder: rowsFor(order).length > 0 });
    if (channel.dataset.channel === 'vk') void copy(card);
    else notice(card, 'Проверьте текст и отправьте сообщение в чате.');
  }
  const contact = target.closest('a[href="#contact"]');
  if (contact) {
    const bounds = builder?.getBoundingClientRect();
    if (bounds && Math.min(bounds.bottom, innerHeight) - Math.max(bounds.top, 80) > 120) { event.preventDefault(); go(4); }
    else if (['longsleeves','hooded-longsleeves','tshirts','buffs'].includes(page) && config.product) setField('product', config.product);
  }
  if (target.closest('a[href^="tel:"]')) track('phone_open', { channel: 'call' });
});
quantity?.addEventListener('input', () => { begin(); quantityDraft = quantity.value.trim(); setField('quantity', quantityDraft ? `${quantityDraft.slice(0,8)} шт.` : ''); renderQuantityError(); });
deadline?.addEventListener('input', () => setField('deadline', deadline.value));
document.querySelector<HTMLTextAreaElement>('.message-draft')?.addEventListener('input', event => { editedText = (event.target as HTMLTextAreaElement).value; if (feedback) feedback.textContent = ''; updateLinks(); });
window.addEventListener('trekki:quiz-contact', () => go(4));
window.TrekkiOrder = {
  setProduct: value => { if (value) setField('product', value); },
  setCommentContext: (label, value) => setContext(label || 'Пожелание', value),
  setSelectionContext: (title, text, options) => setContext(title || 'Выбор', text, options),
  clearSelectionContext: reset
};

// Original header behavior and keyboard navigation.
const header = document.querySelector<HTMLElement>('header');
const menu = document.querySelector<HTMLElement>('.mobile-menu');
const burger = document.querySelector<HTMLButtonElement>('.burger');
let menuOpen = false;
let lastY = 0;
function setMenu(open: boolean, returnFocus = false) {
  menuOpen = open;
  if (menu) { menu.hidden = !open; menu.inert = !open; menu.classList.toggle('open', open); }
  header?.classList.toggle('has-menu-open', open);
  if (open) header?.classList.remove('is-hidden');
  document.body.style.overflow = open ? 'hidden' : '';
  burger?.setAttribute('aria-expanded', String(open)); burger?.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  if (open) menu?.querySelector<HTMLElement>('a')?.focus(); else if (returnFocus) burger?.focus();
}
burger?.addEventListener('click', () => setMenu(!menuOpen, true));
menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuOpen) setMenu(false, true);
  if (event.key !== 'Tab' || !menuOpen || !menu) return;
  const links = [...menu.querySelectorAll<HTMLElement>('a[href]')];
  const first = links[0]; const last = links.at(-1);
  if (event.shiftKey && (document.activeElement === first || document.activeElement === burger)) { event.preventDefault(); last?.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); burger?.focus(); }
});
function onScroll() {
  const y = window.scrollY;
  header?.classList.toggle('scrolled', y > 40);
  if (page !== 'home') {
    if (!matchMedia('(max-width:900px)').matches || menuOpen || y <= 140 || y < lastY - 8) header?.classList.remove('is-hidden');
    else if (y > lastY + 8) header?.classList.add('is-hidden');
  }
  lastY = y;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll(); renderOrder(); renderQuantityError(); initAnalytics();
const main = document.querySelector('main'); if (main) enhancePage(page, main);

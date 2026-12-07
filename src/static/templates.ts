import { quantityChoices } from "../state/order-core";
import { contacts, messageLink } from "../utils/contacts";
export const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const icons = {
  telegram: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.5 3.5 3 10.7c-1.3.5-1.3 1.3-.2 1.6l4.8 1.5 1.8 5.5c.2.6.1.9.8.9.5 0 .7-.2 1-.5l2.4-2.4 4.9 3.6c.9.5 1.5.3 1.7-.8L23.4 5c.3-1.3-.5-1.9-1.9-1.5ZM9.1 13.5l9.4-5.9c.5-.3.9-.1.5.2l-7.8 7.1-.3 3.3-1.8-4.7Z"/></svg>',
  vk: '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="1" y="17" fill="currentColor" font-family="Arial,sans-serif" font-size="14" font-weight="700">VK</text></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20.5 11.6a8.6 8.6 0 0 1-12.6 7.6L3 20.5l1.3-4.7a8.6 8.6 0 1 1 16.2-4.2Z"/><path d="M8 7.5c-.9.4-.7 2 .3 3.8 1.1 2 3.5 4 5.2 4.4 1.2.2 2.4-.7 2.3-1.5l-2.5-1.3-.8 1c-1.1-.4-2.6-1.8-3.1-3l.7-.9L9 7.5H8Z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>'
};
export const defaultMessage = "Здравствуйте! Хочу обсудить заказ в Trekki Store.\nПомогите подобрать изделие и ткань под нашу задачу.\nПодскажите, пожалуйста, стоимость и сроки.";
export function messageCard(embedded = false) {
  const channels = ([['telegram', 'Telegram', 'Открыть чат Виктора'], ['whatsapp', 'WhatsApp', 'На рабочий номер'], ['vk', 'ВКонтакте', 'Скопировать текст и открыть диалог']] as const).map(([id, label, hint]) => `<a class="messenger ${id}" data-channel="${id}" href="${escapeHtml(messageLink(id, defaultMessage))}" target="_blank" rel="noopener">${icons[id]}<span>${label}<small>${hint}</small></span></a>`).join('\n');
  return `<div class="message-card${embedded ? ' message-card-embedded' : ''}" data-message-card${embedded ? ' data-embedded' : ''}>
${embedded ? `<label class="message-draft-label">Сообщение Виктору<textarea class="message-draft" rows="4" maxlength="3000" spellcheck="false">${escapeHtml(defaultMessage)}</textarea></label><button type="button" class="edit-order" data-edit-order>Изменить параметры заказа</button>` : `<div class="message-card-head"><span class="message-label">Можно начать с вопроса</span><button type="button" class="quiet-button" data-reset-order hidden>Очистить</button></div><dl class="order-preview" hidden></dl><p class="message-intro">«Здравствуйте! Хочу обсудить пошив формы. Помогите подобрать изделие и ткань под нашу задачу.»</p><a class="edit-order" data-edit-link href="index.html#smart-brief" hidden>Изменить выбор в конструкторе</a>`}
<p class="channel-label">Где вам удобнее общаться?</p><div class="messenger-grid">${channels}${embedded ? '' : `<button class="messenger copy-message" type="button" data-copy-message>${icons.copy}<span>Скопировать<small>Для любого другого чата</small></span></button>`}</div>
${embedded ? `<div class="quiz-direct-contact"><a href="tel:${contacts.phone}">${contacts.phoneLabel}</a><a href="${escapeHtml(messageLink('sms', defaultMessage))}" data-channel="sms">Написать SMS</a></div>` : `<p class="message-hint">Для ВКонтакте текст копируется при открытии диалога: вставьте его в чат. Сообщение отправите вы сами.</p><p class="message-status" role="status" aria-live="polite" hidden></p><textarea class="copy-fallback" aria-label="Текст для копирования" rows="7" readonly hidden></textarea>`}
</div>`;
}
const groups = {
  scenario: ["Походы и горы", "Беговой клуб", "Забег или мероприятие", "Команда или сообщество", "Подарки и мерч", "Нужна помощь с выбором"],
  product: ["Лонгсливы", "Лонгсливы с капюшоном", "Футболки", "Бафы", "Комплект формы", "Помогите выбрать"],
  quantity: quantityChoices,
  fabric: ["Для жары и бега", "Для гор и рюкзака", "Для повседневной носки", "Помогите подобрать"],
  print: ["Есть логотип или макет", "Есть идея, нужен макет", "Нужна помощь с дизайном"],
  sizes: ["Размеры уже собраны", "Помогите подобрать размеры"]
};
const scenarioIcons = ['<path d="m3 25 10-19 6 11 3-5 8 13H3Z"/><path d="m9 14 4 2 3-4"/>','<circle cx="21" cy="6" r="3"/><path d="m9 13 7-3 6 6 6 1M16 10l-4 9 8 3-3 7M12 19l-7 7"/>','<path d="M8 28V4m1 1h16l-4 6 4 6H9M4 28h10"/>','<circle cx="16" cy="10" r="4"/><circle cx="5" cy="13" r="3"/><circle cx="27" cy="13" r="3"/><path d="M9 29v-7a7 7 0 0 1 14 0v7M1 28v-5a4 4 0 0 1 6-4m24 9v-5a4 4 0 0 0-6-4"/>','<path d="M4 13h24v7H4zM7 20v9h18v-9M16 13v16"/><path d="M16 13C4 13 9 0 14 6l2 7Zm0 0c12 0 7-13 2-7l-2 7Z"/>','<circle cx="16" cy="16" r="12"/><path d="M12 12a4 4 0 0 1 8 0c0 3-4 3-4 6m0 4v1"/>'];
const choices = (field: keyof typeof groups) => groups[field].map((value, i) => `<button type="button" class="choice${field === 'scenario' ? '' : ' compact'}" data-order-field="${field}" data-value="${escapeHtml(value)}" aria-pressed="false">${field === 'scenario' ? `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">${scenarioIcons[i]}</svg><span>${value}</span><span class="choice-check" aria-hidden="true">✓</span>` : value}</button>`).join('\n');
export function builder() {
  return `<section class="section builder-section" aria-labelledby="builder-title"><div class="wrap">
<div class="builder-heading"><div><span class="eyebrow">Начнём с вашей задачи</span><h2 class="section-title display" id="builder-title">Ваша команда.<br><span>Ваша форма.</span></h2></div></div>
<p class="builder-intro">Соберите основу заказа. Всё, в чём пока не уверены, обсудим в переписке.</p>
<noscript><p class="builder-description">Для конструктора нужен JavaScript. Можно <a href="https://t.me/vkspb">написать Виктору в Telegram</a> или позвонить: <a href="tel:+79219526410">+7 921 952-64-10</a>.</p></noscript>
<div class="order-builder" id="smart-brief"><div class="builder-main">
<nav class="builder-tabs" aria-label="Этапы конструктора">${['Задача','Изделие','Детали','Заказ','Связь'].map((value,index) => `<button type="button" data-step-target="${index}"${index === 0 ? ' class="active" aria-current="step"' : ''}><span>${index+1}</span>${value}</button>`).join('\n')}</nav>
<div class="builder-panel"><div class="builder-panel-heading"><p class="builder-step-label">Шаг 1 из 5</p><h3 tabindex="-1">Где будете носить форму?</h3></div>
<div class="builder-content" role="region" aria-label="Параметры заказа" tabindex="0">
<div data-step="0"><p class="builder-description">От этого зависит ткань, крой и способ нанесения.</p><div class="choice-grid scenario-choices" role="group" aria-label="Для какой задачи нужна форма">${choices('scenario')}</div></div>
<div data-step="1" hidden><p class="builder-description">Можно начать с примерного тиража. Шьём от 5 штук.</p><div class="choice-grid product-choices" role="group" aria-label="Выберите изделие">${choices('product')}</div>
<p class="field-title">Примерный тираж</p><div class="quantity-choices" role="group" aria-label="Примерный тираж">${choices('quantity')}</div>
<div class="builder-inputs"><label>Или точное количество<input id="custom-quantity" type="number" min="5" max="99999" inputmode="numeric" placeholder="Например, 24" aria-invalid="false" aria-describedby="quantity-error"></label><label>К какой дате<input id="order-deadline" type="text" maxlength="80" placeholder="Например, к старту в июне"></label></div><p id="quantity-error" class="builder-error" role="status" hidden></p></div>
<div data-step="2" hidden><p class="builder-description">Этот шаг можно пропустить. Материал и макет поможем выбрать.</p>${([['fabric','Что важно в ткани'],['print','Дизайн'],['sizes','Размеры']] as const).map(([field,label]) => `<div class="detail-choice"><p class="field-title">${label}</p><div class="quantity-choices" role="group" aria-label="${label}">${choices(field)}</div></div>`).join('\n')}</div>
<div data-step="3" hidden><p class="builder-description">Проверьте выбор. В мессенджере сможете дополнить сообщение и прислать логотип или референс.</p><dl class="final-order" hidden></dl><p class="empty-order">Можно написать Виктору без готового заказа — начнём с вашей идеи.</p></div>
<div data-step="4" hidden>${messageCard(true)}</div>
</div><div class="builder-footer"><p class="builder-feedback" role="status" aria-live="polite"></p><div class="builder-navigation"><button class="builder-back" type="button" data-back>Сразу к связи</button><button class="btn btn-accent" type="button" data-next>Дальше</button></div></div></div></div>
<aside class="builder-summary" aria-label="Ваш выбор"><span class="eyebrow on-dark">Собираем под вас</span><h3>У каждого заказа<br>свой маршрут.</h3><p>Одна команда, общие цвета.<br>Дальше — ваши истории.</p><img src="assets/merch/hero-longsleeve-transparent.webp" alt="Лонгслив Trekki с горным принтом" loading="lazy" width="560" height="560"><div class="builder-summary-bottom"><span data-filled>Начните с того, что уже знаете</span><button type="button" data-reset-order hidden>Сбросить</button></div></aside>
</div></div></section>`;
}

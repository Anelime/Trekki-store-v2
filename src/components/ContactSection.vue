<script setup lang="ts">
import { computed, ref } from "vue";
import type { ContactConfig } from "../types";
import { orderText, selectionRows, resetOrder } from "../state/order";
import { contacts, messageLink } from "../utils/contacts";
import { track } from "../utils/analytics";
const props = defineProps<{ config: ContactConfig }>();
const status = ref("");
const copyFallback = ref(false);
const copyArea = ref<HTMLTextAreaElement | null>(null);
const previewRows = computed(() => {
  const rows = [...selectionRows.value];
  if (props.config.product && !rows.some(row => row.label === "Изделие")) rows.unshift({ label: "Интересует", value: props.config.product });
  return rows;
});
const hasOrder = computed(() => previewRows.value.length > 0);
const text = computed(() => orderText(props.config));
const onChannel = (channel: string) => {
  track("messenger_open", { channel, hasOrder: hasOrder.value });
  status.value = channel === "max"
    ? "В MAX выберите чат Виктора. Если его нет в списке, найдите контакт по номеру +7 921 952-64-10. Проверьте текст и отправьте сообщение."
    : "В чате появится подготовленный текст. Проверьте его и нажмите «Отправить» в мессенджере.";
};
const copy = async () => {
  try {
    await navigator.clipboard.writeText(text.value);
    status.value = "Текст скопирован. Вставьте его в чат и отправьте Виктору.";
    track("order_copy"); copyFallback.value = false;
  } catch {
    copyFallback.value = true; status.value = "Скопируйте текст из поля ниже и вставьте в чат.";
    requestAnimationFrame(() => { copyArea.value?.focus(); copyArea.value?.select(); });
  }
};
const channels = [
  { id: "telegram" as const, label: "Telegram", hint: "Открыть чат Виктора", icon: "paper-plane" },
  { id: "whatsapp" as const, label: "WhatsApp", hint: "На рабочий номер", icon: "chat" },
  { id: "max" as const, label: "MAX", hint: "Выбрать чат Виктора", icon: "chat" }
];
</script>
<template>
  <section class="section contact contact-v2" id="contact" aria-labelledby="contact-heading">
    <div class="wrap contact-grid">
      <div class="contact-copy">
        <span class="eyebrow on-dark">На связи — Виктор</span>
        <h2 class="section-title display" id="contact-heading">Обсудим<br>вашу форму</h2>
        <p class="lead">Расскажите о команде и задаче. Вместе выберем ткань, обсудим макет, стоимость и сроки.</p>
        <div class="contact-direct">
          <a :href="`tel:${contacts.phone}`" @click="track('phone_open', { channel: 'call' })">{{ contacts.phoneLabel }}</a>
          <span>Можно позвонить или <a :href="messageLink('sms', text)" @click="track('phone_open', { channel: 'sms' })">написать SMS</a></span>
          <a class="contact-email" :href="`mailto:${contacts.email}`">{{ contacts.email }}</a>
        </div>
        <p class="contact-footnote">Тираж от 5 штук · Доставка по России и СНГ<br>Стоимость и дату готовности согласуем в переписке.</p>
      </div>
      <div class="message-card">
        <div class="message-card-head">
          <span class="message-label">{{ hasOrder ? 'Ваш выбор уже в сообщении' : 'Можно начать с вопроса' }}</span>
          <button v-if="selectionRows.length" type="button" class="quiet-button" @click="resetOrder(); status = ''">Очистить</button>
        </div>
        <dl v-if="hasOrder" class="order-preview">
          <div v-for="row in previewRows" :key="row.label"><dt>{{ row.label }}</dt><dd>{{ row.value }}</dd></div>
        </dl>
        <p v-else class="message-intro">«Здравствуйте! Хочу обсудить пошив формы. Помогите подобрать изделие и ткань под нашу задачу.»</p>
        <a v-if="hasOrder" class="edit-order" href="index.html#smart-brief">Изменить выбор в конструкторе</a>
        <p class="channel-label">Где вам удобнее общаться?</p>
        <div class="messenger-grid">
          <a v-for="channel in channels" :key="channel.id" :class="['messenger', channel.id]" :href="messageLink(channel.id, text)" target="_blank" rel="noopener" @click="onChannel(channel.id)">
            <svg v-if="channel.id === 'telegram'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.5 3.5 3 10.7c-1.3.5-1.3 1.3-.2 1.6l4.8 1.5 1.8 5.5c.2.6.1.9.8.9.5 0 .7-.2 1-.5l2.4-2.4 4.9 3.6c.9.5 1.5.3 1.7-.8L23.4 5c.3-1.3-.5-1.9-1.9-1.5ZM9.1 13.5l9.4-5.9c.5-.3.9-.1.5.2l-7.8 7.1-.3 3.3-1.8-4.7Z"/></svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20.5 11.6a8.6 8.6 0 0 1-12.6 7.6L3 20.5l1.3-4.7a8.6 8.6 0 1 1 16.2-4.2Z"/><path v-if="channel.id === 'max'" d="M8 15V9l3 4 3-4v6"/><path v-else d="M8 7.5c-.9.4-.7 2 .3 3.8 1.1 2 3.5 4 5.2 4.4 1.2.2 2.4-.7 2.3-1.5l-2.5-1.3-.8 1c-1.1-.4-2.6-1.8-3.1-3l.7-.9L9 7.5H8Z"/></svg>
            <span>{{ channel.label }}<small>{{ channel.hint }}</small></span>
          </a>
          <button class="messenger copy-message" type="button" @click="copy">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>
            <span>Скопировать<small>Для любого другого чата</small></span>
          </button>
        </div>
        <p class="message-hint">Текст можно изменить в чате. Сообщение отправите вы сами.</p>
        <p v-if="status" class="message-status" role="status" aria-live="polite">{{ status }}</p>
        <textarea v-if="copyFallback" ref="copyArea" class="copy-fallback" readonly :value="text" aria-label="Текст заказа для копирования" rows="8"></textarea>
      </div>
    </div>
  </section>
</template>

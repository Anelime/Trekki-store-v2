<script setup lang="ts">
import { computed } from "vue";
import type { ContactConfig } from "../types";
import { orderText } from "../state/order";
import { contacts, messageLink } from "../utils/contacts";
import { track } from "../utils/analytics";
import OrderMessage from "./OrderMessage.vue";
const props = defineProps<{ config: ContactConfig }>();
const text = computed(() => orderText(props.config));
</script>
<template>
  <section class="section contact" id="contact" aria-labelledby="contact-heading">
    <div class="wrap contact-grid">
      <div>
        <span class="eyebrow on-dark">Связаться</span>
        <h2 class="section-title display" id="contact-heading">Посчитаем<br>ваш заказ</h2>
        <p class="lead">Напишите или позвоните — поможем выбрать ткань, способ для принта, размерную сетку и реалистичный формат тиража.</p>
        <div class="contact-methods">
          <a :href="messageLink('telegram', text)" target="_blank" rel="noopener" class="cm" @click="track('messenger_open', { channel: 'telegram' })">
            <span class="cm-ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 3.5 2.8 10.7c-1 .4-1 1.8.1 2.1l4.7 1.4 1.8 5.6c.3 1 1.6 1.2 2.2.4l2.7-3.4 4.9 3.6c.8.6 1.9.1 2.1-.9l2.7-14.7c.2-1-.8-1.7-1.7-1.3Z"/><path d="m7.7 14.1 8.8-5.4-6.8 7.2"/></svg></span>
            <span><small>Telegram — быстрее всего</small><b>@vkspb</b></span>
          </a>
          <a :href="`tel:${contacts.phone}`" class="cm" @click="track('phone_open', { channel: 'call' })">
            <span class="cm-ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg></span>
            <span><small>Телефон</small><b>+7 921 952 64 10</b></span>
          </a>
          <a :href="`mailto:${contacts.email}`" class="cm">
            <span class="cm-ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg></span>
            <span><small>Почта</small><b>mail@vkspb.info</b></span>
          </a>
        </div>
        <div class="contact-tag">Доставка по России и СНГ · СДЭК по договорённости · Тираж от 5 штук</div>
      </div>

      <OrderMessage :config="config" />
    </div>
  </section>
</template>

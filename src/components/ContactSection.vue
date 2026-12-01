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
      <OrderMessage :config="config" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { asset } from "../utils/asset";

withDefaults(defineProps<{ contactHref?: string }>(), { contactHref: "#contact" });
const open = ref(false);
const hidden = ref(false);
const firstMenuLink = ref<HTMLAnchorElement | null>(null);
const burger = ref<HTMLButtonElement | null>(null);

// На телефоне липкая шапка прячется при прокрутке вниз и возвращается при прокрутке вверх,
// чтобы не перекрывать контент на маленьком экране.
let lastScrollY = 0;
const isCompactViewport = () => window.matchMedia("(max-width: 900px)").matches;

const onScroll = () => {
  const y = window.scrollY;
  if (!isCompactViewport() || open.value) {
    hidden.value = false;
  } else if (y > lastScrollY + 8 && y > 140) {
    hidden.value = true;
  } else if (y < lastScrollY - 8 || y <= 140) {
    hidden.value = false;
  }
  lastScrollY = y;
};

const setOpen = (value: boolean, returnFocus = false) => {
  open.value = value;
  document.body.style.overflow = value ? "hidden" : "";
  if (value) requestAnimationFrame(() => firstMenuLink.value?.focus());
  if (!value && returnFocus) requestAnimationFrame(() => burger.value?.focus());
};

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape" && open.value) setOpen(false, true);
};

onMounted(() => {
  document.addEventListener("keydown", onKeydown);
  window.addEventListener("scroll", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", onKeydown);
  window.removeEventListener("scroll", onScroll);
  document.body.style.overflow = "";
});

watch(open, (value) => {
  if (!value) document.body.style.overflow = "";
});
</script>

<template>
  <header class="page-header" :class="{ 'has-menu-open': open, 'is-hidden': hidden }">
    <div class="wrap nav">
      <a class="brand" href="index.html">
        <span class="mark" aria-hidden="true">
          <img :src="asset('assets/icons/trekki-emblem-dark-96.webp')" alt="" width="96" height="96" decoding="async">
        </span>
        <span class="wordmark"><strong>TREKKI</strong><span>store</span></span>
      </a>
      <nav class="top-links" aria-label="Навигация">
        <a href="longsleeves.html">Лонгсливы</a>
        <a href="hooded-longsleeves.html">С капюшоном</a>
        <a href="tshirts.html">Футболки</a>
        <a href="buffs.html">Бафы</a>
        <a href="fabrics.html">Ткани</a>
        <a href="printing.html">Принты</a>
        <a :href="contactHref">Контакты</a>
        <a class="nav-cta" :href="contactHref">Обсудить заказ</a>
      </nav>
      <button
        ref="burger"
        class="burger"
        type="button"
        :aria-label="open ? 'Закрыть меню' : 'Открыть меню'"
        :aria-expanded="open ? 'true' : 'false'"
        @click="setOpen(!open, true)"
      >
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>

  <div id="pageMobileMenu" class="mobile-menu" :class="{ open }" :hidden="!open" :inert="!open">
    <a ref="firstMenuLink" href="index.html" @click="setOpen(false)">Главная</a>
    <a href="longsleeves.html" @click="setOpen(false)">Лонгсливы</a>
    <a href="hooded-longsleeves.html" @click="setOpen(false)">С капюшоном</a>
    <a href="tshirts.html" @click="setOpen(false)">Футболки</a>
    <a href="buffs.html" @click="setOpen(false)">Бафы</a>
    <a href="fabrics.html" @click="setOpen(false)">Ткани</a>
    <a href="printing.html" @click="setOpen(false)">Принты</a>
    <a href="future-items.html" @click="setOpen(false)">Идеи</a>
    <a :href="contactHref" @click="setOpen(false)">Обсудить заказ</a>
    <a href="https://wa.me/79219526410" target="_blank" rel="noopener" @click="setOpen(false)">WhatsApp</a>
    <div class="mm-foot">
      <a href="https://t.me/vkspb" target="_blank" rel="noopener">Telegram @vkspb</a><br>
      <a href="tel:+79219526410">+7 921 952 64 10</a><br>
      <a href="mailto:mail@vkspb.info">mail@vkspb.info</a>
    </div>
  </div>
</template>

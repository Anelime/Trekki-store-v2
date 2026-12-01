<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, ref } from "vue";
import OrderBuilder from "./components/OrderBuilder.vue";
import ContactSection from "./components/ContactSection.vue";
import HomeHeader from "./components/HomeHeader.vue";
import PageHeader from "./components/PageHeader.vue";
import SiteFooter from "./components/SiteFooter.vue";
import { pages, resolvePageId } from "./data/pages";
import { enhancePage } from "./utils/enhancements";
import { setContext, setField, resetOrder } from "./state/order";

const props = defineProps<{
  pageId?: string;
}>();

const page = computed(() => pages[resolvePageId(props.pageId)]);
const contentRoot = ref<HTMLElement | null>(null);
const contentAfter = ref<HTMLElement | null>(null);
const contactVisible = ref(false);
const builderVisible = ref(false);
let contactObserver: IntersectionObserver | undefined;
const onContactClick = (event: MouseEvent) => {
  const link = (event.target as Element)?.closest?.('a[href="#contact"]');
  const builderBounds = document.getElementById("smart-brief")?.getBoundingClientRect();
  const builderInView = builderBounds && Math.min(builderBounds.bottom, window.innerHeight) - Math.max(builderBounds.top, 80) > 120;
  if (link && page.value.id === "home" && builderInView) {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent("trekki:quiz-contact"));
    return;
  }
  if (link && ["longsleeves", "hooded-longsleeves", "tshirts", "buffs"].includes(page.value.id) && page.value.contact.product) setField("product", page.value.contact.product);
};
const parts = computed(() => page.value.content.split("<!--ORDER_BUILDER-->"));

window.TrekkiOrder = {
  setProduct: value => { if (value) setField("product", value); },
  setCommentContext: (label, value) => setContext(label || "Пожелание", value),
  setSelectionContext: (title, text, options) => setContext(title || "Выбор", text, options),
  clearSelectionContext: resetOrder
};
onBeforeUnmount(() => { delete window.TrekkiOrder; contactObserver?.disconnect(); document.removeEventListener("click", onContactClick); });

onMounted(async () => {
  await nextTick();
  if (contentRoot.value) enhancePage(page.value.id, contentRoot.value);
  if (contentAfter.value) enhancePage(page.value.id, contentAfter.value);
  document.addEventListener("click", onContactClick);
  const contact = document.getElementById("contact");
  if (contact) {
    contactObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target.id === "contact") contactVisible.value = entry.isIntersecting;
        if (entry.target.id === "smart-brief") builderVisible.value = entry.isIntersecting;
      }
    }, { threshold: 0.1 });
    contactObserver.observe(contact);
    const builder = document.getElementById("smart-brief");
    if (builder) contactObserver.observe(builder);
  }
});
</script>

<template>
  <a class="skip-link" href="#main">Пропустить к содержимому</a>
  <HomeHeader v-if="page.layout === 'home'" />
  <PageHeader v-else />

  <main id="main">
    <div ref="contentRoot" v-html="parts[0]"></div>
    <OrderBuilder v-if="page.id === 'home'" />
    <div v-if="parts[1]" ref="contentAfter" v-html="parts[1]"></div>
    <ContactSection :config="page.contact" />
  </main>

  <SiteFooter />
  <a v-if="!contactVisible && !builderVisible" class="mobile-contact-bar" href="#contact">Обсудить заказ<span>Telegram · WhatsApp · MAX</span></a>
</template>

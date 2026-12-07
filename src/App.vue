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
onBeforeUnmount(() => { delete window.TrekkiOrder; document.removeEventListener("click", onContactClick); });

onMounted(async () => {
  await nextTick();
  if (contentRoot.value) enhancePage(page.value.id, contentRoot.value);
  if (contentAfter.value) enhancePage(page.value.id, contentAfter.value);
  document.addEventListener("click", onContactClick);
});
</script>

<template>
  <a class="skip-link" href="#main">Пропустить к содержимому</a>
  <HomeHeader v-if="page.layout === 'home'" />
  <PageHeader v-else :contact-href="['privacy', 'consent'].includes(page.id) ? 'index.html#contact' : '#contact'" />

  <main id="main">
    <div ref="contentRoot" v-html="parts[0]"></div>
    <OrderBuilder v-if="page.id === 'home'" />
    <div v-if="parts[1]" ref="contentAfter" v-html="parts[1]"></div>
    <ContactSection v-if="!['privacy', 'consent'].includes(page.id)" :config="page.contact" />
  </main>

  <SiteFooter />
</template>

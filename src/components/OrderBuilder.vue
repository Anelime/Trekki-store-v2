<script setup lang="ts">
import { computed, nextTick, ref, onMounted, onBeforeUnmount } from "vue";
import OrderMessage from "./OrderMessage.vue";
import { fields, order, labels, selectionRows, setField, resetOrder, quantityChoices, type OrderField } from "../state/order";
import { track } from "../utils/analytics";
import { asset } from "../utils/asset";
import "../styles/quiz.css";
const step = ref(0);
const heading = ref<HTMLHeadingElement | null>(null);
const contentPane = ref<HTMLDivElement | null>(null);
const messageControls = ref<InstanceType<typeof OrderMessage> | null>(null);
const copyNotice = ref("");
const stages = ["Задача", "Изделие", "Детали", "Заказ", "Связь"];
const started = ref(false);
const quantityDraft = ref<string | null>(null);
const groups: Record<string, string[]> = {
  scenario: ["Походы и горы", "Беговой клуб", "Забег или мероприятие", "Команда или сообщество", "Подарки и мерч", "Нужна помощь с выбором"],
  product: ["Лонгсливы", "Лонгсливы с капюшоном", "Футболки", "Бафы", "Комплект формы", "Помогите выбрать"],
  quantity: quantityChoices,
  fabric: ["Для жары и бега", "Для гор и рюкзака", "Для повседневной носки", "Помогите подобрать"],
  print: ["Есть логотип или макет", "Есть идея, нужен макет", "Нужна помощь с дизайном"],
  sizes: ["Размеры уже собраны", "Помогите подобрать размеры"]
};
const choose = (field: OrderField, value: string) => {
  if (!started.value) { track("builder_start"); started.value = true; }
  if (field === "quantity") quantityDraft.value = null;
  setField(field, order[field] === value ? "" : value);
};
const filled = computed(() => fields.filter(field => order[field]).length);
const customQuantity = computed({
  get: () => quantityDraft.value !== null ? quantityDraft.value : groups.quantity.includes(order.quantity) ? "" : order.quantity.replace(/ (?:штук|шт\.)$/, ""),
  set: (value: string | number) => {
    const raw = String(value).trim();
    quantityDraft.value = raw;
    setField("quantity", raw ? `${raw.slice(0, 8)} шт.` : "");
  }
});
const quantityError = computed(() => {
  const raw = customQuantity.value;
  if (!raw) return "";
  const amount = Number(raw);
  if (!Number.isInteger(amount) || amount < 5 || amount > 99999) return "Укажите целое количество от 5 до 99 999 или выберите «Пока не знаю».";
  return "";
});
const go = async (target: number) => {
  if (!started.value) { track("builder_start"); started.value = true; }
  if (quantityError.value && target > 1) target = 1;
  step.value = target;
  copyNotice.value = "";
  track("builder_step", { step: stages[target] });
  if (target === 4) track("builder_ready", { hasOrder: filled.value > 0 });
  await nextTick();
  if (contentPane.value) contentPane.value.scrollTop = 0;
  heading.value?.focus({ preventScroll: true });
};
const advance = async () => {
  if (step.value === 4) await messageControls.value?.copy();
  else await go(step.value + 1);
};
const reset = () => { resetOrder(); quantityDraft.value = null; step.value = 0; started.value = false; };
const openContact = () => { void go(4); };
onMounted(() => window.addEventListener("trekki:quiz-contact", openContact));
onBeforeUnmount(() => window.removeEventListener("trekki:quiz-contact", openContact));
</script>
<template>
  <section class="section builder-section" aria-labelledby="builder-title">
    <div class="wrap">
      <div class="builder-heading">
        <div><span class="eyebrow">Начнём с вашей задачи</span><h2 class="section-title display" id="builder-title">Ваша команда.<br><span>Ваша форма.</span></h2></div>
      </div>
      <p class="builder-intro">Соберите основу заказа. Всё, в чём пока не уверены, обсудим в переписке.</p>
      <div class="order-builder" id="smart-brief">
        <div class="builder-main">
          <nav class="builder-tabs" aria-label="Этапы конструктора">
            <button v-for="(stage, index) in stages" :key="stage" type="button" :class="{ active: step === index, complete: step > index }" :aria-current="step === index ? 'step' : undefined" @click="go(index)"><span>{{ index + 1 }}</span>{{ stage }}</button>
          </nav>
          <div class="builder-panel">
            <div class="builder-panel-heading">
            <p class="builder-step-label">Шаг {{ step + 1 }} из {{ stages.length }}</p>
            <h3 ref="heading" tabindex="-1">{{ ['Где будете носить форму?', 'Что и сколько шьём?', 'Добавим детали?', 'Проверим ваш заказ', 'Отправьте заказ Виктору'][step] }}</h3>
            </div>
            <div ref="contentPane" class="builder-content" :class="{ 'builder-content-contact': step === 4 }" role="region" aria-label="Параметры заказа" tabindex="0">
            <template v-if="step === 0">
              <p class="builder-description">От этого зависит ткань, крой и способ нанесения.</p>
              <div class="choice-grid scenario-choices" role="group" aria-label="Для какой задачи нужна форма">
                <button v-for="(value, index) in groups.scenario" :key="value" type="button" :class="['choice', { selected: order.scenario === value }]" :aria-pressed="order.scenario === value" @click="choose('scenario', value)">
                  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><template v-if="index === 0"><path d="m3 25 10-19 6 11 3-5 8 13H3Z"/><path d="m9 14 4 2 3-4"/></template><template v-else-if="index === 1"><circle cx="21" cy="6" r="3"/><path d="m9 13 7-3 6 6 6 1M16 10l-4 9 8 3-3 7M12 19l-7 7"/></template><template v-else-if="index === 2"><path d="M8 28V4m1 1h16l-4 6 4 6H9M4 28h10"/></template><template v-else-if="index === 3"><circle cx="16" cy="10" r="4"/><circle cx="5" cy="13" r="3"/><circle cx="27" cy="13" r="3"/><path d="M9 29v-7a7 7 0 0 1 14 0v7M1 28v-5a4 4 0 0 1 6-4m24 9v-5a4 4 0 0 0-6-4"/></template><template v-else-if="index === 4"><path d="M4 13h24v7H4zM7 20v9h18v-9M16 13v16"/><path d="M16 13C4 13 9 0 14 6l2 7Zm0 0c12 0 7-13 2-7l-2 7Z"/></template><template v-else><circle cx="16" cy="16" r="12"/><path d="M12 12a4 4 0 0 1 8 0c0 3-4 3-4 6m0 4v1"/></template></svg>
                  <span>{{ value }}</span><span class="choice-check" aria-hidden="true">✓</span>
                </button>
              </div>
            </template>
            <template v-else-if="step === 1">
              <p class="builder-description">Можно начать с примерного тиража. Шьём от 5 штук.</p>
              <div class="choice-grid product-choices" role="group" aria-label="Выберите изделие"><button v-for="value in groups.product" :key="value" type="button" :class="['choice compact', { selected: order.product === value }]" :aria-pressed="order.product === value" @click="choose('product', value)">{{ value }}</button></div>
              <p class="field-title">Примерный тираж</p>
              <div class="quantity-choices" role="group" aria-label="Примерный тираж"><button v-for="value in groups.quantity" :key="value" type="button" :class="['choice compact', { selected: order.quantity === value }]" :aria-pressed="order.quantity === value" @click="choose('quantity', value)">{{ value }}</button></div>
              <div class="builder-inputs"><label>Или точное количество<input v-model="customQuantity" type="number" min="5" max="99999" inputmode="numeric" placeholder="Например, 24" :aria-invalid="!!quantityError" aria-describedby="quantity-error"></label><label>К какой дате<input :value="order.deadline" type="text" maxlength="80" placeholder="Например, к старту в июне" @input="setField('deadline', ($event.target as HTMLInputElement).value)"></label></div>
              <p v-if="quantityError" id="quantity-error" class="builder-error" role="status">{{ quantityError }}</p>
            </template>
            <template v-else-if="step === 2">
              <p class="builder-description">Этот шаг можно пропустить. Материал и макет поможем выбрать.</p>
              <div v-for="field in (['fabric', 'print', 'sizes'] as const)" :key="field" class="detail-choice"><p class="field-title">{{ { fabric: 'Что важно в ткани', print: 'Дизайн', sizes: 'Размеры' }[field] }}</p><div class="quantity-choices" role="group" :aria-label="labels[field]"><button v-for="value in groups[field]" :key="value" type="button" :class="['choice compact', { selected: order[field] === value }]" :aria-pressed="order[field] === value" @click="choose(field, value)">{{ value }}</button></div></div>
            </template>
            <template v-else-if="step === 3">
              <p class="builder-description">Проверьте выбор. В мессенджере сможете дополнить сообщение и прислать логотип или референс.</p>
              <dl v-if="selectionRows.length" class="final-order"><div v-for="row in selectionRows" :key="row.label"><dt>{{ row.label }}</dt><dd>{{ row.value }}</dd></div></dl>
              <p v-else class="empty-order">Можно написать Виктору без готового заказа — начнём с вашей идеи.</p>
            </template>
            <OrderMessage ref="messageControls" v-show="step === 4" embedded @edit="go(3)" @copied="copyNotice = 'Текст скопирован'" @notice="copyNotice = $event" />
            </div>
            <div class="builder-footer">
              <p class="builder-feedback" role="status" aria-live="polite">{{ copyNotice }}</p>
              <div class="builder-navigation">
              <button v-if="step > 0" class="builder-back" type="button" @click="go(step - 1)">Назад</button>
              <button v-else class="builder-back" type="button" @click="go(4)">Сразу к связи</button>
              <button class="btn btn-accent" type="button" :disabled="step === 1 && !!quantityError" @click="advance">{{ step === 4 ? 'Скопировать' : step === 3 ? 'К связи' : step === 2 ? 'Проверить заказ' : 'Дальше' }}</button>
              </div>
            </div>
          </div>
        </div>
        <aside class="builder-summary" aria-label="Ваш выбор">
          <span class="eyebrow on-dark">Собираем под вас</span>
          <h3>У каждого заказа<br>свой маршрут.</h3>
          <p>Одна команда, общие цвета.<br>Дальше — ваши истории.</p>
          <img :src="asset('assets/merch/hero-longsleeve-transparent.webp')" alt="Лонгслив Trekki с горным принтом" loading="lazy" width="560" height="560">
          <div class="builder-summary-bottom"><span>{{ filled ? `Выбрано параметров: ${filled}` : 'Начните с того, что уже знаете' }}</span><button v-if="filled" type="button" @click="reset">Сбросить</button></div>
        </aside>
      </div>
    </div>
  </section>
</template>

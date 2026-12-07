// Vue adapter for the development preview. The delivered site uses the same core without Vue.
import { computed, reactive } from "vue";
import type { ContactConfig } from "../types";
import { createOrderStore, restoreOrder, rowsFor, textFor } from "./order-core";
export { STORAGE_KEY, quantityChoices, fields, labels, validQuantity, type OrderField, type Order } from "./order-core";
const store = createOrderStore(reactive(restoreOrder()));
export const { order, persist, setField, setContext, resetOrder } = store;
export const selectionRows = computed(() => rowsFor(order));
export const orderText = (config: ContactConfig = {}) => textFor(order, config);

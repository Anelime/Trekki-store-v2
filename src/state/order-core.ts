import type { ContactConfig, SelectionContextOptions } from "../types";

export const STORAGE_KEY = "trekki-store-order-v2";
export const quantityChoices = ["5–10 штук", "11–30 штук", "31–100 штук", "Больше 100", "Пока не знаю"];
export const fields = ["scenario", "product", "quantity", "deadline", "fabric", "print", "sizes"] as const;
export type OrderField = (typeof fields)[number];
export type Order = Record<OrderField, string> & { context: Record<string, string> };
export const labels: Record<OrderField, string> = { scenario: "Для чего", product: "Изделие", quantity: "Тираж", deadline: "К какой дате", fabric: "Ткань", print: "Принт", sizes: "Размеры" };
export const blankOrder = (): Order => ({ scenario: "", product: "", quantity: "", deadline: "", fabric: "", print: "", sizes: "", context: {} });
export function validQuantity(value: string) {
  if (!value || quantityChoices.includes(value)) return true;
  const match = /^(\d+) (?:штук|шт\.)$/.exec(value);
  return !!match && Number(match[1]) >= 5 && Number(match[1]) <= 99999;
}
export function restoreOrder(): Order {
  const initial = blankOrder();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
      for (const field of fields) if (typeof saved[field] === "string") initial[field] = saved[field].slice(0, 160);
      if (saved.context && typeof saved.context === "object" && !Array.isArray(saved.context)) {
        for (const [label, value] of Object.entries(saved.context).slice(0, 8))
          if (typeof value === "string" && label !== "__proto__") initial.context[label.slice(0, 80)] = value.slice(0, 300);
      }
    }
  } catch { /* The constructor also works with storage disabled. */ }
  if (!validQuantity(initial.quantity)) initial.quantity = "";
  else if (/^\d+ штук$/.test(initial.quantity)) initial.quantity = initial.quantity.replace(" штук", " шт.");
  return initial;
}
export function rowsFor(order: Order) {
  return [...fields.filter(field => order[field]).map(field => ({ label: labels[field], value: order[field] })), ...Object.entries(order.context).map(([label, value]) => ({ label, value }))];
}
export function textFor(order: Order, config: ContactConfig = {}) {
  const lines = ["Здравствуйте! Хочу обсудить заказ в Trekki Store."];
  const rows = rowsFor(order);
  if (config.product && !order.product) rows.unshift({ label: "Интересует", value: config.product });
  if (rows.length) lines.push(...rows.map(row => `${row.label}: ${row.value}`));
  else lines.push("Помогите подобрать изделие и ткань под нашу задачу.");
  if (config.comment) lines.push(config.comment);
  lines.push("Подскажите, пожалуйста, стоимость и сроки.");
  return lines.join("\n");
}
export function createOrderStore(initial = restoreOrder(), changed: () => void = () => {}) {
  const order = initial;
  const persist = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(order)); } catch { /* Optional storage. */ } changed(); };
  const setField = (field: OrderField, value: string) => {
    order[field] = field === "quantity" && !validQuantity(value) ? "" : value.slice(0, 160);
    persist();
  };
  const setContext = (label: string, value?: string | null, options: SelectionContextOptions = {}) => {
    if (options.product) order.product = options.product;
    if (value?.trim()) {
      if (label === "Выбранная ткань") order.fabric = value.trim();
      else if (label === "Выбранный способ нанесения") order.print = value.trim();
      else if (label === "Сценарий заказа") order.scenario = value.trim();
      else if (label !== "Изделие" && label !== "__proto__") order.context[label.slice(0, 80)] = value.trim().slice(0, 300);
    }
    persist();
  };
  const resetOrder = () => { Object.assign(order, blankOrder()); try { localStorage.removeItem(STORAGE_KEY); } catch { /* Optional storage. */ } changed(); };
  return { order, persist, setField, setContext, resetOrder };
}

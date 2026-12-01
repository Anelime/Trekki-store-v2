type EventName = "builder_start" | "builder_step" | "builder_ready" | "messenger_open" | "order_copy" | "phone_open";
type EventData = { channel?: string; step?: string; hasOrder?: boolean };
// Only funnel events; never order content or free text.
export function track(name: EventName, data: EventData = {}) {
  window.dispatchEvent(new CustomEvent("trekki:analytics", { detail: { name, ...data } }));
  const counter = Number(import.meta.env.VITE_METRIKA_ID);
  if (counter && window.ym) window.ym(counter, "reachGoal", name, data);
}
export function initAnalytics() {
  const id = Number(import.meta.env.VITE_METRIKA_ID);
  if (!Number.isSafeInteger(id) || id <= 0) return;
  window.ym = window.ym || function (...args: unknown[]) { (window.ym!.a ||= []).push(args); };
  const script = document.createElement("script");
  script.src = "https://mc.yandex.ru/metrika/tag.js";
  script.async = true;
  document.head.append(script);
  window.ym(id, "init", { clickmap: false, trackLinks: false, accurateTrackBounce: true, webvisor: false });
}

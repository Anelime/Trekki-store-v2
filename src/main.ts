import { createApp } from "vue";
import App from "./App.vue";
import { initAnalytics } from "./utils/analytics";

export const mountTrekkiStore = () => {
  const root = document.getElementById("app");
  if (!root) return;
  initAnalytics();
  createApp(App, {
    pageId: root.dataset.page
  }).mount(root);
};

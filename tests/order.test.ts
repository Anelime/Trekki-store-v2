import { beforeEach, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  STORAGE_KEY,
  order,
  orderText,
  quantityChoices,
  resetOrder,
  selectionRows,
  setContext,
  setField,
  validQuantity
} from "../src/state/order";

const saved = new Map<string, string>();
globalThis.localStorage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => { saved.set(key, value); },
  removeItem: (key: string) => { saved.delete(key); }
} as Storage;

beforeEach(() => {
  resetOrder();
  saved.clear();
});

describe("order ready for a conversation", () => {
  test("a visitor can ask for help with no constructor selections", () => {
    expect(orderText()).toContain("Помогите подобрать изделие и ткань");
    expect(orderText()).not.toContain("Изделие:");
    expect(orderText()).not.toContain("Тираж:");
  });

  test("chosen specifications remain in the prepared message", () => {
    setField("scenario", "Беговой клуб");
    setField("product", "Лонгсливы");
    setField("quantity", "24 штук");
    setField("deadline", "К старту в июне");
    setContext("Выбранная ткань", "CoolMax");
    setContext("Выбранный способ нанесения", "Сублимация");

    expect(orderText()).toContain("Для чего: Беговой клуб");
    expect(orderText()).toContain("Изделие: Лонгсливы");
    expect(orderText()).toContain("Тираж: 24 штук");
    expect(orderText()).toContain("К какой дате: К старту в июне");
    expect(orderText()).toContain("Ткань: CoolMax");
    expect(orderText()).toContain("Принт: Сублимация");
    expect(JSON.parse(saved.get(STORAGE_KEY)!)).toMatchObject({
      product: "Лонгсливы", quantity: "24 штук", fabric: "CoolMax"
    });
  });

  test("adding fabric or a printing method preserves the selected product", () => {
    setField("product", "Лонгсливы с капюшоном");
    setContext("Выбранная ткань", "Эльбрус");
    setContext("Выбранный способ нанесения", "Сублимация");

    expect(order.product).toBe("Лонгсливы с капюшоном");
    expect(order.fabric).toBe("Эльбрус");
    expect(order.print).toBe("Сублимация");
  });

  test("a product page supplies context when the visitor starts without a selection", () => {
    const text = orderText({ product: "Бафы" });
    expect(text).toContain("Интересует: Бафы");
    expect(text).not.toContain("Помогите подобрать изделие");
  });

  test("an explicitly selected idea adds its name to the message", () => {
    setContext("Готовая идея", "Горный маршрут", { product: "Футболки" });
    expect(orderText()).toContain("Изделие: Футболки");
    expect(orderText()).toContain("Готовая идея: Горный маршрут");
  });

  test("reset clears details and persistence so an old order is not sent again", () => {
    setField("product", "Лонгсливы");
    setContext("Готовая идея", "Горный маршрут");
    resetOrder();
    expect(selectionRows.value).toEqual([]);
    expect(saved.has(STORAGE_KEY)).toBe(false);
    expect(orderText()).not.toContain("Горный маршрут");
  });
});

describe("quantity cannot leak invalid values into a message", () => {
  test("accepts the boundaries, predefined ranges and the unknown option", () => {
    for (const value of ["", "5 шт.", "99999 шт.", "5 штук", "99999 штук", ...quantityChoices]) {
      expect(validQuantity(value)).toBe(true);
      setField("quantity", value);
      expect(order.quantity).toBe(value);
    }
  });

  test("rejects too-small, fractional, negative and oversized quantities", () => {
    for (const value of ["0 штук", "2 штук", "-5 штук", "5.5 штук", "100000 штук", "Infinity штук", "1e3 штук", "5 штук\nИмя: чужое"]) {
      expect(validQuantity(value)).toBe(false);
      setField("quantity", value);
      expect(order.quantity).toBe("");
      expect(orderText()).not.toContain("Тираж:");
    }
  });
});

function initializeInFreshProcess(setup: string) {
  const moduleUrl = pathToFileURL(resolve(import.meta.dir, "../src/state/order.ts")).href;
  const script = `${setup}
    const s = await import(${JSON.stringify(moduleUrl)});
    const restored = {...s.order, context: {...s.order.context}};
    s.setField("product", "Лонгсливы");
    const text = s.orderText();
    s.resetOrder();
    console.log(JSON.stringify({restored, text, cleared: s.selectionRows.value}));`;
  const result = Bun.spawnSync({ cmd: [process.execPath, "-e", script] });
  expect(result.exitCode).toBe(0);
  return JSON.parse(result.stdout.toString().trim());
}

describe("returning visitors and unavailable storage", () => {
  test("restores a valid order and its chosen idea after navigation or reload", () => {
    const result = initializeInFreshProcess(`globalThis.localStorage = {
      getItem: () => JSON.stringify({product: "Бафы", quantity: "24 шт.", fabric: "CoolMax", context: {"Готовая идея": "Горный маршрут"}}),
      setItem() {}, removeItem() {}
    };`);
    expect(result.restored).toMatchObject({
      product: "Бафы", quantity: "24 шт.", fabric: "CoolMax", context: { "Готовая идея": "Горный маршрут" }
    });
    expect(result.text).toContain("Тираж: 24 шт.");
    expect(result.text).toContain("Готовая идея: Горный маршрут");
  });

  test("discards an invalid quantity restored from an older saved order", () => {
    const result = initializeInFreshProcess(`globalThis.localStorage = {
      getItem: () => JSON.stringify({product: "Бафы", quantity: "2 штук", fabric: "CoolMax"}),
      setItem() {}, removeItem() {}
    };`);
    expect(result.restored).toMatchObject({ product: "Бафы", quantity: "", fabric: "CoolMax" });
    expect(result.text).not.toContain("Тираж:");
  });

  test("malformed JSON does not prevent preparing or clearing an order", () => {
    const result = initializeInFreshProcess(`globalThis.localStorage = {
      getItem: () => "not-json", setItem() {}, removeItem() {}
    };`);
    expect(result.restored.product).toBe("");
    expect(result.text).toContain("Изделие: Лонгсливы");
    expect(result.cleared).toEqual([]);
  });

  test("a browser that denies storage can still prepare and clear an order", () => {
    const result = initializeInFreshProcess(`Object.defineProperty(globalThis, "localStorage", {
      get() { throw new Error("SecurityError"); }
    });`);
    expect(result.text).toContain("Изделие: Лонгсливы");
    expect(result.cleared).toEqual([]);
  });
});

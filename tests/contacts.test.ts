import { describe, expect, test } from "bun:test";
import { contacts, messageLink, type Channel } from "../src/utils/contacts";

const message = "Здравствуйте!\nЛонгсливы: 24 шт.\nПринт: A&B + logo 🎒\nСрок: 6 декабря";

describe("message handoff", () => {
  test("Telegram opens the intended username and preserves the full draft", () => {
    const url = new URL(messageLink("telegram", message));
    expect(url.origin).toBe("https://t.me");
    expect(url.pathname).toBe(`/${contacts.telegram}`);
    expect(url.searchParams.get("text")).toBe(message);
  });

  test("WhatsApp uses the full international number without punctuation", () => {
    const url = new URL(messageLink("whatsapp", message));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/79219526410");
    expect(url.searchParams.get("text")).toBe(message);
  });

  test("VK opens the exact conversation supplied by the owner without unsupported text parameters", () => {
    const url = new URL(messageLink("vk", message));
    expect(url.origin).toBe("https://vk.ru");
    expect(url.pathname).toBe("/im/convo/32586");
    expect(url.searchParams.get("entrypoint")).toBe("conversations_search");
    expect(url.searchParams.has("text")).toBe(false);
  });

  test("SMS has the intended number and an intact message body", () => {
    const url = new URL(messageLink("sms", message));
    expect(url.protocol).toBe("sms:");
    expect(url.pathname).toBe(contacts.phone);
    expect(url.searchParams.get("body")).toBe(message);
  });

  test("special characters stay inside the text parameter", () => {
    for (const channel of ["telegram", "whatsapp", "sms"] as Channel[]) {
      const url = new URL(messageLink(channel, message));
      expect([...url.searchParams.keys()]).toEqual([channel === "sms" ? "body" : "text"]);
      expect(url.hash).toBe("");
    }
  });
});

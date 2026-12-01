export const contacts = { phone: "+79219526410", phoneLabel: "+7 921 952-64-10", telegram: "vkspb", email: "mail@vkspb.info" } as const;
export type Channel = "telegram" | "whatsapp" | "max" | "sms";
export function messageLink(channel: Channel, text: string): string {
  const encoded = encodeURIComponent(text);
  switch (channel) {
    case "telegram": return `https://t.me/${contacts.telegram}?text=${encoded}`;
    case "whatsapp": return `https://wa.me/${contacts.phone.replace(/\D/g, "")}?text=${encoded}`;
    case "max": return `https://max.ru/:share?text=${encoded}`;
    case "sms": return `sms:${contacts.phone}?body=${encoded}`;
  }
}

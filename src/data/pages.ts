import buffsContent from "../content/buffs.html?raw";
import fabricsContent from "../content/fabrics.html?raw";
import hoodedLongsleevesContent from "../content/hooded-longsleeves.html?raw";
import futureItemsContent from "../content/future-items.html?raw";
import homeContent from "../content/home.html?raw";
import longsleevesContent from "../content/longsleeves.html?raw";
import printingContent from "../content/printing.html?raw";
import sizesContent from "../content/sizes.html?raw";
import tshirtsContent from "../content/tshirts.html?raw";
import privacyContent from "../content/privacy.html?raw";
import consentContent from "../content/consent.html?raw";
import type { PageConfig, PageId } from "../types";

export const pages: Record<PageId, PageConfig> = {
  privacy: { id: "privacy", layout: "page", content: privacyContent, contact: {} },
  consent: { id: "consent", layout: "page", content: consentContent, contact: {} },
  home: {
    id: "home",
    layout: "home",
    content: homeContent,
    contact: {
    }
  },
  longsleeves: {
    id: "longsleeves",
    layout: "page",
    content: longsleevesContent,
    contact: {
      product: "Лонгсливы",
    }
  },
  "hooded-longsleeves": {
    id: "hooded-longsleeves",
    layout: "page",
    content: hoodedLongsleevesContent,
    contact: {
      product: "Лонгсливы с капюшоном",
    }
  },
  tshirts: {
    id: "tshirts",
    layout: "page",
    content: tshirtsContent,
    contact: {
      product: "Футболки",
    }
  },
  buffs: {
    id: "buffs",
    layout: "page",
    content: buffsContent,
    contact: {
      product: "Бафы",
    }
  },
  fabrics: {
    id: "fabrics",
    layout: "page",
    content: fabricsContent,
    contact: {
      product: "Подбор ткани / материала",
    }
  },
  printing: {
    id: "printing",
    layout: "page",
    content: printingContent,
    contact: {
      product: "Принт / логотипы на изделие",
    }
  },
  sizes: {
    id: "sizes",
    layout: "page",
    content: sizesContent,
    contact: {
      product: "Размеры / посадка",
    }
  },
  "future-items": {
    id: "future-items",
    layout: "page",
    content: futureItemsContent,
    contact: {
      product: "Готовые идеи / принты и мерч",
    }
  }
};

export const resolvePageId = (value: string | undefined): PageId => {
  if (value && value in pages) return value as PageId;
  return "home";
};

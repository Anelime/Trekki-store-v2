export type PageId = "home" | "longsleeves" | "hooded-longsleeves" | "tshirts" | "buffs" | "fabrics" | "printing" | "sizes" | "future-items" | "privacy" | "consent";
export type LayoutKind = "home" | "page";
export type ContactConfig = { product?: string; comment?: string };
export type PageConfig = { id: PageId; layout: LayoutKind; content: string; contact: ContactConfig };
export type SelectionContextOptions = { product?: string };
export type TrekkiOrderApi = {
  setProduct: (value?: string | null) => void;
  setCommentContext: (label?: string | null, value?: string | null) => void;
  setSelectionContext: (title?: string | null, text?: string | null, options?: SelectionContextOptions) => void;
  clearSelectionContext: () => void;
};
type Metrika = ((...args: unknown[]) => void) & { a?: unknown[][] };
declare global { interface Window { TrekkiOrder?: TrekkiOrderApi; ym?: Metrika } }

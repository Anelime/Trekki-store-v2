import type { PageId } from "../types";

const supportsSmoothScroll = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollBehavior = (): ScrollBehavior => (supportsSmoothScroll() ? "smooth" : "auto");

const trapDialogFocus = (dialog: HTMLElement) => {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || dialog.hidden || !dialog.classList.contains("is-open")) return;
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex="0"]')).filter(element => element.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) { event.preventDefault(); return; }
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
      event.preventDefault(); first.focus();
    }
  });
};

const setupReveal = (root: ParentNode) => {
  const reveals = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
  if (!reveals.length) return;
  document.documentElement.classList.add("has-reveal");

  if (!("IntersectionObserver" in window)) {
    reveals.forEach((element) => element.classList.add("in"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  reveals.forEach((element) => observer.observe(element));
};

const setupHomeFabricFilter = (root: ParentNode) => {
  const chips = Array.from(root.querySelectorAll<HTMLButtonElement>("#fabFilter .chip"));
  const cards = Array.from(root.querySelectorAll<HTMLElement>("#fabGrid .fab"));
  if (!chips.length || !cards.length) return;

  const applyFilter = (filter: string) => {
    chips.forEach((chip) => {
      const active = chip.dataset.f === filter;
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
    cards.forEach((card) => {
      const categories = card.dataset.cat || "";
      card.style.display = filter === "all" || categories.includes(filter) ? "" : "none";
    });
  };

  chips.forEach((chip) => {
    chip.addEventListener("click", () => applyFilter(chip.dataset.f || "all"));
  });
};

const setupBuyerScenarios = (root: ParentNode) => {
  root.querySelectorAll<HTMLElement>("[data-scenario]").forEach((link) => {
    link.addEventListener("click", () => {
      const scenario = link.dataset.scenario;
      if (!scenario) return;
      window.TrekkiOrder?.setSelectionContext("Сценарий заказа", scenario, {
        product: link.dataset.product
      });
    });
  });
};

const setupPrintingPage = (root: ParentNode) => {
  const setPrintMethod = (value?: string | null) => {
    if (value) window.TrekkiOrder?.setCommentContext("Выбранный способ нанесения", value);
  };

  root.querySelectorAll<HTMLAnchorElement>('[data-print-method] a[href="#contact"]').forEach((link) => {
    link.addEventListener("click", () => setPrintMethod(link.closest<HTMLElement>("[data-print-method]")?.dataset.printMethod));
  });
};

const setupIdeaCatalog = (root: ParentNode) => {
  const filters = Array.from(root.querySelectorAll<HTMLButtonElement>("#ideaFilter [data-idea-filter]"));
  const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-idea-card]"));
  const modal = root.querySelector<HTMLElement>("#ideaModal");
  if (!filters.length || !cards.length || !modal) return;
  trapDialogFocus(modal);

  const modalTitle = modal.querySelector<HTMLElement>("#ideaModalTitle");
  const modalMedia = modal.querySelector<HTMLElement>(".idea-modal-media");
  const modalContent = modal.querySelector<HTMLElement>(".idea-modal-content");
  const closeButtons = modal.querySelectorAll<HTMLElement>(".fabric-row-close,[data-idea-close]");
  const contactLink = modal.querySelector<HTMLAnchorElement>("[data-idea-contact]");
  let activeCard: HTMLElement | null = null;
  let lastFocus: Element | null = null;

  const cardMatches = (card: HTMLElement, filter: string) => {
    if (filter === "all") return true;
    return (card.dataset.cat || "").split(/\s+/).includes(filter);
  };

  const setIdeaContext = (card: HTMLElement) => {
    const title = card.querySelector<HTMLElement>(".idea-title")?.textContent?.trim() || "Готовая идея";
    window.TrekkiOrder?.setSelectionContext("Готовая идея", title, {
      product: card.dataset.product || undefined
    });
  };

  const closeIdea = (restoreFocus: boolean) => {
    if (modal.hidden) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("has-idea-modal-open");
    if (activeCard) activeCard.classList.remove("is-selected");
    const focusTarget = lastFocus;
    activeCard = null;
    window.setTimeout(() => {
      if (!modal.classList.contains("is-open")) modal.hidden = true;
    }, 260);
    if (restoreFocus && focusTarget instanceof HTMLElement) focusTarget.focus();
  };

  const openIdea = (card: HTMLElement) => {
    lastFocus = document.activeElement;
    if (activeCard && activeCard !== card) activeCard.classList.remove("is-selected");
    activeCard = card;
    activeCard.classList.add("is-selected");

    const title = card.querySelector<HTMLElement>(".idea-title")?.textContent?.trim() || "Готовая идея";
    const image = card.querySelector<HTMLImageElement>(".idea-media img");
    const detail = card.querySelector<HTMLElement>(".idea-detail");
    if (modalTitle) modalTitle.textContent = title;
    if (modalMedia) {
      modalMedia.replaceChildren();
      if (image) modalMedia.append(image.cloneNode(true));
    }
    if (modalContent) {
      modalContent.replaceChildren();
      detail?.childNodes.forEach((node) => modalContent.append(node.cloneNode(true)));
    }

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("has-idea-modal-open");
    requestAnimationFrame(() => {
      modal.classList.add("is-open");
      modal.querySelector<HTMLButtonElement>(".fabric-row-close")?.focus({ preventScroll: true });
    });
  };

  const applyFilter = (filter: string) => {
    filters.forEach((button) => {
      const active = button.dataset.ideaFilter === filter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    cards.forEach((card) => {
      card.hidden = !cardMatches(card, filter);
    });
    if (activeCard && activeCard.hidden) closeIdea(false);
  };

  cards.forEach((card) => {
    const title = card.querySelector<HTMLElement>(".idea-title")?.textContent?.trim() || "готовую идею";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", `Открыть идею: ${title}`);
    card.addEventListener("click", () => openIdea(card));
    card.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openIdea(card);
    });
  });

  filters.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.ideaFilter || "all"));
  });
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeIdea(true);
  });
  closeButtons.forEach((button) => button.addEventListener("click", () => closeIdea(true)));
  contactLink?.addEventListener("click", () => {
    if (activeCard) setIdeaContext(activeCard);
    closeIdea(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeIdea(true);
  });

  const requestedFilter = new URLSearchParams(location.search).get("filter") || "all";
  const hasRequestedFilter = requestedFilter === "all" || filters.some((button) => button.dataset.ideaFilter === requestedFilter);
  applyFilter(hasRequestedFilter ? requestedFilter : "all");
};

const setupProductGalleries = (root: ParentNode) => {
  root.querySelectorAll<HTMLElement>("[data-product-gallery]").forEach((gallery, galleryIndex) => {
    const slides = Array.from(gallery.querySelectorAll<HTMLElement>(".product-photo"));
    if (slides.length < 2 || gallery.dataset.galleryReady === "true") return;
    gallery.dataset.galleryReady = "true";
    gallery.setAttribute("tabindex", "0");
    gallery.setAttribute("role", "region");

    const controls = document.createElement("div");
    controls.className = "product-gallery-controls";
    controls.setAttribute("aria-label", "Управление фотогалереей");

    const arrows = document.createElement("div");
    arrows.className = "product-gallery-arrows";

    const prev = document.createElement("button");
    prev.className = "product-gallery-arrow";
    prev.type = "button";
    prev.setAttribute("aria-label", "Предыдущее фото");
    prev.textContent = "‹";

    const next = document.createElement("button");
    next.className = "product-gallery-arrow";
    next.type = "button";
    next.setAttribute("aria-label", "Следующее фото");
    next.textContent = "›";

    arrows.append(prev, next);

    controls.append(arrows);
    gallery.insertAdjacentElement("afterend", controls);

    const isScrollable = () => gallery.scrollWidth > gallery.clientWidth + 4;
    const getMaxScroll = () => Math.max(gallery.scrollWidth - gallery.clientWidth, 0);

    // Листаем на ширину видимой области, а не к началу слайда: при snap-каруселях
    // выравнивание по слайду упирается в конец прокрутки, и стрелка "назад" перестаёт работать.
    const pageStep = () => Math.max(Math.round(gallery.clientWidth * 0.9), 220);

    const scrollByPage = (direction: number) => {
      gallery.scrollBy({ left: direction * pageStep(), behavior: scrollBehavior() });
    };

    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable = isScrollable();
      const atStart = gallery.scrollLeft <= 2;
      const atEnd = gallery.scrollLeft >= getMaxScroll() - 2;
      controls.hidden = !scrollable;
      prev.disabled = !scrollable || atStart;
      next.disabled = !scrollable || atEnd;
    };

    const scheduleUpdate = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    prev.addEventListener("click", () => scrollByPage(-1));
    next.addEventListener("click", () => scrollByPage(1));
    gallery.addEventListener("scroll", scheduleUpdate, { passive: true });
    gallery.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      scrollByPage(event.key === "ArrowRight" ? 1 : -1);
    });
    window.addEventListener("resize", scheduleUpdate);

    slides.forEach((slide, index) => {
      slide.id ||= `product-gallery-${galleryIndex + 1}-slide-${index + 1}`;
    });
    requestAnimationFrame(update);
  });
};

const setupFabricsPage = (root: ParentNode) => {
  const chips = Array.from(root.querySelectorAll<HTMLButtonElement>("#fabFilter .chip"));
  const fabrics = Array.from(root.querySelectorAll<HTMLAnchorElement>("#fabGrid .fabric"));
  const filterLinks = Array.from(root.querySelectorAll<HTMLElement>("[data-filter-link]"));
  let activeCard: HTMLAnchorElement | null = null;
  let detailRow: HTMLDivElement | null = null;
  let lastFocus: Element | null = null;

  const getFabricParts = (fabricId: string) => {
    const target = root.querySelector<HTMLElement>(`#${CSS.escape(fabricId)}`);
    if (!target) return null;
    const detail = target.querySelector<HTMLElement>(".detail-copy");
    const photo = target.querySelector<HTMLElement>(".detail-photo");
    const title = detail?.querySelector("h3")?.textContent?.trim();
    if (!detail || !title) return null;
    return { target, detail, photo, title };
  };

  const setSelectedFabric = (title: string) => {
    window.TrekkiOrder?.setSelectionContext("Выбранная ткань", title);
  };

  const closeFabricRow = (restoreFocus: boolean) => {
    if (!detailRow || detailRow.hidden) return;
    detailRow.classList.remove("is-open");
    detailRow.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("has-fabric-modal-open");
    if (activeCard) {
      activeCard.classList.remove("is-selected");
      activeCard.setAttribute("aria-expanded", "false");
      const action = activeCard.querySelector<HTMLElement>(".fabric-go");
      if (action) action.textContent = "Смотреть описание";
    }
    activeCard = null;
    window.setTimeout(() => {
      if (detailRow && !detailRow.classList.contains("is-open")) detailRow.hidden = true;
    }, 260);
    if (restoreFocus && lastFocus instanceof HTMLElement) lastFocus.focus();
  };

  const createFabricRow = () => {
    detailRow = document.createElement("div");
    detailRow.className = "fabric-detail-modal";
    detailRow.hidden = true;
    detailRow.setAttribute("role", "dialog");
    detailRow.setAttribute("aria-modal", "true");
    detailRow.setAttribute("aria-hidden", "true");
    detailRow.setAttribute("aria-labelledby", "fabricRowTitle");
    detailRow.innerHTML = [
      '<div class="fabric-detail-dialog">',
      '<div class="fabric-row-photo"></div>',
      '<div class="fabric-row-copy">',
      '<div class="fabric-row-head">',
      "<div>",
      '<span class="kicker">Описание ткани</span>',
      '<h2 id="fabricRowTitle"></h2>',
      "</div>",
      '<button class="fabric-row-close" type="button" aria-label="Свернуть описание">×</button>',
      "</div>",
      '<div class="fabric-row-content"></div>',
      '<div class="fabric-row-actions">',
      '<a class="btn" href="#contact" data-fabric-contact>Подобрать эту ткань</a>',
      '<button class="btn ghost fabric-row-collapse" type="button">Свернуть</button>',
      "</div>",
      "</div>",
      "</div>"
    ].join("");
    detailRow.addEventListener("click", (event) => {
      if (event.target === detailRow) closeFabricRow(true);
    });
    detailRow.querySelector(".fabric-row-close")?.addEventListener("click", () => closeFabricRow(true));
    detailRow.querySelector(".fabric-row-collapse")?.addEventListener("click", () => closeFabricRow(true));
    detailRow.querySelector("[data-fabric-contact]")?.addEventListener("click", () => {
      const fabricId = activeCard?.getAttribute("href")?.slice(1);
      if (!fabricId) return;
      const parts = getFabricParts(fabricId);
      if (parts) setSelectedFabric(parts.title);
      closeFabricRow(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && detailRow && !detailRow.hidden) closeFabricRow(true);
    });
    document.body.append(detailRow);
    trapDialogFocus(detailRow);
  };

  const openFabricRow = (fabricId: string, options: { scrollRow?: boolean; scrollCard?: boolean; forceOpen?: boolean } = {}) => {
    const parts = getFabricParts(fabricId);
    const card = root.querySelector<HTMLAnchorElement>(`#fabGrid .fabric[href="#${CSS.escape(fabricId)}"]`);
    if (!parts || !card) return;
    if (!detailRow) createFabricRow();
    if (!detailRow) return;

    if (activeCard === card && !detailRow.hidden && !options.forceOpen) {
      closeFabricRow(true);
      return;
    }

    lastFocus = document.activeElement;
    if (activeCard && activeCard !== card) {
      activeCard.classList.remove("is-selected");
      activeCard.setAttribute("aria-expanded", "false");
      const oldAction = activeCard.querySelector<HTMLElement>(".fabric-go");
      if (oldAction) oldAction.textContent = "Смотреть описание";
    }

    activeCard = card;
    activeCard.classList.add("is-selected");
    activeCard.setAttribute("aria-expanded", "true");
    const action = activeCard.querySelector<HTMLElement>(".fabric-go");
    if (action) action.textContent = "Описание открыто";

    const title = detailRow.querySelector<HTMLElement>("#fabricRowTitle");
    if (title) title.textContent = parts.title;
    const photoSlot = detailRow.querySelector<HTMLElement>(".fabric-row-photo");
    if (photoSlot) {
      photoSlot.replaceChildren();
      if (parts.photo) photoSlot.append(parts.photo.cloneNode(true));
    }
    const content = detailRow.querySelector<HTMLElement>(".fabric-row-content");
    if (content) {
      content.replaceChildren(parts.detail.cloneNode(true));
    }
    detailRow.hidden = false;
    detailRow.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("has-fabric-modal-open");
    requestAnimationFrame(() => {
      detailRow?.classList.add("is-open");
      detailRow?.querySelector<HTMLButtonElement>(".fabric-row-close")?.focus({ preventScroll: true });
    });
    if (options.scrollCard) card.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
    history.replaceState(null, "", `#${fabricId}`);
  };

  const applyFilter = (filter: string) => {
    chips.forEach((chip) => {
      const active = chip.dataset.f === filter;
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
    fabrics.forEach((card) => {
      const categories = card.dataset.cat || "";
      card.style.display = filter === "all" || categories.includes(filter) ? "" : "none";
    });
    if (activeCard && activeCard.style.display === "none") closeFabricRow(false);
  };

  chips.forEach((chip) => chip.addEventListener("click", () => applyFilter(chip.dataset.f || "all")));
  filterLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      applyFilter(link.dataset.filterLink || "all");
      root.querySelector("#short")?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    });
  });

  document.documentElement.classList.add("has-fabric-row");
  fabrics.forEach((card) => {
    card.setAttribute("aria-expanded", "false");
    card.addEventListener("click", (event) => {
      event.preventDefault();
      const fabricId = card.getAttribute("href")?.slice(1);
      if (fabricId) openFabricRow(fabricId);
    });
  });

  root.querySelectorAll<HTMLAnchorElement>('a[href^="#fabric-"]').forEach((link) => {
    if (link.closest("#fabGrid")) return;
    link.addEventListener("click", (event) => {
      const fabricId = link.getAttribute("href")?.slice(1);
      if (!fabricId || !getFabricParts(fabricId)) return;
      event.preventDefault();
      openFabricRow(fabricId, { scrollRow: true, forceOpen: true });
    });
  });

  const openFabricFromHash = () => {
    if (!location.hash.startsWith("#fabric-")) return;
    openFabricRow(location.hash.slice(1), { scrollRow: true, forceOpen: true });
  };

  window.addEventListener("hashchange", openFabricFromHash);
  openFabricFromHash();
};

export const enhancePage = (pageId: PageId, root: ParentNode) => {
  setupReveal(root);
  setupProductGalleries(root);

  if (pageId === "home") {
    setupHomeFabricFilter(root);
    setupBuyerScenarios(root);
  }
  if (pageId === "fabrics") setupFabricsPage(root);
  if (pageId === "printing") setupPrintingPage(root);
  if (pageId === "future-items") setupIdeaCatalog(root);

  if (location.hash) {
    requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1));
      target?.scrollIntoView({ block: "start" });
    });
  }
};

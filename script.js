import { variants, normalizeKuro, kuroCatalog, photo } from "./kuro-data.js";
import { normalizeShinobi } from "./shinobi-data.js";
import { initShinobi, renderShinobi, renderShinobiAdmin, readShinobiAdmin, cartId, checkoutProduct, verifyOrder } from "./shinobi.js";
import { renderKuro, renderKuroAdmin, readKuroAdmin } from "./kuro.js";

const checkoutModal = document.querySelector("[data-checkout-modal]");
const checkoutForm = document.querySelector("[data-checkout-form]");
const checkoutProductIdInput = document.querySelector("[data-checkout-product-id]");
const checkoutProductInput = document.querySelector("[data-checkout-product]");
const checkoutPriceInput = document.querySelector("[data-checkout-price]");
const discountField = document.querySelector("[data-discount-field]");
const discountCodeInput = document.querySelector("[data-discount-code]");
const discountStatus = document.querySelector("[data-discount-status]");
const checkoutDelivery = document.querySelector("[data-checkout-delivery]");
const checkoutAddress = document.querySelector("[data-checkout-address]");
const checkoutDeliveryNote = checkoutForm.querySelector("[data-checkout-delivery-note]");
const checkoutClose = document.querySelector("[data-checkout-close]");
const adminModal = document.querySelector("[data-admin-modal]");
const adminOpen = document.querySelector("[data-admin-open]");
const adminClose = document.querySelector("[data-admin-close]");
const adminAuthView = document.querySelector("[data-admin-auth-view]");
const adminAuthForm = document.querySelector("[data-admin-auth-form]");
const adminAuthCopy = document.querySelector("[data-admin-auth-copy]");
const adminAuthSubmit = document.querySelector("[data-admin-auth-submit]");
const adminAuthStatus = document.querySelector("[data-admin-auth-status]");
const adminConfirmField = document.querySelector("[data-admin-confirm-field]");
const adminDashboard = document.querySelector("[data-admin-dashboard]");
const adminProductList = document.querySelector("[data-admin-product-list]");
const adminDiscountList = document.querySelector("[data-admin-discount-list]");
const adminStatus = document.querySelector("[data-admin-status]");
const adminDraftButton = document.querySelector("[data-admin-draft]");
const adminPublishButton = document.querySelector("[data-admin-publish]");
const adminLogout = document.querySelector("[data-admin-logout]");
const adminAddDiscount = document.querySelector("[data-admin-add-discount]");

const gallerySources = {
  ...Object.fromEntries(variants.map(v => [v.id, [
    { src: photo(v,"front"), view: "frente" },
    { src: photo(v,"back"), view: "espalda" },
  ]])),
  "spider-og": [
    { src: "./assets/spider-og-front.webp", view: "frente" },
    { src: "./assets/spider-og-back.webp", view: "espalda" },
  ],
  "venom-og": [
    { src: "./assets/venom-og-front.webp", view: "frente" },
    { src: "./assets/venom-og-back.webp", view: "espalda" },
  ],
  "venom-spider-man": [
    { src: "./assets/venom-spider-man-front.webp", view: "frente" },
    { src: "./assets/venom-spider-man-back.webp", view: "espalda" },
  ],
  "black-suit": [
    { src: "./assets/black-suit-front.webp", view: "frente" },
    { src: "./assets/black-suit-back.webp", view: "espalda" },
  ],
  trunkz: [
    { src: "./assets/future-trunkz-front.jpeg", view: "frente" },
    { src: "./assets/future-trunkz-back.jpeg", view: "espalda" },
  ],
  gohan: [
    { src: "./assets/future-gohan-front.jpeg", view: "frente" },
    { src: "./assets/future-gohan-back.jpeg", view: "espalda" },
  ],
  broly: [
    { src: "./assets/super-broly-front.jpeg", view: "frente" },
    { src: "./assets/super-broly-back.jpeg", view: "espalda" },
  ],
};

const defaultStoreConfig = {
  catalogVersion: "spider-man-2026",
  releaseTitle: "Black Swords × Spider-Man",
  instagramUrl: "https://www.instagram.com/blackswords_official/",
  tiktokUrl: "",
  whatsappNumber: "51947178845",
  deliveryNote: "Envío por cotizar",
  discountsEnabled: true,
  legacyDiscountsEnabled: true,
  products: [
    { id: "spider-og", name: "Spider OG", collection: "Spider-Man", price: 129, stock: null },
    { id: "venom-og", name: "Venom OG", collection: "Venom", price: 129, stock: null },
    { id: "venom-spider-man", name: "Venom Spider-Man", collection: "Venom", price: 129, stock: null },
    { id: "black-suit", name: "Black Suit", collection: "Spider-Man", price: 129, stock: null },
  ],
  legacyProducts: [
    { id: "trunkz", name: "Trunkz Pump Cover", collection: "DBZ", price: 129, stock: null },
    { id: "gohan", name: "Gohan Pump Cover", collection: "DBZ", price: 129, stock: null },
    { id: "broly", name: "Super Broly Pump Cover", collection: "DBZ", price: 129, stock: null },
  ],
  discounts: [
    { code: "Calitos", rate: 12, active: true },
    { code: "pollitoaaron", rate: 10, active: true },
    { code: "alesso69", rate: 10, active: true },
    { code: "Italo", rate: 10, active: true },
    { code: "gerafit", rate: 10, active: true },
    { code: "diegouss", rate: 10, active: true },
  ],
};

const currentProductIds = new Set(defaultStoreConfig.products.map((product) => product.id));
const legacyProductIds = new Set(defaultStoreConfig.legacyProducts.map((product) => product.id));
const cloneConfig = (config) => JSON.parse(JSON.stringify(config));

const normalizeStoreConfig = (candidate = {}) => {
  const incomingProducts = Array.isArray(candidate.products) ? candidate.products : [];
  const incomingLegacyProducts = Array.isArray(candidate.legacyProducts) ? candidate.legacyProducts : [];
  const hasCurrentCatalog = candidate.catalogVersion === defaultStoreConfig.catalogVersion
    || incomingProducts.some((item) => currentProductIds.has(item?.id));
  const discountsEnabled = candidate.legacyDiscountsEnabled === undefined
    ? true
    : candidate.discountsEnabled !== false;
  const products = defaultStoreConfig.products.map((fallback) => {
    const source = hasCurrentCatalog
      ? incomingProducts.find((item) => item?.id === fallback.id) || {}
      : {};
    const stock = source.stock === "" || source.stock === null || source.stock === undefined
      ? fallback.stock
      : Number(source.stock);
    return {
      ...fallback,
      name: String(source.name || fallback.name).trim() || fallback.name,
      price: 129,
      discountsEnabled,
      stock: stock === null || !Number.isFinite(stock) ? null : Math.max(0, Math.floor(stock)),
    };
  });
  const hasLegacyCatalog = incomingLegacyProducts.some((item) => legacyProductIds.has(item?.id));
  const legacyDiscountsEnabled = candidate.legacyDiscountsEnabled !== false;
  const legacyProducts = defaultStoreConfig.legacyProducts.map((fallback) => {
    const source = hasLegacyCatalog
      ? incomingLegacyProducts.find((item) => item?.id === fallback.id) || {}
      : {};
    const stock = source.stock === "" || source.stock === null || source.stock === undefined
      ? fallback.stock
      : Number(source.stock);
    return {
      ...fallback,
      name: String(source.name || fallback.name).trim() || fallback.name,
      price: 129,
      discountsEnabled: legacyDiscountsEnabled,
      stock: stock === null || !Number.isFinite(stock) ? null : Math.max(0, Math.floor(stock)),
    };
  });
  const incomingDiscounts = Array.isArray(candidate.discounts) ? candidate.discounts : [];
  const configuredDiscounts = incomingDiscounts.length ? incomingDiscounts : defaultStoreConfig.discounts;
  const configuredDiscountCodes = new Set(configuredDiscounts.map((item) => String(item?.code || "").trim().toLowerCase()));
  const discounts = [...configuredDiscounts, ...defaultStoreConfig.discounts.filter((item) => !configuredDiscountCodes.has(item.code.toLowerCase()))]
    .map((item) => ({
      code: String(item?.code || "").trim(),
      rate: Math.min(100, Math.max(0, Number(item?.rate) || 0)),
      active: item?.active !== false,
    }))
    .filter((item) => item.code);
  return {
    catalogVersion: defaultStoreConfig.catalogVersion,
    kuro: normalizeKuro(candidate.kuro),
    shinobi: normalizeShinobi(candidate.shinobi),
    releaseTitle: hasCurrentCatalog
      ? String(candidate.releaseTitle || defaultStoreConfig.releaseTitle).trim() || defaultStoreConfig.releaseTitle
      : defaultStoreConfig.releaseTitle,
    instagramUrl: String(candidate.instagramUrl || defaultStoreConfig.instagramUrl).trim() || defaultStoreConfig.instagramUrl,
    tiktokUrl: String(candidate.tiktokUrl || "").trim(),
    whatsappNumber: String(candidate.whatsappNumber || defaultStoreConfig.whatsappNumber).replace(/\D/g, ""),
    deliveryNote: String(candidate.deliveryNote || defaultStoreConfig.deliveryNote).trim() || defaultStoreConfig.deliveryNote,
    discountsEnabled,
    legacyDiscountsEnabled,
    products,
    legacyProducts,
    discounts,
  };
};

let publishedConfig = normalizeStoreConfig(defaultStoreConfig);
let draftConfig = cloneConfig(publishedConfig);
let checkoutProductId = "";
let checkoutTrigger = null;
let adminSetupMode = false;

let kuroProducts = kuroCatalog(publishedConfig.kuro);
const getProductConfig = (id) => id === cartId ? checkoutProduct() : [...publishedConfig.products, ...publishedConfig.legacyProducts, ...kuroProducts]
  .find((product) => product.id === id) || null;

const setAdminStatus = (message, state = "") => {
  if (!adminStatus) return;
  adminStatus.textContent = message;
  adminStatus.classList.toggle("is-valid", state === "valid");
  adminStatus.classList.toggle("is-invalid", state === "invalid");
};

const setAuthStatus = (message, state = "") => {
  if (!adminAuthStatus) return;
  adminAuthStatus.textContent = message;
  adminAuthStatus.classList.toggle("is-valid", state === "valid");
  adminAuthStatus.classList.toggle("is-invalid", state === "invalid");
};

const updateGallery = (card, productId, nextIndex = 0) => {
  const slides = [...card.querySelectorAll("[data-gallery-slide]")];
  const count = card.querySelector("[data-gallery-count]");
  const sources = gallerySources[productId] || [];
  const state = card._galleryState || { current: 0 };
  state.current = sources.length ? (nextIndex + sources.length) % sources.length : 0;
  card._galleryState = state;
  slides.forEach((slide, index) => {
    const source = sources[index];
    if (source) {
      slide.src = source.src;
      slide.alt = `${getProductConfig(productId)?.name || productId}, ${source.view}`;
      slide.removeAttribute("hidden");
    } else {
      slide.setAttribute("hidden", "");
    }
    const active = index === state.current;
    slide.classList.toggle("is-active", active);
    slide.setAttribute("aria-hidden", String(!active));
  });
  if (count) {
    count.textContent = card.hasAttribute("data-kd-id")
      ? sources[state.current].view
      : `${state.current + 1} / ${sources.length}`;
    count.setAttribute("aria-label", `Imagen ${state.current + 1} de ${sources.length}`);
  }
};

const restartGalleryTimer = (card) => {
  const state = card._galleryState;
  if (!state) return;
  clearInterval(state.timer);
  state.timer = null;
  if (card.hasAttribute("data-kd-id") || !state.visible || state.hovered || state.focused || document.hidden
      || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if ((gallerySources[card.dataset.productId] || []).length < 2) return;
  state.timer = window.setInterval(() => {
    updateGallery(card, card.dataset.productId, state.current + 1);
  }, 5000);
};

const initGallery = (card) => {
  const state = { current: 0, visible: false, hovered: false, focused: false, timer: null };
  card._galleryState = state;
  card.querySelector("[data-gallery-prev]")?.addEventListener("click", () => {
    updateGallery(card, card.dataset.productId, state.current - 1);
    restartGalleryTimer(card);
  });
  card.querySelector("[data-gallery-next]")?.addEventListener("click", () => {
    updateGallery(card, card.dataset.productId, state.current + 1);
    restartGalleryTimer(card);
  });
  if (window.matchMedia("(hover: hover)").matches) {
    card.addEventListener("mouseenter", () => { state.hovered = true; restartGalleryTimer(card); });
    card.addEventListener("mouseleave", () => { state.hovered = false; restartGalleryTimer(card); });
  }
  card.addEventListener("focusin", () => { state.focused = true; restartGalleryTimer(card); });
  card.addEventListener("focusout", (event) => {
    if (!card.contains(event.relatedTarget)) {
      state.focused = false;
      restartGalleryTimer(card);
    }
  });
  const media = card.querySelector("[data-product-carousel]");
  media?.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    updateGallery(card, card.dataset.productId, state.current + (event.key === "ArrowLeft" ? -1 : 1));
    restartGalleryTimer(card);
  });
  media?.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.pointerType === "mouse" || event.target.closest("button")) return;
    state.pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  media?.addEventListener("pointerup", (event) => {
    const start = state.pointerStart;
    state.pointerStart = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    state.swipedAt = Date.now();
    updateGallery(card, card.dataset.productId, state.current + (dx < 0 ? 1 : -1));
    restartGalleryTimer(card);
  });
  media?.addEventListener("pointercancel", () => { state.pointerStart = null; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
      restartGalleryTimer(card);
    }, { threshold: 0.25 }).observe(card);
  } else {
    state.visible = true;
    restartGalleryTimer(card);
  }
  document.addEventListener("visibilitychange", () => restartGalleryTimer(card));
};

const updateProductCard = (card, productId, resetGallery = true) => {
  const product = getProductConfig(productId);
  if (!product) return;
  card.dataset.productId = product.id;
  card.dataset.title = product.name;
  card.querySelector("[data-product-name]")?.replaceChildren(document.createTextNode(product.name));
  const price = card.querySelector("[data-product-price]");
  const stock = card.querySelector("[data-product-stock]");
  const buy = card.querySelector("[data-checkout-open]");
  if (price) price.textContent = `S/ ${product.price.toFixed(2)}`;
  if (stock) stock.textContent = product.stock === null ? "" : product.stock > 0 ? `${product.stock} disponibles` : "Agotado";
  if (buy) {
    buy.dataset.productId = product.id;
    buy.disabled = product.stock !== null && product.stock <= 0;
    buy.textContent = product.stock !== null && product.stock <= 0 ? "Agotado" : "Comprar";
  }
  card.classList.toggle("sold-out", product.stock !== null && product.stock <= 0);
  card.querySelector("[data-product-carousel]")?.setAttribute("aria-label", `${product.name}, vistas`);
  updateGallery(card, product.id, resetGallery ? 0 : card._galleryState?.current || 0);
};

const applyStoreConfig = (config) => {
  const normalized = normalizeStoreConfig(config);
  kuroProducts = kuroCatalog(normalized.kuro);
  renderKuro(kuroProducts);
  renderShinobi(normalized);
  const releaseTitle = document.querySelector("#release-title");
  if (releaseTitle) releaseTitle.textContent = normalized.releaseTitle;
  document.querySelectorAll("[data-instagram-link]").forEach((link) => {
    link.href = normalized.instagramUrl;
  });
  document.querySelectorAll("[data-tiktok-link]").forEach((link) => {
    link.hidden = !normalized.tiktokUrl;
    if (normalized.tiktokUrl) link.href = normalized.tiktokUrl;
  });
  document.querySelectorAll("[data-checkout-delivery-note]").forEach((note) => {
    note.textContent = `${normalized.deliveryNote}.`;
  });
  document.querySelectorAll("[data-product-card]").forEach((card) => {
    updateProductCard(card, card.dataset.cardId);
  });
  updateCheckoutPrice();
};

const loadPublicConfig = async () => {
  try {
    const response = await fetch("/api/public-config", { credentials: "same-origin", cache: "no-store" });
    if (!response.ok) throw new Error(`Config request failed: ${response.status}`);
    publishedConfig = normalizeStoreConfig(await response.json());
    draftConfig = cloneConfig(publishedConfig);
    applyStoreConfig(publishedConfig);
  } catch (error) {
    console.warn("Black Swords backend unavailable; using local Spider-Man defaults.", error);
  }
};

const updateCheckoutPrice = () => {
  const product = getProductConfig(checkoutProductId);
  if (checkoutProductId === cartId && !product) {
    checkoutPriceInput.value = "Revisar stock";
    discountStatus.textContent = "";
    return { product:null, code:"", price:null };
  }
  const discountsAvailable = Boolean(product?.discountsEnabled);
  const code = discountsAvailable ? String(discountCodeInput?.value || "").trim().toLowerCase() : "";
  const discount = publishedConfig.discounts.find((item) => item.active && item.code.toLowerCase() === code);
  const discountRate = discount ? Number(discount.rate) / 100 : 0;
  const price = product?.id === cartId
    ? Math.round(product.price * (100 - (discount?.rate || 0))) / 100
    : product ? product.price * (1 - discountRate) : 129;
  if (discountField) discountField.hidden = !discountsAvailable;
  if (!discountsAvailable && discountCodeInput) discountCodeInput.value = "";
  if (checkoutPriceInput) checkoutPriceInput.value = `S/ ${price.toFixed(2)}`;
  if (discountStatus) {
    discountStatus.textContent = code && !discount
      ? "Código no válido"
      : discount
        ? `Descuento aplicado: ${discount.rate}% · S/ ${price.toFixed(2)}`
        : "";
    discountStatus.classList.toggle("is-valid", Boolean(discount));
    discountStatus.classList.toggle("is-invalid", Boolean(code) && !discount);
  }
  return { product, code, discount, price };
};

const updateDeliveryFields = () => {
  if (!checkoutDelivery || !checkoutAddress) return;
  const isPickup = checkoutDelivery.value === "Recojo coordinado";
  checkoutAddress.closest("label").hidden = isPickup;
  checkoutAddress.required = !isPickup;
  checkoutAddress.placeholder = checkoutDelivery.value === "Envío a provincias"
    ? "Ciudad o provincia, dirección o referencia"
    : "Distrito, dirección o punto de entrega";
  if (isPickup) checkoutAddress.value = "";
  if (checkoutDeliveryNote) {
    checkoutDeliveryNote.textContent = checkoutDelivery.value
      ? publishedConfig.deliveryNote + "."
      : "Selecciona una modalidad de entrega.";
  }
};

let checkoutVersion = 0;
const orderError = checkoutForm.querySelector("[data-sl-error]");
const submitOrder = checkoutForm.querySelector(".checkout-submit");
const openCheckout = (productId, trigger) => {
  const product = getProductConfig(productId);
  if (!product || product.available === false || (product.stock !== null && product.stock <= 0)) return;
  checkoutTrigger = trigger || null;
  checkoutProductId = product.id;
  checkoutForm?.reset();
  checkoutVersion++;
  orderError.hidden = true;
  submitOrder.disabled = false;
  checkoutForm.classList.toggle("sl-order", productId === cartId);
  const sizes = checkoutForm.querySelector("[data-checkout-sizes]");
  if (sizes) sizes.disabled = sizes.hidden = productId === cartId;
  if (checkoutProductIdInput) checkoutProductIdInput.value = product.id;
  if (checkoutProductInput) checkoutProductInput.value = product.name;
  updateCheckoutPrice();
  updateDeliveryFields();
  checkoutModal?.classList.add("is-open");
  checkoutModal?.setAttribute("aria-hidden", "false");
  document.body.classList.add("checkout-active");
  (checkoutModal?.querySelector("input[name='size']:enabled") || checkoutDelivery)?.focus({preventScroll:true});
  checkoutModal.querySelector(".checkout-panel").scrollTop = 0;
};

const closeCheckout = () => {
  checkoutVersion++;
  if (!checkoutModal) return;
  checkoutModal.classList.remove("is-open");
  checkoutModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("checkout-active");
  checkoutTrigger?.focus();
};

document.querySelectorAll("[data-product-card]").forEach((card) => {
  initGallery(card);
  card.querySelector("[data-checkout-open]")?.addEventListener("click", () => {
    openCheckout(card.dataset.productId, card.querySelector("[data-checkout-open]"));
  });
  card.addEventListener("click", (event) => {
    if (Date.now() - (card._galleryState?.swipedAt || 0) < 400) return;
    if (event.target.closest("button, a, input, select, textarea, label")) return;
    openCheckout(card.dataset.productId, card.querySelector("[data-checkout-open]"));
  });
});

const kuroDetail = document.querySelector(".kd-product");
if (kuroDetail) {
  initGallery(kuroDetail);
  updateGallery(kuroDetail, kuroDetail.dataset.productId);
  const buy = kuroDetail.querySelector("[data-kd-buy]");
  buy.addEventListener("click", () => {
    openCheckout(kuroDetail.dataset.productId, buy);
  });
}

checkoutClose?.addEventListener("click", closeCheckout);
checkoutDelivery?.addEventListener("change", updateDeliveryFields);
discountCodeInput?.addEventListener("input", updateCheckoutPrice);
checkoutModal?.addEventListener("click", (event) => {
  if (event.target === checkoutModal) closeCheckout();
});

checkoutForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitOrder.disabled) return;
  const version = checkoutVersion;
  const fail = message => {
    orderError.textContent = message;
    orderError.hidden = false;
    orderError.scrollIntoView({block:"nearest"});
  };
  const formData = new FormData(checkoutForm);
  const product = getProductConfig(checkoutProductId);
  if (checkoutProductId === cartId && product?.name !== checkoutProductInput.value) {
    fail("El carrito cambió. Cierra este formulario y revisa el carrito.");
    return;
  }
  const size = String(formData.get("size") || "").trim();
  const delivery = String(formData.get("delivery") || "").trim();
  const rawAddress = String(formData.get("address") || "").replace(/\s+/g, " ").trim();
  const address = delivery === "Recojo coordinado" ? "No aplica, recojo coordinado" : rawAddress;
  const { code, discount, price } = updateCheckoutPrice();
  if (!product || (!product.designId && !size) || !delivery || (!address && delivery !== "Recojo coordinado")) {
    checkoutForm.reportValidity();
    return;
  }
  if (product.available === false) return;
  const dropName = product.designId ? product.collection : product.collection === "DBZ" ? "DBZ" : "Spider-Man";
  let summary;
  if (product.id === cartId) {
    submitOrder.disabled = true;
    orderError.hidden = true;
    try {
      summary = await verifyOrder(code,price);
      if (version !== checkoutVersion) return;
      if (product.name !== checkoutProduct()?.name || code !== updateCheckoutPrice().code ||
          delivery !== checkoutDelivery.value || formData.get("address") !== checkoutAddress.value) {
        fail("Los datos cambiaron. Revisa el pedido y vuelve a confirmar.");
        return;
      }
    } catch (error) {
      if (version === checkoutVersion) {
        fail(error.message || "No se pudo verificar el stock.");
        loadPublicConfig();
      }
      return;
    } finally {
      if (version === checkoutVersion) submitOrder.disabled = false;
    }
  }
  const message = [
    ...(summary ? [summary] : [
      `Hola, Black Swords. Quiero pedir ${product.name} del drop ${dropName}.`,
      ...(product.designId ? [] : [`Talla: ${size}`]),
      `Precio de la prenda: S/ ${product.price.toFixed(2)}`,
      `Código de descuento: ${discount ? code : "No aplicado"}`,
      `Total${discount ? " con descuento" : ""}: S/ ${price.toFixed(2)}`,
    ]),
    `Entrega: ${delivery}`,
    `Datos de entrega: ${address}`,
    ...(delivery === "Recojo coordinado" ? [] : [`Costo de envío: ${publishedConfig.deliveryNote}`]),
    "Quisiera coordinar el pago por Yape.",
  ].join("\n");
  const number = publishedConfig.whatsappNumber.replace(/\D/g, "");
  window.location.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
});

const createAdminField = ({ label, value = "", type = "text", placeholder = "", dataset = {}, readOnly = false }) => {
  const wrapper = document.createElement("label");
  wrapper.className = "admin-field";
  const caption = document.createElement("span");
  caption.textContent = label;
  const input = document.createElement("input");
  input.type = type;
  input.value = value;
  input.placeholder = placeholder;
  input.readOnly = readOnly;
  Object.entries(dataset).forEach(([key, dataValue]) => { input.dataset[key] = dataValue; });
  wrapper.append(caption, input);
  return wrapper;
};

const renderAdminProductList = (config) => {
  if (!adminProductList) return;
  adminProductList.replaceChildren();
  const products = [
    ...config.products.map((product) => ({ ...product, catalog: "spider" })),
    ...config.legacyProducts.map((product) => ({ ...product, catalog: "dbz" })),
  ];
  products.forEach((product) => {
    const row = document.createElement("div");
    row.className = "admin-product-row";
    row.dataset.productId = product.id;
    row.dataset.catalog = product.catalog;
    const priceField = createAdminField({
      label: "Precio",
      value: `S/ ${product.price.toFixed(2)}`,
      readOnly: true,
      dataset: { adminProductPrice: "" },
    });
    const stockField = createAdminField({
      label: "Stock (unidades)",
      value: product.stock === null ? "" : product.stock,
      type: "number",
      placeholder: "Ilimitado",
      dataset: { adminProductStock: "" },
    });
    const stockInput = stockField.querySelector("input");
    if (stockInput) {
      stockInput.min = "0";
      stockInput.step = "1";
      stockInput.inputMode = "numeric";
      stockInput.setAttribute("aria-label", `Stock de ${product.name}`);
    }
    row.append(
      createAdminField({ label: product.catalog === "dbz" ? "Opción DBZ" : "Opción Spider-Man", value: product.name, readOnly: true, dataset: { adminProductName: "" } }),
      priceField,
      stockField,
    );
    adminProductList.append(row);
  });
};

const renderAdminDiscountList = (config) => {
  if (!adminDiscountList) return;
  adminDiscountList.replaceChildren();
  config.discounts.forEach((discount) => {
    const row = document.createElement("div");
    row.className = "admin-discount-row";
    const code = createAdminField({ label: "Código", value: discount.code, dataset: { adminDiscountCode: "" } });
    const rate = createAdminField({ label: "% descuento", value: discount.rate, type: "number", dataset: { adminDiscountRate: "" } });
    const activeLabel = document.createElement("label");
    activeLabel.className = "admin-toggle";
    const active = document.createElement("input");
    active.type = "checkbox";
    active.checked = discount.active;
    active.dataset.adminDiscountActive = "";
    const activeText = document.createElement("span");
    activeText.textContent = "Registro activo";
    activeLabel.append(active, activeText);
    const remove = document.createElement("button");
    remove.className = "admin-remove-button";
    remove.type = "button";
    remove.dataset.adminRemoveDiscount = "";
    remove.textContent = "Eliminar";
    row.append(code, rate, activeLabel, remove);
    adminDiscountList.append(row);
  });
};

const renderAdminForm = (config) => {
  const normalized = normalizeStoreConfig(config);
  renderKuroAdmin(normalized.kuro, createAdminField);
  renderShinobiAdmin(normalized.shinobi, createAdminField);
  renderAdminProductList(normalized);
  renderAdminDiscountList(normalized);
  const releaseTitle = document.querySelector("[data-admin-release-title]");
  const instagram = document.querySelector("[data-admin-instagram]");
  const tiktok = document.querySelector("[data-admin-tiktok]");
  const whatsapp = document.querySelector("[data-admin-whatsapp]");
  const deliveryNote = document.querySelector("[data-admin-delivery-note]");
  if (releaseTitle) releaseTitle.value = normalized.releaseTitle;
  if (instagram) instagram.value = normalized.instagramUrl;
  if (tiktok) tiktok.value = normalized.tiktokUrl;
  if (whatsapp) whatsapp.value = normalized.whatsappNumber;
  if (deliveryNote) deliveryNote.value = normalized.deliveryNote;
  const spiderDiscounts = document.querySelector("[data-admin-spider-discounts]");
  const dbzDiscounts = document.querySelector("[data-admin-dbz-discounts]");
  if (spiderDiscounts) spiderDiscounts.checked = normalized.discountsEnabled;
  if (dbzDiscounts) dbzDiscounts.checked = normalized.legacyDiscountsEnabled;
  draftConfig = normalized;
};

const readAdminForm = () => {
  const productRows = [...(adminProductList?.querySelectorAll(".admin-product-row") || [])];
  const readProduct = (row) => ({
    id: row.dataset.productId,
    name: row.querySelector("[data-admin-product-name]")?.value || "",
    price: 129,
    stock: row.querySelector("[data-admin-product-stock]")?.value || null,
  });
  const products = productRows.filter((row) => row.dataset.catalog !== "dbz").map(readProduct);
  const legacyProducts = productRows.filter((row) => row.dataset.catalog === "dbz").map(readProduct);
  const discounts = [...(adminDiscountList?.querySelectorAll(".admin-discount-row") || [])].map((row) => ({
    code: row.querySelector("[data-admin-discount-code]")?.value || "",
    rate: Number(row.querySelector("[data-admin-discount-rate]")?.value),
    active: row.querySelector("[data-admin-discount-active]")?.checked !== false,
  }));
  return normalizeStoreConfig({
    catalogVersion: defaultStoreConfig.catalogVersion,
    kuro: readKuroAdmin(),
    shinobi: readShinobiAdmin(),
    products,
    legacyProducts,
    discounts,
    discountsEnabled: document.querySelector("[data-admin-spider-discounts]")?.checked !== false,
    legacyDiscountsEnabled: document.querySelector("[data-admin-dbz-discounts]")?.checked !== false,
    releaseTitle: document.querySelector("[data-admin-release-title]")?.value,
    instagramUrl: document.querySelector("[data-admin-instagram]")?.value,
    tiktokUrl: document.querySelector("[data-admin-tiktok]")?.value,
    whatsappNumber: document.querySelector("[data-admin-whatsapp]")?.value,
    deliveryNote: document.querySelector("[data-admin-delivery-note]")?.value,
  });
};

const saveAdminDraft = () => {
  if (!document.querySelector("[data-admin-form]").reportValidity()) return Promise.resolve();
  const config = readAdminForm();
  return fetch("/api/admin/config", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode: "draft", config }),
  }).then(async (response) => {
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "No se pudo guardar el borrador.");
    draftConfig = normalizeStoreConfig(payload.config || config);
    setAdminStatus("Borrador guardado en la base de datos.", "valid");
    return draftConfig;
  }).catch((error) => {
    setAdminStatus(error.message || "Backend no disponible.", "invalid");
    throw error;
  });
};

const publishAdminChanges = async () => {
  if (!document.querySelector("[data-admin-form]").reportValidity()) return;
  if (!window.confirm("¿Dar OK y publicar estos cambios en la tienda?")) return;
  const config = readAdminForm();
  try {
    const response = await fetch("/api/admin/config", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "publish", config }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "No se pudo publicar.");
    publishedConfig = normalizeStoreConfig(payload.config || config);
    draftConfig = cloneConfig(publishedConfig);
    applyStoreConfig(publishedConfig);
    setAdminStatus("Cambios publicados en la base de datos.", "valid");
  } catch (error) {
    setAdminStatus(error.message || "Backend no disponible.", "invalid");
  }
};

const showAdminAuth = async () => {
  let isSetup = false;
  try {
    const response = await fetch("/api/admin/auth", { credentials: "same-origin", cache: "no-store" });
    if (!response.ok) throw new Error("Backend no disponible.");
    isSetup = !(await response.json()).configured;
  } catch (error) {
    setAuthStatus(error.message || "Backend no disponible.", "invalid");
  }
  adminSetupMode = isSetup;
  adminAuthView.hidden = false;
  adminDashboard.hidden = true;
  adminAuthForm?.reset();
  adminConfirmField.hidden = !isSetup;
  adminConfirmField?.querySelector("input")?.toggleAttribute("required", isSetup);
  if (adminAuthCopy) adminAuthCopy.textContent = isSetup
    ? "Configura el acceso para administrar la tienda."
    : "Ingresa tus credenciales para continuar.";
  if (adminAuthSubmit) adminAuthSubmit.textContent = isSetup ? "Crear acceso" : "Ingresar";
  setAuthStatus("");
};

const showAdminDashboard = () => {
  adminAuthView.hidden = true;
  adminDashboard.hidden = false;
  fetch("/api/admin/config", { credentials: "same-origin", cache: "no-store" })
    .then(async (response) => {
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "No se pudo cargar la configuración.");
      renderAdminForm(payload);
      setAdminStatus("Configuración cargada desde la base de datos.");
    })
    .catch((error) => {
      renderAdminForm(draftConfig);
      setAdminStatus(error.message || "Backend no disponible.", "invalid");
    });
};

const openAdmin = (event) => {
  event?.preventDefault();
  if (!adminModal) return;
  showAdminAuth();
  adminModal.classList.add("is-open");
  adminModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("admin-active");
  window.setTimeout(() => document.querySelector("[data-admin-id]")?.focus(), 0);
};

const closeAdmin = () => {
  if (!adminModal) return;
  adminModal.classList.remove("is-open");
  adminModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("admin-active");
  adminOpen?.focus();
};

adminOpen?.addEventListener("click", openAdmin);
adminClose?.addEventListener("click", closeAdmin);
adminModal?.addEventListener("click", (event) => {
  if (event.target === adminModal) closeAdmin();
});

adminAuthForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = String(document.querySelector("[data-admin-id]")?.value || "").trim();
  const password = String(document.querySelector("[data-admin-password]")?.value || "");
  const confirmPassword = String(document.querySelector("[data-admin-confirm]")?.value || "");
  if (id.length < 3 || password.length < 8) {
    setAuthStatus("Usa un ID de 3 caracteres y una contraseña de 8 como mínimo.", "invalid");
    return;
  }
  if (adminSetupMode && password !== confirmPassword) {
    setAuthStatus("Las contraseñas no coinciden.", "invalid");
    return;
  }
  try {
    const response = await fetch("/api/admin/auth", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: adminSetupMode ? "setup" : "login", id, password }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "No se pudo iniciar sesión.");
    setAuthStatus("");
    showAdminDashboard();
  } catch (error) {
    setAuthStatus(error.message || "No se pudo iniciar sesión.", "invalid");
  }
});

document.querySelector("[data-admin-form]")?.addEventListener("input", () => {
  setAdminStatus("Cambios sin guardar.");
});
adminDraftButton?.addEventListener("click", () => { saveAdminDraft().catch(() => {}); });
adminPublishButton?.addEventListener("click", publishAdminChanges);
adminLogout?.addEventListener("click", async () => {
  await fetch("/api/admin/auth", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "logout" }),
  }).catch(() => {});
  showAdminAuth();
});
adminAddDiscount?.addEventListener("click", () => {
  const current = readAdminForm();
  current.discounts.push({ code: "", rate: 10, active: true });
  renderAdminDiscountList(current);
  setAdminStatus("Nuevo registro pendiente de guardar.");
});
adminDiscountList?.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-admin-remove-discount]");
  if (!removeButton) return;
  removeButton.closest(".admin-discount-row")?.remove();
  setAdminStatus("Cambios sin guardar.");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (checkoutModal?.classList.contains("is-open")) closeCheckout();
    if (adminModal?.classList.contains("is-open")) closeAdmin();
  }
  if (event.key !== "Tab") return;
  const modal = document.querySelector(".checkout-modal.is-open, .admin-modal.is-open");
  if (!modal) return;
  const focusable = [...modal.querySelectorAll("button, a[href], input, select, textarea, [tabindex]")]
    .filter((element) => !element.disabled && element.tabIndex >= 0 && element.getClientRects().length);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!first) return;
  if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
});

const shopMenu = document.querySelector(".shop-menu");
document.addEventListener("click", (event) => {
  if (shopMenu.open && (!shopMenu.contains(event.target) || event.target.closest("a"))) shopMenu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && shopMenu.open) {
    shopMenu.open = false;
    shopMenu.querySelector("summary").focus();
  }
});
shopMenu.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !shopMenu.contains(event.relatedTarget)) shopMenu.open = false;
});

const collectionLinks = [...document.querySelectorAll("[data-collection-link]")];
const setActiveCollection = (id) => {
  collectionLinks.forEach((link) => {
    if (link.dataset.collectionLink === id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
};
setActiveCollection("kuro");
if ("IntersectionObserver" in window) {
  const collectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActiveCollection(entry.target.id);
    });
  }, { rootMargin: "-90px 0px -45% 0px" });
  collectionLinks.forEach((link) => {
    const section = document.getElementById(link.dataset.collectionLink);
    if (section) collectionObserver.observe(section);
  });
}

initShinobi(openCheckout);
applyStoreConfig(publishedConfig);
loadPublicConfig();

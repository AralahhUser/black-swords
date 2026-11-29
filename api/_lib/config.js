export const defaultConfig = {
  catalogVersion: "spider-man-2026",
  releaseTitle: "Black Swords × Spider-Man",
  instagramUrl: "https://www.instagram.com/blackswords_official/",
  tiktokUrl: "",
  whatsappNumber: "51947178845",
  deliveryNote: "Envío por cotizar",
  discountsEnabled: false,
  products: [
    { id: "spider-og", name: "Spider OG", collection: "Spider-Man", price: 129, stock: null },
    { id: "venom-og", name: "Venom OG", collection: "Venom", price: 129, stock: null },
    { id: "venom-spider-man", name: "Venom Spider-Man", collection: "Venom", price: 129, stock: null },
    { id: "black-suit", name: "Black Suit", collection: "Spider-Man", price: 129, stock: null },
  ],
  // Kept for historical records. Coupons are disabled for the current drop.
  discounts: [
    { code: "Calitos", rate: 12, active: true },
    { code: "pollitoaaron", rate: 10, active: true },
    { code: "alesso69", rate: 10, active: true },
    { code: "Italo", rate: 10, active: true },
  ],
};

const clone = (value) => JSON.parse(JSON.stringify(value));
const productIds = new Set(defaultConfig.products.map((product) => product.id));

export const normalizeConfig = (candidate = {}) => {
  const incomingProducts = Array.isArray(candidate.products) ? candidate.products : [];
  const hasCurrentCatalog = candidate.catalogVersion === defaultConfig.catalogVersion
    || incomingProducts.some((item) => productIds.has(item?.id));
  const incomingDiscounts = Array.isArray(candidate.discounts) ? candidate.discounts : [];
  const products = defaultConfig.products.map((fallback) => {
    const source = hasCurrentCatalog
      ? incomingProducts.find((item) => item?.id === fallback.id) || {}
      : {};
    const stock = source.stock === "" || source.stock === null || source.stock === undefined
      ? fallback.stock
      : Number(source.stock);
    return {
      ...fallback,
      name: String(source.name || fallback.name).trim() || fallback.name,
      collection: fallback.collection,
      price: 129,
      stock: stock === null || !Number.isFinite(stock) ? null : Math.max(0, Math.floor(stock)),
    };
  });
  const discounts = (incomingDiscounts.length ? incomingDiscounts : defaultConfig.discounts)
    .map((item) => ({
      code: String(item?.code || "").trim(),
      rate: Math.min(100, Math.max(0, Number(item?.rate) || 0)),
      active: item?.active !== false,
    }))
    .filter((item) => item.code);
  return {
    catalogVersion: defaultConfig.catalogVersion,
    releaseTitle: hasCurrentCatalog
      ? String(candidate.releaseTitle || defaultConfig.releaseTitle).trim() || defaultConfig.releaseTitle
      : defaultConfig.releaseTitle,
    instagramUrl: String(candidate.instagramUrl || defaultConfig.instagramUrl).trim() || defaultConfig.instagramUrl,
    tiktokUrl: String(candidate.tiktokUrl || "").trim(),
    whatsappNumber: String(candidate.whatsappNumber || defaultConfig.whatsappNumber).replace(/\D/g, ""),
    deliveryNote: String(candidate.deliveryNote || defaultConfig.deliveryNote).trim() || defaultConfig.deliveryNote,
    discountsEnabled: false,
    products,
    discounts,
  };
};

export const copyDefaultConfig = () => clone(defaultConfig);

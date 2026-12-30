import { normalizeKuro } from "../../kuro-data.js";
import { normalizeShinobi } from "../../shinobi-data.js";

export const defaultConfig = {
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
  // Shared discount codes are available for both the Spider-Man and DBZ drops.
  discounts: [
    { code: "Calitos", rate: 12, active: true },
    { code: "pollitoaaron", rate: 10, active: true },
    { code: "alesso69", rate: 10, active: true },
    { code: "Italo", rate: 10, active: true },
    { code: "gerafit", rate: 10, active: true },
    { code: "diegouss", rate: 10, active: true },
  ],
};

const clone = (value) => JSON.parse(JSON.stringify(value));
const productIds = new Set(defaultConfig.products.map((product) => product.id));
const legacyProductIds = new Set(defaultConfig.legacyProducts.map((product) => product.id));

export const normalizeConfig = (candidate = {}) => {
  const incomingProducts = Array.isArray(candidate.products) ? candidate.products : [];
  const incomingLegacyProducts = Array.isArray(candidate.legacyProducts) ? candidate.legacyProducts : [];
  const hasCurrentCatalog = candidate.catalogVersion === defaultConfig.catalogVersion
    || incomingProducts.some((item) => productIds.has(item?.id));
  const discountsEnabled = candidate.legacyDiscountsEnabled === undefined
    ? true
    : candidate.discountsEnabled !== false;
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
      discountsEnabled,
      stock: stock === null || !Number.isFinite(stock) ? null : Math.max(0, Math.floor(stock)),
    };
  });
  const hasLegacyCatalog = incomingLegacyProducts.some((item) => legacyProductIds.has(item?.id));
  const legacyDiscountsEnabled = candidate.legacyDiscountsEnabled !== false;
  const legacyProducts = defaultConfig.legacyProducts.map((fallback) => {
    const source = hasLegacyCatalog
      ? incomingLegacyProducts.find((item) => item?.id === fallback.id) || {}
      : {};
    const stock = source.stock === "" || source.stock === null || source.stock === undefined
      ? fallback.stock
      : Number(source.stock);
    return {
      ...fallback,
      name: String(source.name || fallback.name).trim() || fallback.name,
      collection: fallback.collection,
      price: 129,
      discountsEnabled: legacyDiscountsEnabled,
      stock: stock === null || !Number.isFinite(stock) ? null : Math.max(0, Math.floor(stock)),
    };
  });
  const configuredDiscounts = incomingDiscounts.length ? incomingDiscounts : defaultConfig.discounts;
  const configuredDiscountCodes = new Set(configuredDiscounts.map((item) => String(item?.code || "").trim().toLowerCase()));
  const discounts = [...configuredDiscounts, ...defaultConfig.discounts.filter((item) => !configuredDiscountCodes.has(item.code.toLowerCase()))]
    .map((item) => ({
      code: String(item?.code || "").trim(),
      rate: Math.min(100, Math.max(0, Number(item?.rate) || 0)),
      active: item?.active !== false,
    }))
    .filter((item) => item.code);
  return {
    catalogVersion: defaultConfig.catalogVersion,
    kuro: normalizeKuro(candidate.kuro),
    shinobi: normalizeShinobi(candidate.shinobi),
    releaseTitle: hasCurrentCatalog
      ? String(candidate.releaseTitle || defaultConfig.releaseTitle).trim() || defaultConfig.releaseTitle
      : defaultConfig.releaseTitle,
    instagramUrl: String(candidate.instagramUrl || defaultConfig.instagramUrl).trim() || defaultConfig.instagramUrl,
    tiktokUrl: String(candidate.tiktokUrl || "").trim(),
    whatsappNumber: String(candidate.whatsappNumber || defaultConfig.whatsappNumber).replace(/\D/g, ""),
    deliveryNote: String(candidate.deliveryNote || defaultConfig.deliveryNote).trim() || defaultConfig.deliveryNote,
    discountsEnabled,
    legacyDiscountsEnabled,
    products,
    legacyProducts,
    discounts,
  };
};

export const copyDefaultConfig = () => clone(defaultConfig);

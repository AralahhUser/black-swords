// Shared by the static pages, the browser and the store configuration API.
export const dynasty = {
  id: "kuro-dynasty", slug: "kuro-dynasty", name: "Kuro Dynasty",
  status: "preview", releaseDate: null,
  slogan: "Born in darkness. Built to rule.",
  description: "Una nueva dinastía emerge. Inspirada en la cultura asiática y reinterpretada a través de la oscuridad, la precisión y el minimalismo de Black Swords.",
  cover: "rojo", editorial: ["hueso", "gris"],
  designs: [{
    id: "kuro-flame", name: "Kuro Flame", type: "Tank Top", // Provisional name.
    description: "Tipografía japonesa sobre el pecho, llamas lineales en los costados y una estrella en la espalda. Una silueta negra de corte ajustado.",
    prints: [
      { key: "rojo", color: "Rojo sangre", swatch: "#861c25" },
      { key: "hueso", color: "Blanco hueso", swatch: "#e3d9c6" },
      { key: "gris", color: "Gris oscuro", swatch: "#555555" },
      { key: "rosa", color: "Palo rosa", swatch: "#bf628b" },
    ],
  }],
};

export const variants = dynasty.designs.flatMap(({prints, ...design}) =>
  prints.map(print => ({
    ...design, ...print, designId: design.id, id: design.id + "-" + print.key,
    collection: dynasty.name, path: "/products/" + design.id + "-" + print.key,
  }))
);
export const photo = (item, side, width = 1024) =>
  "/assets/kuro/" + item.key + "-" + side + "-" + width + ".webp";

export function normalizeKuro(data) {
  const discountsEnabled = data?.discountsEnabled === true;
  const products = variants.map(item => {
    const source = (Array.isArray(data?.products) && data.products.find(p => p?.id === item.id)) || {};
    const price = Number.isFinite(source.price) && source.price > 0 && Number.isSafeInteger(Math.round(source.price * 100))
      && Number(source.price.toFixed(2)) === source.price ? source.price : null;
    const stock = Number.isSafeInteger(source.stock) && source.stock >= 0 ? source.stock : null;
    const sizes = Array.isArray(source.sizes)
      ? [...new Set(source.sizes.filter(s => typeof s === "string").map(s => s.trim()).filter(Boolean))]
      : [];
    return { id: item.id, price, stock, sizes };
  });
  return { products, discountsEnabled };
}

export function kuroCatalog(data) {
  const config = normalizeKuro(data);
  return variants.map((item, i) => {
    const record = config.products[i];
    const complete = record.price !== null && record.stock !== null && record.sizes.length > 0;
    return { ...item, ...record, complete, available: complete && record.stock > 0,
      name: item.name + " / " + item.color, discountsEnabled: config.discountsEnabled };
  });
}

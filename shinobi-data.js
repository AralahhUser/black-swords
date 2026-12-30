export const chapter = "/collections/kuro-dynasty/shinobi-legacy";
export const money = cents => "S/ " + (cents / 100).toFixed(2);

export const fabrics = [
  { id: "lightweight", code: "LW", name: "Lightweight", label: "Tela delgada", cents: 9900,
    motto: "Built for movement.", description: "Una versión de menor peso para quienes prefieren una prenda más ligera." },
  { id: "heavyweight", code: "HW", name: "Heavyweight", label: "Tela gruesa", cents: 11900,
    motto: "Built for presence.", description: "Una versión de mayor grosor para quienes prefieren una prenda con más cuerpo." },
];

export const flames = [
  {
    id: "curse-flame", code: "CF", name: "Curse Flame", inspiration: "Sasuke",
    colors: "blanco, gris y morado oscuro", accent: "#8050B5", ambient: "#170E23",
    width: 1079, height: 1457, motto: "Embrace the darkness.",
    description: "Una expresión de poder silencioso. Tribales en gris y morado oscuro que recorren la silueta y construyen una identidad marcada por la transformación.",
  },
  {
    id: "crimson-flame", code: "CRF", name: "Crimson Flame", inspiration: "Itachi",
    colors: "blanco, negro y rojo sangre", accent: "#A51D32", ambient: "#200B10",
    width: 1089, height: 1445, motto: "Sacrifice defines strength.",
    description: "Una identidad construida entre oscuridad y determinación. Tribales negros y llamas carmesí que representan el poder de aquello que permanece en silencio.",
  },
  {
    id: "chaos-flame", code: "CHF", name: "Chaos Flame", inspiration: "Pain",
    colors: "blanco, negro y naranja", accent: "#ED6A1C", ambient: "#21140B",
    width: 1007, height: 1562, motto: "Power is born through pain.",
    description: "Una interpretación del poder nacido del caos. Contrastes negros y llamas naranjas que construyen una presencia intensa y desafiante.",
  },
  {
    id: "rose-flame", code: "RF", name: "Rose Flame", inspiration: "Sakura",
    colors: "blanco, beige dorado y rosa", accent: "#C96C90", ambient: "#25151D",
    width: 1128, height: 1394, motto: "Strength beneath beauty.",
    description: "La unión entre delicadeza y carácter. Tribales en tonos beige dorado y rosa que reinterpretan la fuerza mediante una estética elegante y agresiva.",
  },
];

export const productPath = flame => "/products/" + flame.id;
export const photoPath = (flame, side = "front", small = false) =>
  `/assets/kuro/shinobi/${flame.id}-${side}${small ? "-512" : ""}.webp`;
export const imageAlt = (flame, side) =>
  `${flame.name}, tank tribal en ${flame.colors}, ${side === "front" ? "frente" : "espalda"}`;
export const skuFor = (flame, fabric) => `BS-KD-SL-${flame.code}-${fabric.code}`;
export const items = flames.flatMap(flame => fabrics.map(fabric => ({
  sku: skuFor(flame, fabric), flame, fabric,
})));

export function normalizeShinobi(source) {
  const stock = {};
  for (const {sku} of items) {
    const value = source?.stock?.[sku];
    stock[sku] = Number.isSafeInteger(value) && value >= 0 ? value : null;
  }
  return { stock, discountsEnabled: source?.discountsEnabled === true };
}

export function cartLines(cart, stock) {
  return items.filter(({sku}) => Object.hasOwn(cart, sku)).map(item => {
    const {sku, fabric} = item;
    const quantity = cart[sku];
    return { ...item, quantity, subtotal: quantity * fabric.cents,
      available: Number.isSafeInteger(quantity) && quantity > 0 && quantity <= (stock[sku] ?? 0) };
  });
}

export function setQuantity(cart, sku, quantity, stock) {
  if (!items.some(item => item.sku === sku) || !Number.isSafeInteger(quantity) || quantity < 0) return false;
  if (quantity === 0) delete cart[sku];
  else if (quantity > (stock[sku] ?? 0)) return false;
  else cart[sku] = quantity;
  return true;
}

// Both browser and server recalculate from SKU and quantity, never from submitted totals.
export function quote(cart, config, inputCode = "") {
  if (!cart || typeof cart !== "object" || Array.isArray(cart)) return null;
  const { stock, discountsEnabled } = normalizeShinobi(config.shinobi);
  const lines = cartLines(cart, stock);
  if (!lines.length || lines.length !== Object.keys(cart).length || lines.some(line => !line.available)) return null;
  const subtotal = lines.reduce((sum, line) => sum + line.subtotal, 0);
  if (!Number.isSafeInteger(subtotal)) return null;
  const code = String(inputCode).trim().toLowerCase();
  const discount = discountsEnabled && code && config.discounts?.find(d => d.active && d.code.toLowerCase() === code);
  const total = Math.round(subtotal * (100 - (discount ? discount.rate : 0)) / 100);
  const summary = lines.map(({sku, flame, fabric, quantity, subtotal}) =>
    [flame.name + " · " + sku, fabric.name + " / " + fabric.label + " · Talla única",
      `Cantidad: ${quantity} × ${money(fabric.cents)} = ${money(subtotal)}`].join("\n")
  ).join("\n\n");
  return { subtotal, total, code: discount ? code : "", summary };
}

export function orderText(order) {
  return ["BLACK SWORDS / PEDIDO · SHINOBI LEGACY", order.summary,
    "Subtotal de productos: " + money(order.subtotal),
    ...(order.code ? ["Código de descuento: " + order.code] : []),
    "Total de prendas: " + money(order.total)].join("\n\n");
}

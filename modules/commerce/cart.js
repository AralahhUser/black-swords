import { items } from "../../shinobi-data.js";

const shinobiKeys = new Set(items.map(i=>i.sku));
const integer = value => Number.isSafeInteger(value) && value > 0;

// Keep legacy input recoverable: the caller persists v2 before retiring v1.
export function migrateShinobi(legacy, current = { version:2, lines:[], migratedShinobi:false }) {
  const result = { ...current, lines:current.lines.map(line=>({...line})) };
  const issues = [];
  if (result.migratedShinobi) return {cart:result,issues};
  if (!legacy || typeof legacy !== "object" || Array.isArray(legacy)) {
    return {cart:result,issues:legacy == null ? [] : [{reason:"invalid-legacy-cart"}]};
  }
  for (const [sku,quantity] of Object.entries(legacy)) {
    if (!shinobiKeys.has(sku) || !integer(quantity)) {
      issues.push({variantId:sku,reason:"invalid-legacy-line"});
      continue;
    }
    const existing = result.lines.find(line=>line.variantId===sku);
    if (!existing) result.lines.push({variantId:sku,quantity});
    else if (existing.quantity!==quantity) {
      issues.push({variantId:sku,reason:"quantity-conflict",legacy:quantity,stored:existing.quantity});
      existing.quantity = Math.max(existing.quantity,quantity);
    }
  }
  result.migratedShinobi = true;
  return {cart:result,issues};
}

export function quoteLines(input) {
  if (!Array.isArray(input) || !input.length || input.length > 30) return null;
  const seen = new Set();
  for (const line of input) {
    if (!line || typeof line !== "object" || Array.isArray(line) ||
      Object.keys(line).length !== 2 || !Object.hasOwn(line,"variantId") || !Object.hasOwn(line,"quantity") ||
      typeof line.variantId !== "string" || line.variantId.length > 64 ||
      !integer(line.quantity) || seen.has(line.variantId)) return null;
    seen.add(line.variantId);
  }
  return input;
}

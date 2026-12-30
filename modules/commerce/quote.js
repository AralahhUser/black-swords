import { catalogSnapshot, demandByInventory } from "../catalog/index.js";
import { quoteLines } from "./cart.js";

const fail = (status, reason, pools = []) => ({ok:false,status,reason,pools});

export function quoteOrder(payload, config) {
  if (!payload || typeof payload!=="object" || Array.isArray(payload) ||
      Object.keys(payload).some(key=>!["lines","code"].includes(key)) ||
      (payload.code !== undefined && (typeof payload.code !== "string" || payload.code.length > 64))) {
    return fail(400,"invalid-input");
  }
  const lines = quoteLines(payload.lines);
  if (!lines) return fail(400,"invalid-lines");
  const snapshot = catalogSnapshot({phase:"ready",config});
  if (snapshot.phase==="error") return fail(503,"catalog-unavailable");
  const lookup = new Map(snapshot.products.flatMap(product=>product.variants.map(variant=>
    [variant.variantId,{variant,product}])));
  if (lines.some(line=>!lookup.has(line.variantId))) return fail(409,"variant-unavailable");
  let demand;
  try {
    demand = demandByInventory(snapshot,lines);
  } catch {
    return fail(400,"invalid-quantity");
  }
  const invalid = Object.entries(demand).flatMap(([key,quantity])=>{
    const {state,stock} = snapshot.inventory[key];
    return state==="available" && stock>=quantity ? [] : [{key,state,stock,requested:quantity}];
  });
  if (invalid.length) return fail(409,"inventory-unavailable",invalid);

  const priced = lines.map(line=>{
    const {variant,product} = lookup.get(line.variantId);
    return {
      variantId:line.variantId, productId:product.productId, name:product.name,
      inventoryKey:variant.inventoryKey, attributes:variant.attributes, sku:variant.sku,
      unitPriceCents:variant.priceCents, quantity:line.quantity,
      subtotalCents:variant.priceCents*line.quantity, eligible:variant.discountsEligible,
    };
  });
  const subtotalCents = priced.reduce((sum,line)=>sum+line.subtotalCents,0);
  if (!Number.isSafeInteger(subtotalCents)) return fail(400,"invalid-total");
  const code = (payload.code || "").trim().toLowerCase();
  const discount = code && config.discounts?.find(d=>d.active && d.code.toLowerCase()===code);
  const eligibleCents = priced.filter(line=>line.eligible).reduce((total,line)=>total+line.subtotalCents,0);
  const rate = discount && Number.isFinite(discount.rate) && discount.rate>=0 && discount.rate<=100
    && eligibleCents ? discount.rate : 0;
  const discountCents = Math.round(eligibleCents*(rate/100));
  return {ok:true,currency:"PEN",lines:priced,subtotalCents,eligibleCents,
    discount:{code:rate ? code : "",rate,amountCents:discountCents,applied:rate>0},
    merchandiseTotalCents:subtotalCents-discountCents,shipping:{status:"pending-quote"}};
}

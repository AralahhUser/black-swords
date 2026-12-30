import { dynasty, variants as kuro, photo } from "../../kuro-data.js";
import { flames, fabrics, skuFor, photoPath, imageAlt, productPath } from "../../shinobi-data.js";
import { legacyDesigns, legacyPriceCents, legacySizes } from "./legacy.js";
import { legacyProductHref } from "../routes.js";

export const formatPrice = new Intl.NumberFormat("es-PE", {
  style:"currency", currency:"PEN", currencyDisplay:"symbol",
});

const sides = ["front", "back"];
const image = (side,src,width,height,alt,small) => ({
  side,src,width,height,alt,
  ...(small ? {srcset:`${small} 512w, ${src} ${width}w`} : {}),
});

export function catalogSnapshot({ phase = "loading", config } = {}) {
  if (!["loading", "ready", "error"].includes(phase)) throw new TypeError("Invalid catalog phase");
  const issues = [];
  if (phase === "ready" && (!config || typeof config !== "object" || Array.isArray(config))) {
    return catalogSnapshot({phase:"error"});
  }
  const published = phase === "ready" ? config : {};
  const inventory = {};
  const index = (entries, keys) => {
    const records = new Map();
    for (const record of Array.isArray(entries) ? entries : []) {
      if (!keys.includes(record?.id) || records.has(record.id)) {
        issues.push({key:record?.id,reason:"unexpected-or-duplicate-id"});
        // An ambiguous inventory key must not become available.
        if (records.has(record?.id)) records.set(record.id,{ stock:NaN });
      } else records.set(record.id,record);
    }
    return records;
  };
  const pool = (key, stock) => {
    if (phase !== "ready") return inventory[key] = {stock:null, state:phase};
    if (stock === null) return inventory[key] = {stock:null, state:"unconfigured"};
    if (!Number.isSafeInteger(stock) || stock < 0) {
      issues.push({key,reason:"unknown-or-invalid-stock"});
      return inventory[key] = {stock:null, state:"unavailable"};
    }
    return inventory[key] = {stock, state:stock ? "available" : "sold-out"};
  };
  const price = (key, actual, expected) => {
    if (actual !== undefined && actual !== expected/100) issues.push({key,reason:"price-conflict"});
    return expected;
  };
  const variant = (productId, id, inventoryKey, attributes, priceCents, discountsEligible, sku) => ({
    productId, variantId:id, inventoryKey, attributes, priceCents, discountsEligible,
    ...(sku ? {sku} : {}), stockState:inventory[inventoryKey].state,
  });
  const family = id => legacyDesigns.filter(p=>p.collectionId===id).map(p=>p.id);
  const current = index(published.products,family("spider-man"));
  const legacy = index(published.legacyProducts,family("dragon-ball-z"));
  const originals = index(published.kuro?.products,kuro.map(p=>p.id));
  const themeFromTitle = /kuro dynasty|shinobi legacy|dragon ball z/i;
  if (themeFromTitle.test(published.releaseTitle || "")) {
    issues.push({key:"releaseTitle",reason:"spider-campaign-title-conflict"});
  }

  const products = legacyDesigns.map(p=>{
    const spider = p.collectionId === "spider-man";
    const source = (spider ? current : legacy).get(p.id);
    const name = typeof source?.name === "string" && source.name.trim() || p.name;
    pool(p.id,source?.stock);
    const cents = price(p.id,source?.price,legacyPriceCents);
    const eligible = phase === "ready" && (spider ?
      published.legacyDiscountsEnabled === undefined || published.discountsEnabled !== false
      : published.legacyDiscountsEnabled !== false);
    return {
      productId:p.id, slug:p.id, collectionId:p.collectionId, type:p.type, name,
      href:legacyProductHref(p), options:[{id:"size", values:[...legacySizes]}],
      images:p.images.map(({side,src,width,height,view})=>image(side,src,width,height,name+", "+view)),
      variants:legacySizes.map(size=>variant(p.id,p.id+":"+size,p.id,{size},cents,eligible)),
    };
  });
  for (const p of kuro) {
    const source = originals.get(p.id);
    pool(p.id,source?.stock);
    products.push({
      productId:p.id, slug:p.id, collectionId:dynasty.id, name:p.name, type:p.type,
      description:p.description, href:p.path, options:[],
      images:sides.map(side=>image(side,photo(p,side),1024,1536,
        p.name+", "+p.color+", "+(side==="front"?"frente":"espalda"),photo(p,side,512))),
      variants:[variant(p.id,p.id,p.id,{print:p.color},price(p.id,source?.price,Math.round(dynasty.price*100)),
        published.kuro?.discountsEnabled === true)],
    });
  }
  for (const p of flames) {
    for (const f of fabrics) {
      const sku = skuFor(p,f);
      pool(sku,published.shinobi?.stock?.[sku]);
    }
    products.push({
      productId:p.id, slug:p.id, collectionId:"shinobi-legacy", name:p.name, type:"Tribal Tank",
      description:p.description, href:productPath(p), options:[{id:"fabric",values:fabrics.map(f=>f.id)}],
      images:sides.map(side=>image(side,photoPath(p,side),p.width,p.height,imageAlt(p,side),photoPath(p,side,true))),
      variants:fabrics.map(f=>{
        const sku = skuFor(p,f);
        return variant(p.id,sku,sku,{size:"Única",fabric:f.id},f.cents,
          published.shinobi?.discountsEnabled === true,sku);
      }),
    });
  }
  return {phase, products, inventory, issues};
}

// Preparation for Phase 03: group variant demand by the original inventory pool.
export function demandByInventory(snapshot, lines) {
  const variants = new Map(snapshot.products.flatMap(p=>p.variants.map(v=>[v.variantId,v])));
  const totals = {};
  for (const {variantId, quantity} of lines) {
    const variant = variants.get(variantId);
    if (!variant || !Number.isSafeInteger(quantity) || quantity <= 0) throw new RangeError("Invalid demand");
    const key = variant.inventoryKey;
    const total = (totals[key] || 0) + quantity;
    if (!Number.isSafeInteger(total)) throw new RangeError("Invalid total demand");
    totals[key] = total;
  }
  return totals;
}

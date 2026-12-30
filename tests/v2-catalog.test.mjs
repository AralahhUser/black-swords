import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { normalizeConfig, defaultConfig } from "../api/_lib/config.js";
import { fixtureConfig } from "../scripts/catalog-fixtures.mjs";
import { catalogSnapshot, demandByInventory } from "../modules/catalog/index.js";
import { collections } from "../modules/collections/registry.js";
import { productCard, cardPrice, cardStock } from "../modules/ui/product-card.js";

const legacy = ["spider-og","venom-og","venom-spider-man","black-suit","trunkz","gohan","broly"];
const kuro = ["kuro-flame-rojo","kuro-flame-hueso","kuro-flame-gris","kuro-flame-rosa"];
const flames = ["curse-flame","crimson-flame","chaos-flame","rose-flame"];
const skus = ["CF","CRF","CHF","RF"].flatMap(key=>["LW","HW"].map(weight=>"BS-KD-SL-"+key+"-"+weight));
const byId = (snapshot,id) => snapshot.products.find(p=>p.productId===id);

test("V2 keeps all IDs, four families, nineteen pools, eight SKUs and fixed prices",()=>{
  const snapshot = catalogSnapshot({phase:"ready",config:normalizeConfig(defaultConfig)});
  assert.deepEqual(snapshot.products.map(p=>p.productId),[...legacy,...kuro,...flames]);
  assert.deepEqual(new Set(snapshot.products.map(p=>p.collectionId)),new Set(collections.map(c=>c.id)));
  assert.deepEqual(Object.keys(snapshot.inventory),[...legacy,...kuro,...skus]);
  const variants = snapshot.products.flatMap(p=>p.variants);
  assert.equal(new Set(variants.map(v=>v.variantId)).size,variants.length);
  assert.deepEqual(variants.filter(v=>v.sku).map(v=>v.sku),skus);
  for (const p of snapshot.products) {
    assert.deepEqual(p.variants.map(v=>v.priceCents),legacy.includes(p.productId) ? [12900,12900]
      : kuro.includes(p.productId) ? [8990] : [9900,11900]);
    assert.deepEqual(p.images.map(i=>i.side),["front","back"]);
    for (const i of p.images) {
      assert.ok(existsSync(new URL(".."+i.src,import.meta.url)),i.src);
      if (i.srcset) for (const url of i.srcset.split(", ").map(s=>s.split(" ")[0])) {
        assert.ok(existsSync(new URL(".."+url,import.meta.url)),url);
      }
    }
  }
});

test("An editable name preserves slug and inventory; invalid inputs are not installed",()=>{
  const config = fixtureConfig();
  Object.assign(config.products[0],{name:"  Spider de prueba <tag>  ",price:1});
  config.releaseTitle = "Black Swords × Kuro Dynasty";
  config.products.push({id:"unknown",stock:50});
  const copy = structuredClone(config);
  const snapshot = catalogSnapshot({phase:"ready",config});
  const product = byId(snapshot,"spider-og");
  assert.equal(product.slug,"spider-og");
  assert.equal(product.name,"Spider de prueba <tag>");
  assert.equal(product.variants[0].priceCents,12900);
  assert.equal(product.variants[0].inventoryKey,product.productId);
  assert.match(productCard(product),/&lt;tag&gt;/);
  assert.deepEqual(config,copy);
  assert.deepEqual(snapshot.issues.map(i=>i.reason).sort(),
    ["price-conflict","spider-campaign-title-conflict","unexpected-or-duplicate-id"]);
});

test("Shared legacy sizes aggregate against one pool; no total is a reserve",()=>{
  const snapshot = catalogSnapshot({phase:"ready",config:fixtureConfig()});
  const p = byId(snapshot,"spider-og");
  assert.deepEqual(p.options,[{id:"size",values:["F","+Z"]}]);
  assert.equal(snapshot.inventory[p.productId].stock,7);
  const totals = demandByInventory(snapshot,p.variants.map((v,i)=>({variantId:v.variantId,quantity:i+3})));
  assert.deepEqual(totals,{"spider-og":7});
  assert.throws(()=>demandByInventory(snapshot,[{variantId:"unknown",quantity:1}]),RangeError);
  assert.throws(()=>demandByInventory(snapshot,[{variantId:p.variants[0].variantId,quantity:0}]),RangeError);
});

test("Stock states distinguish transport, null, zero, invalid and positive values",()=>{
  const config = fixtureConfig();
  config.shinobi.stock["BS-KD-SL-RF-HW"] = 1.5;
  const ready = catalogSnapshot({phase:"ready",config});
  assert.equal(catalogSnapshot({phase:"ready"}).phase,"error");
  assert.equal(cardStock(byId(catalogSnapshot(),"spider-og")).state,"loading");
  assert.equal(cardStock(byId(catalogSnapshot({phase:"error",config}),"spider-og")).state,"error");
  assert.deepEqual(ready.inventory["BS-KD-SL-RF-LW"],{stock:null,state:"unconfigured"});
  assert.deepEqual(ready.inventory["BS-KD-SL-RF-HW"],{stock:null,state:"unavailable"});
  assert.deepEqual(ready.inventory["BS-KD-SL-CHF-LW"],{stock:0,state:"sold-out"});
  assert.deepEqual(ready.inventory["BS-KD-SL-CF-LW"],{stock:4,state:"available"});
  assert.equal(cardStock(byId(ready,"chaos-flame")).state,"sold-out");
  assert.match(cardPrice(byId(ready,"curse-flame")),/^Desde .*99\.00/);
  assert.match(cardPrice(byId(ready,"crimson-flame")),/119\.00/);
  assert.doesNotMatch(cardPrice(byId(ready,"crimson-flame")),/Desde|99\.00/);
});

test("Per-family discount opt-in maps flags without changing existing configuration",()=>{
  const config = fixtureConfig();
  config.discountsEnabled = false;
  config.kuro.discountsEnabled = true;
  const snapshot = catalogSnapshot({phase:"ready",config});
  const eligible = id=>byId(snapshot,id).variants[0].discountsEligible;
  assert.equal(eligible("spider-og"),false);
  assert.equal(eligible("trunkz"),true);
  assert.equal(eligible("kuro-flame-rojo"),true);
  assert.equal(eligible("curse-flame"),false);
});

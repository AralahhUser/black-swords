import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeConfig, defaultConfig } from "../api/_lib/config.js";
import { kuroCatalog, variants, normalizeKuro } from "../kuro-data.js";

const fixture = { id: variants[0].id, sizes: ["TEST"], stock: 2, price: 1.25 };
const catalog = data => kuroCatalog({products:[data]});

test("No new SKU is available until all commercial fields are published", () => {
  assert.ok(kuroCatalog().every(p => !p.available && !p.complete));
  for (const value of [{stock: -1},{stock:null},{stock:1.1},{price:null},{price:0},{price:1.111},{sizes:[" "]},{sizes:null}]) {
    assert.equal(catalog({...fixture,...value})[0].complete, false);
  }
  const sold = catalog({...fixture,stock:0})[0];
  assert.ok(sold.complete && !sold.available);
});

test("Kuro records are normalized by ID, not position, and discounts are opt-in", () => {
  const data = normalizeKuro({products:[{id:"invalid"}, fixture]});
  assert.deepEqual(data.products[0],fixture);
  assert.equal(data.discountsEnabled,false);
  assert.deepEqual(kuroCatalog(data).filter(p=>p.available).map(p=>p.id),[fixture.id]);
  assert.equal(new Set(variants.map(v=>v.id)).size,variants.length);
});

test("Existing configuration is unchanged by adding a Kuro record", () => {
  const old = structuredClone(defaultConfig);
  old.products[1].stock = 0;
  old.legacyProducts[0].stock = 7;
  const before = normalizeConfig(old);
  const after = normalizeConfig({...old,kuro:{products:[fixture],discountsEnabled:true}});
  const {kuro,...rest} = after;
  assert.deepEqual(rest, (({kuro,...data})=>data)(before));
  assert.deepEqual(kuro.products[0],fixture);
  assert.equal(kuro.discountsEnabled,true);
  assert.equal(rest.products.length + rest.legacyProducts.length,7);
});

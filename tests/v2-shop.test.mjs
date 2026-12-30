import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogSnapshot } from "../modules/catalog/index.js";
import { filterProducts, filtersFrom } from "../modules/catalog/filter.js";
import { collections } from "../modules/collections/registry.js";
import { fixtureConfig } from "../scripts/catalog-fixtures.mjs";

const snapshot = catalogSnapshot({phase:"ready",config:fixtureConfig()});
const find = query => filterProducts(snapshot.products,filtersFrom(new URLSearchParams(query)),collections)
  .map(p=>p.productId);

test("Shop searches across labels and slugs with case and accent tolerance",()=>{
  assert.deepEqual(find("q=BlÁck%20SÜit"),["black-suit"]);
  assert.deepEqual(find("q=bone%20inferno"),["kuro-flame-hueso"]);
  assert.equal(find("q=dragon%20ball%20z").length,3);
  assert.equal(find("").length,15);
});
test("Stock, size and fabric filters match the same variant",()=>{
  assert.deepEqual(find("fabric=heavyweight&stock=available"),["curse-flame","crimson-flame"]);
  assert.deepEqual(find("fabric=lightweight&stock=available"),["curse-flame"]);
  assert.deepEqual(find("size=%2BZ&collection=dragon-ball-z"),["trunkz","gohan","broly"]);
  assert.equal(find("size=F&fabric=heavyweight").length,0);
});
test("Shop sorts by price or name without mutating data",()=>{
  assert.equal(find("sort=price-asc")[0],"kuro-flame-rojo");
  assert.equal(find("sort=price-desc")[0],"spider-og");
  assert.equal(find("sort=name")[0],"black-suit");
  assert.equal(snapshot.products[0].productId,"spider-og");
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtureConfig } from "../scripts/catalog-fixtures.mjs";
import { items } from "../shinobi-data.js";
import { migrateShinobi } from "../modules/commerce/cart.js";
import { quoteOrder } from "../modules/commerce/quote.js";

const line = (variantId,quantity=1) => ({variantId,quantity});

test("Read-only quote combines three drops and keeps shipping separate",()=>{
  const config = fixtureConfig();
  const result = quoteOrder({lines:[line("BS-KD-SL-CRF-HW"),line("kuro-flame-rojo"),line("spider-og:F")]},config);
  assert.equal(result.subtotalCents,33790);
  assert.equal(result.merchandiseTotalCents,33790);
  assert.equal(result.shipping.status,"pending-quote");
  assert.deepEqual(result.lines.map(x=>x.unitPriceCents),[11900,8990,12900]);
});

test("A coupon applies only to eligible collections, round once in cents",()=>{
  const config = fixtureConfig();
  config.kuro.discountsEnabled = true;
  const request = {lines:[line("BS-KD-SL-CRF-HW"),line("kuro-flame-rojo"),line("spider-og:F")],code:" caLITOS "};
  const result = quoteOrder(request,config);
  assert.equal(result.eligibleCents,21890);
  assert.equal(result.discount.amountCents,2627);
  assert.equal(result.merchandiseTotalCents,31163);
  config.discounts.find(d=>d.code==="Calitos").active = false;
  assert.equal(quoteOrder(request,config).merchandiseTotalCents,33790);
  assert.equal(quoteOrder({...request,code:"unknown"},config).discount.applied,false);
});

test("The two legacy sizes share stock; null blocks a quote without creating units",()=>{
  const config = fixtureConfig();
  const result = quoteOrder({lines:[line("spider-og:F",4),line("spider-og:+Z",4)]},config);
  assert.equal(result.status,409);
  assert.deepEqual(result.pools,[{key:"spider-og",state:"available",stock:7,requested:8}]);
  assert.equal(quoteOrder({lines:[line("venom-spider-man:F")]},config).pools[0].state,"unconfigured");
  assert.equal(quoteOrder({lines:[line("venom-og:F")]},config).pools[0].state,"sold-out");
  assert.equal(quoteOrder({lines:[line("BS-KD-SL-CRF-HW",2)]},config).merchandiseTotalCents,23800);
  config.shinobi.stock["BS-KD-SL-CRF-HW"] = 1;
  assert.equal(quoteOrder({lines:[line("BS-KD-SL-CRF-HW",2)]},config).status,409);
});

test("Same design, distinct fabrics, eight SKU with known stock and precise totals",()=>{
  const config = fixtureConfig();
  for (const i of items) config.shinobi.stock[i.sku]=2;
  const both = [line("BS-KD-SL-CF-LW"),line("BS-KD-SL-CF-HW")];
  assert.equal(quoteOrder({lines:both},config).merchandiseTotalCents,21800);
  assert.equal(quoteOrder({lines:items.map(i=>line(i.sku))},config).merchandiseTotalCents,87200);
});

test("Refuses manipulated amounts, bad quantities, duplicates and unknown options",()=>{
  const valid = line("spider-og:F");
  const config = fixtureConfig();
  for (const request of [
    {lines:[]}, {lines:[valid,valid]}, {lines:[line("spider-og:F",0)]}, {lines:[line("spider-og:F",1.2)]},
    {lines:[{...valid,price:1}]}, {lines:[valid],total:1}, {lines:[valid],code:10},
  ]) assert.equal(quoteOrder(request,config).status,400);
  assert.equal(quoteOrder({lines:[line("spider-og:XL")]},config).status,409);
  assert.equal(quoteOrder({lines:[valid]},null).status,503);
});

test("Shinobi migration keeps variants independent, records overlap and is idempotent",()=>{
  const legacy = {"BS-KD-SL-CF-LW":1,"BS-KD-SL-CF-HW":2,"BS-KD-SL-CRF-LW":"3"};
  const current = {version:2,lines:[line("BS-KD-SL-CF-LW",2),line("kuro-flame-rojo")]};
  const {cart,issues} = migrateShinobi(legacy,current);
  assert.deepEqual(cart.lines,[line("BS-KD-SL-CF-LW",2),line("kuro-flame-rojo"),line("BS-KD-SL-CF-HW",2)]);
  assert.deepEqual(issues.map(x=>x.reason),["quantity-conflict","invalid-legacy-line"]);
  const repeated = migrateShinobi(legacy,cart);
  assert.deepEqual(repeated.cart,cart);
  assert.equal(repeated.issues.length,0);
  assert.deepEqual(current.lines,[line("BS-KD-SL-CF-LW",2),line("kuro-flame-rojo")]);
});

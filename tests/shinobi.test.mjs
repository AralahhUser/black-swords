import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { normalizeConfig, defaultConfig } from "../api/_lib/config.js";
import { items, flames, fabrics, photoPath, setQuantity, quote, cartLines, orderText } from "../shinobi-data.js";

const skus = items.map(i=>i.sku);
const counts = ids => Object.fromEntries(ids.map(id=>[id,1]));
const stock = Object.fromEntries(skus.map(id=>[id,3]));
const config = normalizeConfig({...defaultConfig,shinobi:{stock}});
const [lw,hw] = skus;

test("Four designs, eight SKUs and two files per side", () => {
  assert.equal(flames.length,4);
  assert.deepEqual(fabrics.map(v=>v.cents),[9900,11900]);
  assert.deepEqual(skus,["CF","CRF","CHF","RF"].flatMap(c=>["LW","HW"].map(v=>"BS-KD-SL-"+c+"-"+v)));
  for (const f of flames) for (const side of ["front","back"]) for (const small of [true,false]) {
    assert.ok(existsSync(new URL(".."+photoPath(f,side,small), import.meta.url)));
  }
});

for (const [name,ids,cents] of [
  ["Curse Lightweight",[lw],9900],["Curse Heavyweight",[hw],11900],
  ["Both textiles",[lw,hw],21800],["All Lightweight",skus.filter(s=>s.endsWith("-LW")),39600],
  ["All Heavyweight",skus.filter(s=>s.endsWith("-HW")),47600],["Complete chapter",skus,87200],
]) test(name,()=>{
  const order = quote(counts(ids),config);
  assert.equal(order.subtotal,cents);
  assert.equal(order.total,cents);
  assert.equal(cartLines(counts(ids),stock).length,ids.length);
  for (const sku of ids) assert.ok(orderText(order).includes(sku));
});

test("Pending, invalid and sold-out stock only block their own SKU",()=>{
  for (const value of [null,0,undefined,-1,0.4,"4"]) {
    const cfg = normalizeConfig({...config,shinobi:{stock:{...stock,[lw]:value}}});
    assert.equal(quote({[lw]:1},cfg),null);
    assert.equal(quote({[hw]:1},cfg).total,11900);
  }
  assert.equal(quote({[lw]:1},defaultConfig),null);
});

test("Restored cart is repriced and checked against current inventory",()=>{
  const cart = {};
  assert.ok(setQuantity(cart,lw,1,stock));
  assert.ok(setQuantity(cart,lw,2,stock));
  assert.ok(!setQuantity(cart,lw,4,stock));
  assert.equal(quote(JSON.parse(JSON.stringify(cart)),config).total,19800);
  assert.equal(quote(cart,{shinobi:{stock:{[lw]:1}}}),null);
  assert.ok(setQuantity(cart,lw,0,stock));
  assert.deepEqual(cart,{});
  for (const bad of [cart,[],null,{unknown:1},{[lw]:1,total:1},{[lw]:1.5},{[lw]:-1},{[lw]:4},{[lw]:"1"}]) {
    assert.equal(quote(bad,config),null);
  }
});

test("Discounts require opt-in; older drops retain configuration",()=>{
  const discounts = [{code:"Example",rate:10,active:true}];
  assert.equal(quote({[lw]:1},{...config,discounts},"example").total,9900);
  assert.equal(quote({[lw]:1},{shinobi:{stock,discountsEnabled:true},discounts},"EXAMPLE").total,8910);
  const {shinobi,...before} = normalizeConfig(defaultConfig);
  const {shinobi:current,...after} = config;
  assert.deepEqual(after,before);
  assert.deepEqual(current.stock,stock);
});

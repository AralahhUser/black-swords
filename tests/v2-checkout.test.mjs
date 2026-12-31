import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable, Writable } from "node:stream";
import { once } from "node:events";
import { fixtureConfig } from "../scripts/catalog-fixtures.mjs";
import { createOrderQuote } from "../api/_lib/order-quote.js";
import { createAdminConfig } from "../api/_lib/admin-config.js";
import { previewConfig } from "../api/_lib/preview.js";
import { publicStore } from "../api/_lib/public-store.js";
import { normalizeConfig } from "../api/_lib/config.js";
import { requestLimit } from "../api/_lib/request-policy.js";
import { createCartSession, storageKey, legacyKey } from "../modules/commerce/session.js";
import { deliveryDetails, deliveryOptions, inquiryLink, orderLink, pickup } from "../modules/commerce/order-message.js";

async function call(handler, method, body, headers={}) {
  const req = Readable.from(body === undefined ? [] : [JSON.stringify(body)]);
  Object.assign(req,{method,headers});
  let result = "";
  const res = new Writable({write(chunk,_encoding,done){result+=chunk;done();}});
  const responseHeaders={};
  res.setHeader=(key,value)=>{responseHeaders[key]=value;};
  const finished=once(res,"finish");
  await handler(req,res);
  await finished;
  return {status:res.statusCode, body:JSON.parse(result),headers:responseHeaders};
}

test("Order HTTP contract validates again after stock changes, without writes",async()=>{
  const data=fixtureConfig(), handler=createOrderQuote(async()=>data);
  const lines=[{variantId:"spider-og:F",quantity:1}];
  const q=await call(handler,"POST",{lines});
  assert.equal(q.status,200);
  assert.equal(q.body.merchandiseTotalCents,12900);
  assert.equal(q.body.contact,null);
  assert.equal(q.headers["Cache-Control"],"no-store");
  assert.equal((await call(handler,"GET")).status,405);
  data.products[0].stock=null;
  assert.equal((await call(handler,"POST",{lines})).status,409);
  data.products[0].stock=7;
  const down=createOrderQuote(async()=>{throw Error("offline");});
  assert.equal((await call(down,"POST",{lines})).status,503);
  assert.equal((await call(handler,"POST",{lines,priceCents:1})).status,400);
  assert.equal((await call(handler,"POST",{lines,code:"x".repeat(8250)})).status,413);
});

test("Stock inquiry is not an order; delivery rules preserve shipping privacy",async()=>{
  const config=previewConfig();
  const inquiry=new URL(inquiryLink(config.whatsappNumber,"Venom OG"));
  assert.equal(inquiry.hostname,"wa.me");
  assert.equal(inquiry.searchParams.get("text"),"Hola, Black Swords. ¿Podrían confirmarme la disponibilidad de Venom OG?");
  assert.equal(inquiryLink("abc","Venom"),null);
  const quote=(await call(createOrderQuote(async()=>config,{preview:true}),"POST",
    {lines:[{variantId:"spider-og:+Z",quantity:1}]})).body;
  for(const delivery of deliveryOptions.slice(1)){
    assert.equal(deliveryDetails(delivery,"   "),null);
    assert.equal(deliveryDetails(delivery,"a".repeat(241)),null);
    const details=deliveryDetails(delivery,"Zona  de  prueba");
    const msg=new URL(orderLink(quote,details)).searchParams.get("text");
    assert.match(msg,/Zona de prueba/);
    assert.ok(msg.includes(config.deliveryNote));
  }
  const message=new URL(orderLink(quote,deliveryDetails(pickup,"No debe incluirse"))).searchParams.get("text");
  assert.doesNotMatch(message,/No debe incluirse|Dirección|Envío por cotizar/);
  assert.match(message,/Talla \+Z/);
  assert.doesNotMatch(message,/Pago confirmado|Pedido recibido/);
});

test("The public catalog does not expose private codes or unconfirmed contact",()=>{
  const config=fixtureConfig();
  const number="51900000000";
  config.whatsappNumber=number;
  const data=publicStore(config);
  assert.equal(data.activeRelease.id,"shinobi-legacy");
  assert.equal(data.whatsappNumber,null);
  assert.equal(data.contactState,"unconfigured");
  assert.equal(Object.hasOwn(data,"discounts"),false);
  assert.equal(publicStore({...config,whatsappConfirmed:true}).whatsappNumber,number);
  assert.equal(publicStore(previewConfig()).whatsappNumber,null);
  assert.equal(publicStore(previewConfig(),{preview:true}).contactState,"preview");
  assert.equal(normalizeConfig({whatsappNumber:number},number).whatsappConfirmed,true);
  assert.equal(normalizeConfig({whatsappNumber:number,whatsappConfirmed:false},number).whatsappConfirmed,false);
  assert.equal(normalizeConfig({whatsappNumber:number},"51900000001").whatsappConfirmed,false);
});

test("Quote throttling returns an actionable retry without reading inventory", async()=>{
  let reads=0, time=0;
  const handler=createOrderQuote(async()=>{reads++;return fixtureConfig();},
    {limit:requestLimit(1,30_000,()=>time)});
  const lines=[{variantId:"spider-og:F",quantity:1}];
  assert.equal((await call(handler,"POST",{lines})).status,200);
  const limited=await call(handler,"POST",{lines});
  assert.equal(limited.status,429);
  assert.equal(limited.headers["Retry-After"],"30");
  assert.equal(reads,1);
  time=30_000;
  assert.equal((await call(handler,"POST",{lines})).status,200);
});

function mockStorage() {
  const values=new Map();
  return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
}
test("Cart persists, reads the last tab state and keeps the legacy backup",()=>{
  const storage=mockStorage();
  const saved={"BS-KD-SL-CF-LW":2};
  storage.setItem(legacyKey,JSON.stringify(saved));
  const master=createCartSession([storage]);
  assert.deepEqual(master.lines,[{variantId:"BS-KD-SL-CF-LW",quantity:2}]);
  const secondary=createCartSession([storage]);
  master.set("spider-og:F",1);
  secondary.set("spider-og:+Z",2);
  master.reload();
  assert.equal(master.lines.length,3);
  master.set("BS-KD-SL-CF-LW",0);
  assert.equal(createCartSession([storage]).lines.length,2);
  assert.deepEqual(JSON.parse(storage.getItem(legacyKey)),saved);
  assert.equal(JSON.parse(storage.getItem(storageKey)).migratedShinobi,true);
});

test("Cart falls back to session memory and never overwrites unreadable storage",()=>{
  let writes=0;
  const noLocal={setItem(){throw Error("blocked");}};
  const fallback=mockStorage();
  const temp=createCartSession([noLocal,fallback]);
  assert.equal(temp.memoryOnly,false);
  assert.equal(temp.set("spider-og:F",2),true);
  assert.equal(temp.set("spider-og:F",3,()=>false),false);
  assert.deepEqual(createCartSession([fallback]).lines,[{variantId:"spider-og:F",quantity:2}]);
  const memory=createCartSession([noLocal]);
  assert.equal(memory.memoryOnly,true);
  assert.equal(memory.set("spider-og:F",1),true);
  const corrupt={setItem(key){if(key===storageKey) writes++;},removeItem(){},getItem(){return "invalid";}};
  const recovered=createCartSession([corrupt]);
  assert.equal(recovered.memoryOnly,true);
  assert.equal(recovered.set("kuro-flame-rojo",1),true);
  assert.equal(writes,0);
});

test("Auth gate is evaluated before draft I/O and authenticated drafts stay isolated",async()=>{
  let reads=0,writes=0;
  const store={published:fixtureConfig(),draft:null};
  const handler=createAdminConfig({
    requireAdmin:async req=>req.headers.testsession==="fixture-admin",
    getStoreConfig:async()=>{reads++;return structuredClone(store);},
    saveDraft:async config=>{writes++;store.draft=structuredClone(config);},
    publishConfig:async config=>{writes++;store.published=structuredClone(config);store.draft=null;},
  });
  assert.equal((await call(handler,"POST",{mode:"publish",config:{}})).status,401);
  assert.deepEqual([reads,writes],[0,0]);
  const allowed={testsession:"fixture-admin",host:"shop.example",origin:"https://shop.example"};
  const draft=structuredClone(store.published);
  draft.shinobi.stock["BS-KD-SL-CF-LW"]=40;
  assert.equal((await call(handler,"POST",{mode:"draft",config:draft},{...allowed,origin:"https://other.example"})).status,403);
  assert.equal((await call(handler,"POST",{mode:"publish",config:draft},allowed)).status,400);
  assert.equal((await call(handler,"POST",{mode:"draft",config:{...draft,deliveryNote:"a".repeat(66_000)}},allowed)).status,413);
  assert.equal((await call(handler,"POST",{mode:"draft",config:draft},allowed)).status,200);
  assert.equal((await call(handler,"GET",undefined,allowed)).body.shinobi.stock["BS-KD-SL-CF-LW"],40);
  assert.equal(store.published.shinobi.stock["BS-KD-SL-CF-LW"],4);
  assert.equal((await call(handler,"POST",{mode:"invalid",config:draft},allowed)).status,400);
  assert.equal(writes,1);
  assert.equal((await call(handler,"POST",{mode:"publish",config:draft,confirmed:true},allowed)).status,200);
  assert.equal(store.published.shinobi.stock["BS-KD-SL-CF-LW"],40);
  assert.equal(store.draft,null);
});

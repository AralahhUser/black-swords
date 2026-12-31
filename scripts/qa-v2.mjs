import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { routes, historicalPaths } from "../modules/routes.js";

const [baseText, modulePath, executablePath, evidencePath] = process.argv.slice(2);
const base = new URL(baseText || "http://127.0.0.1:4188");
if (base.protocol!=="http:" || base.hostname!=="127.0.0.1" || base.pathname!=="/" ||
  !modulePath || !executablePath || !evidencePath) {
  throw Error("Usage: node scripts/qa-v2.mjs http://127.0.0.1:PORT PLAYWRIGHT_MODULE BROWSER OUTPUT");
}
const {chromium} = createRequire(import.meta.url)(resolve(modulePath));
const target = resolve(evidencePath);
const fixture = await fetch(new URL("/api/public-config?state=error",base));
assert.equal(fixture.status,503,"Use scripts/preview.mjs in fixture mode");
assert.match(fixture.headers.get("content-security-policy"),/connect-src 'self'/);
await mkdir(target,{recursive:true});

const origin=base.origin;
const widths=[320,360,390,430,768,1024,1440,1920];
const pages=[
  ["/","inicio"],["/shop","shop"],["/collections","colecciones"],
  ["/collections/kuro-dynasty","kuro"],["/collections/kuro-dynasty/shinobi-legacy","shinobi"],
  ["/collections/spider-man","spider"],["/collections/dragon-ball-z","dbz"],
  ["/products/crimson-flame?fabric=heavyweight","ficha"],
  ["/products/spider-og","ficha-legacy"],["/cart","carrito"],["/checkout","checkout"],
];
const browser=await chromium.launch({executablePath,headless:true});
const context=await browser.newContext({reducedMotion:"reduce",viewport:{width:390,height:844}});
const external=[],errors=[],httpErrors=[];
await context.route("**/*",route=>{
  const url=new URL(route.request().url());
  if(url.origin===origin)return route.continue();
  external.push(url.origin);
  return route.abort();
});
await context.addInitScript(()=>{
  window.__lab={lcp:0,cls:0};
  for (const type of ["largest-contentful-paint","layout-shift"]) {
    new PerformanceObserver(list=>{
      for (const e of list.getEntries()) {
        if (type==="largest-contentful-paint") window.__lab.lcp=e.startTime;
        else if (!e.hadRecentInput) window.__lab.cls+=e.value;
      }
    }).observe({type,buffered:true});
  }
});
const page=await context.newPage();
page.setDefaultTimeout(6500);
page.on("pageerror",error=>errors.push(error.message));
page.on("response",response=>{if(response.status()>=400)httpErrors.push([new URL(response.url()).pathname,response.status()]);});
const go=async path=>{
  const response=await page.goto(new URL(path,base).href,{waitUntil:"load",timeout:12000});
  assert.equal(response.status(),200,path);
  await page.evaluate(()=>document.fonts.ready);
};
let checks=0;
try {
  const paths=new Set(routes.map(route=>route.path));
  const fragments=new Map(), hrefs=new Set();
  const sitemap=await (await fetch(new URL("/sitemap.xml",base))).text();
  for (const route of routes) {
    await go(route.path);
    const dom=await page.evaluate(()=>({
      headings:document.querySelectorAll("main h1").length,
      lang:document.documentElement.lang,
      robots:document.querySelector('meta[name="robots"]')?.content,
      canonical:document.querySelector('link[rel=canonical]')?.href,
      ids:[...document.querySelectorAll("[id]")].map(el=>el.id),
      hrefs:[...document.querySelectorAll("a[href]")].map(el=>el.href),
      imageMissingAlt:[...document.images].filter(img=>!img.hasAttribute("alt")).length,
    }));
    assert.equal(dom.headings,1,route.path);
    assert.equal(dom.lang,"es-PE");
    assert.equal(dom.imageMissingAlt,0,route.path);
    assert.equal(dom.ids.length,new Set(dom.ids).size,route.path);
    assert.equal(Boolean(dom.robots?.includes("noindex")),Boolean(route.noindex),route.path);
    assert.equal(sitemap.includes("<loc>"+dom.canonical+"</loc>"),!route.noindex);
    fragments.set(route.path,new Set(dom.ids));
    for (const href of dom.hrefs.filter(h=>new URL(h).origin===origin)) hrefs.add(href);
  }
  for (const legacy of historicalPaths) assert.ok(paths.has(legacy),"Missing old URL: "+legacy);
  for(const href of hrefs){
    const url=new URL(href), ids=fragments.get(url.pathname);
    assert.ok(ids,"Broken internal path: "+href);
    if(url.hash) assert.ok(ids.has(decodeURIComponent(url.hash.slice(1))),"Broken fragment: "+href);
  }

  // Seed this browser only; no configuration, stock or destination is modified.
  await page.evaluate(()=>{
    localStorage.setItem("black-swords:cart:2",JSON.stringify({version:2,migratedShinobi:true,lines:[
      {variantId:"BS-KD-SL-CRF-HW",quantity:1},{variantId:"spider-og:F",quantity:1},{variantId:"kuro-flame-rojo",quantity:1},
    ]}));
  });
  for(const [path,name] of pages) {
    await go(path);
    for(const width of widths) {
      await page.setViewportSize({width,height:width<701?844:950});
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      assert.equal(overflow,0,path+" / "+width);
      const clipped=await page.locator("main h1, .site-header > *, main .bs-cart-item, main .bs-filters, main .bs-order-columns")
        .evaluateAll(elements=>elements.filter(el=>{
          const box=el.getBoundingClientRect();
          return box.width>0 && (box.left < -1 || box.right > innerWidth+1);
        }).length);
      assert.equal(clipped,0,path+" / "+width);
      checks++;
      if (width===390 || width===1440) {
        await page.screenshot({path:resolve(target,name+"-"+width+".png"),animations:"disabled"});
      }
    }
  }

  await page.setViewportSize({width:390,height:844});
  await go("/products/spider-og");
  const size=page.locator("[name=pdp-size]").first();
  await size.focus();
  await page.keyboard.press("Space");
  assert.ok(await size.isChecked());
  assert.ok(await size.evaluate(el=>el.matches(":focus-visible")));
  const zoom=page.locator(".kd-zoom").first();
  await zoom.focus();
  await page.keyboard.press("Enter");
  assert.ok(await page.locator(".kd-detail").evaluate(el=>el.open));
  await page.keyboard.press("Escape");
  assert.ok(await zoom.evaluate(el=>el===document.activeElement));
  await go("/cart");
  assert.match(await page.locator("main [data-cart-subtotal]").textContent(),/337\.90$/);
  await go("/checkout");
  const order=page.locator("main [data-order-form]");
  await order.locator('select[name="delivery"]').selectOption("Recojo coordinado");
  await order.locator("[data-review]").click();
  await order.locator("[data-send]").waitFor();
  await page.screenshot({path:resolve(target,"checkout-revision-390.png"),animations:"disabled"});
  await order.locator("[data-send]").click();
  await order.getByText(/WhatsApp bloqueado/).waitFor();
  assert.equal(new URL(page.url()).pathname,"/checkout");
  assert.equal(external.length,0);
  assert.equal(errors.length,0,JSON.stringify(errors));
  assert.equal(httpErrors.length,0,JSON.stringify(httpErrors));

  const lab=[];
  for (const width of [390,1440]) {
    await page.setViewportSize({width,height:width===390?844:950});
    for (const path of ["/","/shop","/collections/kuro-dynasty/shinobi-legacy","/products/crimson-flame","/checkout"]) {
      await go(path);
      await page.waitForTimeout(450);
      lab.push({path,width,...await page.evaluate(()=>({lcpMs:Math.round(window.__lab.lcp),cls:Number(window.__lab.cls.toFixed(4))}))});
    }
  }
  const report={routes:routes.length,canonical:routes.filter(r=>!r.noindex).length,
    internalDestinations:hrefs.size,checks,external,errors,httpErrors,lab,
    labConditions:"Edge local, fixture mode, no network/CPU throttling, no INP claim"};
  await writeFile(resolve(target,"qa-v2.json"),JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify(report,null,2));
} finally {
  await browser.close();
}

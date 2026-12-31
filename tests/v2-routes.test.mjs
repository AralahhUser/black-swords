import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { canonical, fabricSelection, historicalPaths, outputPath, proposedAliases, routes } from "../modules/routes.js";
import { collections } from "../modules/collections/registry.js";
import { catalogSnapshot } from "../modules/catalog/index.js";

const root = new URL("../",import.meta.url);
const dist = new URL("dist/",root);
const load = path=>readFileSync(new URL(path,dist),"utf8");
const hasId = (markup,id)=>markup.includes('id="'+id+'"');
const paths = [
  "/", "/collections/kuro-dynasty", "/collections/kuro-dynasty/shinobi-legacy",
  ...["kuro-flame-rojo","kuro-flame-hueso","kuro-flame-gris","kuro-flame-rosa",
    "curse-flame","crimson-flame","chaos-flame","rose-flame"].map(id=>"/products/"+id),
];

test("Build keeps 11 published paths and 11 public additions plus 3 noindex routes",()=>{
  execFileSync(process.execPath,["scripts/build-kuro.mjs"],{cwd:root});
  assert.deepEqual(new Set(historicalPaths),new Set(paths));
  assert.equal(routes.length,25);
  const sitemap = load("sitemap.xml");
  for (const {path,anchors,theme,noindex} of routes) {
    const html = load(outputPath(path));
    assert.ok(html.includes('rel="canonical" href="'+canonical(path)+'"'),path);
    assert.equal(sitemap.includes("<loc>"+canonical(path)+"</loc>"),!noindex,path);
    assert.equal(html.includes('name="robots" content="noindex,follow"'),Boolean(noindex),path);
    assert.equal(/<main id="top"[^>]*data-theme=/.test(html),Boolean(theme),path);
    for (const id of anchors) assert.ok(hasId(html,id),path+"#"+id);
    for (let [,url] of html.matchAll(/(?:src|poster|srcset|href)="([^"]+)"/g)) {
      for (const ref of url.split(", ").map(s=>s.split(" ")[0])) {
        if (ref.startsWith("/assets/") || /^\/[^#?]+\.(?:css|js)$/.test(ref)) {
          assert.ok(existsSync(new URL(ref.slice(1),dist)),ref);
        }
      }
    }
  }
  for (const p of catalogSnapshot().products) {
    const url = new URL(p.href,canonical("/"));
    assert.ok(routes.some(r=>r.path === url.pathname));
    if (url.hash) assert.ok(hasId(load(outputPath(url.pathname)),url.hash.slice(1)),p.href);
  }
  assert.equal((load("index.html").match(/data-store-catalog/g)||[]).length,1);
  assert.ok(!load("index.html").includes('data-product-card data-card-id'));
  assert.equal(proposedAliases["/collections/shinobi-legacy"],paths[2]);
  assert.ok(!sitemap.includes("/__v2/"));
  assert.ok(!existsSync(new URL("scripts/catalog-fixtures.mjs",dist)));
  assert.ok(!existsSync(new URL("__v2/components.html",dist)));
  for (const value of ["lightweight","heavyweight"]) assert.equal(fabricSelection(value),value);
  assert.equal(fabricSelection("unknown"),null);
});

test("Global chrome does not depend on a collection theme",()=>{
  const shell = new URL("modules/ui/shell.css",root);
  const css = new URL("modules/ui/base.css",root);
  const style = readFileSync(css,"utf8");
  assert.ok(!readFileSync(shell,"utf8").includes("data-theme"));
  assert.match(style,/main\[data-theme\] \.bs-editorial \{[^}]*--bs-theme-accent/);
  assert.equal((style.match(/--bs-theme-accent/g)||[]).length,1);
  for (const item of collections) assert.match(item.accent,/^#[0-9a-f]{6}$/i);
  for (const path of ["kuro.css","shinobi.css"]) {
    const legacyStyle = readFileSync(new URL(path,root),"utf8");
    assert.doesNotMatch(legacyStyle,/\.(?:site-header|site-footer|brand-mark|kd-nav|sl-announce|sl-bag)\b/);
  }
});

test("Offline fixtures block external fetch and mutations; demo is preview-only",{timeout:15000},async()=>{
  const preventNetwork = 'data:text/javascript,'+encodeURIComponent("globalThis.fetch=()=>{throw Error('External fetch forbidden')};");
  const proc = spawn(process.execPath,["--import",preventNetwork,"scripts/preview.mjs","0","--fixtures"],{cwd:root});
  const finished = once(proc,"exit");
  try {
    const origin = await new Promise((resolve,reject)=>{
      let data="";
      proc.stdout.on("data",chunk=>{
        data+=chunk;
        const match = data.match(/http:\/\/127\.0\.0\.1:\d+/);
        if (match) resolve(match[0]);
      });
      proc.once("error",reject);
      proc.once("exit",()=>reject(new Error("Fixture server exited")));
    });
    const response = await fetch(origin+"/api/public-config");
    assert.equal(response.status,200);
    assert.equal((await response.json()).shinobi.stock["BS-KD-SL-CF-LW"],4);
    assert.equal((await fetch(origin+"/api/public-config?state=error")).status,503);
    for (const path of ["/api/admin/config","/api/shinobi-quote"]) {
      assert.equal((await fetch(origin+path,{method:"POST",body:"{}"})).status,403);
    }
    const quote = await fetch(origin+"/api/order-quote",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({lines:[{variantId:"spider-og:F",quantity:1}]})});
    assert.equal(quote.status,200);
    assert.equal((await quote.json()).merchandiseTotalCents,12900);
    const demo = await fetch(origin+"/__v2/components?theme=shinobi-legacy");
    assert.match(demo.headers.get("content-security-policy"),/connect-src 'self'/);
    assert.match(await demo.text(),/data-theme="shinobi"/);
    assert.match(await (await fetch(origin+"/")).text(),/preview\/guard\.js/);
  } finally {
    proc.kill();
    await finished;
  }
});

import { cp, mkdir, readFile, writeFile, access, rm } from "node:fs/promises";
import { hostedPreview } from "../modules/preview-mode.js";
import { dynasty, variants, photo } from "../kuro-data.js";
import { icon } from "./kuro-icons.mjs";
import * as sl from "./shinobi.mjs";
import { chapter, flames, productPath, photoPath } from "../shinobi-data.js";

import { canonical, routes, origin, outputPath } from "../modules/routes.js";
import { sharedShell } from "./shell.mjs";
import * as commerce from "./commerce.mjs";
import * as store from "./storefront.mjs";
import { activeRelease, collectionById } from "../modules/collections/registry.js";
import { legacyDesigns } from "../modules/catalog/legacy.js";
const route = "/collections/" + dynasty.slug;
const styles = ["styles.css","kuro.css","shinobi.css","modules/ui/shell.css","modules/ui/tokens.css",
  "modules/ui/base.css","modules/ui/store.css","modules/ui/commerce.css"];
const zoom = `<button type="button" class="kd-zoom" aria-label="Ampliar foto" title="Ampliar foto" aria-haspopup="dialog">${icon("ZoomIn")}</button>`;
const detail = `<dialog class="kd-detail" aria-label="Detalle de la prenda">
      <button type="button" aria-label="Cerrar ampliación" title="Cerrar ampliación" autofocus>${icon("X")}</button>
      <div tabindex="0" role="region" aria-label="Foto ampliada"></div>
    </dialog>`;
const source = await readFile("index.html", "utf8");
const template = (hostedPreview ? source.replace("<head>","<head>\n    <script src=\"/preview-guard.js\"></script>") : source)
  .replaceAll("__ACTIVE_RELEASE_NAME__",activeRelease.name)
  .replaceAll("__ACTIVE_RELEASE_DESCRIPTION__",activeRelease.description)
  .replaceAll("__ACTIVE_RELEASE_IMAGE__",origin + activeRelease.image)
  .replace("<!-- shell:header -->", sharedShell("header",{bag:commerce.bag}))
  .replace("<!-- shell:footer -->", sharedShell("footer"))
  .replace("</main>", "</main>" + detail)
  .replace("<!-- commerce:drawer -->",commerce.drawer + commerce.cartIcons)
  .replaceAll('<div class="gallery-controls">', zoom + '<div class="gallery-controls">');
const cover = variants.find(v => v.key === dynasty.cover);
const editorialCover = variants.find(v => v.key === dynasty.editorial[0]) || cover;
const seal = '<span class="kd-seal" lang="ja" aria-hidden="true">黒</span>';
const arrow = '<span aria-hidden="true">&#8599;</span>';
const image = (v, side, sizes, priority = false, attrs = "") =>
  `<img src="${photo(v, side)}" srcset="${photo(v, side, 512)} 512w, ${photo(v, side)} 1024w"
    sizes="${sizes}" width="1024" height="1536" alt="${v.name}, tank negro con estampado ${v.color.toLowerCase()}, ${side === "front" ? "frente" : "espalda"}"
    ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" ${attrs}>`;

function hero(home) {
  const looks = [cover, ...variants.filter(v => v !== cover)];
  const first = home ? cover : editorialCover;
  return `<section id="kuro" class="kd kd-hero" aria-labelledby="kd-title">
    <div class="kd-photo">
      ${image(first, "front", "(max-width: 760px) 100vw, 55vw", true, 'draggable="false"')}
    </div>
    <div class="kd-looks" role="group" aria-label="Estampados de portada">
      ${looks.map(v => `<button type="button" data-look="${v.id}" aria-pressed="${first === v}" style="--swatch:${v.swatch}" aria-label="${v.color}" title="${v.color}"></button>`).join("")}
    </div>
    <a class="kd-caption" href="${first.path}" aria-live="polite">
      <span>${first.name}</span> <strong>${first.color}</strong> ${arrow}
    </a>
    <div class="kd-intro">
      <p class="kd-label">Black Swords presents</p>
      <h1 id="kd-title"><span>Kuro ${seal}</span><span>Dynasty</span></h1>
      <p class="kd-motto">${dynasty.slogan}</p>
      ${home ? `<p class="kd-copy">${dynasty.description}</p>` : ""}
      <div class="kd-actions">
        <a class="kd-primary" href="${home ? route : '#catalogo'}">${home ? "Explorar colección" : "Ver prendas"} ${arrow}</a>
        <a class="kd-link" href="/#collections">Ver todos los drops</a>
      </div>
    </div>
    <span class="kd-tag">New collection</span>
  </section>`;
}

const archive = `<nav class="kd kd-archive" aria-label="Otras colecciones">
  <a href="/#drop">Spider-Man ${arrow}</a><a href="/#dbz-drop">Dragon Ball Z ${arrow}</a>
</nav>`;

function collection() {
  return store.crumbs([["Collections","/collections"],["Kuro Dynasty",null]]) + sl.feature + hero(false) + `<div class="kd">
    <section class="kd-story kd-in">
      <h2>The black<br>empire rises.</h2>
      <div class="kd-copy">KURO DYNASTY nace de la unión entre la tradición y la oscuridad. Una colección que reinterpreta la cultura asiática mediante siluetas contemporáneas, gráficos precisos y una estética minimalista. Cada diseño representa disciplina, identidad y carácter.
      <strong>No es una tendencia. Es una dinastía.</strong></div>
    </section>
    ${store.catalogBlock({collection:dynasty.id,title:"Original Series", controls:`<div class="bs-density" role="group" aria-label="Columnas de catálogo">
      <button type="button" class="bs-button bs-button--secondary" data-store-columns="1" aria-pressed="false" aria-label="Una columna" title="Una columna">${icon("Square")}</button>
      <button type="button" class="bs-button bs-button--secondary" data-store-columns="2" aria-pressed="true" aria-label="Dos columnas" title="Dos columnas">${icon("LayoutGrid")}</button></div>`})}
    <section class="kd-book" aria-label="Lookbook">
      ${dynasty.editorial.map((key,i) => {
        const item = variants.find(v => v.key === key);
        return `<figure class="kd-in">${image(item, "back", "(max-width: 760px) 80vw, 50vw")}
          <figcaption>0${i+1} / ${item.color} &middot; Espalda</figcaption></figure>`;
      }).join("")}
    </section>
    <section class="kd-end kd-in">${seal}<h2>Born in darkness.<br>Built to rule.</h2><p>Black Swords / Kuro Dynasty</p></section>
  </div>` + archive;
}

function product(item) {
  return store.crumbs([["Collections","/collections"],["Kuro Dynasty",route],[item.name,null]]) +
    `<article class="kd kd-product bs-pdp" data-kd-id="${item.id}" data-product-id="${item.id}" data-purchase-product="${item.id}">
    <div class="kd-gallery bs-pdp-visual" data-product-carousel aria-label="Vistas de la prenda">
      ${image(item,"front","(max-width: 760px) 100vw, 50vw", true, 'class="gallery-slide is-active" data-gallery-slide draggable="false"')}
      ${image(item,"back","(max-width: 760px) 100vw, 50vw", false, 'class="gallery-slide" data-gallery-slide draggable="false" aria-hidden="true"')}
      ${zoom}
      <div class="gallery-controls">
        <button type="button" aria-label="Foto anterior" class="gallery-arrow" data-gallery-prev>${icon("ChevronLeft")}</button>
        <output class="gallery-count" aria-live="polite" data-gallery-count>Frente</output>
        <button type="button" aria-label="Foto siguiente" class="gallery-arrow" data-gallery-next>${icon("ChevronRight")}</button>
      </div>
    </div>
    <div class="kd-info bs-pdp-info" id="compra">
      <div class="kd-context">
        <a class="kd-link" href="${route}#catalogo">&larr; Kuro Dynasty</a>
        <span>${item.type} / Negro</span>
      </div>
      <div class="kd-heading">
        <h1>${item.name}</h1>
        <strong class="bs-pdp-price" data-kd-price>S/ ${dynasty.price.toFixed(2)}</strong>
      </div>
      <div class="kd-terms">
        <p>Estampado: <strong>${item.color}</strong></p>
        <span data-kd-status aria-live="polite">Stock por confirmar</span>
      </div>
      <nav class="kd-swatches" aria-label="Color del estampado">
      ${variants.filter(v => v.designId === item.designId).map(v => `<a href="${v.path}" style="--swatch:${v.swatch}" title="${v.color}" aria-label="${v.color}" ${item === v ? 'aria-current="page"' : ''}></a>`).join("")}
      </nav>
      ${commerce.buyControls()}
      <p class="kd-copy">${item.description}</p>
      <p class="kd-delivery">Pago por Yape &middot; <span data-checkout-delivery-note>Envío por cotizar.</span></p>
    </div>
  </article>` + store.related(item.id,dynasty.id) + archive;
}

const previewNotice = hostedPreview ? '<p class="sl-announce">Vista previa · Inventario simulado</p>' : "";
const recordNoindex = path => hostedPreview || routes.some(route=>route.path===path && route.noindex);

function page(path, content, item, shinobi = false, info = {}) {
  const title = info.title || (shinobi ? (item ? item.name + " | " : "") + "Shinobi Legacy | Kuro Dynasty | Black Swords"
    : item ? item.name + " / " + item.color + " | Kuro Dynasty | Black Swords" : "KURO DYNASTY | Black Swords — Asian Inspired Streetwear");
  const description = info.description || (shinobi ? (item?.description ?? "Descubre Shinobi Legacy de Black Swords. Cuatro diseños tribales, dos versiones textiles y una misma identidad. Tanks de talla única.")
    : item ? item.type + ". " + item.description :
    "Descubre KURO DYNASTY, la colección de Black Swords inspirada en la cultura asiática, el minimalismo japonés y la estética dark streetwear.");
  const social = origin + (info.image || (shinobi ? photoPath(item || flames[0]) : photo(item || editorialCover,"front")));
  const start = template.indexOf("<title>");
  const end = template.indexOf('<link rel="preconnect"');
  const main = template.indexOf('<main id="top" class="bs-view">');
  const tail = template.indexOf("</main>");
  if (!(start > 0 && start < end && end < main && main < tail)) throw Error("Revisar plantilla de tienda");
  const metadata = `<title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${canonical(path)}">
    <meta property="og:title" content="${title}">
    <meta property="og:type" content="${item ? "product" : "website"}">
    <meta property="og:url" content="${canonical(path)}">
    <meta property="og:image" content="${social}">
    <meta property="og:description" content="${description}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:image" content="${social}">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">`;
  const pageHead = template.slice(end, template.indexOf('<body class="bs-store">'));
  const robots = recordNoindex(path) ? '<meta name="robots" content="noindex,follow">' : "";
  const record = routes.find(route=>route.path === path);
  const theme = record?.theme;
  const scope = theme ? ' data-theme="' + theme + '"' : "";
  return template.slice(0,start) + metadata + robots + pageHead + '<body class="bs-store">' +
    sharedShell("header",{path,buy:info.buy || (item?"#compra":"#catalogo"),bag:commerce.bag}) +
    previewNotice + '<main id="top" class="bs-view"' + scope + '>' + content +
    template.slice(tail).replace(sharedShell("footer"),sharedShell("footer",{path}));
}

await mkdir("dist" + route, {recursive:true});
await mkdir("dist/products", {recursive:true});
for (const file of ["assets","modules","styles.css","script.js","kuro.css","kuro-data.js","kuro.js","shinobi-data.js","shinobi.js","shinobi.css"])
  await cp(file, "dist/" + file, {recursive:true});
if (hostedPreview) await cp("scripts/preview-guard.js","dist/preview-guard.js");
else await rm("dist/preview-guard.js",{force:true});
await writeFile("dist/storefront.css", (await Promise.all(styles.map(path=>readFile(path,"utf8")))).join("\n"));
for (const item of variants) {
  for (const side of ["front","back"]) for (const w of [512,1024]) await access("dist" + photo(item,side,w));
  await writeFile("dist" + item.path + ".html", page(item.path, product(item), item));
}
await writeFile("dist/index.html", template.replace("<!-- store:home -->",store.home() + sl.quickShop)
  .replace('<main id="top" class="bs-view">',previewNotice + '<main id="top" class="bs-view">')
  .replace("<title>",hostedPreview ? '<meta name="robots" content="noindex,nofollow">\\n    <title>' : "<title>")
  .replace('class="cart-link" href="#collections"', 'class="cart-link" href="/shop"'));
await writeFile("dist" + route + ".html", page(route,collection()));
await writeFile("dist/" + outputPath(chapter), page(chapter,sl.collection() + sl.quickShop,null,true));
for (const flame of flames) {
  for (const side of ["front","back"]) for (const small of [false,true]) await access("dist" + photoPath(flame,side,small));
  const path = productPath(flame);
  await writeFile("dist" + path + ".html", page(path,sl.product(flame),flame,true));
}
for (const [path,title,description,body] of [
  ["/shop","Shop All","Explora y filtra el catálogo de Black Swords.",store.shop()],
  ["/collections","Collections","Explora los cuatro universos de Black Swords.",store.collectionIndex()],
]) await writeFile("dist/" + outputPath(path),page(path,body,null,false,{title:title+" | Black Swords",description,buy:"/shop"}));

for (const id of ["spider-man","dragon-ball-z"]) {
  const {path,name,image,description} = collectionById(id);
  await writeFile("dist/" + outputPath(path),page(path,store.legacyDrop(id),null,false,
    {title:name+" | Black Swords",description,image}));
}
for (const {id,name,images,collectionId} of legacyDesigns) {
  const path = "/products/" + id;
  const collection = collectionById(collectionId);
  await writeFile("dist/" + outputPath(path),page(path,store.legacyPdp(id,zoom),null,false,
    {title:name+" | Black Swords",description:name+" / "+collection.name,image:images[0].src,legacy:true,buy:"#compra"}));
}
for (const [path,title,body] of [
  ["/cart","Carrito",commerce.cartPage()],
  ["/checkout","Finalizar compra",commerce.checkoutPage()],
  ["/admin","Administración",'<section class="bs-layout"><h1>Administración</h1><p>Acceso autorizado.</p><button class="bs-button" type="button" data-admin-launch>Ingresar</button></section>'],
]) await writeFile("dist/" + outputPath(path),page(path,body,null,false,{title:title+" | Black Swords",description:title,buy:"/shop"}));
const paths = routes.filter(route=>!route.noindex).map(route=>route.path);
await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p=>`<url><loc>${canonical(p)}</loc></url>`).join("")}</urlset>`);

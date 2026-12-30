import { cp, mkdir, readFile, writeFile, access } from "node:fs/promises";
import { dynasty, variants, photo } from "../kuro-data.js";
import { icon } from "./kuro-icons.mjs";
import * as sl from "./shinobi.mjs";
import { chapter, flames, productPath, photoPath } from "../shinobi-data.js";

import { canonical, routes, origin, outputPath } from "../modules/routes.js";
import { sharedShell } from "./shell.mjs";
import { legacyCards } from "./legacy-grid.mjs";
const route = "/collections/" + dynasty.slug;
const zoom = `<button type="button" class="kd-zoom" aria-label="Ampliar foto" title="Ampliar foto" aria-haspopup="dialog">${icon("ZoomIn")}</button>`;
const detail = `<dialog class="kd-detail" aria-label="Detalle de la prenda">
      <button type="button" aria-label="Cerrar ampliación" title="Cerrar ampliación" autofocus>${icon("X")}</button>
      <div tabindex="0" role="region" aria-label="Foto ampliada"></div>
    </dialog>`;
const template = (await readFile("index.html", "utf8"))
  .replace("<!-- shell:header -->", sharedShell("header",{bag:sl.bag}))
  .replace("<!-- shell:footer -->", sharedShell("footer"))
  .replace("<!-- catalog:spider-man -->", legacyCards("spider-man"))
  .replace("<!-- catalog:dragon-ball-z -->", legacyCards("dragon-ball-z"))
  .replace("</main>", "</main>" + detail + sl.cart)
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
  return sl.feature + hero(false) + `<div class="kd">
    <section class="kd-story kd-in">
      <h2>The black<br>empire rises.</h2>
      <div class="kd-copy">KURO DYNASTY nace de la unión entre la tradición y la oscuridad. Una colección que reinterpreta la cultura asiática mediante siluetas contemporáneas, gráficos precisos y una estética minimalista. Cada diseño representa disciplina, identidad y carácter.
      <strong>No es una tendencia. Es una dinastía.</strong></div>
    </section>
    <section class="kd-catalog" id="catalogo">
      <p class="kd-label">Minimal design. Maximum presence.</p>
      <h2>Discover the dynasty</h2>
      <div class="kd-views">
        <div role="group" aria-label="Vista de las prendas">
          <button type="button" data-view="front" aria-pressed="true">Frente</button>
          <button type="button" data-view="back" aria-pressed="false">Espalda</button>
        </div>
        <div class="kd-density" role="group" aria-label="Columnas del catálogo">
          <button type="button" data-columns="1" aria-label="Una columna" title="Una columna" aria-pressed="true">${icon("Square")}</button>
          <button type="button" data-columns="2" aria-label="Dos columnas" title="Dos columnas" aria-pressed="false">${icon("LayoutGrid")}</button>
        </div>
      </div>
      <div class="kd-grid" data-columns="1" data-view="front">${variants.map(v => `
        <a href="${v.path}" class="kd-card kd-in" data-kd-id="${v.id}">
          <div class="kd-pair">${["front","back"].map(side => image(v,side,"(max-width: 600px) 100vw, (max-width: 960px) 50vw, 25vw")).join("")}</div>
          <h3>${v.name} <span>${arrow}</span></h3>
          <span class="kd-print" style="--swatch:${v.swatch}">${v.color}</span>
          <div class="kd-terms"><strong data-kd-price>S/ ${dynasty.price.toFixed(2)}</strong><span data-kd-status>Stock por confirmar</span></div>
        </a>`).join("")}</div>
    </section>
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
  return `<article class="kd kd-product" data-kd-id="${item.id}" data-product-id="${item.id}">
    <div class="kd-gallery" data-product-carousel aria-label="Vistas de la prenda">
      ${image(item,"front","(max-width: 760px) 100vw, 50vw", true, 'class="gallery-slide is-active" data-gallery-slide draggable="false"')}
      ${image(item,"back","(max-width: 760px) 100vw, 50vw", false, 'class="gallery-slide" data-gallery-slide draggable="false" aria-hidden="true"')}
      ${zoom}
      <div class="gallery-controls">
        <button type="button" aria-label="Foto anterior" class="gallery-arrow" data-gallery-prev>${icon("ChevronLeft")}</button>
        <output class="gallery-count" aria-live="polite" data-gallery-count>Frente</output>
        <button type="button" aria-label="Foto siguiente" class="gallery-arrow" data-gallery-next>${icon("ChevronRight")}</button>
      </div>
    </div>
    <div class="kd-info" id="compra">
      <div class="kd-context">
        <a class="kd-link" href="${route}#catalogo">&larr; Kuro Dynasty</a>
        <span>${item.type} / Negro</span>
      </div>
      <div class="kd-heading">
        <h1>${item.name}</h1>
        <strong data-kd-price>S/ ${dynasty.price.toFixed(2)}</strong>
      </div>
      <div class="kd-terms">
        <p>Estampado: <strong>${item.color}</strong></p>
        <span data-kd-status aria-live="polite">Stock por confirmar</span>
      </div>
      <nav class="kd-swatches" aria-label="Color del estampado">
      ${variants.filter(v => v.designId === item.designId).map(v => `<a href="${v.path}" style="--swatch:${v.swatch}" title="${v.color}" aria-label="${v.color}" ${item === v ? 'aria-current="page"' : ''}></a>`).join("")}
      </nav>
      <button class="kd-primary" data-kd-buy disabled>Compra no disponible</button>
      <p class="kd-copy">${item.description}</p>
      <p class="kd-delivery">Pago por Yape &middot; <span data-checkout-delivery-note>Envío por cotizar.</span></p>
    </div>
  </article>` + archive;
}

function page(path, content, item, shinobi = false) {
  const title = shinobi ? (item ? item.name + " | " : "") + "Shinobi Legacy | Kuro Dynasty | Black Swords"
    : item ? item.name + " / " + item.color + " | Kuro Dynasty | Black Swords" : "KURO DYNASTY | Black Swords — Asian Inspired Streetwear";
  const description = shinobi ? (item?.description ?? "Descubre Shinobi Legacy de Black Swords. Cuatro diseños tribales, dos versiones textiles y una misma identidad. Tanks de talla única.")
    : item ? item.type + ". " + item.description :
    "Descubre KURO DYNASTY, la colección de Black Swords inspirada en la cultura asiática, el minimalismo japonés y la estética dark streetwear.";
  const social = origin + (shinobi ? photoPath(item || flames[0]) : photo(item || editorialCover,"front"));
  const start = template.indexOf("<title>");
  const end = template.indexOf('<link rel="preconnect"');
  const main = template.indexOf('<main id="top">');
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
  const pageHead = template.slice(end, template.indexOf("<body>")).replace('href="styles.css"','href="/styles.css"');
  const theme = routes.find(route=>route.path === path)?.theme;
  const scope = theme ? ' data-theme="' + theme + '"' : "";
  return template.slice(0,start) + metadata + pageHead + '<body>' +
    sharedShell("header",{path,buy:item?"#compra":"#catalogo",bag:sl.bag}) +
    '<main id="top"' + scope + '>' + content +
    template.slice(tail).replace(sharedShell("footer"),sharedShell("footer",{path}))
      .replace(/<fieldset class="checkout-field" data-checkout-sizes>[^]*?<\/fieldset>/, "");
}

await mkdir("dist" + route, {recursive:true});
await mkdir("dist/products", {recursive:true});
for (const file of ["assets","modules","styles.css","script.js","kuro.css","kuro-data.js","kuro.js","shinobi-data.js","shinobi.js","shinobi.css"])
  await cp(file, "dist/" + file, {recursive:true});
for (const item of variants) {
  for (const side of ["front","back"]) for (const w of [512,1024]) await access("dist" + photo(item,side,w));
  await writeFile("dist" + item.path + ".html", page(item.path, product(item), item));
}
await writeFile("dist/index.html", template.replace("<!-- kuro:launch -->",sl.hero(true) + sl.grid() + sl.quickShop)
  .replace('class="cart-link" href="#collections"', 'class="cart-link" href="#catalogo"'));
await writeFile("dist" + route + ".html", page(route,collection()));
await writeFile("dist/" + outputPath(chapter), page(chapter,sl.collection() + sl.quickShop,null,true));
for (const flame of flames) {
  for (const side of ["front","back"]) for (const small of [false,true]) await access("dist" + photoPath(flame,side,small));
  const path = productPath(flame);
  await writeFile("dist" + path + ".html", page(path,sl.product(flame),flame,true));
}
const paths = routes.map(route=>route.path);
await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p=>`<url><loc>${canonical(p)}</loc></url>`).join("")}</urlset>`);

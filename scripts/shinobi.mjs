import { flames, fabrics, chapter, productPath, photoPath, imageAlt, money, skuFor } from "../shinobi-data.js";
import { icon } from "./kuro-icons.mjs";

const number = f => String(flames.indexOf(f) + 1).padStart(2, "0");
const tone = f => `--accent:${f.accent};--ambient:${f.ambient}`;
const picture = (f, side, sizes, priority = false, attrs = "") => `<img
  src="${photoPath(f,side)}" srcset="${photoPath(f,side,true)} 512w, ${photoPath(f,side)} ${f.width}w"
  sizes="${sizes}" width="${f.width}" height="${f.height}" alt="${imageAlt(f,side)}"
  decoding="async" draggable="false" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} ${attrs}>`;
const tool = (name, label, attrs) => `<button type="button" aria-label="${label}" title="${label}" ${attrs}>${icon(name)}</button>`;
const crumbs = f => `<nav class="sl-crumb" aria-label="Ruta"><a href="/">Black Swords</a> /
  <a href="/collections/kuro-dynasty">Kuro Dynasty</a> /
  ${f ? `<a href="${chapter}">Shinobi Legacy</a> / ${f.name}` : "Shinobi Legacy"}</nav>`;

export const bag = tool("ShoppingBag", "Carrito de Shinobi Legacy", 'class="sl-bag" data-open-cart aria-haspopup="dialog"')
  .replace("</button>", '<span data-bag-count hidden></span></button>');

export function hero(home) {
  return `<section class="sl sl-hero" aria-label="Shinobi Legacy">
    <div class="sl-track">${flames.map((f,i)=>`
      <a href="${productPath(f)}" aria-label="Ver ${f.name}" style="${tone(f)}" data-look-id="${f.id}">
        ${picture(f,"front","(max-width: 700px) 100vw, 28vw", i === 0)}
        <span><b>${number(f)}</b> ${f.name} ${icon("ArrowUpRight")}</span>
      </a>`).join("")}</div>
    <div class="sl-cover">
      <p class="sl-present">Black Swords presents</p>
      <p class="sl-parent">Kuro Dynasty</p>
      <h1>Shinobi Legacy</h1>
      <p class="sl-tag">Four flames. Two fabrics. One dynasty.</p>
      <div class="sl-steps">${flames.map((f,i)=>`<button type="button" aria-pressed="${!i}" aria-label="${f.name}" style="${tone(f)}"></button>`).join("")}</div>
      <div class="sl-actions">
        <a class="sl-cta" href="${home ? chapter : '#catalogo'}">Explore the drop ${icon("ArrowUpRight")}</a>
        <a class="sl-link" href="${home ? chapter : ''}#choose">Choose your flame</a>
      </div>
    </div>
  </section>`;
}

export const feature = `<a class="sl sl-feature" href="${chapter}"><span>Kuro Dynasty / New chapter</span><strong>Shinobi Legacy</strong>${icon("ArrowUpRight")}</a>`;

function fabricsUI() {
  return `<fieldset class="sl-fabrics"><legend>Choose your fabric</legend>
    ${fabrics.map((v,i)=>`<button type="button" data-fabric="${v.id}" aria-pressed="${!i}">
      <strong>${v.name}</strong><span>${v.label}</span><b>${money(v.cents)}</b><small>Pendiente</small>
    </button>`).join("")}
  </fieldset>`;
}
const quantity = `<div class="sl-quantity">
  ${tool("Minus","Restar una unidad",'data-delta="-1"')}<output aria-label="Cantidad">1</output>${tool("Plus","Sumar una unidad",'data-delta="1"')}</div>`;

function sides(f, thumbs = false) {
  return `<div class="sl-sides" role="group" aria-label="Vista de la prenda">
  ${["front","back"].map(side=>`<button type="button" data-side="${side}" aria-pressed="${side === 'front'}">
    ${thumbs ? picture(f,side,"50px") : ""}${side}</button>`).join("")}</div>`;
}

function panel(f, mode) {
  const detail = mode === "product";
  const quick = mode === "quick";
  const tag = detail ? "h1" : "h2";
  return `<section class="sl sl-panel sl-${mode}" data-flame="${f.id}" style="${tone(f)}">
    <div class="sl-visual">
      <div class="sl-images" data-product-carousel>
        ${picture(f,"front","(max-width: 700px) 100vw, 50vw",detail,'class="gallery-slide is-active" data-side-image="front"')}
        ${picture(f,"back","(max-width: 700px) 100vw, 50vw",false,'class="gallery-slide" data-side-image="back" aria-hidden="true"')}
        ${quick ? "" : tool("ZoomIn","Ampliar foto",'class="kd-zoom" aria-haspopup="dialog"')}
        ${mode === "selector" ? `<div class="sl-skip">${tool("ChevronLeft","Diseño anterior",'data-next="-1"')}${tool("ChevronRight","Diseño siguiente",'data-next="1"')}</div>` : ""}
      </div>
      ${sides(f,detail)}
    </div>
    <div class="sl-info"${detail ? ' id="compra"' : ''}>
      <p class="sl-meta"><span data-index>${number(f)} / 04</span> Kuro Dynasty / Shinobi Legacy</p>
      <${tag} data-name aria-live="polite">${f.name}</${tag}>
      ${quick ? "" : `<p class="sl-inspo">Inspiración: <span data-inspiration>${f.inspiration}</span></p>
        <p class="sl-motto" data-motto>${f.motto}</p><p class="sl-copy" data-description>${f.description}</p>`}
      ${mode === "selector" ? `<div class="sl-picks" role="group" aria-label="Diseño">
        ${flames.map(v=>`<button type="button" data-pick="${v.id}" style="${tone(v)}" aria-pressed="${v===f}">${v.name.split(" ")[0]}</button>`).join("")}
      </div>` : ""}
      ${fabricsUI()}
      <div class="sl-selection" aria-live="polite" aria-atomic="true">
        <span>Talla única · <span data-version>Lightweight</span></span><b data-price>${money(fabrics[0].cents)}</b>
        <span data-sku>${skuFor(f,fabrics[0])}</span><span data-state>Stock pendiente</span>
      </div>
      <div class="sl-purchase">${quantity}<button type="button" class="sl-cta" data-add disabled>Agregar al carrito</button></div>
      ${detail ? `<p class="sl-shipping">Pago por Yape · <span data-checkout-delivery-note>Envío por cotizar.</span></p>` : `<a class="sl-link" data-detail href="${productPath(f)}">Ver ficha completa ${icon("ArrowUpRight")}</a>`}
    </div>
  </section>`;
}

export function grid() {
  return `<section class="sl sl-catalog" id="catalogo">
    <div class="sl-heading"><div><p>Kuro Dynasty / Tribal tank series</p><h2>Shinobi Legacy</h2></div>
      <a class="sl-link" href="${chapter}#fabric">Comparar telas ${icon("ArrowUpRight")}</a></div>
    <div class="sl-grid">${flames.map(f=>`<article class="sl-card" data-card="${f.id}" style="${tone(f)}">
      <a class="sl-images" href="${productPath(f)}">
        ${["front","back"].map(side=>picture(f,side,"(max-width: 540px) 100vw, (max-width: 980px) 50vw, 25vw",false,`data-side-image="${side}" aria-hidden="${side==='back'}"`)).join("")}
      </a>
      ${sides(f)}
      <p>Shinobi Legacy / Talla única</p>
      <h3><a href="${productPath(f)}">${f.name} ${icon("ArrowUpRight")}</a></h3>
      <span>Lightweight / Heavyweight</span><strong data-start>Stock por confirmar</strong>
      <button class="sl-outline" type="button" data-quick aria-haspopup="dialog">Compra rápida</button>
    </article>`).join("")}</div>
  </section>`;
}

export function collection() {
  return hero(false) + `<div class="sl">${crumbs()}
    <section class="sl-intro" id="choose">
      <h2>Choose your flame.</h2><strong>Cuatro identidades. Una misma dinastía.</strong>
      <p class="sl-copy">SHINOBI LEGACY representa cuatro formas de expresar una misma identidad. Una colección de tanks tribales donde la oscuridad, el sacrificio, el caos y la fuerza convergen en una nueva expresión de BLACK SWORDS.</p>
      <p class="sl-copy">Cada diseño está disponible en dos versiones textiles: LIGHTWEIGHT y HEAVYWEIGHT.</p>
    </section>
    ${panel(flames[0],"selector")}
    <section id="fabric" class="sl-compare">
      <p>Two fabrics. One identity.</p><h2>Choose your fabric.</h2>
      <div>${fabrics.map(v=>`<article><p>${v.motto}</p><h3>${v.name}</h3>
        <strong>${v.label} · ${money(v.cents)}</strong><p class="sl-copy">${v.description}</p>
        <small>Talla única / Cuatro diseños</small></article>`).join("")}</div>
    </section>
    ${grid()}
    <section class="sl-book"><h2>The Shinobi Archive</h2>
      ${flames.map(f=>`<article style="${tone(f)}">
        <div>${["front","back"].map(side=>picture(f,side,"(max-width: 700px) 50vw, 36vw")).join("")}</div>
        <header><p>Chapter ${number(f)} / ${f.name}</p><h3>${f.motto}</h3>
          <a class="sl-link" href="${productPath(f)}">Ver prenda ${icon("ArrowUpRight")}</a></header>
      </article>`).join("")}
    </section>
  </div>`;
}

export function product(f) {
  return `<div class="sl">${crumbs(f)}${panel(f,"product")}
    <a class="sl-mobile-buy" href="#compra"><span></span><strong>Elegir tela &darr;</strong></a>
    <nav class="sl-more" aria-label="Otros diseños">${flames.filter(v=>v!==f).map(v=>
      `<a href="${productPath(v)}" style="${tone(v)}">${v.name} ${icon("ArrowUpRight")}</a>`
    ).join("")}</nav></div>`;
}

const close = tool("X","Cerrar",'class="sl-close" data-close');
export const quickShop = `<dialog class="sl sl-dialog" data-quick-shop aria-label="Compra rápida">
  ${close}${panel(flames[0],"quick")}</dialog>`;
export const cart = `<dialog class="sl sl-dialog sl-cart" data-cart aria-label="Carrito de Shinobi Legacy">
  ${close}<p>Shinobi Legacy</p><h2>Carrito</h2>
  <div data-lines></div>
  <template id="cart-line"><article>
    <img width="90" height="122" alt="">
    <div><h3></h3><p></p><small></small><span></span>${quantity}</div>
    <div><b></b>${tool("Trash2","Eliminar prenda","data-remove")}</div>
  </article></template>
  <div class="sl-total">Subtotal <output aria-live="polite"></output></div>
  <p data-cart-note role="status"></p>
  <button class="sl-cta" type="button" data-checkout disabled>Finalizar compra</button>
  <a class="sl-link" href="${chapter}#catalogo">Seguir comprando</a>
</dialog>`;

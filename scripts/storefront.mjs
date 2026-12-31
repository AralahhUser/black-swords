import { catalogSnapshot } from "../modules/catalog/index.js";
import { collectionById, collections } from "../modules/collections/registry.js";
import { productCard } from "../modules/ui/product-card.js";
import { buyControls } from "./commerce.mjs";
import { legacySizes, legacyPriceCents } from "../modules/catalog/legacy.js";
import { icon } from "./kuro-icons.mjs";

const products = catalogSnapshot().products;
const arrow = icon("ArrowUpRight");
const link = (href,label,secondary = false) =>
  `<a class="bs-button${secondary?" bs-button--secondary":""}" href="${href}">${label} ${arrow}</a>`;
export const crumbs = entries => `<nav class="bs-crumbs" aria-label="Ruta de navegación">
  <a href="/">Black Swords</a>${entries.map(([label,path])=>path ?
    `<a href="${path}">${label}</a>`:`<span aria-current="page">${label}</span>`).join("")}</nav>`;

function cover(collection, home = false) {
  const {id,image,name,description} = collection;
  const alt = collection.path.includes("shinobi") ? "Curse Flame, campaña Shinobi Legacy" : "Campaña Black Swords / " + name;
  const print = id==="shinobi-legacy";
  const wide = id==="spider-man" || id==="dragon-ball-z";
  const small = print ? image.replace(".webp","-512.webp") : image.replace(".webp","-mobile.webp");
  const medium = print ? "/assets/kuro/shinobi/curse-flame-hero-768.webp 768w, " : "";
  const responsive = `srcset="${small} ${print?512:900}w, ${medium}${image} ${print?1079:1632}w" sizes="${print?"(max-width: 700px) 100vw, 71vw":"100vw"}"`;
  return `<section class="bs-cover bs-cover--${print?"portrait":"landscape"}">
    <img src="${image}" ${(wide||print) ? responsive : ""} alt="${alt}" width="${print?1079:1632}" height="${print?1457:id==="spider-man"?963:964}" fetchpriority="high" decoding="async">
    <div class="bs-cover-copy"><p>${print ? "Black Swords / Kuro Dynasty" : "Black Swords / Collections"}</p>
      <h1>${name}</h1><p>${description}</p>
      ${link(home ? collection.path : "#catalogo",home ? "Explorar drop" : "Ver prendas")}
    </div>
  </section>`;
}

export function catalogBlock({id="catalogo",collection="",title,controls="",extra="",quick=false}) {
  const cards = products.filter(p=>!collection || p.collectionId===collection);
  return `<section class="bs-layout bs-catalog" id="${id}" data-store-catalog data-collection="${collection}" ${quick?"data-quick-list":""}>
      <header class="bs-heading"><h2>${title}</h2>${extra}</header>
      ${controls}
      <div class="bs-state"><span data-store-status role="status">Consultando stock…</span>
        <button class="bs-button bs-button--secondary" type="button" data-store-retry hidden>Reintentar</button></div>
      <div data-store-cards class="bs-grid" aria-busy="true">${cards.map(p=>productCard(p,{quick})).join("")}</div>
    </section>`;
}

function collectionCards() {
  return `<div class="bs-collections">${collections.map(c=>`<a href="${c.path}" class="bs-collection"
    ${c.id==="spider-man"?'id="drop"':c.id==="dragon-ball-z"?'id="dbz-drop"':""}>
    <div><img src="${c.thumbnail || c.image}" alt="${c.name}, campaña Black Swords" loading="lazy" decoding="async"></div>
    <h3>${c.id==="kuro-dynasty"?"Kuro Dynasty Original":c.name} ${arrow}</h3>
  </a>`).join("")}</div>`;
}

export function home() {
  return cover(collectionById("shinobi-legacy"),true) +
    catalogBlock({title:"New Arrivals",collection:"shinobi-legacy",quick:true,extra:link("/shop","Ver todo",true)}) +
    `<section class="bs-layout bs-directory-feature" id="collections">
      <header class="bs-heading"><h2>Collections</h2>${link("/collections","Ver colecciones",true)}</header>
      ${collectionCards()}</section>`;
}

const options = (list)=>list.map(([id,name])=>`<option value="${id}">${name}</option>`).join("");
function filters() {
  return `<form id="busqueda" class="bs-filters" role="search" aria-label="Buscar y filtrar prendas" data-store-filters method="get" action="/shop">
    <label class="bs-field">Buscar<input type="search" name="q" maxlength="100"></label>
    <label class="bs-field">Colección<select name="collection"><option value="">Todas</option>${options(collections.map(c=>[c.id,c.name]))}</select></label>
    <label class="bs-field">Prenda<select name="type"><option value="">Todas</option>${options([["Tribal Tank","Tribal Tank"],["Tank Top","Tank Top"],["Pump Cover","Pump Cover"]])}</select></label>
    <label class="bs-field">Talla<select name="size"><option value="">Todas</option>${options([["F","F"],["+Z","+Z"],["Única","Única"]])}</select></label>
    <label class="bs-field">Tela<select name="fabric"><option value="">Todas</option>${options([["lightweight","Lightweight"],["heavyweight","Heavyweight"]])}</select></label>
    <label class="bs-field">Disponibilidad<select name="stock"><option value="">Todas</option><option value="available">Disponible</option><option value="sold-out">Agotado</option><option value="unconfigured">Por confirmar</option></select></label>
    <label class="bs-field">Orden<select name="sort"><option value="">Colecciones</option>${options([["price-asc","Menor precio"],["price-desc","Mayor precio"],["name","Nombre"]])}</select></label>
    <div class="bs-actions"><button type="submit" class="bs-button">${icon("Search")} Buscar</button>
      <button type="reset" class="bs-button bs-button--secondary">Limpiar</button></div>
  </form>`;
}
export function shop() {
  return `<div class="bs-layout bs-page-title">${crumbs([["Shop",null]])}<h1>Shop All</h1></div>` +
    catalogBlock({title:"Prendas",controls:filters()});
}
export function collectionIndex() {
  return `<section class="bs-layout bs-directory-feature">${crumbs([["Collections",null]])}
    <header class="bs-heading"><h1>Collections</h1>${link("/shop","Shop All",true)}</header>${collectionCards()}</section>`;
}
export function legacyDrop(collectionId) {
  const c = collectionById(collectionId);
  return `<div class="bs-theme">${crumbs([["Collections","/collections"],[c.name,null]])}
    ${cover(c)}${catalogBlock({collection:c.id,title:c.name})}
    <div class="bs-layout">${link("/collections","Todas las colecciones",true)}</div>
  </div>`;
}

export function related(productId, collectionId) {
  return `<section class="bs-layout bs-related" data-store-catalog data-collection="${collectionId}" data-exclude="${productId}">
    <header class="bs-heading"><h2>Del mismo drop</h2></header>
    <div class="bs-grid" data-store-cards aria-busy="true">
      ${products.filter(x=>x.collectionId===collectionId && x.productId!==productId).map(p=>productCard(p)).join("")}
    </div></section>`;
}

export function legacyPdp(id,zoom) {
  const p = products.find(p=>p.productId===id);
  const collection = collectionById(p.collectionId);
  return `<div class="bs-pdp-wrap">
    ${crumbs([["Collections","/collections"],[collection.name,collection.path],[p.name,null]])}
    <article class="bs-pdp product-card" data-product-card data-card-id="${id}" data-product-id="${id}" data-legacy-pdp data-purchase-product="${id}"
      ${p.collectionId==="dragon-ball-z"?'data-catalog="dbz"':""}>
      <div class="bs-pdp-visual">
        <div class="product-media" data-product-carousel aria-label="Vistas de ${p.name}">
          ${p.images.map((img,i)=>`<img class="gallery-slide${i?"":" is-active"}" data-gallery-slide src="${img.src}"
            width="${img.width}" height="${img.height}" draggable="false" alt="${img.alt}" ${i?'loading="lazy" aria-hidden="true"':'fetchpriority="high"'}>`).join("")}
          ${zoom}
          <div class="gallery-controls">
            <button type="button" data-gallery-prev class="gallery-arrow" aria-label="Vista anterior">${icon("ChevronLeft")}</button>
            <output class="gallery-count" data-gallery-count>1 / 2</output>
            <button type="button" data-gallery-next class="gallery-arrow" aria-label="Vista siguiente">${icon("ChevronRight")}</button>
          </div>
        </div>
      </div>
      <div class="bs-pdp-info" id="compra">
        <p class="bs-pdp-family">${collection.name}</p>
        <h1 data-product-name>${p.name}</h1>
        <p class="bs-pdp-price" data-product-price>S/ ${(legacyPriceCents/100).toFixed(2)}</p>
        <p data-product-stock role="status">Consultando stock…</p>
        ${buyControls(legacySizes)}
        <details><summary>Medidas</summary><p>Consulta las medidas en el <a data-instagram-link href="https://www.instagram.com/blackswords_official/">Instagram oficial</a>.</p></details>
        <details><summary>Entrega y pago</summary><p>Coordinación por WhatsApp. Pago por Yape. <span data-checkout-delivery-note>Envío por cotizar.</span></p></details>
      </div>
    </article>${related(id,p.collectionId)}
  </div>`;
}

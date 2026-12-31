import { formatPrice } from "../catalog/index.js";

export const escapeHtml = value => String(value).replace(/[&<>"']/g,ch=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;",
})[ch]);

export function cardStock(product) {
  const states = product.variants.map(v=>v.stockState);
  if (states.includes("loading")) return {state:"loading", label:"Consultando stock…"};
  if (states.includes("error")) return {state:"error", label:"No se pudo consultar el stock"};
  if (states.includes("available")) return {state:"available", label:"Disponible"};
  if (states.every(s=>s==="sold-out")) return {state:"sold-out", label:"Agotado"};
  if (states.includes("unavailable")) return {state:"unavailable", label:"No disponible"};
  return {state:"unconfigured", label:"Stock por confirmar"};
}

export function cardPrice(product) {
  const available = product.variants.filter(v=>v.stockState==="available");
  const variants = available.length ? available : product.variants;
  const prices = variants.map(v=>v.priceCents);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const formatted = formatPrice.format(min/100);
  if (min === max) return formatted;
  return available.length ? "Desde " + formatted : formatted + " – " + formatPrice.format(max/100);
}

const media = (img, index) => `<img src="${escapeHtml(img.src)}"
  ${img.srcset ? `srcset="${escapeHtml(img.srcset)}" sizes="(max-width:600px) 46vw, (max-width:1000px) 30vw, 23vw"` : ""}
  width="${img.width}" height="${img.height}" alt="${escapeHtml(img.alt)}" data-card-side="${img.side}"
  loading="lazy" decoding="async" ${index ? "hidden" : ""}>`;

// The link navigates to the original purchase surface; this component never adds to a cart.
export function productCard(product,{quick = false} = {}) {
  const {state,label} = cardStock(product);
  const name = escapeHtml(product.name);
  const href = escapeHtml(product.href);
  return `<article class="bs-card" data-stock-state="${state}">
    <div class="bs-media">${product.images.map(media).join("")}</div>
    <div class="bs-views" role="group" aria-label="Vistas de ${name}">
      <button type="button" class="bs-button bs-button--secondary" data-show-side="front" aria-pressed="true">Frente</button>
      <button type="button" class="bs-button bs-button--secondary" data-show-side="back" aria-pressed="false">Espalda</button>
    </div>
    <h3>${name}</h3>
    <p class="bs-price">${cardPrice(product)}</p>
    <p class="bs-stock">${label}</p>
    <a class="bs-button bs-card-link" href="${href}" aria-label="Ver prenda: ${name}">Ver prenda</a>
    ${quick && product.collectionId==="shinobi-legacy" ?
      `<button class="bs-button bs-button--secondary" type="button" data-quick-design="${escapeHtml(product.productId)}" aria-haspopup="dialog">Compra rápida</button>` : ""}
  </article>`;
}

export function bindCardGallery(root) {
  root.addEventListener("click", event => {
    const button = event.target.closest("[data-show-side]");
    if (!button) return;
    const card = button.closest(".bs-card");
    for (const image of card.querySelectorAll("[data-card-side]")) {
      image.hidden = image.dataset.cardSide !== button.dataset.showSide;
    }
    for (const view of card.querySelectorAll("[data-show-side]")) {
      view.setAttribute("aria-pressed", String(view === button));
    }
  });
}

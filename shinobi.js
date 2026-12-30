import {
  chapter, flames, fabrics, items, productPath, photoPath, imageAlt, skuFor, money,
  cartLines, setQuantity, normalizeShinobi, quote, orderText
} from "./shinobi-data.js";

import { fabricSelection } from "./modules/routes.js";

const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const cartDialog = one("[data-cart]");
const quick = one("[data-quick-shop]");
const bag = one("[data-open-cart]");
const key = "black-swords:shinobi:1";
let config = { shinobi: normalizeShinobi() };
let cart = {};
let fabric = fabrics[0];

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    cart = Object.fromEntries(items.filter(({sku}) =>
      Number.isSafeInteger(saved?.[sku]) && saved[sku] > 0).map(({sku}) => [sku,saved[sku]]));
  } catch { /* Keep the in-memory cart if browser storage is unavailable. */ }
}
function saveCart() {
  try { localStorage.setItem(key, JSON.stringify(cart)); } catch { /* Session only. */ }
  refresh();
}

function infoFor(panel) {
  const flame = flames.find(f => f.id === panel.dataset.flame);
  const sku = skuFor(flame,fabric);
  const quantity = Number(panel.querySelector("output").value);
  const stock = config.shinobi.stock[sku];
  const remaining = Math.max(0, stock - (cart[sku] || 0));
  return { flame, sku, quantity, stock, remaining };
}

const status = stock => stock === null ? "Pendiente" : stock ? "Disponible" : "Agotado";
function controls(el, amount, limit) {
  el.querySelector("output").value = amount;
  el.querySelector('[data-delta="-1"]').disabled = amount <= 1 || !limit;
  el.querySelector('[data-delta="1"]').disabled = amount >= limit;
}
function updatePanel(panel) {
  const { flame, sku, quantity, stock, remaining } = infoFor(panel);
  const count = Math.min(quantity, remaining || 1);
  controls(panel,count,remaining);
  for (const button of panel.querySelectorAll("[data-fabric]")) {
    const option = fabrics.find(v => v.id === button.dataset.fabric);
    button.setAttribute("aria-pressed", String(fabric === option));
    button.querySelector("small").textContent = status(config.shinobi.stock[skuFor(flame,option)]);
  }
  panel.querySelector("[data-price]").textContent = money(fabric.cents);
  if (panel.classList.contains("sl-product")) {
    one(".sl-mobile-buy span").textContent = fabric.name + " · " + money(fabric.cents);
  }
  panel.querySelector("[data-version]").textContent = fabric.name;
  panel.querySelector("[data-sku]").textContent = sku;
  panel.querySelector("[data-state]").textContent = stock && !remaining ? "Todo en carrito" : status(stock);
  const submit = panel.querySelector("[data-add]");
  submit.disabled = count > remaining;
  submit.textContent = stock === null ? "Stock pendiente" : !stock ? "Agotado" :
    !remaining ? "Máximo en carrito" : "Agregar al carrito";
  const link = panel.querySelector("[data-detail]");
  if (link) link.href = productPath(flame) + "?fabric=" + fabric.id;
}
function updatePanels() {
  all(".sl-panel").forEach(updatePanel);
}
function selectSide(el, side) {
  el.dataset.view = side;
  for (const button of el.querySelectorAll("[data-side]")) button.setAttribute("aria-pressed",String(button.dataset.side === side));
  for (const image of el.querySelectorAll("[data-side-image]")) {
    const active = image.dataset.sideImage === side;
    image.classList.toggle("is-active",active);
    image.setAttribute("aria-hidden",String(!active));
  }
}
function selectFlame(panel, f) {
  panel.dataset.flame = f.id;
  panel.style.setProperty("--accent",f.accent);
  panel.style.setProperty("--ambient",f.ambient);
  panel.querySelector("[data-index]").textContent = "0" + (flames.indexOf(f)+1) + " / 04";
  for (const prop of ["name","inspiration","motto","description"]) {
    const node = panel.querySelector("[data-" + prop + "]");
    if (node) node.textContent = f[prop];
  }
  for (const b of panel.querySelectorAll("[data-pick]")) b.setAttribute("aria-pressed",String(b.dataset.pick===f.id));
  for (const img of panel.querySelectorAll("[data-side-image]")) {
    const side = img.dataset.sideImage;
    img.width = f.width;
    img.height = f.height;
    img.alt = imageAlt(f,side);
    img.srcset = photoPath(f,side,true) + " 512w, " + photoPath(f,side) + " " + f.width + "w";
    img.src = photoPath(f,side);
  }
  panel.querySelector("output").value = "1";
  selectSide(panel,"front");
  updatePanel(panel);
}
function wireView(el) {
  const media = el.querySelector(".sl-images");
  let start;
  let ignoreUntil = 0;
  media.addEventListener("pointerdown", e => {
    if (e.isPrimary && !e.target.closest("button")) start = e;
  });
  media.addEventListener("pointercancel", () => { start = null; });
  media.addEventListener("pointerup", e => {
    if (e.pointerId !== start?.pointerId) return;
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < Math.max(36, Math.abs(dy)*1.25)) return;
    ignoreUntil = Date.now() + 350;
    selectSide(el,el.dataset.view === "back" ? "front" : "back");
  });
  media.addEventListener("click",e => { if (Date.now() < ignoreUntil) e.preventDefault(); });
  for (const btn of el.querySelectorAll("[data-side]")) btn.onclick = () => selectSide(el,btn.dataset.side);
}

function wirePanel(panel) {
  wireView(panel);
  panel.addEventListener("click", e => {
    const button = e.target.closest("button");
    if (!button) return;
    const { pick, next, fabric: chosen, delta } = button.dataset;
    const { flame, sku, quantity, remaining } = infoFor(panel);
    if (next || pick) {
      const index = (flames.indexOf(flame) + Number(next) + flames.length) % flames.length;
      selectFlame(panel,pick ? flames.find(f => f.id === pick) : flames[index]);
    } else if (chosen) {
      fabric = fabrics.find(v => v.id === chosen);
      updatePanels();
    } else if (delta) {
      controls(panel,quantity+Number(delta),remaining);
    } else if (button.hasAttribute("data-add") && quantity <= remaining) {
      if (!setQuantity(cart,sku,(cart[sku] || 0)+quantity,config.shinobi.stock)) return;
      panel.querySelector("output").value = "1";
      saveCart();
      quick?.close();
      cartDialog.showModal();
    }
  });
}

function renderCart() {
  const lines = cartLines(cart,config.shinobi.stock);
  const count = lines.reduce((sum,l) => sum+l.quantity,0);
  const badge = bag.querySelector("[data-bag-count]");
  badge.hidden = !count;
  badge.textContent = count;
  bag.setAttribute("aria-label","Carrito de Shinobi Legacy: " + count);
  const list = cartDialog.querySelector("[data-lines]");
  list.replaceChildren();
  for (const line of lines) {
    const row = one("#cart-line").content.firstElementChild.cloneNode(true);
    const {sku,flame,fabric: choice,quantity,available,subtotal} = line;
    row.dataset.sku = sku;
    row.querySelector("img").src = photoPath(flame,"front",true);
    row.querySelector("h3").textContent = flame.name;
    row.querySelector("p").textContent = choice.name + " · Talla única";
    row.querySelector("small").textContent = sku + " · " + money(choice.cents) + " c/u";
    row.querySelector("b").textContent = money(subtotal);
    const stock = config.shinobi.stock[sku];
    if (!available) row.querySelector("span").textContent = stock ? "Quedan " + stock : status(stock);
    controls(row,quantity,stock);
    list.append(row);
  }
  const valid = quote(cart,config);
  cartDialog.querySelector(".sl-total output").value = money(lines.reduce((sum,l) => sum+l.subtotal,0));
  cartDialog.querySelector("[data-checkout]").disabled = !valid;
  cartDialog.querySelector("[data-cart-note]").textContent = !count ? "Tu carrito está vacío." :
    valid ? config.deliveryNote : "Ajusta las cantidades o quita las prendas sin stock.";
}
function refresh() {
  for (const card of all("[data-card]")) {
    const f = flames.find(v=>v.id===card.dataset.card);
    const stocks = fabrics.map(v=>config.shinobi.stock[skuFor(f,v)]);
    const available = fabrics.filter((v,i)=>stocks[i]>0);
    card.querySelector("[data-start]").textContent = available.length ?
      (available.length > 1 ? "Desde " : "") + money(available[0].cents)
      : stocks.includes(null) ? "Stock por confirmar" : "Agotado";
  }
  updatePanels();
  renderCart();
}

cartDialog.addEventListener("click", e => {
  const button = e.target.closest("button");
  const row = button?.closest("[data-sku]");
  if (!row) return;
  const sku = row.dataset.sku;
  const amount = button.hasAttribute("data-remove") ? 0 : cart[sku] + Number(button.dataset.delta);
  if (!setQuantity(cart,sku,Math.min(amount,config.shinobi.stock[sku] ?? 0),config.shinobi.stock)) return;
  saveCart();
  const target = cartDialog.querySelector(`[data-sku="${sku}"] [data-delta="${button.dataset.delta}"]:enabled`);
  (target || cartDialog.querySelector("[data-close]")).focus({preventScroll:true});
});
bag.onclick = () => cartDialog.showModal();
cartDialog.querySelector(".sl-link").onclick = () => cartDialog.close();
for (const dialog of all(".sl-dialog")) {
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  dialog.addEventListener("click", e => {
    if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left) dialog.close();
  });
}

function initHero(hero) {
  const track = hero.querySelector(".sl-track");
  const buttons = [...hero.querySelectorAll(".sl-steps button")];
  buttons.forEach((b,i) => b.onclick = () => track.scrollTo({left:i*track.clientWidth,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"}));
  track.addEventListener("scroll", () => {
    const index = Math.round(track.scrollLeft/track.clientWidth);
    buttons.forEach((b,i) => b.setAttribute("aria-pressed",String(index===i)));
  }, {passive:true});
}

export const cartId = "shinobi-cart";
export function checkoutProduct() {
  const current = quote(cart,config);
  return current && { id:cartId, name:current.summary, price:current.subtotal/100,
    discountsEnabled:config.shinobi.discountsEnabled, designId:chapter, available:true, stock:null };
}
export async function verifyOrder(code, price) {
  const current = quote(cart,config,code);
  if (!current || current.total !== Math.round(price*100)) throw Error("Revisa las prendas del carrito.");
  const response = await fetch("/api/shinobi-quote",{
    method:"POST", headers:{"Content-Type":"application/json"},body:JSON.stringify({cart,code})
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Error(result.error || "Revisa el stock.");
  if (result.summary !== current.summary || result.total !== current.total || result.code !== current.code)
    throw Error("El pedido cambió. Revisa el carrito antes de continuar.");
  return orderText(result);
}
export function initShinobi(openCheckout) {
  readCart();
  window.addEventListener("storage", e => {
    if (e.key === key || e.key === null) { readCart(); refresh(); }
  });
  window.addEventListener("pageshow", e => { if (e.persisted) { readCart(); refresh(); } });
  const selected = fabricSelection(new URLSearchParams(location.search).get("fabric"));
  fabric = fabrics.find(v=>v.id===selected) || fabrics[0];
  const gallery = one(".sl-product .sl-visual");
  if (gallery && "IntersectionObserver" in window) {
    const bar = one(".sl-mobile-buy");
    new IntersectionObserver(([entry]) => {
      bar.classList.toggle("is-visible", entry.isIntersecting);
    }, {rootMargin:"-155px 0px 0px"}).observe(gallery);
  }
  all(".sl-hero").forEach(initHero);
  all(".sl-panel").forEach(wirePanel);
  for (const card of all("[data-card]")) {
    wireView(card);
    card.querySelector("[data-quick]").onclick = () => {
      selectFlame(quick.querySelector(".sl-panel"),flames.find(f=>f.id===card.dataset.card));
      quick.showModal();
      quick.scrollTop = 0;
    };
  }
  document.addEventListener("click",event=>{
    const trigger = event.target.closest("[data-quick-design]");
    if (!trigger || !quick) return;
    const flame = flames.find(f=>f.id===trigger.dataset.quickDesign);
    if (!flame) return;
    selectFlame(quick.querySelector(".sl-panel"),flame);
    quick.showModal();
    quick.scrollTop = 0;
  });
  cartDialog.querySelector("[data-checkout]").onclick = () => {
    if (!checkoutProduct()) return;
    cartDialog.close();
    openCheckout(cartId,bag);
  };
}

export function renderShinobi(published) {
  config = published;
  refresh();
  const detail = one(".sl-product");
  if (!detail) return;
  const f = flames.find(v=>v.id===detail.dataset.flame);
  const url = one('link[rel="canonical"]').href;
  const schema = one("#sl-schema") || document.createElement("script");
  schema.id = "sl-schema";
  schema.type = "application/ld+json";
  schema.textContent = JSON.stringify({
    "@context":"https://schema.org", "@type":"ProductGroup", productGroupID:f.id,
    name:f.name, description:f.description, url, variesBy:"https://schema.org/material",
    brand:{"@type":"Brand",name:"Black Swords"},
    hasVariant:fabrics.map(v=>{
      const sku = skuFor(f,v);
      const stock = published.shinobi.stock[sku];
      return { "@type":"Product", sku, name:f.name + " / " + v.name, size:"Única", material:v.label,
        image:["front","back"].map(side=>new URL(photoPath(f,side),url).href),
        offers:{"@type":"Offer", priceCurrency:"PEN", price:v.cents/100, url:url+"?fabric="+v.id,
          availability: stock === null ? undefined : "https://schema.org/"+(stock ? "InStock" : "OutOfStock")} };
    })
  });
  document.head.append(schema);
}

export function renderShinobiAdmin(settings, createField) {
  one("[data-sl-discounts]").checked = settings.discountsEnabled;
  one("[data-sl-admin]").replaceChildren(...flames.map(f=>{
    const row = document.createElement("fieldset");
    const title = document.createElement("legend");
    title.textContent = f.name;
    row.append(title);
    for (const v of fabrics) {
      const sku = skuFor(f,v);
      const field = createField({label:v.name+" · "+money(v.cents), type:"number", value:settings.stock[sku] ?? ""});
      Object.assign(field.querySelector("input"),{min:"0", step:"1", inputMode:"numeric", name:sku});
      const label = document.createElement("small");
      label.textContent = sku;
      field.append(label);
      row.append(field);
    }
    return row;
  }));
}
export function readShinobiAdmin() {
  return normalizeShinobi({discountsEnabled:one("[data-sl-discounts]").checked,
    stock:Object.fromEntries(all("[data-sl-admin] input").map(input=>[input.name,input.valueAsNumber]))});
}

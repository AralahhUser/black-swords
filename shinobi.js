import { flames, fabrics, productPath, photoPath, imageAlt, skuFor, money, normalizeShinobi } from "./shinobi-data.js";
import { addToCart, stockFor } from "./modules/commerce/ui.js";

import { fabricSelection } from "./modules/routes.js";

const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const quick = one("[data-quick-shop]");
let fabric = fabrics[0];

function infoFor(panel) {
  const flame = flames.find(f => f.id === panel.dataset.flame);
  const sku = skuFor(flame,fabric);
  const quantity = Number(panel.querySelector("output").value);
  return { flame, sku, quantity, ...stockFor(sku) };
}

const status = {loading:"Consultando stock…", error:"No se pudo consultar el stock", unconfigured:"Stock por confirmar",
  "sold-out":"Agotado", available:"Disponible", unavailable:"No disponible"};
function controls(el, amount, limit) {
  el.querySelector("output").value = amount;
  el.querySelector('[data-delta="-1"]').disabled = amount <= 1 || !limit;
  el.querySelector('[data-delta="1"]').disabled = amount >= limit;
}
function updatePanel(panel) {
  const { flame, sku, quantity, state, remaining } = infoFor(panel);
  const count = Math.min(quantity, remaining || 1);
  controls(panel,count,remaining);
  for (const button of panel.querySelectorAll("[data-fabric]")) {
    const option = fabrics.find(v => v.id === button.dataset.fabric);
    button.setAttribute("aria-pressed", String(fabric === option));
    button.querySelector("small").textContent = status[stockFor(skuFor(flame,option)).state];
  }
  panel.querySelector("[data-price]").textContent = money(fabric.cents);
  if (panel.classList.contains("sl-product")) {
    one(".sl-mobile-buy span").textContent = fabric.name + " · " + money(fabric.cents);
  }
  panel.querySelector("[data-version]").textContent = fabric.name;
  panel.querySelector("[data-sku]").textContent = sku;
  panel.querySelector("[data-state]").textContent = state==="available" && !remaining ? "Todo en carrito" : status[state];
  const submit = panel.querySelector("[data-add]");
  submit.disabled = count > remaining;
  submit.textContent = state !== "available" ? status[state] :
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
      if (addToCart(sku,quantity,()=>quick?.close())) {
        panel.querySelector("output").value = "1";
        updatePanel(panel);
      }
    }
  });
}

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

export function initShinobi() {
  document.addEventListener("black-swords:cart-change",updatePanels);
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
  document.addEventListener("click",event=>{
    const trigger = event.target.closest("[data-quick-design]");
    if (!trigger || !quick) return;
    const flame = flames.find(f=>f.id===trigger.dataset.quickDesign);
    if (!flame) return;
    selectFlame(quick.querySelector(".sl-panel"),flame);
    quick.showModal();
    quick.scrollTop = 0;
  });
}

export function renderShinobi(published) {
  updatePanels();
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

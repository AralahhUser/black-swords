import { variants, photo } from "./kuro-data.js";

function initLooks(hero) {
  const image = hero.querySelector(".kd-photo img");
  const caption = hero.querySelector(".kd-caption");
  const buttons = [...hero.querySelectorAll("[data-look]")];
  let selected = buttons.findIndex(b => b.matches('[aria-pressed="true"]'));
  let start;
  const select = async index => {
    selected = (index + buttons.length) % buttons.length;
    const button = buttons[selected];
    const item = variants.find(v => v.id === button.dataset.look);
    const next = new Image();
    next.sizes = image.sizes;
    next.srcset = photo(item, "front", 512) + " 512w, " + photo(item, "front") + " 1024w";
    next.src = photo(item, "front");
    // Keep the current look visible while the next photo decodes on mobile.
    try { await next.decode(); } catch { return; }
    if (button !== buttons[selected]) return;
    image.srcset = next.srcset;
    image.src = next.src;
    image.alt = item.name + ", estampado " + item.color + ", frente";
    caption.href = item.path;
    caption.querySelector("span").textContent = item.name;
    caption.querySelector("strong").textContent = item.color;
    for (const b of buttons) b.setAttribute("aria-pressed", String(b === button));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      image.animate([{opacity: .55}, {opacity: 1}], {duration: 320, easing: "ease-out"});
    }
  };
  buttons.forEach((button, i) => button.addEventListener("click", () => select(i)));
  image.addEventListener("pointerdown", e => { if (e.isPrimary) start = e; });
  image.addEventListener("pointercancel", () => { start = null; });
  image.addEventListener("pointerup", e => {
    if (e.pointerId !== start?.pointerId) return;
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.3)) select(selected + (dx < 0 ? 1 : -1));
  });
}

function initCatalog(catalog) {
  const grid = catalog.querySelector(".kd-grid");
  for (const key of ["columns", "view"]) {
    const buttons = catalog.querySelectorAll(".kd-views [data-" + key + "]");
    buttons.forEach(button => button.addEventListener("click", () => {
      grid.dataset[key] = button.dataset[key];
      for (const b of buttons) b.setAttribute("aria-pressed", String(b === button));
    }));
  }
}

function initZoom(button) {
  const product = button.closest("[data-product-carousel]");
  const dialog = detailDialog;
  const viewport = dialog.querySelector("div");
  button.addEventListener("click", () => {
    const slide = product.querySelector(".gallery-slide.is-active");
    const detail = new Image();
    detail.draggable = false;
    detail.alt = slide.alt;
    detail.src = slide.src;
    viewport.replaceChildren(detail);
    dialog.showModal();
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
    viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
  });
}

document.querySelectorAll(".kd-hero").forEach(initLooks);
document.querySelectorAll(".kd-catalog").forEach(initCatalog);
const detailDialog = document.querySelector(".kd-detail");
detailDialog?.querySelector("button").addEventListener("click", () => detailDialog.close());
document.querySelectorAll(".kd-zoom").forEach(initZoom);

export function renderKuro(products) {
  for (const node of document.querySelectorAll("[data-kd-id]")) {
    const product = products.find(p => p.id === node.dataset.kdId);
    if (!product) continue;
    const { price, complete, available, stock } = product;
    node.dataset.available = String(available);
    node.querySelector("[data-kd-price]").textContent = "S/ " + price.toFixed(2);
    node.querySelector("[data-kd-status]").textContent = !complete ? "Stock por confirmar" : available ? "Disponible" : "Agotado";
    const buy = node.querySelector("[data-kd-buy]");
    if (!buy) continue;
    buy.disabled = !available;
    buy.textContent = available ? "Comprar" : complete ? "Agotado" : "Compra no disponible";
    document.querySelector("#kd-schema")?.remove();
    if (!complete) continue;
    const schema = document.createElement("script");
    schema.type = "application/ld+json";
    schema.id = "kd-schema";
    const url = document.querySelector('link[rel="canonical"]').href;
    schema.textContent = JSON.stringify({
      "@context":"https://schema.org", "@type":"Product", name:product.name, sku:product.id,
      description:product.description, color:product.color, brand:{"@type":"Brand",name:"Black Swords"},
      image:["front","back"].map(side => new URL(photo(product,side),url).href),
      offers:{"@type":"Offer", url, priceCurrency:"PEN", price,
        availability:"https://schema.org/" + (stock > 0 ? "InStock" : "OutOfStock")},
    });
    document.head.append(schema);
  }
}

export function renderKuroAdmin(config, createField) {
  const list = document.querySelector("[data-kd-admin]");
  list.replaceChildren();
  document.querySelector("[data-kd-discounts]").checked = config.discountsEnabled;
  for (const product of config.products) {
    const item = variants.find(v => v.id === product.id);
    const row = document.createElement("div");
    row.className = "admin-product-row";
    row.dataset.kdRow = product.id;
    const print = document.createElement("div");
    print.className = "kd-admin-print";
    print.style.setProperty("--swatch", item.swatch);
    const design = document.createElement("small");
    design.textContent = item.name;
    print.append(design, item.color);
    const field = createField({ label:"Stock", type:"number", value:product.stock ?? "" });
    const input = field.querySelector("input");
    Object.assign(input, { name:"stock", min:"0", step:"1", inputMode:"numeric" });
    input.setAttribute("aria-label", "Stock de " + item.color);
    row.append(print, field);
    list.append(row);
  }
}

export function readKuroAdmin() {
  return {
    discountsEnabled: document.querySelector("[data-kd-discounts]").checked,
    products: [...document.querySelectorAll("[data-kd-row]")].map(row => ({
      id: row.dataset.kdRow,
      stock: row.querySelector("[name=stock]").valueAsNumber,
    })),
  };
}

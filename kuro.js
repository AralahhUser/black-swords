import { variants, photo } from "./kuro-data.js";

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

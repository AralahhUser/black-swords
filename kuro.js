import { variants, photo } from "./kuro-data.js";

export function renderKuro(products) {
  for (const node of document.querySelectorAll("[data-kd-id]")) {
    const product = products.find(p => p.id === node.dataset.kdId);
    if (!product) continue;
    const { price, sizes, complete, available, stock } = product;
    node.querySelector("[data-kd-price]").textContent = price === null ? "Precio por confirmar" : "S/ " + price.toFixed(2);
    node.querySelector("[data-kd-status]").textContent = !complete ? "Venta pendiente" : available ? "Disponible" : "Agotado";
    const buy = node.querySelector("[data-kd-buy]");
    if (!buy) continue;
    buy.disabled = !available;
    buy.textContent = available ? "Comprar" : complete ? "Agotado" : "Compra no disponible";
    const sizeBox = node.querySelector("[data-kd-sizes]");
    if (sizes.length && available) {
      sizeBox.replaceChildren("Talla");
      const choices = document.createElement("span");
      choices.className = "kd-options";
      for (const size of sizes) {
        const label = document.createElement("label");
        const input = document.createElement("input");
        Object.assign(input, { type: "radio", name: "kd-size", value: size });
        const text = document.createElement("span");
        text.textContent = size;
        label.append(input, text);
        choices.append(label);
      }
      sizeBox.append(choices);
    } else sizeBox.textContent = sizes.length ? "Tallas: " + sizes.join(", ") : "Tallas por confirmar";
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
    row.append(createField({ label:item.name, value:item.color, readOnly:true }));
    for (const [key,label] of [["price","Precio (S/)"],["stock","Stock"],["sizes","Tallas"]]) {
      const field = createField({ label, type:key === "sizes" ? "text" : "number",
        value:key === "sizes" ? product.sizes.join(", ") : product[key] ?? "" });
      const input = field.querySelector("input");
      input.name = key;
      if (key === "price") { input.min = "0.01"; input.step = "0.01"; }
      if (key === "stock") input.min = "0";
      row.append(field);
    }
    list.append(row);
  }
}

export function readKuroAdmin() {
  return {
    discountsEnabled: document.querySelector("[data-kd-discounts]").checked,
    products: [...document.querySelectorAll("[data-kd-row]")].map(row => ({
      id: row.dataset.kdRow,
      price: row.querySelector("[name=price]").valueAsNumber,
      stock: row.querySelector("[name=stock]").valueAsNumber,
      sizes: row.querySelector("[name=sizes]").value.split(","),
    })),
  };
}

export function setCheckoutSizes(sizes, selected) {
  const options = document.querySelector(".size-options");
  options.replaceChildren(...sizes.map(size => {
    const label = document.createElement("label");
    label.className = "size-option";
    const input = document.createElement("input");
    Object.assign(input,{name:"size",type:"radio",value:size,required:true,checked:size === selected});
    const text = document.createElement("span");
    text.textContent = "Talla " + size;
    label.append(input,text);
    return label;
  }));
}

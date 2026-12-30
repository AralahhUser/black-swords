import { catalogSnapshot } from "../catalog/index.js";
import { filtersFrom, filterProducts } from "../catalog/filter.js";
import { collections } from "../collections/registry.js";
import { bindCardGallery, cardStock, productCard } from "./product-card.js";

let snapshot = catalogSnapshot();
let refresh;
const list = () => document.querySelectorAll("[data-store-catalog]");
const fromURL = () => filtersFrom(new URLSearchParams(location.search));
const applyForm = (form, values) => {
  for (const [k,v] of Object.entries(values)) if (form.elements.namedItem(k)) form.elements[k].value = v;
};
function syncURL(form) {
  const url = new URL(location.href);
  const params = filtersFrom(new FormData(form));
  for (const [key,value] of Object.entries(params)) {
    if (value) url.searchParams.set(key,value);
    else url.searchParams.delete(key);
  }
  history.replaceState(null,"",url);
}
function renderLists() {
  for (const root of list()) {
    const {collection,exclude} = root.dataset;
    const params = root.querySelector("[data-store-filters]") ? fromURL() : {};
    const products = filterProducts(snapshot.products, {...params,collection:collection || params.collection},collections)
      .filter(p=>p.productId!==exclude);
    const grid = root.querySelector("[data-store-cards]");
    grid.innerHTML = products.map(p=>productCard(p,{quick:root.hasAttribute("data-quick-list")})).join("");
    grid.setAttribute("aria-busy",String(snapshot.phase==="loading"));
    const status = root.querySelector("[data-store-status]");
    if (status) status.textContent = snapshot.phase==="loading" ? "Consultando stock…" :
      snapshot.phase==="error" ? "No se pudo consultar el stock." :
        products.length ? `${products.length} ${products.length===1?"diseño":"diseños"}` : "No hay prendas con estos filtros.";
    const retry = root.querySelector("[data-store-retry]");
    if (retry) retry.hidden = snapshot.phase!=="error";
  }
}
function renderPdp() {
  const legacy = document.querySelector("[data-legacy-pdp]");
  if (!legacy) return;
  const product = snapshot.products.find(p=>p.productId===legacy.dataset.productId);
  const stock = cardStock(product);
  legacy.querySelector("[data-product-stock]").textContent = stock.label;
  const buy = legacy.querySelector("[data-checkout-open]");
  buy.disabled = !["available","unconfigured"].includes(stock.state);
  buy.textContent = stock.state==="unconfigured" ? "Consultar compra" : stock.state==="available" ? "Comprar" : stock.label;
}
export function updateStoreView(phase,config) {
  snapshot = catalogSnapshot({phase,config});
  renderLists();
  renderPdp();
}

export function initStoreView(reload) {
  refresh = reload;
  bindCardGallery(document);
  for (const root of list()) {
    const form = root.querySelector("[data-store-filters]");
    const retry = root.querySelector("[data-store-retry]");
    retry?.addEventListener("click",()=>{updateStoreView("loading"); refresh();});
    for (const button of root.querySelectorAll("[data-store-columns]")) {
      button.addEventListener("click",()=>{
        root.querySelector("[data-store-cards]").dataset.columns = button.dataset.storeColumns;
        for (const option of root.querySelectorAll("[data-store-columns]")) option.setAttribute("aria-pressed",String(option===button));
      });
    }
    if (!form) continue;
    applyForm(form,fromURL());
    form.addEventListener("submit",event=>{event.preventDefault();syncURL(form);renderLists();});
    form.addEventListener("change",()=>{syncURL(form);renderLists();});
    form.addEventListener("reset",event=>{
      event.preventDefault();
      applyForm(form,filtersFrom(new URLSearchParams()));
      syncURL(form);renderLists();
    });
    window.addEventListener("popstate",()=>{applyForm(form,fromURL());renderLists();});
  }
}

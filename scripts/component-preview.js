import { catalogSnapshot } from "/modules/catalog/index.js";
import { bindCardGallery, productCard } from "/modules/ui/product-card.js";

const grid = document.querySelector(".bs-grid");
const status = document.querySelector("#catalog-state");
const retry = document.querySelector("#catalog-retry");
const params = new URLSearchParams(location.search);
let failOnce = params.get("state") === "error";
function render(phase, config) {
  const snapshot = catalogSnapshot({phase,config});
  const products = snapshot.products.filter(p=>!params.has("theme") ||
    !document.querySelector("main").dataset.theme || p.collectionId === params.get("theme"));
  grid.innerHTML = products.map(productCard).join("");
  grid.setAttribute("aria-busy",String(snapshot.phase === "loading"));
  status.textContent = {
    loading:"Consultando stock…", ready:products.length+" diseños · datos de prueba",
    error:"No se pudo cargar el catálogo.",
  }[snapshot.phase];
  retry.hidden = snapshot.phase !== "error";
}
async function load() {
  render("loading");
  try {
    const response = await fetch("/api/public-config" + (failOnce ? "?state=error" : ""));
    if (!response.ok) throw Error("Catalog unavailable");
    render("ready",await response.json());
  } catch {
    render("error");
  } finally {
    failOnce = false;
  }
}
retry.addEventListener("click",()=>{status.tabIndex = -1; status.focus(); load();});
bindCardGallery(grid);
load();

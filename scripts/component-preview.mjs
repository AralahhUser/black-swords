import { sharedShell } from "./shell.mjs";
import { collections, collectionById } from "../modules/collections/registry.js";
import { catalogSnapshot } from "../modules/catalog/index.js";
import { escapeHtml, productCard } from "../modules/ui/product-card.js";
import { icon } from "./kuro-icons.mjs";

export const demoPath = "/__v2/components";

export function componentPreview(theme) {
  const selected = collectionById(theme);
  const ref = selected ? demoPath+"?theme="+selected.id : demoPath;
  const navigation = [{name:"Global",id:null}, ...collections].map(({name,id})=>`
    <a class="bs-button bs-button--secondary" ${selected?.id === id || !selected && id===null ? 'aria-current="page"' : ""}
      href="${demoPath + (id ? "?theme=" + id : "")}">${escapeHtml(name)}</a>`).join("");
  const bag = `<button class="sl-bag" type="button" aria-label="Carrito en las páginas vigentes" disabled>${icon("ShoppingBag")}</button>`;
  const {products} = catalogSnapshot();
  return `<!doctype html><html lang="es-PE"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Black Swords 2.0 | Fase 01</title>
    <link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/modules/ui/shell.css">
    <link rel="stylesheet" href="/modules/ui/tokens.css"><link rel="stylesheet" href="/modules/ui/base.css">
    <link rel="stylesheet" href="/__preview/font.css">
    <script src="/__preview/guard.js"></script>
    <script type="module" src="/__preview/components.js"></script></head><body>
    ${sharedShell("header",{path:ref,buy:"/#catalogo",bag})}
    <main id="top" class="bs-view" ${selected ? `data-theme="${selected.theme}" style="--bs-theme-accent:${selected.accent}"` : ""}>
      <div class="bs-layout"><header class="bs-editorial">
        <p>Black Swords / Componentes</p><h1>${selected?.heading || "Catálogo global"}</h1>
      </header>
      <nav class="bs-directory" aria-label="Vistas de catálogo">${navigation}</nav>
      <h2>Prendas</h2>
      <div class="bs-state"><span id="catalog-state" role="status">Consultando stock…</span>
        <button class="bs-button bs-button--secondary" id="catalog-retry" type="button" hidden>Reintentar</button></div>
      <div class="bs-grid" aria-busy="true">
        ${products.filter(p=>!selected || p.collectionId===selected.id).map(productCard).join("")}
      </div></div>
    </main>${sharedShell("footer",{path:ref}).replace(/<a class="admin-link"[^]*?<\/a>/,"")}</div></body></html>`;
}

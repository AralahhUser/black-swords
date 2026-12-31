import { variants } from "../kuro-data.js";
import { chapter, flames, productPath } from "../shinobi-data.js";
import { collections } from "./collections/registry.js";
import { legacyDesigns } from "./catalog/legacy.js";

export const origin = "https://www.blackswords.lat";
export const canonical = path => new URL(path, origin).href;
export const homeAnchors = ["top", "drop", "dbz-drop", "catalogo", "collections"];
export const historicalPaths = ["/", "/collections/kuro-dynasty", chapter, ...variants.map(v=>v.path), ...flames.map(productPath)];
export const routes = [
  {path:"/", anchors:homeAnchors},
  {path:"/shop", anchors:["top","busqueda"]},
  {path:"/collections", anchors:["top"]},
  ...["/cart","/checkout","/admin"].map(path=>({path,anchors:["top"],noindex:true})),
  ...collections.filter(c=>c.path).map(c=>({path:c.path,theme:c.theme,
    anchors:c.path===chapter?["top","catalogo","choose","fabric"]:["top","catalogo"]})),
  ...variants.map(v=>({path:v.path, anchors:["top","compra"]})),
  ...flames.map(f=>({path:productPath(f), anchors:["top","compra"]})),
  ...legacyDesigns.map(p=>({path:"/products/"+p.id, anchors:["top","compra"]})),
];
export const outputPath = path => path === "/" ? "index.html" : path.slice(1) + ".html";
export const proposedAliases = {"/collections/shinobi-legacy":chapter};
export const plannedRoutes = [
  "/ayuda/*",
];
export const legacyProductHref = product => {
  return "/products/" + product.id;
};
export function homeLink(path, id) {
  return (path === "/" ? "" : "/") + "#" + id;
}
export function fabricSelection(value) {
  return value === "lightweight" || value === "heavyweight" ? value : null;
}

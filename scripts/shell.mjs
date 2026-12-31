import { readFile } from "node:fs/promises";
import { icon } from "./kuro-icons.mjs";
import { homeAnchors, homeLink } from "../modules/routes.js";
import { activeRelease } from "../modules/collections/registry.js";

const [header, footer] = await Promise.all(["header","footer"].map(part=>
  readFile(new URL(`../templates/${part}.html`,import.meta.url),"utf8")));

export function sharedShell(part, { path = "/", buy = "#catalogo", bag = "" } = {}) {
  let html = part === "header" ? header : footer;
  html = html.replaceAll("__ACTIVE_RELEASE_PATH__",activeRelease.path)
    .replaceAll("__ACTIVE_RELEASE_NAME__",activeRelease.name)
    .replaceAll("__ACTIVE_RELEASE_DESCRIPTION__",activeRelease.description);
  html = html.replace('class="cart-link" href="#collections"',`class="cart-link" href="${buy}"`)
    .replace('href="#collections">Ir a las prendas',`href="${path === "/" ? "#collections" : "#top"}">Ir a las prendas`)
    .replace("<!-- shinobi:bag -->",bag)
    .replace("<!-- shell:search -->", `<a href="/shop#busqueda" class="bs-search" aria-label="Buscar prendas" title="Buscar prendas">${icon("Search")}</a>`);
  if (["/collections","/shop"].includes(path)) html = html.replace('href="'+path+'"','href="'+path+'" aria-current="page"');
  if (path !== "/") {
    for (const id of homeAnchors.filter(id=>!["top","catalogo"].includes(id))) {
      html = html.replaceAll(`href="#${id}"`,`href="${homeLink(path,id)}"`);
    }
    html = html.replace('href="#top" aria-label','href="/" aria-label');
  }
  return html.replaceAll('src="./assets/','src="/assets/').trimEnd();
}

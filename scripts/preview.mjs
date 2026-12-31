// Read-only storefront preview. Never connect this process to the admin database.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { defaultConfig, normalizeConfig } from "../api/_lib/config.js";
import { previewConfig } from "../api/_lib/preview.js";
import { publicStore } from "../api/_lib/public-store.js";
import { componentPreview, demoPath } from "./component-preview.mjs";
import { createOrderQuote } from "../api/_lib/order-quote.js";
import { json } from "../api/_lib/http.js";

const dist = new URL("../dist/", import.meta.url);
const mime = {
  ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8",
  ".png":"image/png", ".webp":"image/webp", ".jpeg":"image/jpeg", ".xml":"application/xml",
};
const args = process.argv.slice(2);
const fixtures = args.includes("--fixtures");
const font = args.find(arg=>arg.startsWith("--font="))?.slice("--font=".length);
const port = Number(args.find(arg=>/^\d+$/.test(arg)) ?? (fixtures ? 4187 : 4186));
const guard = await readFile(new URL("./preview-guard.js",import.meta.url));
const components = await readFile(new URL("./component-preview.js",import.meta.url));
const localFont = font && fixtures ? await readFile(font) : null;
const noExternal = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; form-action 'none'; object-src 'none'; frame-src 'none'";
let config = fixtures ? previewConfig() : normalizeConfig(defaultConfig);
if (!fixtures) try {
  const response = await fetch("https://www.blackswords.lat/api/public-config", { signal:AbortSignal.timeout(3500) });
  if (response.ok) config = normalizeConfig(await response.json());
} catch {
  console.warn("Sin acceso al catálogo publicado. Usando los valores iniciales.");
}

const mockQuote = createOrderQuote(async()=>config,{preview:fixtures});
const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const {pathname,searchParams} = new URL(req.url, "http://localhost");
    if (fixtures) res.setHeader("Content-Security-Policy",noExternal);
    res.setHeader("X-Robots-Tag","noindex, nofollow");
    if (pathname === "/api/public-config" && req.method === "GET") {
      if (fixtures && searchParams.get("state") === "error") return json(res,503,{error:"Fallo simulado."});
      return json(res,200,publicStore(config,{preview:fixtures}));
    }
    if (fixtures && pathname === "/api/order-quote") return mockQuote(req,res);
    if (pathname.startsWith("/api/") || req.method !== "GET") {
      return json(res,403,{error:"Vista previa local de solo lectura."});
    }
    if (pathname === "/__preview/guard.js") {
      res.writeHead(200,{"Content-Type":mime[".js"]});
      return res.end(guard);
    }
    if (fixtures && pathname === demoPath) {
      res.writeHead(200,{"Content-Type":mime[".html"]});
      return res.end(componentPreview(searchParams.get("theme")));
    }
    if (fixtures && pathname === "/__preview/components.js") {
      res.writeHead(200,{"Content-Type":mime[".js"]});
      return res.end(components);
    }
    if (fixtures && pathname === "/__preview/font.css") {
      res.writeHead(200,{"Content-Type":mime[".css"]});
      return res.end(localFont ? '@font-face{font-family:Teko;src:url(/__preview/teko.woff2) format("woff2");font-weight:500 700;font-display:swap}' : "");
    }
    if (fixtures && localFont && pathname === "/__preview/teko.woff2") {
      res.writeHead(200,{"Content-Type":"font/woff2"});
      return res.end(localFont);
    }
    if (!/^\/[\w./-]*$/.test(pathname) || pathname.includes("..")) throw Error();
    const name = pathname === "/" ? "index.html" : pathname.slice(1) + (extname(pathname) ? "" : ".html");
    const type = mime[extname(name)];
    if (!type) throw Error();
    const data = await readFile(new URL(name,dist));
    res.writeHead(200,{"Content-Type":type});
    if (type === mime[".html"]) {
      let html = data.toString().replace("<head>",'<head><script src="/__preview/guard.js"></script>');
      if (fixtures) html = html.replace(/<link[^>]+href="https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/g, "")
        .replace("</head>",'<link rel="stylesheet" href="/__preview/font.css"></head>');
      return res.end(html);
    }
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("No encontrado");
  }
});
server.listen(port,"127.0.0.1",()=>{
  if (fixtures) console.log("Fixtures offline; formularios bloqueados.");
  console.log("Vista previa local: http://127.0.0.1:" + server.address().port);
});

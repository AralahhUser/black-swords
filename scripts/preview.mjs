// Read-only storefront preview. Never connect this process to the admin database.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { defaultConfig, normalizeConfig } from "../api/_lib/config.js";
import { json } from "../api/_lib/http.js";

const dist = new URL("../dist/", import.meta.url);
const mime = {
  ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8",
  ".png":"image/png", ".webp":"image/webp", ".jpeg":"image/jpeg", ".xml":"application/xml",
};
let config = normalizeConfig(defaultConfig);
try {
  const response = await fetch("https://www.blackswords.lat/api/public-config", { signal:AbortSignal.timeout(3500) });
  if (response.ok) config = normalizeConfig(await response.json());
} catch {
  console.warn("Sin acceso al catálogo publicado. Usando los valores iniciales.");
}

const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const {pathname} = new URL(req.url, "http://localhost");
    if (pathname === "/api/public-config" && req.method === "GET") return json(res,200,config);
    if (pathname.startsWith("/api/") || req.method !== "GET") {
      return json(res,403,{error:"Vista previa local de solo lectura."});
    }
    if (!/^\/[\w./-]*$/.test(pathname) || pathname.includes("..")) throw Error();
    const name = pathname === "/" ? "index.html" : pathname.slice(1) + (extname(pathname) ? "" : ".html");
    const type = mime[extname(name)];
    if (!type) throw Error();
    const data = await readFile(new URL(name,dist));
    res.writeHead(200,{"Content-Type":type});
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("No encontrado");
  }
});
server.listen(Number(process.argv[2] || 4186),"127.0.0.1",()=>{
  console.log("Vista previa local: http://127.0.0.1:" + server.address().port);
});

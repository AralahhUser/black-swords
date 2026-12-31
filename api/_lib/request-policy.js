import { isIP } from "node:net";
import { json } from "./http.js";

export function sameOrigin(req) {
  const { host, origin, "sec-fetch-site": site } = req.headers;
  if (!host || !origin || site === "cross-site") return false;
  try {
    const expected = new URL("https://" + host);
    if (["localhost","127.0.0.1","[::1]"].includes(expected.hostname)) expected.protocol = "http:";
    return origin === expected.origin;
  } catch {
    return false;
  }
}

export function requestLimit(limit, windowMs, now = Date.now) {
  const clients = new Map();
  return (req, res) => {
    // Only use the deployment platform's verified address, not client-supplied proxy chains.
    const raw = process.env.VERCEL ? req.headers?.["x-vercel-forwarded-for"] : req.socket?.remoteAddress;
    const key = typeof raw === "string" && isIP(raw) ? raw : "unknown";
    const time = now();
    for (const [id, item] of clients) if (item.until <= time) clients.delete(id);
    if (!clients.has(key) && clients.size < 4096) clients.set(key,{count:0,until:time+windowMs});
    const entry = clients.get(key);
    if (entry && ++entry.count <= limit) return true;
    json(res,429,{error:"Demasiados intentos. Espera un momento y vuelve a intentar."},
      {"Retry-After":String(Math.ceil(((entry?.until ?? time + windowMs)-time)/1000))});
    return false;
  };
}

import { hostedPreview } from "../modules/preview-mode.js";
import { previewConfig } from "./_lib/preview.js";
import { getStoreConfig } from "./_lib/db.js";
import { json, methodNotAllowed, readJson } from "./_lib/http.js";
import { quote } from "../shinobi-data.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  try {
    const body = await readJson(req);
    const published = hostedPreview ? previewConfig() : (await getStoreConfig()).published;
    const order = quote(body?.cart, published, body?.code);
    if (!order) return json(res, 409, { error: "Revisa las cantidades y el stock del carrito." });
    return json(res, 200, order);
  } catch (error) {
    return json(res, error.statusCode === 400 ? 400 : 503, { error: "No se pudo validar el pedido. Vuelve a intentarlo." });
  }
}

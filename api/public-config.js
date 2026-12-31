import { hostedPreview } from "../modules/preview-mode.js";
import { previewConfig } from "./_lib/preview.js";
import { getStoreConfig } from "./_lib/db.js";
import { json, methodNotAllowed } from "./_lib/http.js";
import { publicStore } from "./_lib/public-store.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  if (hostedPreview) return json(res,200,publicStore(previewConfig(),{preview:true}));
  try {
    const { published } = await getStoreConfig();
    return json(res, 200, publicStore(published));
  } catch (error) {
    console.error("public-config", error);
    return json(res, error.code === "DATABASE_NOT_CONFIGURED" ? 503 : 500, {
      error: "La configuración pública no está disponible todavía.",
    });
  }
}

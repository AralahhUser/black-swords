import { hostedPreview } from "../../modules/preview-mode.js";
import { previewDisabled } from "../_lib/preview.js";
import { createSessionCookie, verifyPassword } from "../_lib/auth.js";
import { getAdminUser } from "../_lib/db.js";
import { json, methodNotAllowed, readJson } from "../_lib/http.js";
import { requestLimit, sameOrigin } from "../_lib/request-policy.js";

const limitLogin = requestLimit(10,60_000);

export default async function handler(req, res) {
  if (hostedPreview) return previewDisabled(req,res);
  try {
    if (req.method === "GET") return json(res, 200, { configured: Boolean(await getAdminUser()) });
    if (req.method !== "POST") return methodNotAllowed(res, ["GET", "POST"]);
    if (!sameOrigin(req)) return json(res,403,{error:"Origen de solicitud no autorizado."});
    const body = await readJson(req,4096);
    if (body?.action === "logout") {
      return json(res, 200, { ok: true }, { "Set-Cookie": "bs_admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0" });
    }
    if (body?.action !== "login") {
      return json(res,400,{error:"Acción de administración no disponible."});
    }
    if (!limitLogin(req,res)) return;
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (id.length < 3 || id.length > 120 || password.length < 8 || password.length > 256) {
      return json(res, 400, { error: "Revisa el ID y la contraseña." });
    }
    const admin = await getAdminUser();
    if (!admin || admin.id !== id || !verifyPassword(password, admin.password_hash)) {
      return json(res, 401, { error: "ID o contraseña incorrectos." });
    }
    return json(res, 200, { ok: true }, { "Set-Cookie": createSessionCookie(req, admin.id) });
  } catch (error) {
    if ([400,413].includes(error.statusCode)) return json(res,error.statusCode,{error:"Solicitud inválida."});
    console.error("admin-auth", error);
    return json(res, error.code === "DATABASE_NOT_CONFIGURED" || error.code === "SESSION_SECRET_NOT_CONFIGURED" ? 503 : 500, {
      error: "El servicio de administración no está configurado todavía.",
    });
  }
}

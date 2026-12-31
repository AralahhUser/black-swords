import { json, methodNotAllowed, readJson } from "./http.js";
import { normalizeContact } from "../../modules/commerce/contact.js";
import { sameOrigin } from "./request-policy.js";

export function createAdminConfig({requireAdmin,getStoreConfig,publishConfig,saveDraft}) {
  return async (req,res)=>{
    try {
      const admin = await requireAdmin(req);
      if (!admin) return json(res,401,{error:"Sesión de administrador requerida."});
      if (req.method === "GET") {
        const stored = await getStoreConfig();
        return json(res,200,stored.draft || stored.published);
      }
      if (req.method !== "POST") return methodNotAllowed(res,["GET","POST"]);
      if (!sameOrigin(req)) return json(res,403,{error:"Origen de solicitud no autorizado."});
      const body = await readJson(req,65_536);
      if (!body?.config || typeof body.config !== "object" || Array.isArray(body.config) ||
          !["draft","publish"].includes(body.mode)) {
        return json(res,400,{error:"Solicitud de configuración inválida."});
      }
      const {whatsappConfirmed,whatsappNumber} = body.config;
      if ((whatsappNumber || whatsappConfirmed) && !normalizeContact(whatsappNumber)) {
        return json(res,400,{error:"Ingresa un celular de Perú válido para el WhatsApp de pedidos."});
      }
      if (body.mode === "publish" && body.confirmed !== true) {
        return json(res,400,{error:"Confirma la publicación antes de aplicar cambios."});
      }
      if (body.mode==="publish") await publishConfig(body.config);
      else await saveDraft(body.config);
      const updated = await getStoreConfig();
      return json(res,200,{ok:true,config:body.mode==="publish"?updated.published:updated.draft,mode:body.mode});
    } catch(error) {
      const unavailable = ["DATABASE_NOT_CONFIGURED","SESSION_SECRET_NOT_CONFIGURED"].includes(error.code);
      return json(res,[400,413].includes(error.statusCode)?error.statusCode:unavailable?503:500,
        {error:"No se pudo guardar la configuración."});
    }
  };
}

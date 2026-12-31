import { json, methodNotAllowed, readJson } from "./http.js";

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
      const body = await readJson(req);
      if (!body?.config || typeof body.config !== "object" || Array.isArray(body.config) ||
          !["draft","publish"].includes(body.mode)) {
        return json(res,400,{error:"Solicitud de configuración inválida."});
      }
      if (body.mode==="publish") await publishConfig(body.config);
      else await saveDraft(body.config);
      const updated = await getStoreConfig();
      return json(res,200,{ok:true,config:body.mode==="publish"?updated.published:updated.draft,mode:body.mode});
    } catch(error) {
      const unavailable = ["DATABASE_NOT_CONFIGURED","SESSION_SECRET_NOT_CONFIGURED"].includes(error.code);
      return json(res,error.statusCode===400?400:unavailable?503:500,{error:"No se pudo guardar la configuración."});
    }
  };
}

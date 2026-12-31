import { json, methodNotAllowed, readJson } from "./http.js";
import { quoteOrder } from "../../modules/commerce/quote.js";
import { checkoutContact } from "../../modules/commerce/contact.js";
import { requestLimit } from "./request-policy.js";

const errors = {
  "invalid-input":"La solicitud no es válida.", "invalid-lines":"Revisa las variantes y cantidades.",
  "invalid-quantity":"La cantidad no es válida.", "invalid-total":"El total no es válido.",
  "inventory-unavailable":"Cambió el stock. Revisa las cantidades en tu carrito.",
  "variant-unavailable":"Una variante ya no está disponible. Revisa el carrito.",
  "catalog-unavailable":"No se pudo verificar el catálogo. Intenta nuevamente.",
};

export function createOrderQuote(readPublished,{preview = false, limit = requestLimit(60,60_000)} = {}) {
  return async (req,res)=>{
    if (req.method!=="POST") return methodNotAllowed(res,["POST"]);
    if (!limit(req,res)) return;
    try {
      const body = await readJson(req,8192);
      const published = await readPublished();
      const result = quoteOrder(body,published);
      if (!result.ok) return json(res,result.status,{reason:result.reason,error:errors[result.reason],pools:result.pools});
      const contact = checkoutContact(published,{preview});
      return json(res,200,{...result,contact,deliveryNote:published.deliveryNote});
    } catch(error) {
      const status = [400,413].includes(error.statusCode) ? error.statusCode : 503;
      return json(res,status,{error:status===503 ? errors["catalog-unavailable"] : errors["invalid-input"]});
    }
  };
}

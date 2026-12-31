import { activeRelease } from "../../modules/collections/registry.js";
import { checkoutContact } from "../../modules/commerce/contact.js";

export function publicStore(config,{preview = false} = {}) {
  const whatsappNumber = checkoutContact(config,{preview});
  const { catalogVersion, instagramUrl, tiktokUrl, deliveryNote, discountsEnabled,
    legacyDiscountsEnabled, products, legacyProducts, kuro, shinobi } = config;
  return {
    catalogVersion, instagramUrl, tiktokUrl, deliveryNote, discountsEnabled, legacyDiscountsEnabled,
    products, legacyProducts, kuro, shinobi,
    activeRelease:{id:activeRelease.id,name:activeRelease.name,path:activeRelease.path},
    whatsappNumber, whatsappConfirmed:Boolean(whatsappNumber) && !preview,
    contactState:preview ? "preview" : whatsappNumber ? "confirmed" : "unconfigured",
    ...(preview ? {preview:true} : {}),
  };
}

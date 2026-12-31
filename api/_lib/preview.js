import { fixtureConfig } from "../../scripts/catalog-fixtures.mjs";
import { json } from "./http.js";
import { previewContact } from "../../modules/commerce/contact.js";

export function previewConfig() {
  return {...fixtureConfig(),whatsappNumber:previewContact,preview:true};
}
export function previewDisabled(_req,res) {
  return json(res,403,{error:"Administración deshabilitada en el Preview."});
}

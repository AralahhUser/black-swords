import { fixtureConfig } from "../../scripts/catalog-fixtures.mjs";
import { json } from "./http.js";

export function previewConfig() {
  return {...fixtureConfig(),whatsappNumber:"00000000000",preview:true};
}
export function previewDisabled(_req,res) {
  return json(res,403,{error:"Administración deshabilitada en el Preview."});
}

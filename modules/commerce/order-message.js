import { formatPrice } from "../catalog/index.js";

export const pickup = "Recojo coordinado";
export const deliveryOptions = [pickup,"Entrega en Lima Metropolitana","Envío a provincias"];
export const money = cents => formatPrice.format(cents/100);
export const variantLabel = attributes => [
  attributes.fabric === "lightweight" ? "Lightweight" : attributes.fabric === "heavyweight" ? "Heavyweight" : "",
  attributes.size ? "Talla " + attributes.size : "",
  attributes.print,
].filter(Boolean).join(" · ");

export function deliveryDetails(delivery,address) {
  if (!deliveryOptions.includes(delivery)) return null;
  const cleaned = String(address ?? "").trim().replace(/\s+/g," ");
  if (delivery!==pickup && (!cleaned || cleaned.length>240)) return null;
  return {delivery,address:delivery===pickup?"":cleaned};
}
export function whatsappLink(contact,text) {
  const phone = String(contact ?? "").replace(/\D/g,"");
  if (!/^\d{8,15}$/.test(phone)) return null;
  const url = new URL("/"+phone,"https://wa.me");
  url.searchParams.set("text",text);
  return url.href;
}
export const inquiryLink = (contact,name) => whatsappLink(contact,
  `Hola, Black Swords. ¿Podrían confirmarme la disponibilidad de ${name}?`);

export function orderLink(quote,details) {
  if (!quote?.ok || !deliveryDetails(details.delivery,details.address)) return null;
  const names = quote.lines.map(line=>[
    `${line.name} (${line.sku || line.variantId})`, variantLabel(line.attributes),
    `${line.quantity} × ${money(line.unitPriceCents)} = ${money(line.subtotalCents)}`,
  ].filter(Boolean).join("\n"));
  return whatsappLink(quote.contact,[
    "Hola, Black Swords. Quisiera consultar el siguiente pedido:", names.join("\n\n"),
    "Subtotal: "+money(quote.subtotalCents),
    ...(quote.discount.applied ? ["Descuento "+quote.discount.code+": −"+money(quote.discount.amountCents)] : []),
    "Total de prendas: "+money(quote.merchandiseTotalCents),
    "Entrega: "+details.delivery,
    ...(details.address ? ["Dirección o referencia: "+details.address,quote.deliveryNote || "Envío por cotizar"] : []),
    "Quisiera coordinar el pago por Yape.",
  ].join("\n"));
}

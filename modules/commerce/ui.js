import { catalogSnapshot } from "../catalog/index.js";
import { cardStock, escapeHtml } from "../ui/product-card.js";
import { createCartSession, storageKey, legacyKey } from "./session.js";
import { pickup, deliveryDetails, inquiryLink, money, variantLabel, orderLink } from "./order-message.js";
import { checkoutContact } from "./contact.js";

const browserStorage = name=>{ try { return window[name]; } catch { return null; } };
const session = createCartSession([browserStorage("localStorage"),browserStorage("sessionStorage")]);
let configuration;
let snapshot = catalogSnapshot();
let lookup = new Map();
let refreshStock;
const stateText = {available:"Sin unidades adicionales",loading:"Consultando stock…",error:"No se pudo consultar el stock",
  "sold-out":"Agotado",unconfigured:"Stock por confirmar",unavailable:"No disponible"};
const all = (selector,root=document)=>[...root.querySelectorAll(selector)];
const dialog = ()=>document.querySelector("[data-commerce-dialog]");
const cartKey = ()=>JSON.stringify(session.lines.sort((a,b)=>a.variantId.localeCompare(b.variantId)));
const available = variant => snapshot.inventory[variant.inventoryKey];
const poolCount = (key,lines=session.lines)=>lines.reduce((total,line)=>
  lookup.get(line.variantId)?.variant.inventoryKey===key ? total+line.quantity : total,0);
const present = ()=>session.lines.map(line=>({...lookup.get(line.variantId),...line}));

export function stockFor(variantId) {
  const item = lookup.get(variantId);
  if (!item) return {state:snapshot.phase==="ready" ? "unavailable" : snapshot.phase, remaining:0};
  const {state,stock} = available(item.variant);
  return {state, remaining:state==="available" ? Math.max(0,stock-poolCount(item.variant.inventoryKey)) : 0};
}

function invalidLines(lines=present()) {
  return lines.some(({variant})=>!variant || available(variant).state!=="available" ||
    poolCount(variant.inventoryKey)>available(variant).stock);
}

function openDrawer(mode) {
  const panel = dialog();
  if (!panel) return;
  const order = mode==="checkout";
  panel.querySelector("[data-drawer-cart]").hidden = order;
  panel.querySelector("[data-drawer-order]").hidden = !order;
  if (!panel.open) panel.showModal();
  panel.setAttribute("aria-label",order?"Finalizar compra":"Carrito");
  panel.querySelector(order?"[data-order-heading]":"[data-cart-heading]").focus();
}
function checkoutSurface() {
  if (location.pathname==="/checkout") return;
  if (session.memoryOnly) openDrawer("checkout");
  else location.assign("/checkout");
}
export function addToCart(variantId,quantity=1, beforeOpen) {
  const item = lookup.get(variantId);
  if (!item || !Number.isSafeInteger(quantity) || quantity < 1) return false;
  session.reload();
  if (quantity > stockFor(variantId).remaining) return false;
  const previous = session.lines.find(l=>l.variantId===variantId)?.quantity || 0;
  if (!session.set(variantId,previous+quantity,lines=>poolCount(item.variant.inventoryKey,lines)<=available(item.variant).stock)) return false;
  render();
  beforeOpen?.();
  openDrawer("cart");
  return true;
}

function renderPickers() {
  for (const root of all("[data-purchase-product]")) {
    const p = snapshot.products.find(product=>product.productId===root.dataset.purchaseProduct);
    if (!p) continue;
    const size = root.querySelector("[name=pdp-size]:checked")?.value;
    const variant = p.variants.find(v=>v.attributes.size===size) || p.variants[0];
    const stock = stockFor(variant.variantId);
    const amount = root.querySelector("[data-buy-quantity]");
    amount.value = Math.min(Number(amount.value)||1,stock.remaining||1);
    const status = root.querySelector("[data-product-stock], [data-kd-status]");
    if (status) status.textContent = cardStock(p).label;
    const inquiry = root.querySelector("[data-stock-inquiry]");
    const legacy = root.hasAttribute("data-legacy-pdp");
    const url = legacy && stock.state==="unconfigured" && configuration ?
      inquiryLink(checkoutContact(configuration,{preview:Boolean(document.documentElement.dataset.preview)}),p.name) : null;
    inquiry.hidden = !url;
    if (url) inquiry.href = url;
    else inquiry.removeAttribute("href");
    const actions = root.querySelector(".bs-buy-actions");
    actions.hidden = Boolean(url);
    const options = root.querySelector(".bs-size");
    if (options) options.hidden = Boolean(url);
    root.querySelector('[data-buy-delta="-1"]').disabled = Number(amount.value)<=1;
    root.querySelector('[data-buy-delta="1"]').disabled = Number(amount.value)>=stock.remaining;
    root.querySelector("[data-add-current]").disabled = !stock.remaining || legacy && !size;
    const statusText = root.querySelector("[data-buy-notice]");
    statusText.textContent = url ? "" : !stock.remaining ? stateText[stock.state] :
      legacy && !size ? "Elige tu talla." : "";
  }
}

const svgs = id=>document.querySelector("template[data-cart-icon="+id+"]")?.innerHTML || "";
function rowHtml(line) {
  const { product, variant, quantity } = line;
  const id = escapeHtml(line.variantId);
  const status = variant ? available(variant) : null;
  const shortage = status?.state==="available" && poolCount(variant.inventoryKey)>status.stock;
  const note = !status ? "Variante no disponible" :
    shortage ? "Stock insuficiente: ajusta la cantidad." :
    status.state!=="available" ? stateText[status.state] : "";
  const price = variant && Number.isSafeInteger(variant.priceCents*quantity) ? money(variant.priceCents*quantity) : "—";
  const img = product?.images[0];
  return `<article class="bs-cart-item" data-cart-item="${id}">
    ${img ? `<img src="${escapeHtml(img.srcset?.split(" ")[0] || img.src)}" alt="" width="80" height="120" loading="lazy">` : ""}
    <div class="bs-cart-description">
      ${product ? `<a href="${escapeHtml(product.href)}">${escapeHtml(product.name)}</a>` : "Prenda ya no disponible"}
      <small>${escapeHtml(variant ? variantLabel(variant.attributes) : line.variantId)}
        ${variant ? " · "+money(variant.priceCents)+" c/u" : ""}</small>
      ${note ? `<small class="bs-order-error">${note}</small>` : ""}
      <div class="bs-quantity" role="group" aria-label="Cantidad">
        <button class="bs-button bs-button--secondary" type="button" aria-label="Restar una unidad" title="Restar una unidad" data-cart-action="minus" ${quantity<=1?"disabled":""}>${svgs("minus")}</button>
        <output aria-label="Cantidad">${quantity}</output>
        <button class="bs-button bs-button--secondary" type="button" aria-label="Sumar una unidad" title="Sumar una unidad" data-cart-action="plus" ${variant && stockFor(variant.variantId).remaining?"":"disabled"}>${svgs("plus")}</button>
      </div>
    </div>
    <div class="bs-cart-cost"><strong>${price}</strong>
      <button class="bs-button bs-button--secondary" type="button" aria-label="Quitar del carrito" title="Quitar del carrito" data-cart-action="remove">${svgs("remove")}</button>
    </div>
  </article>`;
}
function render() {
  const lines = present();
  const count = lines.reduce((n,l)=>n+l.quantity,0);
  const total = lines.reduce((n,l)=>n+(l.variant?.priceCents || 0)*l.quantity,0);
  const blocked = !lines.length || snapshot.phase!=="ready" || invalidLines(lines);
  const note = !count ? "Tu carrito está vacío." : snapshot.phase!=="ready" ?
    stateText[snapshot.phase] : blocked ? "Revisa las prendas o cantidades que ya no están disponibles." : session.notice;
  for (const badge of all("[data-store-bag]")) {
    badge.setAttribute("aria-label","Carrito: "+count+" unidades");
    const output = badge.querySelector("[data-bag-count]");
    output.hidden = !count;
    output.textContent = count;
  }
  for (const view of all("[data-cart-view]")) {
    view.querySelector("[data-cart-state]").textContent = note;
    view.querySelector("[data-cart-lines]").innerHTML = lines.map(rowHtml).join("");
    view.querySelector("[data-cart-subtotal]").textContent = Number.isSafeInteger(total) ? money(total) : "—";
    view.querySelector("[data-cart-totals]").hidden = !lines.length;
    view.querySelector("[data-shipping-note]").textContent = configuration?.deliveryNote || "Por cotizar";
    view.querySelector("[data-go-checkout]").hidden = blocked;
    view.querySelector("[data-cart-refresh]").hidden = snapshot.phase!=="error";
  }
  for (const view of all("[data-order-view]")) {
    view.querySelector("[data-order-status]").textContent = blocked ? note : "";
    view.querySelector("[data-review]").disabled = blocked || view.dataset.busy==="true";
  }
  renderPickers();
  document.dispatchEvent(new Event("black-swords:cart-change"));
}

export function setCommerceConfig(phase, config) {
  configuration = config;
  snapshot = catalogSnapshot({phase,config});
  lookup = new Map(snapshot.products.flatMap(product=>product.variants.map(variant=>[variant.variantId,{product,variant}])));
  render();
}

function showQuote(view,quote,details) {
  view.querySelector("[data-order-summary]").innerHTML = `<ul class="bs-order-lines">
    ${quote.lines.map(l=>`<li><span>${escapeHtml(l.name)} · ${escapeHtml(variantLabel(l.attributes))}<br>
      <small>${l.quantity} × ${money(l.unitPriceCents)}</small></span><strong>${money(l.subtotalCents)}</strong></li>`).join("")}
    </ul><div class="bs-summary"><p>Subtotal <strong>${money(quote.subtotalCents)}</strong></p>
      ${quote.discount.applied ? `<p>Descuento <strong>−${money(quote.discount.amountCents)}</strong></p>` : ""}
      <p>Total de prendas <strong>${money(quote.merchandiseTotalCents)}</strong></p>
      ${details.delivery===pickup ? "" : `<p>Envío <span>${escapeHtml(quote.deliveryNote || "Por cotizar")}</span></p>`}</div>
    <p>Yape, previa coordinación.</p>`;
}

function wireOrder(view) {
  const form = view.querySelector("form");
  const feedback = form.querySelector("[data-order-feedback]");
  const send = form.querySelector("[data-send]");
  const review = form.querySelector("[data-review]");
  const address = form.elements.address;
  let approved,controller,cycle=0;
  function invalidate(clearText=true) {
    cycle++;
    approved = null;
    send.hidden = true;
    view.querySelector("[data-order-summary]").innerHTML = "<p>Yape, previa coordinación.</p>";
    if (clearText) feedback.textContent="";
  }
  const resetApproval = ()=>invalidate();
  const read = ()=>({
    details:deliveryDetails(form.elements.delivery.value,address.value),
    code:form.elements.code.value,
    lines:session.lines,
  });
  const same = (before,after)=>JSON.stringify(before)===JSON.stringify(after);
  const setBusy = busy=>{
    view.dataset.busy=String(busy);
    review.disabled = busy || !session.lines.length || snapshot.phase!=="ready" || invalidLines();
    send.disabled=busy;
  };
  form.addEventListener("input",()=>{
    const visible = form.elements.delivery.value && form.elements.delivery.value!==pickup;
    address.closest("label").hidden = !visible;
    address.required = Boolean(visible);
    if (form.elements.delivery.value===pickup) address.value="";
    controller?.abort();
    invalidate();
  });
  document.addEventListener("black-swords:order-reset",resetApproval);
  dialog()?.addEventListener("close",()=>{if (dialog()?.contains(view)) { controller?.abort(); invalidate(); }});
  async function confirm(final) {
    if (view.dataset.busy==="true" || (final && !approved)) return;
    if (!form.reportValidity()) return;
    session.reload();
    const input = read(), previous = approved;
    const before = cycle, fingerprint = cartKey();
    if (!input.details || !input.lines.length || snapshot.phase!=="ready" || invalidLines()) return;
    setBusy(true);
    feedback.textContent="Validando el pedido…";
    controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort("timeout"),8000);
    try {
      const response = await fetch("/api/order-quote",{
        method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({lines:input.lines,code:input.code}),
        signal:controller.signal,
      });
      const quote = await response.json();
      session.reload();
      if (cycle!==before || cartKey()!==fingerprint || !same(input,read())) return;
      if (!response.ok || !quote.ok) {
        invalidate(false);
        feedback.textContent = quote.error || "No se pudo verificar el pedido.";
        if (response.status===409) refreshStock();
        return;
      }
      showQuote(view,quote,input.details);
      if (!quote.contact) {
        approved=null;
        send.hidden=true;
        feedback.textContent="WhatsApp de pedidos pendiente de confirmar. Tu carrito sigue guardado.";
        return;
      }
      if (!final || !same(previous,{quote,input})) {
        feedback.textContent = final ? "El pedido cambió. Revisa y confirma nuevamente." :
          input.code.trim() && !quote.discount.applied ? "No se aplicó el código de descuento." : "";
        approved={quote,input};
        send.hidden=false;
        send.focus();
        return;
      }
      const href = orderLink(quote,input.details);
      if (!href) throw Error("missing contact");
      const link = document.createElement("a");
      link.href=href;
      link.rel="noopener noreferrer";
      link.hidden=true;
      link.dataset.whatsappOrder="";
      document.body.append(link);
      link.click();
      link.remove();
      feedback.textContent = document.documentElement.dataset.preview ?
        "Vista previa: WhatsApp bloqueado. No se envió ningún pedido." :
        "Confirma la solicitud en WhatsApp. El pedido y el pago aún no están confirmados.";
    } catch {
      if (cycle===before) {
        feedback.textContent="No se pudo verificar el pedido. Intenta nuevamente.";
      }
    } finally { clearTimeout(timeout); setBusy(false); }
  }
  form.addEventListener("submit",event=>{event.preventDefault();confirm(false);});
  form.querySelector("[data-delivery-fields]").disabled=false;
  send.addEventListener("click",()=>confirm(true));
}

export function initCommerce(reload) {
  refreshStock=reload;
  const panel = dialog();
  panel?.querySelector("[data-close-commerce]").addEventListener("click",()=>panel.close());
  all("[data-order-view]").forEach(wireOrder);
  for (const root of all("[data-purchase-product]")) {
    root.addEventListener("change",()=>renderPickers());
    root.querySelector("[data-buy-controls]").addEventListener("click",event=>{
      const button=event.target.closest("button");
      if (!button || button.disabled) return;
      const amount=root.querySelector("[data-buy-quantity]");
      if (button.dataset.buyDelta) {
        amount.value=Number(amount.value)+Number(button.dataset.buyDelta);
        renderPickers();
      } else if (button.hasAttribute("data-add-current")) {
        const p=snapshot.products.find(x=>x.productId===root.dataset.purchaseProduct);
        const size=root.querySelector("[name=pdp-size]:checked")?.value;
        const variantId=p?.variants.find(v=>v.attributes.size===size)?.variantId;
        if (variantId) addToCart(variantId,Number(amount.value));
      }
    });
  }
  document.addEventListener("click",event=>{
    if (event.target.closest("[data-cart-refresh]")) { refreshStock(); return; }
    const link=event.target.closest("a[href]");
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      const path=new URL(link.href).pathname;
      if (path==="/cart" && (panel?.open || session.memoryOnly && location.pathname!=="/cart")) {
        event.preventDefault();openDrawer("cart");return;
      }
      if (path==="/checkout" && link.hasAttribute("data-go-checkout")) {
        event.preventDefault();checkoutSurface();return;
      }
    }
    const button=event.target.closest("[data-cart-action]");
    const row=button?.closest("[data-cart-item]");
    if (!row || button.disabled) return;
    session.reload();
    const id=row.dataset.cartItem;
    const old=session.lines.find(l=>l.variantId===id)?.quantity || 0;
    const delta={plus:1,minus:-1,remove:-old}[button.dataset.cartAction];
    const item=lookup.get(id);
    const next=Math.max(0,old+delta);
    const view=row.closest("[data-cart-view]");
    if (session.set(id,next,lines=>delta<=0 || item && available(item.variant).state==="available" &&
      poolCount(item.variant.inventoryKey,lines)<=available(item.variant).stock)) {
      document.dispatchEvent(new Event("black-swords:order-reset"));
      render();
      const buttons=all("[data-cart-action]",view);
      const target=buttons.find(b=>b.closest("[data-cart-item]").dataset.cartItem===id && b.dataset.cartAction===button.dataset.cartAction && !b.disabled) ||
        view.querySelector("[data-cart-heading]");
      target.focus({preventScroll:true});
    }
  });
  const sync=()=>{
    session.reload();
    document.dispatchEvent(new Event("black-swords:order-reset"));
    render();
  };
  window.addEventListener("storage",event=>{if ([storageKey,legacyKey,null].includes(event.key))sync();});
  window.addEventListener("pageshow",event=>{if(event.persisted) { sync(); refreshStock(); }});
}

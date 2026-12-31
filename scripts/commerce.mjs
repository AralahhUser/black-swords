import { icon } from "./kuro-icons.mjs";
import { deliveryOptions } from "../modules/commerce/order-message.js";

const buttonIcon = (name,label,attrs) =>
  `<button class="bs-button bs-button--secondary" type="button" aria-label="${label}" title="${label}" ${attrs}>${icon(name)}</button>`;

export const bag = `<a href="/cart" class="sl-bag" data-store-bag aria-label="Carrito">
  ${icon("ShoppingBag")}<span data-bag-count hidden></span></a>`;

export const quantity = `<div class="bs-quantity" aria-label="Cantidad" role="group">
  ${buttonIcon("Minus","Restar una unidad",'data-buy-delta="-1" disabled')}
  <output data-buy-quantity aria-label="Cantidad">1</output>
  ${buttonIcon("Plus","Sumar una unidad",'data-buy-delta="1" disabled')}
</div>`;

export function buyControls(sizes = []) {
  return `<div data-buy-controls>
    ${sizes.length ? `<fieldset class="bs-size"><legend>Talla</legend>
      ${sizes.map(size=>`<label><input type="radio" name="pdp-size" value="${size}"><span>${size}</span></label>`).join("")}
      </fieldset>` : ""}
    <div class="bs-buy-actions">${quantity}
      <button class="bs-button" type="button" data-add-current disabled>Agregar al carrito</button>
    </div>
    <a class="bs-button bs-button--secondary" data-stock-inquiry hidden>Consultar stock por WhatsApp</a>
    <p data-buy-notice role="status"></p>
  </div>`;
}
export function cartPage(drawer = false) {
  const title = drawer ? "h2" : "h1";
  return `<section class="bs-layout bs-commerce" data-cart-view>
    <${title} tabindex="-1" data-cart-heading>Carrito</${title}>
    <p data-cart-state role="status">Consultando stock…</p>
    <div class="bs-cart-lines" data-cart-lines></div>
    <div class="bs-summary" data-cart-totals hidden>
      <p>Subtotal de prendas <strong data-cart-subtotal></strong></p>
      <p>Envío <span data-shipping-note>Por cotizar</span></p>
    </div>
    <div class="bs-commerce-nav">
      <a class="bs-button bs-button--secondary" href="/shop">Seguir comprando</a>
      <button class="bs-button bs-button--secondary" type="button" data-cart-refresh hidden>Volver a consultar stock</button>
      <a class="bs-button" href="/checkout" data-go-checkout hidden>Revisar compra</a>
    </div></section>`;
}
export function checkoutPage(drawer = false) {
  const title = drawer ? "h2" : "h1";
  return `<section class="bs-layout bs-commerce" data-order-view>
    <${title} tabindex="-1" data-order-heading>Finalizar compra</${title}>
    <a class="bs-text-link" href="/cart">Volver al carrito</a>
    <p data-order-status role="status"></p>
    <form data-order-form method="post" action="/checkout">
      <div class="bs-order-columns">
        <fieldset class="bs-order-block" disabled data-delivery-fields><legend>01 / Entrega</legend>
          <label class="bs-field">Modalidad
            <select name="delivery" required>
              <option value="">Elegir entrega</option>${deliveryOptions.map(o=>`<option>${o}</option>`).join("")}
            </select>
          </label>
          <label class="bs-field" data-address-field hidden>Distrito, dirección o referencia
            <textarea name="address" rows="3" maxlength="240"></textarea>
          </label>
          <label class="bs-field">Código de descuento<input name="code" maxlength="64" autocomplete="off"></label>
          <button class="bs-button" type="submit" data-review disabled>Revisar pedido</button>
        </fieldset>
        <section class="bs-order-block" aria-label="Revisión y pago">
          <h2>02 / Revisión y pago</h2>
          <div data-order-summary><p>Yape, previa coordinación.</p></div>
          <button type="button" class="bs-button" data-send hidden>Abrir WhatsApp</button>
        </section>
      </div>
      <p data-order-feedback role="alert"></p>
    </form></section>`;
}
export const drawer = `<dialog class="bs-view bs-drawer" data-commerce-dialog aria-label="Carrito y checkout">
  ${buttonIcon("X","Cerrar",'data-close-commerce')}
  <div data-drawer-cart>${cartPage(true)}</div>
  <div data-drawer-order hidden>${checkoutPage(true)}</div>
</dialog>`;

export const cartIcons = Object.entries({minus:"Minus",plus:"Plus",remove:"Trash2"}).map(([key,name])=>
  `<template data-cart-icon="${key}">${icon(name)}</template>`).join("");

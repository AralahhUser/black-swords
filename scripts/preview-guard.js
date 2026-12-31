// This script is injected by the preview builds; no simulated order can leave it.
document.documentElement.dataset.preview = "true";
document.addEventListener("submit", event => {
  if (event.target.matches("[data-order-form]")) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const feedback = event.target.querySelector("[data-sl-error]");
  if (feedback) {
    feedback.hidden = false;
    feedback.textContent = "Vista previa: no se enviará ningún pedido.";
  }
},true);
document.addEventListener("click", event => {
  const link = event.target.closest("a[href]");
  if (link && (new URL(link.href).origin !== location.origin || link.matches("[data-admin-open]")) ||
    event.target.closest("[data-admin-launch]")) {
    event.preventDefault();
    event.stopImmediatePropagation();
    const feedback = link?.closest("[data-buy-controls]")?.querySelector("[data-buy-notice]");
    if (feedback) feedback.textContent = "Vista previa: consulta a WhatsApp bloqueada.";
  }
},true);

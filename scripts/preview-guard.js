// This script is injected by the local preview; no simulated order can leave it.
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
  if (link && (new URL(link.href).origin !== location.origin || link.matches("[data-admin-open]"))) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
},true);

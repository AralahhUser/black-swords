# BLACK SWORDS 2.0 · Cierre de Fase 03

Sobre `73d5959`, rama `black-swords-v2`. El dueño confirmó que las variantes
legadas con pool vacío permiten **consultar disponibilidad por WhatsApp**.
Es un mensaje con el nombre de la prenda; no agrega al carrito, cotiza,
incluye datos de entrega o afirma disponibilidad. Kuro y Shinobi conservan
stock pendiente sin compra. Cero sigue siendo agotado.

| Área | Implementación |
|---|---|
| Selección | Tallas F/+Z sobre un pool real, Kuro con ID del estampado, Shinobi por SKU de tela. Ficha, selector y compra rápida utilizan la misma acción. |
| Carrito | `modules/commerce/session.js` y `ui.js`: `/cart`, bolsa con unidades, drawer, edición, eliminación, subtotales, persistencia, sincronización entre pestañas y validación por pool. Fallback a sessionStorage; si ambos almacenes fallan, drawer en memoria en el documento actual. |
| Migración | Lectura versionada `black-swords:cart:2`, conversión una sola vez de `black-swords:shinobi:1` y aviso de inconsistencias. El original no se borra. Sin PII persistida. Una edición simultánea de la misma línea en pestañas no es transaccional. |
| Checkout | `/checkout` invitado reutiliza el formulario del drawer: entrega, revisión y revalidación antes de WhatsApp. Recojo no pide dirección. Subtotal, descuento, total de prendas y despacho se separan. No confirma pedido ni pago y no reserva stock. |
| API | `POST /api/order-quote` solo recibe variante/cantidad/código; valida contra configuración publicada con SELECT, no escribe ni aplica esquema. Petición acotada, errores 400/409/413/503 y respuesta no-store. Se conserva `/api/shinobi-quote` sin cambiar su contrato. |
| Admin | `/admin` noindex, conserva login, control server-side y borrador/publicación. `/#admin` sigue abriendo el panel. Se extrajo el manejador para probar con almacén simulado; no se cambiaron secretos, esquema ni configuración. |

Generación y estilos: `scripts/commerce.mjs`, `scripts/build-kuro.mjs`,
`modules/routes.js`, `modules/ui/commerce.css` e `index.html` usan un solo
carrito y checkout para la tienda. `shinobi.js` conserva fotografía y tela,
y delega la compra. `order-message.js` valida entrega y construye los dos
enlaces de WhatsApp sin persistir direcciones. Rutas de carrito, checkout
y admin no entran en el sitemap.

## Evidencia local

`npm run check`, `npm test` (**36/36**), `npm run build` y `git diff --check`
correctos. Las seis pruebas iniciales de cotización/migración siguen pasando.
Cinco pruebas adicionales cubren HTTP de cotización, consulta sin pedido,
dirección y privacidad, almacenamiento y autorización/draft simulado.

Edge móvil/Playwright: se seleccionó F para Spider OG, se agregó Shura Blood y
Crimson Heavyweight, y el total revisado fue S/ 337.90. El enlace de consulta
de Venom Spider-Man solo solicitó disponibilidad. Se probó migración de
ambas telas por S/ 218, recarga, incrementar/restar/eliminar, estado vacío,
Lima/provincias/recojo, doble submit, reintento 503, conflicto 409, edición
durante la solicitud y regreso al carrito. No hubo pedidos, pagos, peticiones
externas ni errores JS. Cotización y comprobaciones admin con fixtures; no se
probó una base de datos real. El código anterior permanece activo en producción.

## Reversión

Revertir los commits de Fase 03 solo en `black-swords-v2` y reconstruir.
Se preserva la clave Shinobi original; líneas nuevas de V2 no se convierten
al formato previo, que solo aceptaba Shinobi. Mantener ambos registros hasta
aprobar la puesta en marcha. Dado que el flujo abre WhatsApp sin persistir
pedidos o reservar stock, este cambio no introduce migración de Neon.

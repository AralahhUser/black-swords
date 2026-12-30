# BLACK SWORDS 2.0 · Fase 03 iniciada

Base: `2b75bb4`. Alcance de este cambio: contratos de comercio sin acoplar a
páginas, persistencia, API ni envío. No se habilitó el carrito universal y no
se modificó el carrito guardado por ningún comprador.

- `modules/commerce/quote.js`: cotiza SKU/variante y cantidad desde un snapshot;
  rechaza campos de precio del cliente, duplicados ambiguos, unidades inválidas,
  variantes desconocidas y demanda excesiva agregada por pool. Céntimos enteros,
  descuento solo sobre líneas elegibles, redondeo una vez por pedido y despacho
  pendiente de cotización. No reserva stock ni crea pedidos.
- `modules/commerce/cart.js`: valida líneas y ofrece una conversión pura e
  idempotente desde cantidades Shinobi por SKU. No borra el carrito antiguo.
  Reporta datos inválidos o conflicto de cantidades; conserva el máximo de un
  SKU ya migrado para evitar duplicarlo. Falta implementar persistencia y
  presentación de incidencias antes de habilitarlo al comprador.
- `tests/v2-commerce.test.mjs`: seis pruebas sobre mezcla de tres drops
  (S/ 337.90), cupones mixtos válidos/inactivos, demanda compartida entre tallas,
  tela independiente, totales, entradas manipuladas y migración repetida.
  `npm run check`, `npm test` (31/31) y `npm run build` correctos.

## Decisión necesaria antes de conectar el checkout

El checkout directo actual de Spider-Man y DBZ permite preparar un mensaje con
`stock === null`. El Master Spec exige que el checkout universal no cotice
cantidades no configuradas. El prototipo de cotización aplica esto último y
devuelve conflicto, sin afectar al flujo actual. Antes de integrar, definir si
los SKU legados sin stock publicado quedan con **consulta manual** (sin pedido
cotizado, recomendado) o con **compra deshabilitada** hasta configurar stock.
Ninguna opción inventa inventario. No cambiar valores reales como parte de
esta decisión.

Pendiente: integración de bolsa/rutas/checkout invitado, conservar cupón y
modalidades de entrega, mock de revalidación (409/503), gestión de cantidades,
sesión y migración sin pérdida, QA de flujo completo. No iniciar gate de
lanzamiento ni publicar antes de resolver compatibilidad y completar pruebas.
Revertir el commit de preparación solo en `black-swords-v2` si se descarta:
no hay configuración, API ni datos que revertir.

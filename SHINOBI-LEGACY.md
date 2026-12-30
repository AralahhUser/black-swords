# Shinobi Legacy | Kuro Dynasty

El despliegue del código no configura inventario. El stock se publica desde Admin.
Ejecutar `npm run build` y `npm run preview`. Abrir http://127.0.0.1:4186/.
Para otro puerto: `npm run preview -- 4187`. El servidor local solo lee el catálogo público
al iniciar y no acepta escrituras ni pedidos. Para probar con base real se necesitan las
funciones Vercel y una base de pruebas aislada. No usar datos ficticios en producción.

## Catálogo

Capítulo: `/collections/kuro-dynasty/shinobi-legacy`. Las fichas admiten
`?fabric=heavyweight` o `?fabric=lightweight`. Talla única. Cada fila comparte
las mismas fotos FRONT y BACK para las dos telas; NO FACE es parte del nombre original.

| Diseño y ruta | PNG originales | Tela delgada (S/ 99.00) | Tela gruesa (S/ 119.00) |
|---|---|---|---|
| Curse Flame /products/curse-flame | SASUKE FRONT y BACK | BS-KD-SL-CF-LW | BS-KD-SL-CF-HW |
| Crimson Flame /products/crimson-flame | ITACHI FRONT y BACK NO FACE | BS-KD-SL-CRF-LW | BS-KD-SL-CRF-HW |
| Chaos Flame /products/chaos-flame | PAIN FRONT y BACK NO FACE | BS-KD-SL-CHF-LW | BS-KD-SL-CHF-HW |
| Rose Flame /products/rose-flame | SAKURA FRONT y BACK NO FACE | BS-KD-SL-RF-LW | BS-KD-SL-RF-HW |

## Operación

En Admin > Kuro Dynasty / Shinobi Legacy, completar unidades por SKU. Vacío significa
pendiente, 0 agotado, entero positivo habilita la venta. El uso de códigos existentes se
activa por separado; inicialmente desactivado. Guardar borrador, revisar y confirmar
Publicar cambios solo con autorización. No cambiar los ID de inventario.

El carrito local solo agrupa Shinobi Legacy. Los demás drops conservan su compra directa.
Una línea por SKU. Los precios en céntimos provienen de shinobi-data.js. El formulario
compartido conserva entrega, indicaciones, WhatsApp y Yape. Antes de redirigir se envían
solo SKU, cantidades y código a POST /api/shinobi-quote, que recalcula con la configuración
publicada y rechaza pedidos incompatibles. No hay reserva, descuento automático de stock
ni confirmación de pago por abrir WhatsApp. El texto puede editarse en WhatsApp; revisar
el importe y confirmar manualmente la venta como en los drops anteriores.

## Implementación

- index.html, scripts/build-kuro.mjs, scripts/shinobi.mjs y scripts/kuro-icons.mjs:
  anuncio, navegación, portada, selector, comparación, catálogo, compra rápida, fichas,
  archivo fotográfico, diálogos, iconos de Lucide, metadatos y sitemap.
- assets/kuro/shinobi/: 16 WebP. Ocho originales conservados fuera del repositorio en
  Black Swords/imagenes tank naruto. 512 px de ancho para móvil y resolución nativa para detalle.
- shinobi.css, shinobi.js, shinobi-data.js y script.js: interfaz responsive, interacción,
  estados accesibles, movimiento reducido, carrito, administración y formulario compartido.
- api/_lib/config.js y api/shinobi-quote.js: configuración aditiva shinobi.stock en el JSON
  existente de Neon y validación. No se necesita migración.
- package.json, scripts/preview.mjs y tests/shinobi.test.mjs: verificación y vista local.
- Sin analítica previa identificada. No se añadió seguimiento. Con consentimiento futuro
  se pueden instrumentar select_flame, select_fabric, add_to_cart y begin_checkout por SKU;
  no registrar purchase hasta la confirmación real.

## Validación

Compilación y npm run check correctos. 14 pruebas con node --test tests/*.test.mjs.
No hay scripts independientes de lint o TypeScript. Comprobaciones en Edge con Playwright:

- Anchos 320, 360, 390, 430, 768, 1024, 1440 y 1920 px sin desbordamiento horizontal en
  el inicio, capítulo, ficha Crimson Flame y Kuro Dynasty. Movimiento reducido, teclado,
  cierre y foco de compra rápida, gestos móviles emulados, lupa, fotos y cambio de tela.
- Cuatro frentes y cuatro espaldas decodificados, selector con reinicio a frente y tela
  preservada. Precios, SKU, persistencia, control de cantidades, eliminación, agotamiento
  independiente, rechazo 409 simulado y pedido interceptado de ocho líneas por S/ 872.
  Subtotales de pruebas: 99, 119, 218, 396, 476 y 872 soles. Sin envío real.
- Admin y validación del pedido probados con respuestas simuladas. Base y pago reales no
  probados. Once productos anteriores revisados: 7 a S/ 129, 4 a S/ 89.90.
- Peso total: originales 17 833 645 bytes, WebP 512 px 423 930 bytes, nativos 1 696 034 bytes.
  Una carga local de inicio a 390 × 844, sin limitación de red: LCP 452 ms y suma
  de desplazamientos sin interacción 0.003. No son métricas de producción ni una
  medición de campo de Core Web Vitals. INP no medido.

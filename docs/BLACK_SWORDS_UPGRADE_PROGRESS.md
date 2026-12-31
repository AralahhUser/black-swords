# Black Swords V3: registro de actualización

Base local: `black-swords-v2`, commit `9a87c8b`. El propietario autorizó publicar este corte en `blackswords.lat` sin modificar `main`, DNS ni inventario real.

Inventario a preservar: 4 colecciones, 15 diseños y 19 grupos de stock (8 SKU de Shinobi). Los precios se mantienen: Shinobi S/ 99.00–119.00, Kuro S/ 89.90, Spider-Man y DBZ S/ 129.00.

| Fase | Alcance | Estado |
| --- | --- | --- |
| P0 | Campaña activa, stock, contacto, checkout y publicación administrativa | En curso |
| P1 | Experiencia móvil, catálogo, fichas y presentación de campaña | Pendiente de P0 |
| P2 | Rendimiento medido, imágenes y SEO | Pendiente de P1 |
| P3 | Operación administrativa y decisiones comerciales | Pendiente de P2 |

Línea base local: `npm run check`, `npm test` (38 pruebas) y `npm run build` pasaron. Las pruebas del flujo comercial se ejecutarán con datos de prueba y sin enviar mensajes ni crear pedidos reales.

## Corte P0 para Preview

- Shinobi Legacy es la fuente de la campaña activa en portada, navegación y metadatos. El título histórico de Spider-Man se conserva en la administración.
- La configuración pública no entrega los cupones privados ni un contacto sin confirmar. El propietario confirmó el WhatsApp existente; la variable de producción `CHECKOUT_WHATSAPP_CONFIRMED_NUMBER` confirma únicamente una coincidencia exacta con el registro anterior. Un cambio posterior requiere confirmación explícita en el admin.
- La API limita el tamaño del cuerpo, conserva UTF-8 al recibir varios fragmentos y limita la frecuencia de cotización por instancia. El límite no es distribuido. El Preview mantiene el contacto simulado, bloquea las salidas a WhatsApp y no abre la administración.
- El login público ya no permite crear un administrador. Las escrituras administrativas requieren el mismo origen, cuerpo acotado y, para publicar, confirmación explícita; se conserva la cuenta existente.
- Verificación local: `npm run check`, `npm test` (40 pruebas), `npm run build` y `git diff --check`. Edge/Playwright verificó 25 rutas y 88 comprobaciones de diseño en ocho anchos, sin peticiones externas ni errores de página. El flujo con fixtures no envió pedidos ni usó la base real.
- P0 no está cerrada: quedan pendientes el cart y las mejoras de checkout de la especificación, la revisión completa de credenciales y la aceptación comercial. No se inició P1.

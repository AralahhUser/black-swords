# BLACK SWORDS 2.0 · Fase 04: QA local y gate de lanzamiento

Base: `f95d317`, fase 03 cerrada. Rama `black-swords-v2`. Validación efectuada
solo en el servidor local con fixtures. No se tocó `main`, Vercel, DNS,
producción, Neon real, códigos de pago ni stock publicado. Sin envíos reales.

## Cambios de QA y rendimiento

- `scripts/qa-v2.mjs` repite en Edge las verificaciones, capturas y mediciones.
  Rechaza un servidor no local o que no anuncie el modo fixtures. Intercepta
  solicitudes externas y comprueba que la navegación a WhatsApp quede bloqueada.
- `index.html` y `scripts/build-kuro.mjs` agrupan la misma cascada CSS en un
  archivo servido al público. Los fuentes modulares no cambian de orden.
- `scripts/storefront.mjs`, registro de colecciones y `assets/`: hero WebP
  responsivo de 768 px y versiones de 640 px para dos miniaturas. Se generan a
  partir de fotos existentes, sin reemplazar originales, diseños ni estampados.
- `modules/ui/product-card.js` conserva «Ver prenda» en el nombre accesible.
  `modules/ui/commerce.css` evita un salto al terminar de cargar el stock.
  `modules/commerce/ui.js` muestra el envío por separado en revisión, sin
  incluir un importe no aprobado. `scripts/preview.mjs` admite puerto explícito.

## Evidencia ejecutada

| Control | Resultado |
|---|---|
| `npm run check` / `npm test` / `npm run build` / `git diff --check` | Correctos. **36/36** pruebas, incluidas las 14 originales. |
| Rutas y SEO (Playwright) | **25 rutas HTTP 200**, 11 históricas conservadas, **75 destinos internos**; 22 canónicas en sitemap. Carrito, checkout y admin noindex y fuera del sitemap. Sin enlaces rotos ni errores JS/HTTP. Los hashes siguen funcionando; el alias propuesto de Shinobi no se habilitó. |
| Responsive | **88 comprobaciones** (11 vistas representativas × 320/360/390/430/768/1024/1440/1920). Sin desborde horizontal. 23 capturas de 390/1440 px y revisión de checkout, con imágenes y fuente reales. |
| Accesibilidad | Nombre accesible de tarjeta corregido, alt presente, h1 único, foco visible, selección de talla con teclado, Escape y restauración de foco en zoom. Lighthouse de portada: 100 en auditorías automáticas de accesibilidad. No es certificación WCAG; lector de pantalla y zoom de navegador 200 % pendientes de evaluación manual. |
| Regresión comercial | Consulta solo para pool legado sin configurar, carrito mixto S/ 337.90, compra rápida, 409/503, cantidades, persistencia y migración; revalidación de checkout sin contacto externo. Administrador probado con autorización y borrador simulados. En Edge se probó el drawer con ambos almacenamientos deshabilitados y la confirmación adicional al cambiar la cotización. |

### Rendimiento, no métricas de campo

- Edge local sin limitar CPU/red: LCP y CLS por ruta y viewport en `qa-v2.json`.
  Una pasada repetida con el ajuste del aviso redujo el CLS de checkout a 390 px
  de **0.1013** a **0.0541**. Son muestras de laboratorio.
- Lighthouse **13.9.1**, perfil móvil simulado, portada local: LCP **5.34 s →
  2.49 s**, CLS **0.0023**, rendimiento **80** después del ajuste. La estimación
  de ahorro adicional de imágenes bajó de 866 a 209 KiB. La vista está excluida
  de indexación intencionalmente: `X-Robots-Tag` de fixtures afecta la nota SEO.
  Quedan avisos sobre CSS no utilizado y recursos bloqueantes. No se midió INP
  ni se generalizan estos números a Vercel o a conexiones reales.

## Reproducción

`npm run build` y `npm run preview:v2 -- 4188`. Opcional:
`node scripts/preview.mjs --fixtures 4188 --font=<ruta-local-a-Teko.woff2>`.
En otra terminal:
`node scripts/qa-v2.mjs http://127.0.0.1:4188 <directorio-playwright> <ejecutable-edge> <salida>`.
Para Lighthouse, usar la misma URL local y el preset móvil, con perfil temporal.
Las capturas, `qa-v2.json` y `lighthouse-movil.json` están fuera de Git, en
`Black-Swords-V2-Fase04`, junto al workspace. No se instaló Lighthouse como
dependencia del proyecto. Sin credenciales ni datos reales en evidencias.

## Gate pendiente: autorización de lanzamiento

La candidata local queda lista para revisión; **no se ha desplegado**.
Para lanzar en otra sesión autorizada:

1. Aprobar el diseño en Preview protegido, con entorno y datos de pruebas
   independientes. Repetir smoke con el runtime desplegado sin activar
   publicaciones reales.
2. Con el dueño, verificar los 19 pools, flags de cupones, contacto y texto
   de envío publicados. Preparar respaldo de configuración publicada y
   borradores fuera del repo. No se requiere migrar el esquema.
3. Confirmar el commit y un despliegue previo apto para revertir. Solicitar
   autorización explícita antes de publicar; no hacer merge automático.
4. Tras autorización y publicación, verificar rutas, imágenes, consulta,
   cotización de solo lectura y errores 409/503. Nunca enviar un pedido de
   prueba a un contacto real. Revisar métricas y errores sin registrar PII.
5. Si se detecta regresión comercial, restaurar el despliegue previo autorizado
   y comprobar las 11 rutas históricas. No revertir inventario actualizado
   ni restaurar los datos del respaldo sin coordinación. El carrito Shinobi
   local original no se borra y la versión nueva conserva su propia clave.

Reversión local: revertir el commit de QA en `black-swords-v2` y regenerar `dist/`.
Consultar el cierre de Fase 03 si también hay que revertir la integración comercial.

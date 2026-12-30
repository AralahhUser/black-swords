# BLACK SWORDS 2.0 · Cierre de Fase 01

Rama: `black-swords-v2`. Base del trabajo: `ca0f60c` (especificaciones y auditoría),
sobre el código de producción de referencia `7eb7606`. Alcance: arquitectura y demo
local. Este cambio no hace deploy ni toca `main`, alias, configuración Vercel,
credenciales, schema, inventario o configuración publicada.

## Cambios y contratos

| Archivos | Responsabilidad y compatibilidad |
|---|---|
| `modules/catalog/legacy.js`, `scripts/legacy-grid.mjs`, `index.html` | Fuente única de ID, nombre por defecto, colección y ambas imágenes de las 7 prendas legadas. El generador mantiene clases, controles y selectores publicados. Los identificadores de ancla `product-<id>` enlazan a la prenda existente. |
| `api/_lib/config.js`, `script.js`, `shinobi.js` | Reutilizan metadatos, precio legado y validación de query de tela. Contratos de configuración, borrador, publicación, carrito, validación de pedidos y descuentos existentes no se sustituyen. No se modificaron funciones de persistencia. |
| `modules/catalog/index.js` | `catalogSnapshot({phase,config})` adapta en lectura los cuatro orígenes y emite productos, variantes, inventario por pool y conflictos sin mutar el input. `demandByInventory(snapshot,lines)` suma cantidades por pool; no reserva ni cotiza. |
| `modules/collections/registry.js`, `modules/routes.js` | Cuatro colecciones, temas declarativos, 11 rutas actuales, canónicas, sitemap y compatibilidad de fragmentos. Rutas futuras y alias propuesto registrados sin generarlos, enlazarlos ni instalar redirects. |
| `templates/header.html`, `templates/footer.html`, `scripts/shell.mjs`, `scripts/build-kuro.mjs` | Shell compartido, logo oficial, skip link, bolsa existente y navegación a destinos vigentes. Instagram oficial sigue como contacto. Búsqueda y rutas de ayuda dedicadas quedan pendientes. Admin legado conserva su acceso. |
| `modules/ui/tokens.css`, `modules/ui/base.css`, `modules/ui/shell.css`, `styles.css`, `kuro.css`, `shinobi.css` | Tokens, base acotada, botones, inputs, grilla, foco y movimiento reducido. Los estilos del header se movieron de los archivos de drops al shell sin rediseñarlo. Los temas de V2 solo colorean la franja editorial bajo `main[data-theme]`; no alcanzan controles ni shell. CSS legado restante sigue como capa de compatibilidad. |
| `modules/ui/product-card.js` | `productCard(product)` es la única tarjeta V2 para global y temática. Usa ambas fotos sin recortar, texto alternativo, precio, disponibilidad y CTA hacia la ficha o sección vigente. `bindCardGallery(root)` conecta los botones frente/espalda; no modifica carritos. |
| `scripts/preview.mjs`, `scripts/catalog-fixtures.mjs`, `scripts/component-preview.mjs`, `scripts/component-preview.js`, `scripts/preview-guard.js`, `package.json` | Servidor local de lectura. Los fixtures no consultan producción; rechazan POST, bloquean envíos/links externos en la vista local y usan CSP local. Demo, guard y fixtures no forman parte de `dist/`. |
| `tests/v2-catalog.test.mjs`, `tests/v2-routes.test.mjs` | Contratos nuevos de catálogo, rutas, assets, temas y aislamiento. Sin dependencias nuevas. |

### Decisiones

- Los 15 diseños retienen **19 claves de inventario** y **8 SKU Shinobi exactos**.
  Los precios en céntimos son 9900/11900, 8990 y 12900. No se modificaron imágenes
  ni cantidades reales. Los nombres editables se respetan sin alterar el ID o slug.
- F y +Z se confirmaron en el formulario legado y comparten stock. No se
  confirmó un tipo preciso para Spider-Man: el metadato queda null. En V2,
  null publicado es `unconfigured`, cero es `sold-out`, entero positivo disponible
  y dato ausente/inválido no disponible. Carga/error se representan por separado.
  La semántica histórica del checkout legado no se cambia en esta fase.
- Un precio publicado divergente se registra como conflicto y no sustituye el
  precio fijado por el catálogo de referencia. Una identidad duplicada no habilita
  disponibilidad. Un título legado que identifica otro drop produce aviso, sin
  corregir datos reales. No se inventan nombres, cantidad, material ni fecha.

## Pruebas y evidencias

Node `v24.21.0`. Baseline antes de editar: `npm run check`, `npm test` y
`npm run build`, salida 0; **14/14** pruebas. Después: mismos comandos, salida 0;
**22/22** pruebas (14 originales + 8 nuevas), sin omisiones. `git diff --check` limpio.
El build conserva 11 HTML y canónicas, sin demo ni datos de prueba en el artefacto.

- Edge/Playwright contra fixtures: las **11 rutas HTTP 200**, **50 destinos internos**
  revisados, cero enlaces rotos, cero solicitudes externas y cero errores JS.
  `#admin` se trató como disparador de modal existente, no como página o ancla.
- Demo verificada a 320, 360, 390, 430, 768, 1024, 1440 y 1920 px, sin
  desborde horizontal ni solape título/precio. Teko y fotografías reales, foco
  visible, frente/espalda con teclado, reducción de movimiento, carga y
  error 503 simulado con reintento. La misma tarjeta funciona bajo tema y global.
- En fixtures se abrió el checkout legado con talla F y el de Shinobi con
  Heavyweight a S/ 119.00, y se bloqueó el envío de ambos. La tela desconocida
  sigue usando la selección por defecto. La prueba del servidor prohíbe incluso
  `fetch` saliente del proceso y verifica 403 para POST de configuración y cotización.
- No se probaron DB, admin real, pagos, mensajería ni una integración de producción.
  No se midieron Core Web Vitals ni se certificó WCAG.

## Vista previa y reversión

Ejecutar `npm run build` y `npm run preview:v2`. Vista global:
`http://127.0.0.1:4187/__v2/components`; temática: `?theme=shinobi-legacy`;
error/reintento: `?state=error`. Para reproducir la fuente de las capturas estando
offline, pasar `--font=<ruta-a-Teko.woff2>` al servidor (Teko Latin variable, misma
familia que usa la tienda). Sin fuente local, la vista usa el fallback. Se
guardaron `catalogo-390.png`, `catalogo-1440.png`, `tema-shinobi-1440.png` y
`error-390.png` en la carpeta local `Black-Swords-V2-Fase01`, junto al workspace;
no se añadieron capturas ni fuentes de QA a Git.

Para revertir, detener la vista previa y revertir el commit de Fase 01 **solo**
en `black-swords-v2`; volver a generar `dist/`. No hay cambios de datos que revertir.
El siguiente gate es Phase 02: migración visual a Home, Shop All, índice, drops
y fichas. El carrito y checkout universales, migración de datos y lanzamiento
quedan fuera de Phase 01.

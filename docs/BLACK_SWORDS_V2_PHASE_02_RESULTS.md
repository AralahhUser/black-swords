# BLACK SWORDS 2.0 · Fase 02

Base `64306a2` (Fase 01). Referencia: secciones 3, 4, 5, 8 y 9 de
`BLACK_SWORDS_V2_MASTER_SPEC.md`. Implementación y pruebas locales en `black-swords-v2`.
No se modificaron `main`, despliegues, DNS, assets, stock, precios, cupones, API de
persistencia ni configuración publicada.

## Entrega

- `scripts/storefront.mjs`, `scripts/build-kuro.mjs` y `index.html`: home compacta con
  una sola campaña, cuatro novedades y cuatro accesos a drops; Shop All con 15
  diseños; índice editorial; 2 nuevos drops y 7 fichas legadas. Se retiró el
  generador intermedio `scripts/legacy-grid.mjs`, no las prendas.
- `modules/routes.js`, `modules/collections/registry.js`, `scripts/shell.mjs` y
  `templates/`: shell oscuro común, logo oficial, búsqueda hacia Shop All, CTA
  y bolsa vigente. Sitemap de 22 canónicas. Las 11 rutas iniciales y los hashes
  `/#catalogo`, `/#collections`, `/#drop`, `/#dbz-drop`, `#choose` y `#fabric`
  siguen resolviendo. Los hashes de home ahora llevan a novedades o accesos,
  no duplican catálogos.
- `modules/ui/store.css`, `modules/ui/product-card.js` y `modules/ui/storefront.js`:
  hierarquía común, tarjetas reutilizadas, galería, estado/foco/reintento y
  navegación hacia cada ficha. Los temas y galerías anteriores siguen en sus
  experiencias; el layout de ficha es común, con selectores legados preservados.
- `modules/catalog/filter.js`: búsqueda por nombre, colección, tipo y slug; tolera
  acentos y mayúsculas. Filtros por tipo, stock, talla y tela; disponibilidad y
  atributos deben corresponder a la misma variante. Orden por precio o nombre y
  parámetros compartibles. No hay orden por fechas no verificadas.
- `scripts/shinobi.mjs`, `shinobi.js` y `script.js`: se conserva Compra rápida, el
  carrito Shinobi, el selector de estampado Kuro, el precio por tela y el
  checkout directo actual de los demás productos. En la nueva ficha legada,
  sin stock configurado se muestra la opción de consultar la compra, manteniendo
  el flujo previo; si falla la carga, se bloquea. Medidas y envío no se inventan.

Nuevas rutas: `/shop`, `/collections`, `/collections/spider-man`,
`/collections/dragon-ball-z` y `/products/{spider-og,venom-og,venom-spider-man,black-suit,trunkz,gohan,broly}`.
El alias de Shinobi, las páginas universales de compra y las políticas de ayuda
requieren fases posteriores o datos aprobados. No se añadieron dependencias.

## Evidencia

- Node 24.21.0: `npm run check`, `npm test` (**25/25**), `npm run build` y
  `git diff --check` correctos. La prueba de rutas verifica las 11 originales
  y las 11 nuevas, sus anclas, CSS, imágenes y sitemap.
- Edge/Playwright contra servidor de fixtures: **22 HTTP 200**, **92 destinos
  internos**, cero rotos, cero solicitudes externas y cero errores JS. Se
  verificaron 8 anchos (320, 360, 390, 430, 768, 1024, 1440, 1920 px) en 8 vistas
  representativas, **64 comprobaciones de desbordamiento horizontal**.
- En navegador: búsqueda con acentos, filtro por talla/tela/stock, limpieza,
  recarga con parámetros, galería y zoom, checkout legado por S/ 129, Kuro por
  S/ 89.90 sin talla y compra rápida Shinobi por S/ 119. Bloqueo local antes de
  enviar pedidos. No se probó pago, DB, admin real, reserva ni compatibilidad con
  dispositivos físicos. No es una auditoría WCAG ni Lighthouse.
- Capturas en `Black-Swords-V2-Fase02` fuera de Git: `inicio-movil.png`, `inicio.png`,
  `shop.png`, `ficha-spider.png`, `ficha-shinobi.png` y `colecciones.png`.
  Usaron la fuente Teko desde archivo local y las imágenes del repositorio.

Vista previa: `npm run build` y `npm run preview:v2`, luego abrir
`http://127.0.0.1:4187/`. Reversión: revertir solo el commit de Fase 02 en
`black-swords-v2` y reconstruir. El commit de Fase 01 queda independiente.

## Gate hacia Fase 03

La compra mixta, el carrito universal y la cotización autoritativa todavía no
están implementados. No se migran ni se reescriben datos de compra en Fase 02.
El flujo legado permite preparar una solicitud aun con stock null. El contrato
V2 exige bloquear checkout cuando ese stock no esté configurado: no se debe
convertir null a un número ni prometer disponibilidad para conservar ese flujo.
Resolver esa divergencia antes de activar la compra universal para el legado.
La vista de Fase 02 no equivale a autorización para publicar.

# BLACK SWORDS 2.0 — PHASE 01: núcleo global y contrato de catálogo
Estado: listo para ejecutar después de revisar fase 00. No implementado todavía.
Rama: black-swords-v2. Leer BLACK_SWORDS_V2_MASTER_SPEC.md y BLACK_SWORDS_V2_PHASE_00.md.

## Objetivo
Crear los cimientos reutilizables sin cambiar aún la experiencia de producción. No intentes implementar todas las fases ni rediseñar los cuatro drops en esta entrega. El catálogo común y design system deben permitir la fase visual con componentes, no copy/paste.

## Orden de trabajo (commits pequeños, testeables)
1. Confirmar HEAD y estado limpio; identificar cambios del usuario, no resetearlos. Ejecutar baseline y registrar resultados. No tocar main. Verificar que el entorno preview es no-write/fixtures.
2. Diseñar árbol modular proporcional al stack actual. Propuesta no obligatoria de nombres:
   - src/shared/catalog/ o modules/catalog/: modelos, normalización/adaptadores, media y metadatos.
   - src/shared/ui/ o modules/ui/: tokens, reset/estilos base, shell, button, input, product-card, gallery, stock-state, diálogo y navegación.
   - src/collections/ o modules/collections/: registro de temas declarativo.
   - scripts/ o templates/: shell y generador/rutas. Mantener dist como artefacto generado no versionado.
   - tests/: pruebas de contrato y regresión.
   Elegir la estructura que se adapte al repo sin introducir build tools nuevos. Documentar por qué.
3. Extraer metadatos de los 7 productos legacy de index.html/script.js a un origen de catálogo versionado único; reutilizar kuro-data.js y shinobi-data.js en un adapter común, no renombrar ni duplicar IDs. Separar nombre/imagen/editorial de stock/precio/discount config real. Crear función pura de read-only catalog/config que produce 15 productos, variantes y 19 inventoryKeys, sin persistir cambios. No publicar stock de test. Evitar ciclos de import.
4. Modelo normalizado incluye productId/slug, collectionId, tipo, imagen (actual), options, variantId/SKU, inventoryKey, priceCents, elegibilidad, stockState. Para tallas legacy usar pool existente; no duplicar inventario ni afirmar stock por talla. Si talla no validada, conservar flujo actual y documentar. Shinobi ocho SKU exactos; Kuro cuatro IDs existentes. Pruebas de 15/19/8 y paridad de los precios y rutas. Introducir una capa explícita loading, ready, error; el valor null luego de cargar significa unconfigured.
5. Definir tokens CSS y base sin alterar la estética del sitio actual por sorpresa: contraste, fuente oficial/reutilización, spacing, grid, focus, reduced-motion, media, max-width, superficies, buttons. Crear classes scoping: global UI no depende de theme/accent; collections solo en main con scope y tokens secundarios. Evitar estilos globales de tema. Usar los conceptos visuales únicamente como guía: conservar logo e imágenes reales.
6. Crear shell reusable con header/footer global, navegación, logo oficial, shopping bag, búsqueda prevista, skip link y enlaces de ayuda reales. Extraer plantillas comunes de index y generador sin romper selectors existentes. Para no publicar cambios parciales, mantener compatibilidad con las páginas legacy hasta Phase 02/03. No introducir enlaces a rutas inexistentes: mostrar/activar solo cuando el destino existe o mantener compatibilidad temporal documentada.
7. Establecer registrador de rutas/canónicas con URLs publicadas preservadas, incluyendo capítulo Shinobi anidado, fichas vigentes y aliases propuestos. No desplegar redirects de producción. Test de enlaces y máscaras de rutas; para rutas futuras documentar stub/feature en desarrollo sin publicar contenido ficticio.
8. Crear ProductCard y layout comercial demo únicamente en Preview local o ruta no pública de desarrollo. Asegurar reutilización de imágenes front/back y precio, alt, estados de carga/error/agotado, CTA compatible. No sustituir procesos de compra vigentes ni rediseñar páginas completas. Implementar a modo base de futuros módulos, no duplicar lógica de checkout.
9. Revisión técnica del modo preview. El script actual puede leer el catálogo publicado pero es de solo lectura. Introducir una opción determinista fixtures offline para tests de UI y garantizar no llamadas a WhatsApp reales ni APIs productivas de escritura. No incluir credenciales; no usar fixtures en producción. Verificar que el build de producción no importe modo debug.
10. Ejecutar npm run check, npm test, npm run build y pruebas nuevas. Si se requieren nuevas dependencias/framework, proponer costo y alcance antes; mantener stack actual. Revisión de rutas, assets y dist. Verificar que las 11 rutas previas existen; cualquier nueva ruta propuesta identificada, no sustituir canónica sin redirección. Inspeccionar componentes en 390/1440 y revisar 320/768/1920; sin overflow, foco visible, estados explícitos y markup legible.
11. Documentar estructura adoptada, mapa de responsabilidades, API de cada componente, decisiones de compatibilidad y riesgos. Crear commit(s) solo en rama v2. Preview aparte según acceso, nunca promocionar. Si no hay entorno aislado, entregar cambios con preview local/mock y explicar limitación.

## Pruebas de aceptación
- Baseline 14 pruebas sigue pasando y build no pierde ninguna URL vigente ni asset usado.
- Nuevo módulo retorna 15 diseños, cuatro familias, 19 stock keys existentes, 8 SKU de tela exactos y precios en cents 9900/11900/8990/12900. Sin duplicados; nombres/IDs legacy conservados; si config cambia, adapter respeta nombres permitidos o registra conflicto, no muta input.
- La suma de las cantidades de dos tallas que comparten inventoryKey se puede representar sin inventar nuevos pools (preparación de reglas de Phase 03).
- Null después de una consulta correcta => sin configurar, 0 => agotado, positivo entero => disponible; loading separado y error con reintentar; pruebas no consultan DB prod.
- ProductCard tiene un único template reusable y no una copia por drop; ambos tipos de UI (global/temático) mantienen shell/CTA consistente. La ficha final y el checkout universal corresponden a fases siguientes; no afirmar implementación completa.
- Temas no aplican fuera del main scoped, sin override de Header/Cart/Footer. Un nuevo registro de theme + collection no requiere modificar lógica de checkout.
- Compatibilidad de URLs, assets, SKU, stock y descuentos preservada, no cambios en DB ni código que publique datos.
- Smoke tests de layout con la fuente y los assets reales; screenshots de 390px/1440px como evidencia, no mockup de marketing. No falsear pruebas de accesibilidad/performance.

## Entrega esperada
Informe breve con commit/ref, estructura de carpetas y mapa de módulos, cambios por archivo, evidencia de pruebas, screenshots/Preview (si disponible y aislado), riesgos, pendientes de Phase 02 y cómo revertir. No abrir merge automático, no promover, no cambiar Vercel o DNS, no solicitar ni renderizar secretos. Terminar esta fase antes de avanzar a las páginas finales.

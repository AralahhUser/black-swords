# BLACK SWORDS 2.0 — MASTER SPEC
Estado: decisiones aprobadas; implementación por fases.  
Versión: 1.0 — 30 de diciembre de 2026  
Dominio: https://www.blackswords.lat/  
Repositorio: AralahhUser/black-swords  
Rama de trabajo: black-swords-v2  
Referencia de producción al iniciar: 7eb7606c5434b1cb303ce0f52654c493b3d03e49

## 1. Misión y reglas no negociables

Evolucionar la tienda actual hacia una casa de moda digital premium, oscura, cinematográfica, minimalista, coherente y escalable. La marca global debe estar por encima de sus drops. No reconstruir contenido, inventario ni recursos sin necesidad.

**Una marca. Un sistema visual. Múltiples universos. Una sola compra.**

- Global: home, Shop All, índice de colecciones, buscador, fichas, carrito, checkout, ayuda y administración usan un único lenguaje visual.
- Temático: únicamente al entrar a la página completa de un drop, se despliega su universo editorial particular. La home puede mostrar una sola campaña de lanzamiento como anticipo, no insertar la experiencia completa del drop.
- Comercio: todos los productos usan la misma tarjeta, ficha, selección adaptable de variantes, carrito, cotización, checkout y reglas de inventario.
- No eliminar ni cambiar precios, stock, SKU, ID de inventario, fotos originales, descuentos ni pedidos históricos sin autorización. No completar datos desconocidos con valores ficticios.
- No sobrescribir el logo oficial por el wordmark conceptual mostrado en las propuestas generadas. No sustituir estampados originales por imágenes conceptuales.
- No tocar main, alias de producción, dominio, secretos, configuración publicada de Neon o migraciones de producción durante las fases de desarrollo.
- No introducir pagos, suscripciones, trackers, cuentas obligatorias, programas de fidelización ni plataformas externas sin requerimiento y aprobación.
- Compatibilidad y reversibilidad antes de la novedad. Implementar por PRs acotados, pruebas y Preview protegido. No promover a producción hasta revisión explícita.

## 2. Contexto técnico validado

La base de producción observada es Node >=20 con HTML/CSS/JS ESM y generación estática a dist/; Vercel sirve páginas y Functions; Neon Postgres conserva configuración publicada y borrador. No hay framework frontend declarado. Mantener este stack inicialmente: migrar a un framework solo mediante una propuesta técnica comparada y aceptada.

Fuentes actuales:
- index.html: home, shell, modales de checkout/admin, secciones de Spider-Man y DBZ.
- styles.css: estilo global y drops antiguos; kuro.css y shinobi.css: estilos independientes.
- script.js: configuración del navegador, galerías, navegación, compra directa, gestión admin y WhatsApp.
- kuro-data.js / kuro.js: catálogo fijo y comportamiento de Original Series.
- shinobi-data.js / shinobi.js: catálogo de dos telas, SKU, selector, carrito y cotización.
- scripts/build-kuro.mjs, scripts/shinobi.mjs: generación de páginas estáticas y metadatos.
- api/_lib/config.js, db.js: normalización/configuración y persistencia.
- api/public-config.js, api/shinobi-quote.js, api/admin/*: interfaces existentes.
- tests/*.test.mjs: 14 pruebas iniciales, todas pasaron en auditoría aislada.

No alterar estos contratos sin adaptar compatibilidad y tests. Mantener schema.sql actual mientras no exista un diseño de migración aprobado.

## 3. Arquitectura funcional y navegación

Rutas objetivo:
| Ruta | Propósito |
|---|---|
| / | Presentación de marca + drop actual + novedades + accesos a colecciones |
| /shop | Catálogo global, filtros, búsqueda, orden y estado de resultados |
| /collections | Índice editorial compacto y consistente |
| /collections/kuro-dynasty/shinobi-legacy | Drop temático Shinobi Legacy; conservar ruta canónica existente |
| /collections/shinobi-legacy | Alias de acceso propuesto; redirigir a canónica si se incorpora |
| /collections/kuro-dynasty | Universo Original Series; incluir acceso a Shinobi como capítulo sin duplicar catálogo |
| /collections/spider-man | Drop temático Spider-Man |
| /collections/dragon-ball-z | Drop temático Dragon Ball Z |
| /products/[slug] | Ficha universal, URL individual para cada diseño |
| /cart | Carrito universal accesible, además de drawer si aporta utilidad |
| /checkout | Flujo universal de compra invitado |
| /admin | Administración autenticada, sin enlace central en footer comercial |
| /ayuda/* | Envíos, cambios, FAQ, datos legales solo con información verificada |

Compatibilidad:
- Conservar los ocho slugs de producto ya publicados, incluidos kuro-flame-rojo/hueso/gris/rosa y las cuatro Flames.
- Mantener query fabric=lightweight|heavyweight válida; rechazar desconocidos sin romper compra.
- Para Spider/DBZ, asignar slug estable a partir del ID, no del nombre editable.
- Preservar los enlaces históricos /#drop, /#dbz-drop, /#catalogo, /#collections mediante anclas útiles o navegación compatible, sin mantener catálogos completos duplicados en la home. Conservar #choose y #fabric en Shinobi si es posible.
- Un mecanismo único para links, activo de navegación, breadcrumbs, canonical, sitemap y redirects. No usar enlaces rotos ni redireccionar a destinos no equivalentes.

## 4. Design System: contrato global

Dirección: lujo underground, fuerza, sensibilidad japonesa, producto protagonista, fotografías de alta calidad, UI sin ruido. No copiar la interfaz de otra marca. Referencias conceptuales del usuario: “Black Swords: legado shinobi peruano.png”, “Catálogo Black Swords en negro.png” y “Crimson Flame: detalle de producto.png”. Fotografía, texto, wordmark y estampados de esos mockups son ilustrativos; assets reales del repositorio y carpeta Black Swords son prioridad.

Tokens iniciales (ajustables por contraste y prueba visual, no por drop):
- surface #0B0B0B, surface-elevated #161616, on-dark #F0EEE8, accent #981D32, muted #B8B6B1; definir bordes y focus con contraste real.
- Tipografía: mantener o identificar familia condensada oficial de headings, sans legible para contenido y controles. Nunca cargar familias distintas por colección.
- Escala de espacio basada en 4/8 px (4, 8, 12, 16, 24, 32, 48, 64, 96); mobile gutters 16–24 px, desktop 48–64 px según ancho.
- Grid de 12 columnas en desktop; tarjetas 4 columnas a anchos amplios, 3 en intermedio, 2 en móvil cuando no comprometa legibilidad; validar desde 320 px.
- Radio discreto (0–4 px) y líneas finas. Sin pills decorativas, repetición de etiquetas, glassmorphism, gradients aleatorios ni animaciones permanentes intrusivas.
- Imagen de tarjeta: proporción uniforme 2:3 recomendada; object-fit y object-position por asset verificados sin cortar estampado relevante. No recolorear las fotografías de productos.
- Buttons primario/secondary/text/icon con variantes, estados disabled/loading/error y focus visible. CTA principal inequívoco y accesible.
- Inputs, select, checkbox/radio, swatches, quantity, chips funcionales, toast, modal, drawer, breadcrumb, product card, gallery, skeleton, empty state y error state: una implementación reutilizable para toda la tienda.
- Header global: anuncio compacto con información real; SHOP, COLLECTIONS, logo oficial centrado, búsqueda y bolsa. En móvil: menú compacto, logo oficial, búsqueda y bolsa; contador de todas las líneas/unidades. Identidad fija en todas las rutas.
- Footer global: navegación de tienda, ayuda, contacto real (actual Instagram oficial), información comercial aprobada. No repetir campañas ni exponer datos privados.
- Motion: transiciones de 120–240 ms UI según función; efectos editoriales opt-in por drop. Respetar prefers-reduced-motion y no bloquear CTA mientras se anima. No videos de intro obligatorios.
- Responsive: sin overflow a 320, 360, 390, 430, 768, 1024, 1440 y 1920 px; navegación táctil, foco/teclado y rebote de scroll controlados. Objetivos WCAG 2.2 AA (contraste, semántica, nombres accesibles, focus, Escape, restauración de foco, targets prácticos de 44 px), no declarar conformidad sin auditoría.

Preferir CSS modular con tokens raíz y namespace para temas; evitar reglas globales por drop. Refactor incremental de estilos existentes antes de retirar clases. No cambiar funcionalidad comercial en fase visual sin tests.

## 5. Experiencia por página

### 5.1 Home (cinco bloques)
1. Header y anuncio.
2. Una sola campaña hero del lanzamiento actual, en este momento Shinobi Legacy, con assets existentes, nombre y un CTA “Explorar drop”. Desde la portada no montar selector, archivo, comparaciones extensas ni tiendas enteras.
3. New Arrivals: cuatro tarjetas para Curse/Crimson/Chaos/Rose, precio desde S/99 visible; link “Ver todo”.
4. Collections: cuatro accesos equivalentes a universos. Imágenes editoriales recortadas de forma homogénea, sin ejecutar temas, animaciones ni carruseles completos.
5. Footer global.
No apilar campañas Spider y DBZ con sus catálogos completos. No duplicar productos o módulos a modo de decoración. Si un drop nuevo reemplaza hero y novedades, su predecesor permanece accesible por /collections y /shop.

### 5.2 Shop All
- Todos los 15 diseños existentes visibles mediante lista y paginación/“Cargar más” si aporta claridad. No contar los 8 SKUs Shinobi como ocho productos separados.
- Filtros: colección, tipo de prenda, talla aplicable, disponibilidad y, si el dato está validado, tela. Orden: novedades si fecha real existe, precio ascendente/descendente, nombre. Sin rankings inventados.
- Búsqueda por nombre, colección, tipo y slug; acentos/capitalización tolerantes, query params compartibles y botón reset. Estado de resultados, vacío, carga y error.
- Cards idénticas: foto, nombre, precio (desde si hay rango), disponibilidad real si pertinente, interacción frente/espalda solo si mejora compra; quick buy opcional comparte exactamente variante/cart del PDP.
- Al elegir un producto ir a su URL universal; no cambiar estética global según colección.

### 5.3 Índice de colecciones y universos
Índice global: cuatro entradas, una por experiencia, con campaña/imagen, nombre, breve significado y acceso. No duplicar catálogos.
Al entrar en un drop: header/footer siguen globales, main bajo theme-scoped class/attribute. Composición base: breadcrumb, hero, storytelling breve, catálogo con ProductCard global, detalle editorial o lookbook si aporta valor, CTA y próximos drops. El tema nunca modifica controles de compra, tamaños de botones, layout del carrito, filtros, identidad global ni lógica de negocio.
- Shinobi Legacy: cuatro identidades cromáticas (morado, carmesí, naranja, rosa), dirección japonesa oscura y partículas opcionales. Comparar telas con datos y imágenes reales confirmadas. Mantener selector de diseños solo en su página si no duplica la toma de decisiones.
- Kuro Dynasty: minimalismo asiático, negro, hueso, rojo imperial, tinta; swatches/campaña de cuatro estampados. No confundir Original Series con el capítulo Shinobi.
- Spider-Man: ciudad nocturna, ambiente gótico/urbano, negro, azul noche, rojo. Mantener material original de la marca; no afirmar colaboraciones licenciadas sin acreditación.
- Dragon Ball Z: energía, entorno industrial de gym, ámbar/dorado, alto contraste; respetar agotados como archivo histórico. Sin falsa urgencia.
Cada tema es declarativo: ID, slug, nombre, assets, descripción, hero, token secundario, clases/editorial opcionales. Añadir futuro drop = nuevos registros, theme/asset y datos, no cambiar navegación, checkout o layout global.

### 5.4 PDP universal
Breadcrumb, galería de frente/espalda y detalle real (zoom accesible), nombre, colección, precio en PEN, disponibilidad, selección de variantes dinámicas, cantidad, CTA “Agregar al carrito”, métodos de pago/entrega reales, acordeones detalles/medidas/cuidados/envíos/cambios, relacionados de un único componente. Esconder opciones inexistentes: talla única como texto, no select falso; Kuro Original sin talla según catálogo actual; F/+Z donde el sistema antiguo lo ofrece; tela solo para Shinobi. SKU o ID estable como dato técnico, no ruido principal.
- Elegir la variante actualiza precio, stock, URL compartible, foto únicamente si hay asset específico y cantidad máxima. El cambio de diseño no conserva una variante incompatible.
- No inventar medidas, tejidos, composición, gramaje, certificados, fotos macro, reseñas o fechas; pedirlos o mostrar “Consulta las medidas” hasta contarlos.
- Desktop dos columnas; móvil fotografía primero, variantes claras, CTA visible sin ocultar contenido ni invadir safe-area. Precio visible antes de scroll excesivo.

## 6. Catálogo y modelo de datos (contrato propuesto)

Conservar 15 diseños comerciales, agrupados de forma lógica en 4 drops. Inventario actual tiene 19 claves independientes: 7 antiguas por producto, 4 Kuro por estampado y 8 Shinobi por SKU. No confundir atributos/tallas con pools de inventario ni crear disponibilidad adicional.

| Colección | Diseños | Precio actual | Identidad de inventario |
|---|---|---|---|
| Shinobi Legacy | Curse, Crimson, Chaos, Rose Flame | Lightweight S/99 / Heavyweight S/119 | 8 SKU BS-KD-SL-{CF,CRF,CHF,RF}-{LW,HW}; talla única |
| Kuro Dynasty Original | Shura Blood, Bone Inferno, Kuro Flame, Sakura | S/89.90 | kuro-flame-rojo/hueso/gris/rosa; sin selector de talla en configuración actual |
| Spider-Man | Spider OG, Venom OG, Venom Spider-Man, Black Suit | S/129 | spider-og, venom-og, venom-spider-man, black-suit; talla F/+Z del formulario legado, stock compartido |
| Dragon Ball Z | Trunkz Pump Cover, Gohan Pump Cover, Super Broly Pump Cover | S/129 | trunkz, gohan, broly; comprobar selector legado y reglas de talla; stock compartido |

Separar metadatos de catálogo (versionados en código) de configuración comercial publicada (Neon) y UI. Modelo conceptual:
- Collection: id, slug, name, themeId, status, assets, navigation, editorial, releaseDate solo real.
- Product: id estable, slug, collectionId, name, type, description, images {source, alt, view, responsive}, optionGroups, variants, status; ficha sin datos ficticios.
- Variant: variantId estable, productId, sku existente o ID interno determinista, attributes {fabric?, size?, print?}, inventoryKey, priceCents, status, discountsPolicy.
- Inventory: inventoryKey, stock (null = sin configurar; 0 = agotado; entero seguro positivo = disponible), snapshotVersion si se necesita.
- CartLine: variantId + quantity; los atributos forman identidad de línea; nunca enviar precio del cliente como autoridad.
- Quote: server-derived line/subtotal/unitPrice/discount/total en céntimos, moneda PEN, envío conocido o pendiente, timestamp y validación. No prometer reserva si no existe.
- Order: en fase futura, pedido persistido/idempotente, estado de pago, entrega y conciliación; la solicitud WhatsApp actual NO es confirmación.
Adoptar adaptadores para published.products, legacyProducts, kuro.products, shinobi.stock y discounts; no resembrar ni exportar valores reales a Git. Compatibilidad de borrador/publicación.
- Para legacy, diferentes tallas pueden compartir inventoryKey: sumar demanda de todas las líneas contra el mismo stock. No duplicar el total al mapear talla.
- Para Shinobi, 8 SKU reales; conservar SKU y selección. Para Kuro, conservar print-ID.
- Distinguir loading / ready / empty / unavailable / error / unconfigured / sold-out. No mostrar “Stock pendiente” mientras se está cargando una consulta normal. En error dar reintento, bloquear checkout, no asumir stock.
- Precio entero en céntimos (9900,11900,8990,12900); formato Intl es-PE / PEN. Descuentos son política por colección, no global indiscriminada. En carrito mixto aplicar solo a líneas elegibles con redondeo consistente y resumen explícito. Validar códigos y stock server-side; conservar configuración vigente hasta aprobación.
- Si hay divergencia entre configuración antigua y catálogo normalizado, reportar conflicto. Nunca asignar stock, precio o talla con estimación.

## 7. Comercio universal y seguridad

Un único módulo cart para todos los drops; un drawer si facilita compra y /cart accesible. Debe permitir agregar varios drops, editar cantidades, eliminar, total, seguir comprando, error de inventario y persistencia. Migrar localStorage black-swords:shinobi:1 de forma idempotente a clave versionada nueva: preservar cantidades válidas, deduplicar por ID, comprobar contra snapshot vigente, mostrar discrepancias; no sobrescribir carrito con pérdida silenciosa. Si almacenamiento no disponible, sesión en memoria.
- Cada línea identifica variante y pool real. Stock se comprueba sumando demanda por inventoryKey, no por nombre.
- CTA rápidos y PDP llaman misma acción de cart; bag global cuenta unidades. Desactivar enviar checkout si vacío o invalidado.
- Cotización universal server-side debe aceptar exclusivamente identificadores/atributos permitidos, cantidades y código; recalcular precio/stock/total desde configuración publicada vigente; rechazar entradas ambiguas, duplicadas incompatibles, cantidades inválidas o stock insuficiente sin confiar en payload monetario. Mantener /api/shinobi-quote existente mientras dure migración o redirigir contrato con adaptación versionada.
- Mantener precio y validación del legado hasta unificar y cubrir pruebas. No cancelar compra existente en producción por despliegue parcial.
- Guest checkout: 1 entrega (recojo no pide dirección; Lima/provincias piden el mínimo necesario), 2 revisión y pago (Yape actual mediante coordinación), 3 resumen y solicitud enviada/pendiente solo si acción real lo confirma. Sin registro forzado.
- Envío: respetar “Envío por cotizar” donde no haya tarifa verificable. No mostrar total completo como cerrado si falta despacho; subtotal, descuento y total de prendas separados. No inventar tarifas, transportistas, QR ni tiempos.
- WhatsApp: preparar únicamente resumen de líneas, cantidades, precio validado, descuento, entrega y dirección si procede. No marcar pago o pedido confirmado al abrir WhatsApp; no reducir stock automáticamente sin reserva/conciliación diseñada. Guardado de pedido, pasarela, webhooks y seguimiento son ampliaciones aprobables posteriores, no requisitos ficticiamente completados.
- Administración: mantener login/session y draft/publish con permisos server-side; acceso admin solo autorizado, no activar registro público; no incluir credenciales/secretos en docs, HTML, JS, log ni repo. No probar datos personales reales ni ejecutar acciones admin en producción. Revisión de seguridad con entorno controlado, no asumir que quitar enlace equivale a proteger.
- Privacidad: datos de envío mínimos, validar longitud y sanitizar salidas, evitar PII en analítica y logs, proteger datos; no guardar detalles sensibles en localStorage.
- No ampliar permisos, alterar DNS, promover, modificar variables o conectar preview a base de producción sin alcance aprobado. Antes de probar endpoints con escrituras disponer de DB de pruebas independiente o mocks sin efectos externos. La actual vista previa local puede leer catálogo publicado; agregar un modo explícitamente offline y de fixtures deterministas para las futuras pruebas. Sin acciones reales de pago, WhatsApp ni publicación durante pruebas.

## 8. Accesibilidad, performance y SEO

- Mantener lang=es-PE, URLs canónicas, social previews y jerarquía H1; metadata específica por producto/drop, sitemap con canónicas activas (sin rutas duplicadas). Indexar shop y colecciones; proteger admin/noindex checkout/cart si corresponde. Mantener enlaces históricos.
- Datos estructurados: Product/Offer solo con datos reales completos; Organization/Website según identidad real. No declarar oferta disponible cuando stock es desconocido.
- Optimizar imágenes: tamaños srcset, sizes, WebP existentes, width/height, lazy debajo de fold y primera imagen prioritaria; no descargar todos los temas en home. Fotos originales conservar; versionar cambios por cache immutable. No agregar videos de introducción por defecto.
- Metas, no resultados asegurados: LCP <=2.5s, INP <=200ms, CLS <=0.1; medir con Lighthouse y condiciones documentadas, separar lab/campo. Anotar regresiones vs baseline.
- Teclado, lectores de pantalla, zoom 200%, alt, contraste, focus, diálogos con restauración de foco, anuncio accesible de stock/carrito y prefers-reduced-motion. Evitar animación continua.
- QA responsive 320–1920 px, sin clipping ni overflow; comparar screenshots del home, shop, colección, PDP y checkout. Revisar en tamaño real. Fotos reales no deben perder detalles comerciales.
- Analytics solo si se aprueba instrumentación: view_item, select_variant, add_to_cart, begin_checkout; purchase solo al confirmar una venta real. No afirmar datos ni tracking sin prueba.

## 9. Fases y criterio de cierre

### 00 — Auditoría y protección (documentada aparte)
Identificar commit, despliegue, rutas, activos, contratos, inventario y riesgos; ejecutar comandos existentes en copia aislada; crear rama y guardar especificaciones. No cambios funcionales.

### 01 — Arquitectura y Design System
Crear módulos/tokens, shell común y límites design-system vs theme. Introducir modelo/adaptadores de catálogo como capa aditiva sin cambiar precios ni inventario. Definir navegación y rutas (compatibilidad). Pruebas de 15 diseños/19 stock keys, 8 SKUs, precios, clases scope. No sustituir checkout real hasta fase 03. Crear Preview revisable con modo no-write o fixtures. Documentar.

### 02 — Reestructuración visual
Implementar home compacta, Shop All, índice, cuatro páginas temáticas, PDP universal y assets reales. Migra vistas de forma incremental. Tests de enlaces, productos/variantes, filtro, móvil, teclado, imágenes, metadatos. Mantener legado hasta paridad de comercio en fase 03; no publicar parcial.

### 03 — Commerce universal
Unificar selector, carrito, estado, cotización, descuento, checkout y adaptación admin. Contratos y pruebas unitarias, integración mock, casos límite y flujo E2E con DB separada sin envío/pago real. Compatibilidad, revisión de seguridad, plan de migración/reversión, comparaciones de stock. Sin alterar DB producción durante desarrollo.

### 04 — QA y lanzamiento
Regresión completa, build, tests, snapshots responsive, accesibilidad, performance, SEO, redirects, revisión visual y comercial. Confirmar inventario real con dueño de forma controlada, backup y roll-back. Preview aprobado; autorización explícita para promover y/o migrar. Después smoke test de lectura en producción, monitoreo y plan de revertir sin pérdida de pedidos.

## 10. Pruebas obligatorias y gates

- Baseline: npm run check, npm test, npm run build. Mantener 14 tests existentes o equivalentes con justificación.
- Catálogo: 15 product IDs sin colisión, 19 stock keys originales, 8 SKU exactos; no perder ninguna foto de las fichas actuales. 7 antiguos precio 12900, 4 Kuro 8990, 8 variantes Shinobi 9900/11900.
- Stock: null != 0, pending/loading no se confunden, unknown/error bloquea compra; talla de pool compartido verifica suma, telas Shinobi independientes. Cero, exceso y stock cambiado en checkout.
- Mezcla sin cupón en fixture: Crimson HW + Shura Blood + Spider OG = 33790 céntimos (S/337.90) antes de envío. LW/HW del mismo Flame = 21800; 8 SKU Shinobi una de cada = 87200; qty 2 HW = 23800.
- Cupón válido/inválido/inactivo y mixto por elegibilidad, redondeo, descuento ausente o deshabilitado. Precios del cliente manipulados ignorados/rechazados.
- Carrito vacío, duplicado, edición, eliminar, reload, almacenamiento deshabilitado, migración antigua repetida sin duplicación, producto eliminado, price changed, unknown SKU, concurrente, respuesta server 409/503 y reintento.
- Checkout recoger / Lima / provincias; dirección requerida solo cuando proceda, envío desconocido separado, no pedir login, submit doble bloqueado, datos editados durante cotización, cancelación, regreso, pérdida de red. Interceptar la redirección WhatsApp durante E2E; no enviar pedido. No afirmar compra realizada sin pago validado.
- Admin: lectura publicada, borrador aislado, autenticación, no publicar entorno real en pruebas, datos sin permiso rechazados; descartar cambios no confirmados.
- SEO/URLs, ausencia de enlaces rotos e imágenes faltantes, flags aria y teclado; pruebas responsive y navegación desde todos los drops; theme scope no afecta UI global.
- Aceptación por fase: diff pequeño, sin secretos ni artefactos temporales en Git, listado de archivos, antes/después, resultados exactos y limitaciones, Preview no-producción, riesgos y salida de rollback. Documentar lo no probado.

## 11. Instrucciones para Codex

Leer primero AGENTS.md si existe en el checkout real, este documento, PHASE_00, documentación actual, package.json y tests. Verificar branch/commit con git status y git log. No reemplazar todo el repositorio ni adoptar un framework automáticamente. Trabajar una fase a la vez. El modelo debe examinar código relevante antes de editar, reutilizar módulos, escribir tests de regresión y guardar cambios en rama de trabajo. No realizar merge/deploy a producción ni correr db:setup contra una DB no verificada. No usar archivos de entorno reales ni mostrar secretos.
Mantener los assets originales, utilizar referencias visuales conceptuales solamente para jerarquía/composición. Si faltan fotos/medidas/datos, documentar y pedirlos; no inventar. Si un requerimiento de este documento entra en conflicto con datos vigentes de producto o compra, detener la pieza afectada y solicitar decisión.
Formato de cierre de cada fase: resumen, decisiones, cambios por archivo, pruebas con recuentos, capturas/preview, diferencias respecto a baseline, pendientes, riesgos, rollback, próximos pasos. No declarar éxito de pruebas no ejecutadas. Priorizar refactor sostenible antes de volumen de código.

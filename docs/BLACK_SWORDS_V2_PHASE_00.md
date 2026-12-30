# BLACK SWORDS 2.0 — PHASE 00: auditoría y punto de control
Fecha: 30/12/2026 | Estado: auditoría de código, build y pruebas completada; QA integral pendiente.
Repositorio AralahhUser/black-swords. Rama de producción main. Rama de trabajo black-swords-v2.
Commit de referencia: 7eb7606c5434b1cb303ce0f52654c493b3d03e49 (“Launch Shinobi Legacy on Black Swords”).

## 1. Alcance y protección
- Se verificó mediante GitHub y Vercel que el despliegue de producción observado estaba READY y correspondía al commit anterior, con www.blackswords.lat conectado. El dominio sin www redirige al principal (308).
- Se abrió la rama black-swords-v2 desde ese commit. Los cambios de esta fase son documentación; no se modifican frontend, backend, inventario, base, credenciales, pagos, DNS ni main.
- Auditoría pública previa en escritorio comprobó navegación, selección de tela, producto, compra rápida, carrito y formulario. Se eliminó el carrito de prueba; no se envió pedido.
- Se intentó obtener el repositorio por git en la sesión local pero falló la validación TLS; no se desactivó la seguridad. Se obtuvo el árbol y código por GitHub y se construyó una copia de auditoría aislada. Corresponde al commit fijado y no a archivos no versionados del equipo del usuario.

## 2. Evidencias técnicas ejecutadas
La rama inicial contiene 102 blobs y 110 entradas de árbol. Se materializaron 87 blobs (34 archivos no/assets y 53 imágenes usadas en la tienda, incluidas 16 WebP de Shinobi y 16 de Kuro). Se compararon los SHA-1 de objeto Git de los 87 con el árbol de origen: coincidencia 87/87. Quedaron fuera 15 archivos pesados de vídeo y masters PNG, no requeridos en la compilación verificable; no se borraron del repositorio ni se reprodujeron.

| Comprobación | Resultado |
|---|---|
| Node local v24.24.0 | Disponible (package exige >=20) |
| npm run check | Exit 0 |
| npm test | 14 de 14 pasaron; 0 fallas, 0 omisiones |
| npm run build | Exit 0, dist generado |
| HTML generado | 11 documentos |
| Sitemap | 11 URLs |
| src, srcset, poster y stylesheet/icon/preload relativos o locales de esos HTML | 0 recursos directos faltantes en la copia |
| Estado del repo de producción | HEAD identificado; ninguna escritura en main |

El entorno emitió advertencia npm sobre una configuración http-proxy que no afectó la ejecución. El build realizado verifica generación estática con 53 imágenes y referencias directas del HTML; no es un checkout completo de 102 blobs ni una validación de todos los recursos dinámicos o de vídeos. No se ejecutó admin, DB setup, integración Neon de escritura, pago, pedido, envío, auditoría de seguridad penetrativa ni Lighthouse. No hay mediciones móviles nuevas de la fase 00. La documentación existente registra QA móvil previo, que será repetido en v2.

Tests existentes:
- Kuro: identidad de stock al renombrar; precio fijo/disponibilidad; normalización; compatibilidad del legado.
- Shinobi: 4 diseños / 8 SKUs / 16 imágenes; subtotales LW, HW, ambas telas, todos LW, todos HW y colección completa; stock pendiente/inválido/agotado independiente; restauración de carrito; descuentos opt-in y compatibilidad de configuración.

## 3. Mapa del código real

| Archivo/módulo | Responsabilidad actual | Evolución propuesta |
|---|---|---|
| index.html | Home + campañas de productos antiguos + shell + modales admin y compra | Plantilla shell y rutas, separar homepage del catálogo y campañas |
| styles.css | Global y drops antiguos | Tokens globales, componentes y vistas |
| kuro.css / shinobi.css | Estilos especiales por drop y producto | Scope solo main de drop; UI comercial global |
| script.js | Configuración duplicada, galerías, checkout individual, admin, links, navegación | Separar adapters, navegación, gallery, checkout/cart, admin; proteger compatibilidad |
| kuro-data.js / kuro.js | Catálogo de 4 estampados y compra individual | Adaptar catálogo y variantes a modelo común |
| shinobi-data.js / shinobi.js | 4 diseños x 2 telas, precio cents, carrito y validación | Reutilizar cálculo y migrar carrito general |
| scripts/build-kuro.mjs / scripts/shinobi.mjs | Render estático, inserciones en index, página Kuro/Shinobi, metadata y sitemap | Plantillas de shell/cards/pages, registrador de routes y temas |
| scripts/preview.mjs | Preview de solo lectura; consulta catálogo publicado al iniciar y no admite POST | Agregar modo fixtures offline para desarrollar sin depender de producción |
| api/_lib/config.js + db.js + schema.sql | Normalización y persistencia config publicada/borrador (Neon JSONB) y admin | Adapters y contratos seguros; no migrar DB sin autorización |
| api/public-config.js | Config publicada | Mantener compatibilidad y estado explicitado |
| api/shinobi-quote.js | Valida cantidades/stock/precios en servidor solo para Shinobi | Cotización universal aditiva, conservar endpoint antiguo durante transición |
| api/admin/* | Auth y edición de configuración | Mantener acceso controlado, proteger borrador/publicación |
| assets/ | Fotografías, masters, logos y recursos de campañas | Reutilizar imágenes originales y preservar caché/paths |
| package.json, vercel.json | Build a dist, ESM/Node, Vercel cleanUrls, cache inmutable para assets | Mantener infraestructura al inicio |
| tests/kuro.test.mjs + tests/shinobi.test.mjs | 14 pruebas de negocio | Ampliar con unified catalog, cart, quote, DOM, routes y E2E |

## 4. Diagnóstico causal
1. Home agrega mediante el generador el hero y catálogo Shinobi a una plantilla que ya contiene campaña y catálogo Spider-Man y DBZ. Las colecciones no son solo entradas; son secciones largas. Se debe sustituir el apilado por home + índice + páginas de drop, sin duplicar catálogos completos.
2. Existe un shell reutilizado a partir de cadenas/reemplazos en build, pero no una biblioteca de componentes con límites claros. styles.css, kuro.css y shinobi.css se incluyen globalmente. Hay tres lenguajes de interfaz y fichas diferentes. La solución es tokens, módulos y templates únicos; no sumar otro CSS global específico de un drop.
3. El navegador normaliza la configuración en script.js y el servidor mantiene una normalización propia. Deben compartir reglas de catálogo/adapter donde sea apropiado, sin publicar lógica privada ni resetear la configuración real.
4. La campaña Spider-Man muestra título estático al iniciar, que script.js sustituye por releaseTitle al aplicar configuración. En la inspección pública se observó que el título cambió a Black Swords × Kuro Dynasty después de cargar. Es una divergencia de configuración/contenido a tratar con un concepto verificable de campaign title ligado a collectionId, no corregir el dato publicado sin permiso. Añadir test.
5. El stock Shinobi/Kuro arranca como null; se muestra “Pendiente/Compra no disponible” antes de terminar la carga de configuración. Se requiere separar estado de carga, error y “sin configurar”. Fallos de fetch no deben habilitar compra usando valores desconocidos.
6. El carrito que existe es exclusivo de Shinobi (localStorage black-swords:shinobi:1) y usa una buena validación server-side via SKU. Los otros flujos abren formulario individual, con cálculo cliente y coordinación manual por WhatsApp. Unificarlos exige preservar IDs y política de cupón, no duplicar stock por talla.
7. El formulario legado se reutiliza con variaciones de markup, pero no hay checkout universal real. No hay reserva automática, decremento de stock ni confirmación transaccional de pago al abrir WhatsApp. Esto seguirá documentado hasta implementar una ampliación aprobada.
8. Rutas generadas: /, /collections/kuro-dynasty, /collections/kuro-dynasty/shinobi-legacy y ocho fichas. Los productos antiguos viven en secciones hash de home; se requieren fichas y páginas dedicadas. Conservar links históricos.
9. El admin usa draft/publish y configuración persistente. No exponer endpoint/documentación privada ni ejecutar escrituras. No retirar/resetear datos durante refactor; mantener compatibilidad.
10. Los archivos de referencia conceptuales no son activos de comercio reales. No reemplazar prendas, logos, fotos o contacto usando el mockup.

## 5. Inventario comercial de referencia (código, no cantidades live)

Catálogo de 15 diseños, 19 claves de stock existentes.
| ID/slug | Nombre | Precio (S/) | Pool/variantes |
|---|---|---:|---|
| curse-flame | Curse Flame | 99 / 119 | BS-KD-SL-CF-LW / HW |
| crimson-flame | Crimson Flame | 99 / 119 | BS-KD-SL-CRF-LW / HW |
| chaos-flame | Chaos Flame | 99 / 119 | BS-KD-SL-CHF-LW / HW |
| rose-flame | Rose Flame | 99 / 119 | BS-KD-SL-RF-LW / HW |
| kuro-flame-rojo | Shura Blood | 89.90 | ID por estampado |
| kuro-flame-hueso | Bone Inferno | 89.90 | ID por estampado |
| kuro-flame-gris | Kuro Flame | 89.90 | ID por estampado |
| kuro-flame-rosa | Sakura | 89.90 | ID por estampado |
| spider-og | Spider OG | 129 | ID compartido por tallas |
| venom-og | Venom OG | 129 | ID compartido por tallas |
| venom-spider-man | Venom Spider-Man | 129 | ID compartido por tallas |
| black-suit | Black Suit | 129 | ID compartido por tallas |
| trunkz | Trunkz Pump Cover | 129 | ID compartido por tallas |
| gohan | Gohan Pump Cover | 129 | ID compartido por tallas |
| broly | Super Broly Pump Cover | 129 | ID compartido por tallas |

Los SKU HW abreviados en tabla conservan prefijo completo. Las cantidades reales nunca deben inferirse del default null o del fixture de test. La política activa de cupón, stock y nombres editables reside en configuración publicada, no en este documento. Confirmar medidas/gramajes, reglas de talla y especificaciones que falten con el propietario antes de publicar. No alterar archivos de assets no materializados.

## 6. Matriz de riesgos
| Prioridad | Riesgo | Prevención y fase |
|---|---|---|
| P0 | Pérdida o corrupción de stock/IDs y configuración admin | Adapter de solo lectura, pruebas de paridad, inventario aislado, no migrar sin aprobación (01/03/04) |
| P0 | Preview con escritura contra base producción | Mocks/fixtures explícitos y DB aislada, antes de probar mutaciones (01/03) |
| P0 | Aceptación de precio/stock no válido en pedido unificado | Cotización universal autoritativa, checks por pool, revalidación server-side, tests (03) |
| P0 | Confundir solicitud WhatsApp con pago | Estados y copy honestos, no crear ventas/reservas falsas (03) |
| P1 | Rotura de links antiguos o canonical | Manifiesto y test de routes, alias/anchors, sitemap (01/02) |
| P1 | Configuración de campaña errónea | ID/tema/title coherentes, prueba de re-render; no cambiar config real en desarrollo (01/02) |
| P1 | Duplicación visual CSS/markup | Design tokens + componentes comunes + temas acotados, revisión de alcance (01/02) |
| P1 | Pérdida del carrito al migrar | Conversión idempotente, cantidades/errores visibles, pruebas de compatibilidad (03) |
| P1 | Cambio accidental de descuento por colección | Elegibilidad individual, pruebas de cupones mixtos (03) |
| P2 | Imágenes de campaña pesadas o cortadas | Media responsive real, mantener originals y verificar (02/04) |
| P2 | Regresiones de teclado/móvil/SEO | Matriz responsive, E2E, accesibilidad y medición antes de publicar (02/04) |

## 7. Gate de fase 00
Documentación de alcance, arquitectura, inventario, rutas, resultados y riesgos completada. Baseline verificado sin mutaciones productivas. Rama de trabajo preparada. Ir a Phase 01 solo en rama v2; no promover Preview ni publicar antes de completar gates. Antes de cualquier implementación, revisar si main o rama recibieron cambios y sincronizar sin force-push; si hay divergencia, conservar commits del usuario y reevaluar tests.

## 8. Cómo repetir la auditoría desde Codex
1. Abrir el repo completo y leer AGENTS.md si existe. Verificar git status y commit, no modificar trabajo ajeno.
2. Checkout seguro de black-swords-v2, leer MASTER_SPEC y este archivo; no regenerar proyecto.
3. Ejecutar npm ci únicamente en entorno de desarrollo con lockfile y versión Node compatible; instalar solo dependencias existentes. npm run check; npm test; npm run build. Registrar versión, exit code, recuento, salida y diferencias; no forzar TLS ni aplicar migraciones.
4. Auditar referencias reales en assets/ y dist, sitemap, rutas y estilos. Ejecutar vista previa solo lectura u offline; si requiere DB, utilizar fixtures o DB aislada; no llenar producción. No ejecutar npm run db:setup sin confirmar entorno.
5. Comparar código con este diagnóstico y reportar nueva evidencia. Si el baseline cambió, actualizar documentación con evidencia, sin reemplazar IDs ni datos públicos. En caso de fallo, corregir solo regresiones propias o dejar bloqueador explícito; no ocultar faltas.
6. No abrir PR contra producción para merge automático. Dejar documentos y trabajo versionados en rama v2 hasta revisión.

Próxima fase: docs/BLACK_SWORDS_V2_PHASE_01.md.

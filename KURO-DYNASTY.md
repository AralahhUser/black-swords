# Kuro Dynasty | Black Swords

Vista previa editorial; sin autorización de producción. Nombre provisional: Kuro Flame.
El modelo de venta sigue siendo un pedido individual por WhatsApp con Yape.
No hay carrito multítem, guía de medidas, fecha ni analítica nueva.

## Edición comercial
En Admin > Kuro Dynasty, completar por estampado precio en soles (dos decimales como máximo),
stock total del estampado y tallas separadas por comas. Cualquier campo vacío deja la compra
bloqueada. Con datos completos, 0 unidades significa agotado. La casilla de descuentos es
opcional, desactivada inicialmente. Guardar borrador no hace públicos los cambios.
Publicar y confirmar solo con autorización. No guardar datos de prueba en una base compartida.
La configuración se guarda en la clave aditiva kuro del JSON de tienda, sin migraciones.
No se descuenta inventario por abrir WhatsApp; la venta se confirma por el canal habitual.

## Catálogo y fotografía
En kuro-data.js cambiar name de un diseño para renombrarlo. No cambiar los identificadores
después de guardar stock. Para agregar prendas, añadir un objeto a dynasty.designs con
id único, name, type, description y prints. Cada print requiere key única, color y swatch.
El identificador de inventario es id-key. Cada variante genera /products/id-key.
Los valores cover y editorial usan la key de la foto correspondiente. El estado editorial
es preview hasta la aprobación de la campaña. No se ha asignado una fecha.

Originales verticales 1024 x 1536, en Black Swords / imagenes tank asiatico:
rojo sangre (rojo), blanco hueso (hueso), gris oscuro (gris) y palo rosa (rosa);
defrente = front y espalda = back. Conservar los JPEG originales. Preparar WebP 2:3
en assets/kuro/KEY-front-512.webp, KEY-front-1024.webp y los dos equivalentes back.
Para sustituir una foto con caché inmutable, versionar las rutas en photo() y los archivos
correspondientes sin cambiar el ID comercial. Actualizar las fotos y el código juntos.

## Publicación y pruebas
Ejecutar npm run check, npm test y npm run build. El sitio servido es dist/, no la plantilla
index.html de la raíz. Vercel publica dist y las funciones api/ con URLs limpias.
El generador reutiliza la navegación, el formulario de compra y el administrador de index.html.
La ficha incorpora datos estructurados solo con información comercial completa.
Comprobar /, /collections/kuro-dynasty, las fichas y /sitemap.xml en Preview.
No promover el despliegue sin autorización.

Nuevos: kuro-data.js, kuro.js, kuro.css, scripts/build-kuro.mjs, tests/kuro.test.mjs,
assets/kuro/ (16 derivados), esta guía. Modificados: index.html, styles.css, script.js,
api/_lib/config.js, package.json, vercel.json y .gitignore.
La copia del encargo pegada dentro de .product-badge en el CSS local se retiró; los dos
adjuntos originales permanecen sin cambios.

# Vercel Preview · BLACK SWORDS 2.0

La rama `black-swords-v2` se revisa en un despliegue Preview protegido. No se
promueve, no se vincula a `blackswords.lat` y no se cambia `main` ni producción.

- `BLACK_SWORDS_PREVIEW_FIXTURES=1` existe solo para el destino Preview de esa
  rama. También se reconoce el entorno Preview de Vercel.
- Los endpoints públicos y de cotización usan fixtures de prueba; la capa de
  datos niega conexiones a Neon en Preview y Administración responde 403.
  El contacto simulado no es el número de la tienda. El guard muestra un aviso
  y bloquea navegar a WhatsApp. El Preview lleva `noindex`.
- `npm test`: 38 pruebas (36 previas y 2 para aislamiento del Preview). Se
  generaron y comprobaron los dos builds: normal sin guard ni aviso, Preview
  con guard, indicador de inventario simulado y `noindex`.
- Abrir el enlace *.vercel.app desde el celular y autenticarse en Vercel con
  acceso al proyecto. Para revisar compra, Spider OG, Shura Blood y Crimson
  Flame Heavyweight tienen stock simulado. Venom Spider-Man sirve para revisar
  consulta sin pedido cuando falta stock.

No se guardan pedidos/pagos ni se modifican existencias. Desplegar esta rama
en Preview no constituye aprobación de lanzamiento.

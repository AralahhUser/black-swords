import { legacyDesigns, legacyPriceCents } from "../modules/catalog/legacy.js";

export function legacyCards(collectionId) {
  const products = legacyDesigns.filter(p=>p.collectionId===collectionId);
  const dbz = collectionId === "dragon-ball-z";
  return products.map((p,i)=>{
    const [front,back] = p.images;
    const label = [i+1,products.length].map(n=>String(n).padStart(2,"0")).join(" / ");
    return `<article id="product-${p.id}" class="product-card" data-product-card data-card-id="${p.id}"${dbz ? ' data-catalog="dbz"' : ""} data-product-id="${p.id}">
              <div class="product-media" data-product-carousel aria-label="${p.name}, vistas">
                <img class="gallery-slide is-active" data-gallery-slide src="${front.src}" alt="${p.name}, frente" width="${front.width}" height="${front.height}" loading="lazy" decoding="async" draggable="false" />
                <img class="gallery-slide" data-gallery-slide src="${back.src}" alt="${p.name}, espalda" width="${front.width}" height="${front.height}" loading="lazy" decoding="async" draggable="false" aria-hidden="true" />
                <span class="product-badge">${label}</span>
                <div class="gallery-controls">
                  <button class="gallery-arrow" data-gallery-prev type="button" aria-label="Vista anterior de ${p.name}">&#8592;</button>
                  <output class="gallery-count" data-gallery-count aria-label="Imagen 1 de 2">1 / 2</output>
                  <button class="gallery-arrow" data-gallery-next type="button" aria-label="Vista siguiente de ${p.name}">&#8594;</button>
                </div>
              </div>
              <div class="product-info">
                <p class="product-collection">${p.collection}</p>
                <h3 data-product-name>${p.name}</h3>
                <p class="product-price" data-product-price>S/ ${(legacyPriceCents/100).toFixed(2)}</p>
                <p class="product-stock" data-product-stock></p>
                <button class="product-buy" data-checkout-open data-product-id="${p.id}" lang="es" type="button">Comprar</button>
              </div>
            </article>`;
  }).join("\n");
}

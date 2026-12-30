const fold = str => String(str ?? "").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
const ids = ["q","collection","type","size","fabric","stock","sort"];

export function filtersFrom(params) {
  return Object.fromEntries(ids.map(id=>[id,String(params.get(id) ?? "").trim().slice(0,id === "q" ? 100 : 64)]));
}
export function filterProducts(products, filters, collections) {
  const words = fold(filters.q).split(/\s+/).filter(Boolean);
  const results = products.filter(p=>{
    const collection = collections.find(c=>c.id===p.collectionId);
    const haystack = fold([p.name,p.slug,p.type,collection?.name].join(" "));
    return (!filters.collection || p.collectionId===filters.collection) &&
      (!filters.type || p.type===filters.type) && words.every(word=>haystack.includes(word)) &&
      p.variants.some(v=>(!filters.size || v.attributes.size===filters.size) &&
        (!filters.fabric || v.attributes.fabric===filters.fabric) &&
        (!filters.stock || v.stockState===filters.stock));
  });
  const minPrice = p => Math.min(...p.variants.map(v=>v.priceCents));
  if (filters.sort === "name") results.sort((a,b)=>a.name.localeCompare(b.name,"es-PE"));
  if (filters.sort === "price-asc") results.sort((a,b)=>minPrice(a)-minPrice(b));
  if (filters.sort === "price-desc") results.sort((a,b)=>minPrice(b)-minPrice(a));
  return results;
}

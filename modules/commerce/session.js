import { migrateShinobi } from "./cart.js";

export const storageKey = "black-swords:cart:2";
export const legacyKey = "black-swords:shinobi:1";
const safeQuantity = n=>Number.isSafeInteger(n)&&n>0;
const safeId = id=>typeof id==="string"&&id.length>0&&id.length<=64;
const empty = ()=>({version:2,lines:[],migratedShinobi:false,notice:""});

export function createCartSession(storages = []) {
  let state = empty();
  let storage;
  for (const candidate of storages) {
    try {
      if (!candidate) continue;
      candidate.setItem(storageKey+":probe","1");
      candidate.removeItem(storageKey+":probe");
      storage = candidate;
      break;
    } catch { /* Try session storage. */ }
  }

  function persist() {
    try { storage?.setItem(storageKey,JSON.stringify(state)); }
    catch { storage = null; }
  }
  function load() {
    if (!storage) return;
    try {
      const raw = storage.getItem(storageKey);
      const parsed = raw===null ? empty() : JSON.parse(raw);
      const seen = new Map();
      const lines = Array.isArray(parsed?.lines) ? parsed.lines : [];
      for (const line of lines) {
        if (!safeId(line?.variantId) || !safeQuantity(line.quantity)) continue;
        seen.set(line.variantId,Math.max(seen.get(line.variantId)||0,line.quantity));
      }
      const notice = seen.size!==lines.length || parsed?.version!==2 ?
        "Revisa el carrito: encontramos líneas antiguas o repetidas." :
        typeof parsed.notice==="string" ? parsed.notice.slice(0,140) : "";
      state = {version:2, lines:Array.from(seen,([variantId,quantity])=>({variantId,quantity})),
        migratedShinobi:parsed.migratedShinobi===true,notice};
    } catch {
      state.notice = "No se pudo leer el carrito guardado. Conservamos los datos anteriores.";
      storage = null;
    }
  }
  load();
  if (storage && !state.migratedShinobi) {
    let legacy;
    for (const source of [storage,...storages.filter(s=>s!==storage)]) {
      try {
        const raw = source?.getItem(legacyKey);
        if (raw != null) { legacy = JSON.parse(raw); break; }
      } catch { legacy = false; }
    }
    const migrated = migrateShinobi(legacy,state);
    state = migrated.cart;
    state.migratedShinobi = true;
    if (migrated.issues.length) state.notice = "Revisa las cantidades importadas de tu carrito de Shinobi.";
    persist();
  }
  return {
    get lines() { return state.lines.map(line=>({...line})); },
    get notice() { return state.notice; },
    get memoryOnly() { return !storage; },
    reload:load,
    set(variantId,quantity,accept=()=>true) {
      load();
      if (!safeId(variantId) || !Number.isSafeInteger(quantity) || quantity<0) return false;
      const lines = state.lines.filter(line=>line.variantId!==variantId);
      if (quantity) lines.push({variantId,quantity});
      if (!accept(lines,state.lines)) return false;
      state.lines = lines;
      persist();
      return true;
    },
  };
}

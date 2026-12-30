// These records identify the existing designs and photos, not live inventory.
const design = (id, name, collection, file, extension, group) => ({
  id, name, collection,
  collectionId: group,
  type: group === "dragon-ball-z" ? "Pump Cover" : null,
  images: ["front", "back"].map((side) => ({
    side, src: `/assets/${file || id}-${side}.${extension}`,
    view: side === "front" ? "frente" : "espalda",
    width: 1024, height: 1536,
  })),
});

export const legacyDesigns = [
  design("spider-og", "Spider OG", "Spider-Man", null, "webp", "spider-man"),
  design("venom-og", "Venom OG", "Venom", null, "webp", "spider-man"),
  design("venom-spider-man", "Venom Spider-Man", "Venom", null, "webp", "spider-man"),
  design("black-suit", "Black Suit", "Spider-Man", null, "webp", "spider-man"),
  design("trunkz", "Trunkz Pump Cover", "DBZ", "future-trunkz", "jpeg", "dragon-ball-z"),
  design("gohan", "Gohan Pump Cover", "DBZ", "future-gohan", "jpeg", "dragon-ball-z"),
  design("broly", "Super Broly Pump Cover", "DBZ", "super-broly", "jpeg", "dragon-ball-z"),
];

export const legacyPriceCents = 12900;
export const legacySizes = ["F", "+Z"];

export function legacyDefaults(collectionId) {
  return legacyDesigns.filter(product => product.collectionId === collectionId)
    .map(({id,name,collection}) => ({id, name, collection, price:legacyPriceCents/100, stock:null}));
}

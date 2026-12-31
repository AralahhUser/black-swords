import { dynasty, variants, photo } from "../../kuro-data.js";
import { chapter, flames, photoPath } from "../../shinobi-data.js";

export const collections = [
  { id:"shinobi-legacy", name:"Shinobi Legacy", path:chapter, theme:"shinobi", accent:"#a51d32",
    image:photoPath(flames[0]), thumbnail:photoPath(flames[0],"front",true), description:"Cuatro diseños tribales. Dos telas.",
    heading:"Shinobi Legacy", anchor:"catalogo" },
  { id:dynasty.id, name:dynasty.name, path:"/collections/" + dynasty.slug, theme:"kuro", accent:"#861c25",
    image:photo(variants[0],"front"), thumbnail:photo(variants[0],"front",512), description:dynasty.description, heading:"Original Series", anchor:"catalogo" },
  { id:"spider-man", name:"Spider-Man", path:"/collections/spider-man", theme:"spider", accent:"#59738a",
    image:"/assets/spiderman-cover.webp", thumbnail:"/assets/spiderman-cover-tile-640.webp", description:"Black Swords × Spider-Man", heading:"Spider-Man", anchor:"catalogo" },
  { id:"dragon-ball-z", name:"Dragon Ball Z", path:"/collections/dragon-ball-z", theme:"dbz", accent:"#e1a548",
    image:"/assets/black-swords-cover-20260919.webp", thumbnail:"/assets/black-swords-cover-tile-640.webp", description:"DBZ / Pump Covers", heading:"Dragon Ball Z", anchor:"catalogo" },
];

export const collectionById = id => collections.find(item => item.id === id);
export const activeRelease = collectionById("shinobi-legacy");
export const collectionHref = id => {
  const {path, anchor} = collectionById(id);
  return `${path || "/"}#${anchor}`;
};

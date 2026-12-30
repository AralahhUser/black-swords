import { dynasty, variants, photo } from "../../kuro-data.js";
import { chapter, flames, photoPath } from "../../shinobi-data.js";

export const collections = [
  { id:"shinobi-legacy", name:"Shinobi Legacy", path:chapter, theme:"shinobi", accent:"#a51d32",
    image:photoPath(flames[0]), description:"Cuatro diseños tribales. Dos telas.",
    heading:"Shinobi Legacy", anchor:"catalogo" },
  { id:dynasty.id, name:dynasty.name, path:"/collections/" + dynasty.slug, theme:"kuro", accent:"#861c25",
    image:photo(variants[0],"front"), description:dynasty.description, heading:"Original Series", anchor:"catalogo" },
  { id:"spider-man", name:"Spider-Man", path:null, theme:"spider", accent:"#59738a",
    image:"/assets/spiderman-cover.webp", description:"Black Swords × Spider-Man", heading:"Spider-Man", anchor:"drop" },
  { id:"dragon-ball-z", name:"Dragon Ball Z", path:null, theme:"dbz", accent:"#e1a548",
    image:"/assets/black-swords-cover-20260919.webp", description:"DBZ / Pump Covers", heading:"Dragon Ball Z", anchor:"dbz-drop" },
];

export const collectionById = id => collections.find(item => item.id === id);
export const collectionHref = id => {
  const {path, anchor} = collectionById(id);
  return `${path || "/"}#${anchor}`;
};

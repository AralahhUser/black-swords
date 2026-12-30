import { defaultConfig, normalizeConfig } from "../api/_lib/config.js";

export function fixtureConfig() {
  const config = structuredClone(defaultConfig);
  config.products[0].stock = 7;
  config.products[1].stock = 0;
  config.legacyProducts[0].stock = 4;
  config.kuro = {products:[
    {id:"kuro-flame-rojo",stock:2},
    {id:"kuro-flame-hueso",stock:0},
  ]};
  config.shinobi = {stock:{
    "BS-KD-SL-CF-LW":4,"BS-KD-SL-CF-HW":2,"BS-KD-SL-CRF-LW":0,"BS-KD-SL-CRF-HW":3,
    "BS-KD-SL-CHF-LW":0,"BS-KD-SL-CHF-HW":0,
  }};
  return normalizeConfig(config);
}

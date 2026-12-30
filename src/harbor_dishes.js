// CLOUD02. A local recipe keeps its own plate even in the travel inventory.
// Only the standard cooked portion can use this picture of its ingredients.
const portPlates={
 cloud_rice_chicken:['POT','chicken,cloud_rice',new URL('../assets/harbor-menu/cloud_rice_chicken.webp',import.meta.url).href],
 moss_soup:['POT','onion,sky_moss',new URL('../assets/harbor-menu/moss_soup.webp',import.meta.url).href],
 sour_rice:['WOK','cloud_rice,sour_bell',new URL('../assets/harbor-menu/sour_rice.webp',import.meta.url).href],
 cloud_potato_rice:['POT','cloud_rice,potato',new URL('../assets/harbor-menu/cloud_potato_rice.webp',import.meta.url).href],
 cloud_mushroom_moss:['POT','mushroom,sky_moss',new URL('../assets/harbor-menu/cloud_mushroom_moss.webp',import.meta.url).href],
 moss_egg:['POT','sky_moss,storm_egg',new URL('../assets/harbor-menu/moss_egg.webp',import.meta.url).href],
 cloud_chili_rice:['WOK','chili,cloud_rice',new URL('../assets/harbor-menu/cloud_chili_rice.webp',import.meta.url).href],
 cloud_beef_sour:['WOK','beef,sour_bell',new URL('../assets/harbor-menu/cloud_beef_sour.webp',import.meta.url).href],
 sky_egg_chicken:['WOK','chicken,onion,storm_egg',new URL('../assets/harbor-menu/sky_egg_chicken.webp',import.meta.url).href],
 steam_cloud_rice:['STEAM','chicken,cloud_rice',new URL('../assets/harbor-menu/steam_cloud_rice.webp',import.meta.url).href],
 steam_moss_egg:['STEAM','sky_moss,storm_egg',new URL('../assets/harbor-menu/steam_moss_egg.webp',import.meta.url).href],
 cloud_garlic_egg:['STEAM','garlic,storm_egg',new URL('../assets/harbor-menu/cloud_garlic_egg.webp',import.meta.url).href],
 gale_core_steam:['STEAM','gale_core,sky_moss,storm_egg',new URL('../assets/harbor-menu/gale_core_steam.webp',import.meta.url).href]
};

export function harborDishBase(v){
 const id=v?.recipeId;
 if(typeof id!=='string'||!Object.hasOwn(portPlates,id)||!Array.isArray(v.ingredientIds))return null;
 if((v.world&&v.world!=='cloud')||(v.kind&&v.kind!=='standard'))return null;
 const [vessel,ingredients,src]=portPlates[id];
 if(v.vessel!==vessel||!v.ingredientIds.every(id=>typeof id==='string'&&!id.includes(',')))return null;
 if(v.ingredientIds.slice().sort().join(',')!==ingredients)return null;
 if(v.formulaId&&v.formulaId!==id+'@'+ingredients)return null;
 return src;
}

// v1.14.0 draft: source-reviewed rarity and category corrections, same v1.13.0 probability policy.
export const BALANCE_REVISION="1082-c020ab1e";
export const PREVIOUS_REVISION="1082-60bb0261";
export const BALANCE_POLICY="progressive-v1";
export const BALANCE_COUNTS=Object.freeze({common:370,uncommon:250,rare:210,epic:155,legendary:84,mythic:13});
export const BALANCE_WEIGHTS=Object.freeze({common:5000,uncommon:2500,rare:1500,epic:730,legendary:255,mythic:15});
export function isBalancedConfig(config){
 return config?.balancePolicy===BALANCE_POLICY&&config.catalogueRevision===BALANCE_REVISION&&config.previousCatalogueRevision===PREVIOUS_REVISION&&config.catalogueSize===1082&&config.cardsPerPack===8&&
 Array.isArray(config.rarities)&&config.rarities.length===6&&new Set(config.rarities.map(r=>r.id)).size===6&&config.rarities.every(r=>Object.hasOwn(BALANCE_WEIGHTS,r.id)&&r.weight===BALANCE_WEIGHTS[r.id]&&r.probability===r.weight/10000&&config.previewCounts?.[r.id]===BALANCE_COUNTS[r.id]);
}

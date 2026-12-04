import { MERCHANT_LEGACY_ENABLED } from "./merchantLegacy.js";
export const MERCHANT_THEMES = MERCHANT_LEGACY_ENABLED ? Object.freeze([
 {id:"merchant-sanctuary",name:"Merchant's Sanctuary",category:"shop",requirement:{type:"merchant",value:"merchant-buy-all",description:"Purchase every original consumable in Normal Mode."}},
 {id:"golden-kingdom",name:"Golden Kingdom",category:"shop",requirement:{type:"merchant",value:"merchant-earn-50000",description:"Earn 50,000 lifetime Geo in Normal Mode."}},
 {id:"eternal-prosperity",name:"Eternal Prosperity",category:"shop",requirement:{type:"merchant",value:"merchant-all-nine",description:"Maximise all nine permanent upgrades."}},
 {id:"sovereign-of-fortune",name:"Sovereign of Fortune",category:"shop",requirement:{type:"merchant",value:"merchant-sovereign",description:"Complete every Geo & Shop achievement."}},
]) : Object.freeze([]);

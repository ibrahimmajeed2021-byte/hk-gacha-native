import { validSpecialMerchantState } from "./merchantSpecial.js";
import { getShopItem } from "../Config/geoShop.js";
import { MERCHANT_LEGACY_ENABLED } from "../Config/merchantLegacy.js";
import { MERCHANT_BALANCE, merchantCanRetainCharge, merchantRetainCharge } from "../Config/merchantBalance.js";
import { consumePackCharge } from "./geoShopEffects.js";

const safeTime=n=>Number.isSafeInteger(n)&&n>=0;
const validId=s=>typeof s==="string"&&s.length>0&&s.length<=200;
export function validMerchantRuntime(geo){
  if(!validSpecialMerchantState(geo))return false;
  const {merchantCoupon,premiumUsed,active}=geo;
  if(!MERCHANT_LEGACY_ENABLED)return merchantCoupon===undefined&&premiumUsed===undefined&&active?.collection===undefined;
  if(merchantCoupon!==undefined&&typeof merchantCoupon!=="boolean")return false;
  if(premiumUsed!==undefined&&(!premiumUsed||typeof premiumUsed!=="object"||Array.isArray(premiumUsed)||!Object.entries(premiumUsed).every(([key,at])=>["high","mythic"].includes(key)&&safeTime(at))))return false;
  return true;
}
export function validMerchantCharge(effect,group){
  const item=getShopItem(effect?.id);
  if(item?.group!==group||!Number.isSafeInteger(effect.remaining)||effect.remaining<1||effect.remaining>item.effect.packs)return false;
  if(effect.retained!==undefined&&(!MERCHANT_LEGACY_ENABLED||!merchantCanRetainCharge(item.id)||!Number.isSafeInteger(effect.retained)||effect.retained<0||effect.retained>MERCHANT_BALANCE.maxRetainedChargesPerActivation))return false;
  if(group!=="collection")return true;
  if(item.effect.target==="region")return validId(effect.regionId)&&effect.category===undefined;
  if(item.effect.target==="category")return validId(effect.category)&&effect.regionId===undefined;
  return effect.regionId===undefined&&effect.category===undefined;
}
// Context is supplied by the validated catalogue loader, not the UI request.
// Persist a stable region/category identifier, never user-supplied card IDs.
export function resolveMerchantTarget(item,request,context){
  if(item?.group!=="collection")return null;
  const {cards,regionalData}=context??{};
  if(!Array.isArray(cards)||!cards.length)return null;
  if(item.effect.target==="region"){
    const region=regionalData?.themes?.find(t=>t.id===request.regionId);
    const ids=region?.requirement?.requiredCardIds;
    if(!Array.isArray(ids)||!ids.length)return null;
    const catalogue=new Map(cards.map(c=>[c.id,c.game]));
    if(new Set(ids).size!==ids.length||!ids.every(id=>catalogue.get(id)===region.game))return null;
    return {id:item.id,regionId:region.id,requiredIds:ids};
  }
  if(item.effect.target==="category"){
    if(!validId(request.category)||!cards.some(c=>c.category===request.category))return null;
    return {id:item.id,category:request.category};
  }
  if(!cards.some(c=>c.game===item.effect.game))return null;
  return {id:item.id};
}
export function consumeMerchantCharge(mode,effect,levels,rng=Math.random){
  if(!effect)return effect;
  if(MERCHANT_LEGACY_ENABLED&&mode==="normal"&&merchantCanRetainCharge(effect.id)&&(levels["royal-reserves"]??0)>0&&(effect.retained??0)<MERCHANT_BALANCE.maxRetainedChargesPerActivation){
    if(merchantRetainCharge(effect.id,levels["royal-reserves"],effect.retained??0,rng()))
      return {...effect,retained:(effect.retained??0)+1};
  }
  return consumePackCharge(mode,effect);
}

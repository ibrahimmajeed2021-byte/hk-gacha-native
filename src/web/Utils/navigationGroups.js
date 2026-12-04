import { GEO_SHOP_ENABLED } from "../Config/geoShop.js";
// Existing deep links stay valid. Main navigation groups related destinations.
export const MAIN_DESTINATIONS = [
  {id:"home",label:"Home",to:"/",routes:["/","/how-to-play"]},
  {id:"packs",label:"Packs",to:"/packs",routes:["/packs","/endless","/history"]},
  {id:"collection",label:"Collection",to:"/collection",routes:["/collection"]},
  ...(GEO_SHOP_ENABLED?[{id:"shop",label:"Shop",to:"/shop",routes:["/shop"]}]:[]),
  {id:"rewards",label:"Rewards",to:"/rewards",routes:["/rewards","/achievements","/themes"]},
  {id:"settings",label:"Settings",to:"/settings",routes:["/settings"]},
];
// Settings belongs in the persistent header rather than the primary tab bar.
export const PRIMARY_DESTINATIONS = MAIN_DESTINATIONS.filter(item=>item.id!=="settings");
export function getNavigationGroup(pathname) {
  const path=pathname.replace(/\/+$/,"") || "/";
  return MAIN_DESTINATIONS.find(item=>item.routes.includes(path))?.id || null;
}
export function getPackSectionLinks(mode="normal") {
  return [
    {id:"normal",label:"Normal",to:"/packs",path:"/packs"},
    {id:"endless",label:"Endless",to:"/endless",path:"/endless"},
    {id:"history",label:"History",to:"/history?mode="+(mode==="endless"?"endless":"normal"),path:"/history"},
    ...(GEO_SHOP_ENABLED&&mode==="normal"?[{id:"shop",label:"Geo Shop",to:"/shop",path:"/shop"}]:[]),
  ];
}

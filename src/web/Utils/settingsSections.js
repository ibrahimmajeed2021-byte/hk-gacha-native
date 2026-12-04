// Keep existing hash links and the /settings pathname for PWA update safety.
export const SETTINGS_SECTIONS=[
  {id:"software-update",name:"Software Update",description:"Check for updates and view release history"},
  {id:"appearance",name:"Appearance",description:"Themes and visual preferences"},
  {id:"accessibility",name:"Accessibility",description:"Text size, contrast and decorative motion"},
  {id:"music",name:"Music & Sound",description:"Soundtracks and sound effects"},
  {id:"notifications",name:"Notifications & Haptics",description:"Pack alerts and vibration"},
  {id:"gameplay",name:"Gameplay",description:"Card reveal preferences"},
  {id:"saved-progress",name:"Save Data",description:"Export, import and reset your collections"},
  {id:"install-app",name:"Install Web App",description:"Home Screen and desktop installation"},
  {id:"about",name:"About",description:"Version, project and credits"},
];
export function getSettingsSection(hash){
  return SETTINGS_SECTIONS.find(item=>"#"+item.id===hash)||null;
}


// Menu organisation only: stable hashes remain the source of navigation.
const SETTINGS_GROUPS = [
  {name:"Game & appearance", ids:["appearance","accessibility","gameplay"]},
  {name:"Audio & alerts", ids:["music","notifications"]},
  {name:"App & save data", ids:["software-update","saved-progress","install-app"]},
  {name:"Help & information", ids:["about","how-to-play"]},
];
const MENU_ITEMS = [...SETTINGS_SECTIONS, {id:"how-to-play",name:"How to Play",description:"New player guide"}];
const SEARCH_ALIASES = {
  appearance:"theme dark high contrast colours",
  accessibility:"font size reduce motion animation reading",
  gameplay:"reveal skip animations",
  music:"audio soundtrack volume mute",
  notifications:"push alerts haptics vibration",
  "saved-progress":"backup export import reset delete normal endless",
  "software-update":"version release patch",
  "install-app":"pwa home screen",
  about:"credits github",
  "how-to-play":"help guide tutorial",
};
export function getSettingsMenuGroups(search = "", descriptions = {}) {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return SETTINGS_GROUPS.map(group => ({
    name:group.name,
    items:group.ids.map(id => MENU_ITEMS.find(item => item.id === id)).filter(item => {
      const text = [item.name,item.description,group.name,SEARCH_ALIASES[item.id],descriptions[item.id]].filter(Boolean).join(" ").toLowerCase();
      return words.every(word => text.includes(word));
    }),
  })).filter(group => group.items.length > 0);
}

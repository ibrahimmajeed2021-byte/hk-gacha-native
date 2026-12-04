// Display existing notification state, without contacting the push server.
export function getNotificationStatus({mode,configured,supported,permission,pushStatus,online}){
  const permissionText=permission==="granted"?"Allowed":permission==="denied"?"Blocked":permission==="default"?"Not requested":"Unavailable";
  const connection=!configured?"Not configured":!supported?"Unsupported":permission!=="granted"?"Permission required":pushStatus==="error"?"Connection error":mode==="off"?"Alerts disabled":online===false?"Offline":pushStatus==="active"?"Connected":"Not connected";
  return [
    {label:"Pack alerts",value:mode==="off"?"Off":mode==="each"?"Every restored pack":"When inventory is full"},
    {label:"Background push support",value:supported?"Supported":"Unavailable in this browser"},
    {label:"Browser permission",value:permissionText},
    {label:"Push service",value:connection},
  ];
}

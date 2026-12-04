// A single app-height measurement at normal zoom. Pinching changes the
// visual viewport, not the intended layout; don't reflow the app mid-gesture.
export function normalViewportHeight(viewport,layoutHeight,editing=false){
  if(editing)return null;
  if(!viewport)return Number.isFinite(layoutHeight)&&layoutHeight>0?Math.round(layoutHeight):null;
  if(!Number.isFinite(viewport.scale)||Math.abs(viewport.scale-1)>.01)return null;
  if(Math.abs(viewport.offsetTop||0)>1)return null;
  const h=viewport.height;
  return Number.isFinite(h)&&h>0?Math.round(h):null;
}

// Event-driven: at most one measurement per frame and one trailing refresh.
// No React renders, polling, scroll resets or prevention of native zoom.
export function bindMobileViewport(win=window,doc=document){
  const root=doc.documentElement;
  const mobile=win.matchMedia("(max-width: 768px)");
  const viewport=win.visualViewport;
  const standalone=win.matchMedia("(display-mode: standalone)");
  const isStandalone=()=>win.navigator?.standalone===true||standalone.matches;
  function syncStandalone(){
    const active=isStandalone();
    if(root.dataset){if(active)root.dataset.standaloneApp="true";else delete root.dataset.standaloneApp;}
    return active;
  }
  let frame=null,settle=null,last=null;
  function clearHeight(){
    if(last!==null)root.style.removeProperty("--mobile-app-height");
    last=null;
  }
  function measure(){
    frame=null;
    if(doc.hidden)return;
    const installed=syncStandalone();
    if(!mobile.matches||installed){clearHeight();return;}
    const el=doc.activeElement;
    const editing=Boolean(el?.isContentEditable||el?.matches?.("textarea,input:not([type]),input[type=text],input[type=search],input[type=email],input[type=password],input[type=number],input[type=tel],input[type=url]"));
    const h=normalViewportHeight(viewport,win.innerHeight,editing);
    if(h===null||h===last)return;
    root.style.setProperty("--mobile-app-height",h+"px");
    last=h;
  }
  function queue(){
    if(doc.hidden||frame!==null)return;
    frame=win.requestAnimationFrame(measure);
  }
  function refresh(){
    queue();
    if(settle!==null)win.clearTimeout(settle);
    if(!doc.hidden)settle=win.setTimeout(()=>{settle=null;queue();},240);
  }
  function visibility(){
    if(doc.hidden){
      if(frame!==null)win.cancelAnimationFrame(frame);
      if(settle!==null)win.clearTimeout(settle);
      frame=settle=null;
    }else refresh();
  }
  const events=[
    [win,"resize",refresh],[win,"orientationchange",refresh],[win,"pageshow",refresh],
    [mobile,"change",refresh],[standalone,"change",refresh],[viewport,"resize",refresh],[viewport,"scroll",queue],
    [doc,"touchend",refresh],[doc,"touchcancel",refresh],[doc,"focusout",refresh],
    [doc,"visibilitychange",visibility]
  ];
  for(const [target,event,handler] of events)target?.addEventListener(event,handler,{passive:true});
  refresh();
  return ()=>{
    for(const [target,event,handler] of events)target?.removeEventListener(event,handler);
    if(frame!==null)win.cancelAnimationFrame(frame);
    if(settle!==null)win.clearTimeout(settle);
    clearHeight();
    if(root.dataset)delete root.dataset.standaloneApp;
  };
}

// On mobile, scroll only the intended content pane. scrollIntoView can
// scroll overflow:hidden ancestors (including WebKit's document viewport).
// Preserve normal browser scrolling on desktop, and never reset pinch zoom.
export function scrollAppTarget(target,{win=window,doc=document}={}){
  if(!target)return;
  const pane=doc.querySelector(".app-scroll-content");
  if(!win.matchMedia("(max-width: 768px)").matches||!pane?.contains(target)){
    target.scrollIntoView({block:"start",behavior:"instant"});
    return;
  }
  const margin=parseFloat(win.getComputedStyle(target).scrollMarginTop)||0;
  const top=pane.scrollTop+target.getBoundingClientRect().top-pane.getBoundingClientRect().top-pane.clientTop-margin;
  pane.scrollTo({top:Math.max(0,top),behavior:"instant"});
}

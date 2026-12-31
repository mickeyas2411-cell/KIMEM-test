(window.qimemWhenReady || (fn=>fn()))(function(){
// QIMEM Test mini app: count authenticated active sessions without modifying the game.
(()=>{"use strict";
 if(window.__qimemPresenceStarted)return;
 window.__qimemPresenceStarted=true;
 const interval=120000,key="qimem.presence.last-success.v1";
 const api="https://qimem-pay.mickeyas2411.workers.dev/api/v1/customer/presence";
 let interacted=0;
 for(const type of ["pointerdown","keydown","touchstart","wheel"])document.addEventListener(type,event=>{
  if(event.isTrusted&&document.visibilityState==="visible")interacted=Date.now();
 },{passive:true,capture:true});
 let lastAttempt=0,inFlight=false,expired=false;
 const previous=()=>{try{return Number(sessionStorage.getItem(key))||0}catch{return 0}};
 async function heartbeat(){
  const tg=window.Telegram?.WebApp;
  const now=Date.now();
  if(expired||inFlight||document.visibilityState==="hidden"||tg?.isActive===false||navigator.onLine===false||typeof tg?.initData!=="string"||!tg.initData)return;
  if(now-lastAttempt<interval||now-previous()<interval)return;
  lastAttempt=now;inFlight=true;
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),8000);
  try{
   // A simple cross-origin POST avoids an extra preflight request. No account data is cached.
   const response=await fetch(api,{method:"POST",mode:"cors",credentials:"omit",headers:{"content-type":"text/plain;charset=UTF-8"},
    body:JSON.stringify({initData:tg.initData,active:now-interacted<interval}),signal:controller.signal});
   if(response.status===401){expired=true;return}
   if(response.ok){const data=await response.json();if(data.ok===true){try{sessionStorage.setItem(key,String(Date.now()))}catch{}}}
  }catch{}finally{clearTimeout(timer);inFlight=false}
 }
 heartbeat();
 setInterval(heartbeat,interval);
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="hidden")heartbeat()});
 window.addEventListener("online",heartbeat);
})();

});

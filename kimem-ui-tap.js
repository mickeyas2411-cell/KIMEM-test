/* KIMEM GAMES touch feedback: short clean tap extracted from user-provided sound. */
(()=>{'use strict';if(window.__kimemUiClickInstalled)return;window.__kimemUiClickInstalled=true;
const encoded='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';
const uri='data:audio/mpeg;base64,'+encoded;
const fallback=new Audio(uri);fallback.preload='auto';fallback.volume=0.46;
let ctx=null,buffer=null,playing=null;
try{
 const AC=window.AudioContext||window.webkitAudioContext;
 if(AC){ctx=new AC({latencyHint:'interactive'});
  const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));
  ctx.decodeAudioData(bytes.buffer).then(b=>{buffer=b}).catch(()=>{buffer=null});
 }
}catch(_){ctx=null}
function sound(){
 try{
  if(ctx&&buffer){
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if(playing){try{playing.stop()}catch(_){}}
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=buffer;gain.gain.value=0.45;
   source.connect(gain);gain.connect(ctx.destination);playing=source;
   source.onended=()=>{if(playing===source)playing=null;source.disconnect();gain.disconnect()};
   source.start(ctx.currentTime);return;
  }
  fallback.pause();fallback.currentTime=0;
  const request=fallback.play();if(request?.catch)request.catch(()=>{});
 }catch(_){/* Audio is optional; never block the button action. */}
}
function isButton(target){
 const el=target?.closest?.('button,[role="button"],input[type="button"],input[type="submit"]');
 return !!el&&!el.disabled&&!el.closest('[disabled],[aria-disabled="true"]');
}
let lastPointerAt=0;
document.addEventListener('pointerdown',event=>{
 if(!event.isPrimary||!isButton(event.target))return;
 lastPointerAt=Date.now();sound();
},{capture:true,passive:true});
// Keyboard and assistive-tech activation fires click without pointerdown.
document.addEventListener('click',event=>{
 if(event.detail!==0||Date.now()-lastPointerAt<250||!isButton(event.target))return;
 sound();
},true);
})();

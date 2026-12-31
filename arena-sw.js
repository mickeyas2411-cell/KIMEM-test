// Only the public Arena shell is eligible. No API, wallet or game requests.
const files={
  "arena-genna.css": "464ccf480a74e6bc1a6926a9da7fbadd9f60c6addc8d4aa6ef13e63fae15a8dc",
  "bonus-center.js": "076c2e993699e64e4205e1e1e22d61390d974e190416ce7987bdfdb51673b794",
  "index.html": "e814c1e326a7c1adf125dca333543fa83cde85cf98dc69c8b4a09d48bedef720",
  "kimem-player-connect.js": "9eddd64efc2cb937b542e416e2cad0f71738792962398d39a7fccd5090a17763",
  "qimem-player-presence.js": "ff254d441a3ea1438f09e8f6d2b7c22bc3680da2c14051fad6b471b8942d9434"
};
const prefix="qimem-test-arena-",cacheName=prefix+files["index.html"].slice(0,12);
const backup="https://qimem-arena-health.mickeyas2411.workers.dev/static/";
const root=self.registration.scope;
async function timed(url,ms){
 const c=new AbortController(),id=setTimeout(()=>c.abort(),ms);
 try{
  const r=await fetch(url,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:c.signal,redirect:"error"});
  if(!r.ok)throw Error("static "+r.status);
  const bytes=await r.arrayBuffer();
  return new Response(bytes,{headers:{"Content-Type":r.headers.get("Content-Type")||"application/octet-stream","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
 }finally{clearTimeout(id)}
}
async function verified(name,url){
 const response=await timed(url,10000);
 const hash=await crypto.subtle.digest("SHA-256",await response.clone().arrayBuffer());
 if(Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,"0")).join("")!==files[name])throw Error("release mismatch");
 return response;
}
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await Promise.all(Object.keys(files).map(async name=>{
  const r=await verified(name,root+name).catch(()=>verified(name,backup+name));
  await cache.put(root+name,r);
 }));
 await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
})()));
self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=="GET"||!url.href.startsWith(root))return;
 const name=url.pathname.slice(new URL(root).pathname.length)||"index.html";
 if(!Object.hasOwn(files,name)||req.headers.has("range"))return;
 if(name==="index.html"&&req.mode!=="navigate")return;
 e.respondWith((async()=>{
  try{return await timed(root+name,name==="index.html"?2500:4500)}
  catch{
   const saved=await (await caches.open(cacheName)).match(root+name);
   if(saved)return saved;
   return verified(name,backup+name);
  }
 })());
});
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const source=readFileSync(new URL("../qimem-player-presence.js",import.meta.url),"utf8");
const delay=()=>new Promise(resolve=>setImmediate(resolve));
function start({hidden=false,status=200,previous=0,initData="verified-init"}={}){
 let now=1700000000000,intervalFn,calls=[];const events={},storage=new Map([["qimem.presence.last-success.v1",String(previous)]]),doc={visibilityState:hidden?"hidden":"visible",addEventListener:(name,fn)=>{events[name]=fn}};
 const context={window:{Telegram:{WebApp:{initData}},addEventListener:(n,f)=>{events[n]=f}},document:doc,navigator:{onLine:true},Date:{now:()=>now},AbortController,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setInterval:(fn,ms)=>{assert.equal(ms,120000);intervalFn=fn},setTimeout:()=>0,clearTimeout:()=>{},fetch:async(url,opts)=>{calls.push({url,opts});return {status,ok:status===200,json:async()=>({ok:true})}}};
 vm.runInNewContext(source,context);
 return {calls,doc,events,step:async(ms)=>{now+=ms;intervalFn();await delay()},storage,window:context.window};
}
test("visible authenticated app heartbeats at low frequency and never when hidden",async()=>{
 const x=start();await delay();assert.equal(x.calls.length,1);assert.equal(x.calls[0].opts.credentials,"omit");
 assert.equal(JSON.parse(x.calls[0].opts.body).initData,"verified-init");
 await x.step(60000);assert.equal(x.calls.length,1);
 await x.step(60000);assert.equal(x.calls.length,2);
 x.doc.visibilityState="hidden";await x.step(120000);assert.equal(x.calls.length,2);
 x.doc.visibilityState="visible";x.events.visibilitychange();await delay();assert.equal(x.calls.length,3);
});
test("cross-page success is reused and invalid session stops polling",async()=>{
 const x=start({previous:1700000000000-1000});await delay();assert.equal(x.calls.length,0);await x.step(120000);assert.equal(x.calls.length,1);
 const y=start({status:401});await delay();await y.step(120000);assert.equal(y.calls.length,1);
 const z=start({initData:""});await delay();await z.step(120000);assert.equal(z.calls.length,0);
});

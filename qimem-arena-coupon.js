/* QIMEM Game Arena: isolated coupon redemption and separate Promo Bonus balance.
   Purely additive. Does not alter main wallet, existing Bingo sections or referral engine. */
(()=>{
"use strict";
const tg=window.Telegram?.WebApp;
const auth=tg?.initData||"";
const endpoint="https://qimem-pay.mickeyas2411.workers.dev/api/v1/customer/promo";
const money=v=>Number(v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})+" ETB";
function node(host,tag,value,cls){
 const n=document.createElement(tag);
 if(value!==null)n.textContent=value;
 if(cls)n.className=cls;
 host.append(n);return n;
}
function install(){
 const welcome=document.querySelector("#lobby .welcome");
 if(!welcome||document.getElementById("qa-coupon"))return;
 const css=document.createElement("style");
 css.textContent=`
 #qa-coupon{background:linear-gradient(120deg,#161b35,#1b1733);border:1px solid #6d568f;border-radius:13px;padding:10px 11px;margin:10px 0 13px;color:#f7f0ff;box-sizing:border-box}
 #qa-coupon .qa-head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}
 #qa-coupon .qa-head strong{font-size:13px;color:#f0cd83;font-weight:850;white-space:nowrap}
 #qa-coupon .qa-bonus{display:flex;align-items:center;gap:5px;min-width:0;white-space:nowrap}
 #qa-coupon .qa-bonus small{font-size:10px;color:#cbbbe1;font-weight:650}
 #qa-coupon .qa-bonus b{font-size:12px;color:#f1d39a;font-variant-numeric:tabular-nums}
 #qa-coupon .qa-row{display:flex;gap:7px;margin-top:8px;align-items:stretch;min-width:0}
 #qa-coupon .qa-row input{flex:1;min-width:0;height:38px;padding:8px 10px;background:#090f23;border:1px solid #67548f;border-radius:8px;color:#fff;font-size:12px;font-weight:700;letter-spacing:.7px;text-transform:uppercase;outline:none}
 #qa-coupon .qa-row input:focus{border-color:#f1c674;box-shadow:0 0 0 2px #e9bf6e33}
 #qa-coupon .qa-row input::placeholder{color:#abb1ca;letter-spacing:.5px}
 #qa-coupon .qa-row button{flex:0 0 auto;background:linear-gradient(135deg,#f5d99a,#cfa04f);border:0;border-radius:8px;color:#20182a;font-size:11px;font-weight:850;padding:0 13px;cursor:pointer}
 #qa-coupon .qa-row button:disabled{opacity:.55;cursor:wait}
 #qa-coupon .qa-footer{display:flex;align-items:center;justify-content:space-between;gap:5px 12px;flex-wrap:wrap;margin-top:7px;color:#baaed1;font-size:10px;line-height:1.35}
 #qa-coupon .qa-footer b{color:#ead3ff;font-weight:700;font-variant-numeric:tabular-nums}
 #qa-coupon #qa-message{margin:7px 0 0;font-size:11px;color:#f1d59c;line-height:1.45}
 #qa-coupon #qa-message[hidden]{display:none!important}
 @media(max-width:350px){
  #qa-coupon .qa-head strong{font-size:11px}
  #qa-coupon .qa-bonus small{font-size:9px}
  #qa-coupon .qa-row button{padding:0 9px}
 }
`;
 document.head.append(css);

 const box=document.createElement("section");box.id="qa-coupon";box.setAttribute("aria-label","Coupon Code Redeem");
 const top=node(box,"div",null,"qa-head");
 node(top,"strong","🎟 COUPON CODE");
 const bonus=node(top,"div",null,"qa-bonus");
 node(bonus,"small","🎁 Bonus");
 const balance=node(bonus,"b","— ETB");
 const form=node(box,"form",null,"qa-row");
 const input=node(form,"input",null);
 input.placeholder="ENTER GROUP COUPON";input.maxLength=24;input.autocomplete="off";input.required=true;
 input.setAttribute("aria-label","Coupon Code");input.pattern="[A-Za-z0-9][A-Za-z0-9_-]{3,23}";
 const redeem=node(form,"button","REDEEM");redeem.type="submit";
 const footer=node(box,"div",null,"qa-footer");
 node(footer,"span","🔒 Play Only · No Withdraw");
 const pending=node(footer,"span",null);
 pending.append(document.createTextNode("Pending Wins: "));
 const pendingBalance=node(pending,"b","— ETB");
 const status=node(box,"p",auth?"":"Open from the official Telegram Mini App");
 status.id="qa-message";status.setAttribute("role","status");status.setAttribute("aria-live","polite");status.hidden=!!auth;
 welcome.after(box);
 const startParam=tg?.initDataUnsafe?.start_param||new URLSearchParams(location.search).get("tgWebAppStartParam")||"";
 if(startParam==="coupon")requestAnimationFrame(()=>{box.scrollIntoView({block:"center",behavior:"smooth"});input.focus({preventScroll:true})});
 let busy=false;
 async function call(route,data={}){
  if(!auth)throw Error("Open the official Telegram Mini App");
  const res=await fetch(endpoint+route,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({initData:auth,...data}),cache:"no-store"});
  const payload=await res.json().catch(()=>({}));
  if(!res.ok||payload.ok!==true)throw Error(payload.error||"Coupon service temporarily unavailable");
  return payload;
 }
 async function refresh(){
  if(!auth)return;
  try{
   const wallet=await call("/wallet");
   balance.textContent=money(wallet.promoBalance);
   pendingBalance.textContent=money(wallet.pendingWinnings);
   if(!status.textContent.startsWith("✅")){status.textContent="";status.hidden=true;}
  }catch{
   balance.textContent="— ETB";pendingBalance.textContent="— ETB";
   status.hidden=false;status.textContent="Promo Bonus አልተጫነም። በTelegram ተመልሰው ይሞክሩ።";
  }
 }
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  if(busy)return;
  const code=input.value.trim().toUpperCase();
  if(!/^[A-Z0-9][A-Z0-9_-]{3,23}$/.test(code)){
   status.hidden=false;status.textContent="ትክክለኛ ኩፖን ኮድ ያስገቡ።";return;
  }
  busy=true;redeem.disabled=true;status.hidden=false;status.textContent="ኩፖኑ እየተረጋገጠ ነው…";
  try{
   const result=await call("/redeem",{code});
   input.value="";
   await refresh();
   status.hidden=false;status.textContent="✅ "+money(result.creditedBirr)+" ወደ Promo Bonus Balance ገብቷል። ወደ Main Wallet አልገባም።";
  }catch(error){status.hidden=false;status.textContent="ኩፖኑ አልተቀበለም፦ "+String(error.message||"invalid_coupon")}
  finally{busy=false;redeem.disabled=false}
 });
 if(auth)refresh();
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&auth)refresh()});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});else install();
})();

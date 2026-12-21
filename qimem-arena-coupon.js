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
 #qa-coupon{background:linear-gradient(130deg,#131d38,#241b39);border:1px solid #8564a6;border-radius:17px;padding:14px;margin:16px 0 20px;box-shadow:0 8px 24px #0004;color:#f7f0ff;box-sizing:border-box}
 #qa-coupon .qa-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:9px}
 #qa-coupon .qa-head strong{font-size:14px;color:#f5d087;letter-spacing:.4px}
 #qa-coupon .qa-head small{font-size:10px;color:#bdc4de}
 #qa-coupon .qa-row{display:flex;align-items:stretch;gap:8px;margin-top:10px}
 #qa-coupon .qa-row input{flex:1;min-width:0;padding:11px 12px;background:#070f26;border:1px solid #7663a1;border-radius:10px;color:#fff;font-size:14px;font-weight:750;letter-spacing:1.2px;text-transform:uppercase;outline:none}
 #qa-coupon .qa-row input:focus{border-color:#f1c674;box-shadow:0 0 0 2px #e9bf6e33}
 #qa-coupon .qa-row button{background:linear-gradient(135deg,#f7dfa5,#c9943f);border:0;border-radius:10px;color:#21162c;font-size:12px;font-weight:850;padding:10px 15px;cursor:pointer;white-space:nowrap}
 #qa-coupon .qa-row button:disabled{opacity:.55;cursor:wait}
 #qa-coupon .qa-balances{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
 #qa-coupon .qa-balances>div{flex:1;min-width:105px;background:#151a34;border:1px solid #51426c;border-radius:10px;padding:8px 10px}
 #qa-coupon .qa-balances small{display:block;font-size:9px;color:#bdc4de;margin-bottom:3px}
 #qa-coupon .qa-balances b{font-size:12px;color:#e5d0ff;font-variant-numeric:tabular-nums}
 #qa-coupon .qa-note{font-size:10px;color:#b9c3d9;line-height:1.5;margin:9px 0 0}
 #qa-coupon #qa-message{font-size:11px;color:#f1d59c;line-height:1.5;margin:9px 0 0;min-height:1em}
 `;
 document.head.append(css);
 const box=document.createElement("section");box.id="qa-coupon";box.setAttribute("aria-label","Coupon Code Redeem");
 const top=node(box,"div",null,"qa-head");
 node(top,"strong","🎟 COUPON CODE");
 node(top,"small","GROUP COUPONS · QIMEM GAME ARENA");
 const hint=node(box,"p","ከቅመም ጌም ግሩፕ ያገኙትን ኩፖን ኮድ እዚህ ያስገቡ።","qa-note");
 hint.style.margin="0";
 const form=node(box,"form",null,"qa-row");
 const input=node(form,"input",null);
 input.placeholder="ENTER COUPON CODE";input.maxLength=24;input.autocomplete="off";input.required=true;
 input.setAttribute("aria-label","Coupon Code");input.pattern="[A-Za-z0-9][A-Za-z0-9_-]{3,23}";
 const redeem=node(form,"button","REDEEM");redeem.type="submit";
 const balances=node(box,"div",null,"qa-balances");
 const credit=node(balances,"div");
 node(credit,"small","Promo Bonus · Play Only");
 const balance=node(credit,"b","— ETB");
 const pending=node(balances,"div");
 node(pending,"small","Pending Promo Winnings");
 const pendingBalance=node(pending,"b","— ETB");
 const status=node(box,"p",auth?"የPromo Bonus መረጃ እየተጫነ ነው…":"ኩፖን ለመጠቀም በTelegram Mini App ይግቡ።");
 status.id="qa-message";status.setAttribute("role","status");
 node(box,"p","Promo Bonus ወደ Main Wallet አይገባም። በPromo የተገኘ ሽልማት ብቻ በማረጋገጫ መስፈርት ይተላለፋል።","qa-note");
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
   status.textContent="የCoupon Bonus ሂሳብ ከMain Wallet ተለይቶ ተዘጋጅቷል።";
  }catch{
   balance.textContent="— ETB";pendingBalance.textContent="— ETB";
   status.textContent="Promo Bonus አልተጫነም። በTelegram ተመልሰው ይሞክሩ።";
  }
 }
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  if(busy)return;
  const code=input.value.trim().toUpperCase();
  if(!/^[A-Z0-9][A-Z0-9_-]{3,23}$/.test(code)){
   status.textContent="ትክክለኛ ኩፖን ኮድ ያስገቡ።";return;
  }
  busy=true;redeem.disabled=true;status.textContent="ኩፖኑ እየተረጋገጠ ነው…";
  try{
   const result=await call("/redeem",{code});
   input.value="";
   await refresh();
   status.textContent="✅ "+money(result.creditedBirr)+" ወደ Promo Bonus Balance ገብቷል። ወደ Main Wallet አልገባም።";
  }catch(error){status.textContent="ኩፖኑ አልተቀበለም፦ "+String(error.message||"invalid_coupon")}
  finally{busy=false;redeem.disabled=false}
 });
 if(auth)refresh();
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&auth)refresh()});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install,{once:true});else install();
})();

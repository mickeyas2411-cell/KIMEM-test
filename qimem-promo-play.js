/* Isolated opt-in Promo play selector for QIMEM BINGO 10/20.
   Default always Main Wallet; no changes to legacy Bingo game logic. */
(function(){
"use strict";
const path=location.pathname;
const stake=/BINGO_20_Lobby/.test(path)?20:10;
const game=stake===20?"bingo20":"bingo10";
const tg=window.Telegram?.WebApp,auth=tg?.initData||"";
let mode="main",balance=null,loaded=false;
window.qimemPromoFundingSource=()=>mode;
window.qimemPromoBalance=()=>balance;
const money=n=>Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
function label(container,tag,value,style){
 const el=document.createElement(tag);el.textContent=value;if(style)el.style.cssText=style;container.append(el);return el;
}
function render(){
 if(document.getElementById("qimem-promo-play"))return;
 const balanceLabel=document.getElementById("lobby-balance");
 if(!balanceLabel)return;
 const hero=balanceLabel.closest(".hero-banner");
 if(!hero?.parentElement)return;
 const box=document.createElement("div");
 box.style.cssText="display:flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;margin:3px 0;padding:5px 6px;border-radius:10px;background:#140f2c;border:1px solid #6f5296";
 hero.insertAdjacentElement("afterend",box);
 box.id="qimem-promo-play";
 const main=label(box,"button","💳 Main Wallet","padding:5px 8px;font-size:10px;border-radius:7px;color:#051629;border:1px solid #efcd88;background:#efcd88;font-weight:800;cursor:pointer");
 const promo=label(box,"button","🎁 Promo Bonus","padding:5px 8px;font-size:10px;border-radius:7px;color:#c4b1e6;border:1px solid #66498f;background:#211337;font-weight:800;cursor:pointer");
 const balanceText=label(box,"span","Promo: —","font-size:10px;color:#d6c2e9");
 const notice=label(box,"span","","font-size:9px;color:#f0bfbc");
 const paint=()=>{
  main.style.background=mode==="main"?"#efcd88":"#211337";
  main.style.color=mode==="main"?"#051629":"#c4b1e6";
  promo.style.background=mode==="promo"?"#efcd88":"#211337";
  promo.style.color=mode==="promo"?"#051629":"#c4b1e6";
  balanceText.textContent=loaded&&balance!==null?"Promo: "+money(balance)+" ETB":"Promo: —";
  notice.textContent=mode==="promo"?"Play credit only · no withdrawal":"";
 };
 main.onclick=()=>{mode="main";paint()};
 promo.onclick=()=>{
  if(!auth||!loaded||balance===null){mode="main";notice.textContent="Promo wallet unavailable";paint();return}
  if(balance<stake){mode="main";notice.textContent="Not enough Promo Bonus";paint();return}
  mode="promo";paint();
 };
 paint();
 async function refresh(){
  if(!auth)return;
  try{
   const res=await fetch("https://qimem-pay.mickeyas2411.workers.dev/api/v1/customer/promo/game-balance",{
    method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({initData:auth,game}),cache:"no-store"});
   const data=await res.json();
   if(!res.ok||data.ok!==true||data.game!==game||!Number.isFinite(Number(data.availableBirr))||Number(data.availableBirr)<0)throw Error("promo_unavailable");
   loaded=true;balance=Number(data.availableBirr);if(mode==="promo"&&balance<stake)mode="main";paint();
  }catch{loaded=false;balance=null;mode="main";paint()}
 }
 window.qimemPromoRefresh=refresh;
 refresh();
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render,{once:true});else render();
})();
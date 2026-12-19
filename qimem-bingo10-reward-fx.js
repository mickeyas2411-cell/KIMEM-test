// QIMEM BINGO 10: verified-only reward heartbeat and payout celebration.
(()=>{
'use strict';
const root=document.getElementById('lobby-main')||document.getElementById('live-main');
const row=root?.querySelector('.bonus-row');
if(!root)return;
const kinds=['daily','weekly','jackpot'];
const buttons=row?[...row.children].filter(e=>e.tagName==='BUTTON'):[];
// Broadcast TV moves the same three reward buttons into its header before this script runs.
// Keep the approved layout; attach effects to those original, relocated buttons.
if(buttons.length!==3)buttons.splice(0,buttons.length,...[...root.querySelectorAll('.tv-bonus-metric')].filter(e=>e.tagName==='BUTTON'));
if(buttons.length!==3)return;
const target=Object.fromEntries(kinds.map((k,i)=>[k,buttons[i]]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const css=document.createElement('style');
css.textContent=`
@keyframes qRewardBeat{0%,100%{filter:brightness(1);transform:scale(1);box-shadow:0 0 3px var(--reward-glow,#f5c45b80)}38%{filter:brightness(1.26);transform:scale(1.018);box-shadow:0 0 10px 2px var(--reward-glow,#f5c45b80)}54%{filter:brightness(1.04);transform:scale(1.002);box-shadow:0 0 5px var(--reward-glow,#f5c45b80)}69%{filter:brightness(1.32);transform:scale(1.022);box-shadow:0 0 16px 3px var(--reward-glow,#f5c45b80)}}
@keyframes qRewardBurst{0%,100%{filter:brightness(1);transform:scale(1)}45%{filter:brightness(1.7);transform:scale(1.035)}}
@keyframes qRewardSpark{0%{opacity:1;transform:translate(-50%,-50%) scale(.4)}100%{opacity:0;transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1.3)}}
.q-reward-heartbeat{animation:qRewardBeat var(--beat,1s) ease-in-out infinite!important;transform-origin:center center;position:relative;z-index:1;will-change:filter,transform}
.q-reward-burst{animation:qRewardBurst .6s ease-in-out 5!important;position:relative!important}
.q-reward-spark{position:absolute!important;left:50%;top:50%;width:5px;height:5px;background:#ffe9a6;border-radius:50%;box-shadow:0 0 8px #ffcf4b;z-index:10;pointer-events:none;animation:qRewardSpark 1s ease-out both!important}
#q-reward-notice{position:fixed;z-index:2000;right:12px;top:calc(12px + env(safe-area-inset-top,0px));left:auto;transform:none;background:#302307f5;border:1px solid #e3b75e;border-radius:12px;color:#ffe3a6;max-width:min(350px,80vw);padding:10px 14px;font:700 clamp(12px,1.7vw,17px) system-ui;text-align:center;box-shadow:0 6px 25px #000b;pointer-events:none;opacity:0;transition:opacity .2s;line-height:1.4}
#q-reward-notice.show{opacity:1;transition:none}
.q-reward-burst-amount{position:absolute!important;inset:0!important;z-index:12;display:flex!important;align-items:center;justify-content:center;pointer-events:none;background:#714507;color:#fff3bc;font:bold clamp(10px,2.8vw,18px) system-ui;border-radius:inherit;white-space:nowrap;text-shadow:0 1px 3px #000;box-shadow:inset 0 0 0 1px #e2b650;}
#q-reward-notice{visibility:hidden;display:block;transition:none!important}
#q-reward-notice.show{visibility:visible;opacity:1}
@media(prefers-reduced-motion:reduce){.q-reward-heartbeat,.q-reward-burst,.q-reward-spark{animation:none!important}}
`;
document.head.append(css);
const notice=document.createElement('div');notice.id='q-reward-notice';notice.setAttribute('role','status');document.body.append(notice);

const DISPLAY_MS=2700,MAX_EVENT_AGE_MS=30000,STATS_FRESH_MS=18000;
const isLiveScreen=root.id==='live-main';
const seenKey='qimem-bingo10-seen-rewards-v3-live';
let rules=[],seen=new Set(),queue=[],busy=false,active=null,lastStats=null,clockOffset=0;
try{const saved=JSON.parse(sessionStorage.getItem(seenKey)||'[]');if(Array.isArray(saved))seen=new Set(saved.filter(x=>typeof x==='string').slice(-80));}catch{}
function remember(id){
 seen.add(id);while(seen.size>80)seen.delete(seen.values().next().value);
 try{sessionStorage.setItem(seenKey,JSON.stringify([...seen]));}catch{}
}
function localTime(){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Addis_Ababa',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date(Date.now()+clockOffset)).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
 const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),date=p.year+'-'+p.month+'-'+p.day;
 const monday=new Date(Date.UTC(+p.year,+p.month-1,+p.day));monday.setUTCDate(monday.getUTCDate()-(day+6)%7);
 return {day,date,week:monday.toISOString().slice(0,10),minutes:+p.hour*60+(+p.minute)};
}
function heartbeatSpeed(k,r,t,context){
 if(!r||r.enabled!==true||!context||Date.now()-context.receivedAt>STATS_FRESH_MS||
    !['live','lobby'].includes(context.phase)||!Number.isInteger(context.paidParticipants))return null;
 const balance=Number(r.availableBirr),min=Number(r.minFund),players=Number(r.minPlayers);
 if(!Number.isFinite(balance)||!Number.isFinite(min)||min<=0||!Number.isInteger(players)||players<1||
    context.paidParticipants<Math.max(players,k==='jackpot'?1:3)||r.lastDrawRound===context.roundCode)return null;
 if(k==='jackpot'){
  if(balance>=min)return '.52s';
  if(balance>=min*.75)return '.78s';
  if(balance>=min*.5)return '1.1s';
  return null;
 }
 if(balance<min)return null;
 if(k==='daily'&&r.dailyTriggerType==='game_id'){
  const key='auto:daily:game:'+context.roundCode;
  return r.targetGameId===context.roundCode&&r.lastAutoKey!==key?(context.phase==='live'?'.36s':'.95s'):null;
 }
 if(k==='daily'&&r.targetDate&&r.targetDate!==t.date||k==='weekly'&&Number(r.weeklyDay)!==t.day)return null;
 const key='auto:'+k+':'+(k==='daily'?t.date:t.week);
 if(r.lastAutoKey===key)return null;
 const match=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(r.drawTime||''));
 if(!match)return null;
 const diff=+match[1]*60+(+match[2])-t.minutes;
 return diff<=0?(context.phase==='live'?'.36s':'.95s'):diff<=1?'.36s':diff<=10?'.95s':null;
}
function pulse(){
 const t=localTime();
 for(const k of kinds){
  const button=target[k],r=rules.find(x=>x.kind===k);
  const speed=!document.hidden&&!reduce.matches&&active?.kind!==k?heartbeatSpeed(k,r,t,lastStats):null;
  button.classList.toggle('q-reward-heartbeat',!!speed);
  if(speed){button.style.setProperty('--beat',speed);button.style.setProperty('--reward-glow',k==='jackpot'?'#f5c45bb0':k==='weekly'?'#9d81ffb8':'#57cbffc4');}else{button.style.removeProperty('--beat');button.style.removeProperty('--reward-glow');}
 }
}
function showNext(){
 if(active||document.hidden||!queue.length)return;
 const ev=queue.shift(),button=target[ev.kind];
 if(!button){showNext();return}
 active=ev;button.classList.remove('q-reward-heartbeat','q-reward-burst');void button.offsetWidth;
 button.classList.add('q-reward-burst');
 const amount=Number(ev.prizeBirr),card=Number(ev.winningCard);
 const formatted=amount.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+' ETB';
 const overlay=document.createElement('span');overlay.className='q-reward-burst-amount';overlay.textContent=formatted;button.prepend(overlay);
 if(!reduce.matches){
  for(let i=0;i<10;i++){const a=i*Math.PI/5,part=document.createElement('span');part.className='q-reward-spark';part.style.setProperty('--x',Math.round(Math.cos(a)*36)+'px');part.style.setProperty('--y',Math.round(Math.sin(a)*26)+'px');button.prepend(part);setTimeout(()=>part.remove(),1100);}
 }
 notice.textContent=ev.kind.toUpperCase()+' WINNER · CARD #'+card+' · '+formatted;
 notice.classList.add('show');
 setTimeout(()=>{
  overlay.remove();button.classList.remove('q-reward-burst');notice.classList.remove('show');notice.textContent='';
  active=null;pulse();showNext();
 },DISPLAY_MS);
}
function accept(data,context){
 if(data?.ok!==true||data?.funds?.source!=='verified_paid_rounds_after_cutover'||!Array.isArray(data.funds.rewards)||!Array.isArray(data.events))return;
 const server=Number(data.serverTime);if(Number.isFinite(server)&&server>0)clockOffset=server-Date.now();
 rules=data.funds.rewards.filter(x=>kinds.includes(x.kind));
 if(context&&/^AA[0-9]{6}$/.test(context.roundCode||'')&&Number.isInteger(context.paidParticipants)&&context.paidParticipants>=0)
  lastStats={roundCode:context.roundCode,phase:context.phase,paidParticipants:context.paidParticipants,receivedAt:Date.now()};
 const now=Date.now()+clockOffset;
 const events=data.events.filter(e=>kinds.includes(e.kind)&&typeof e.id==='string'&&/^AA[0-9]{6}$/.test(e.roundCode||'')&&Number.isFinite(Number(e.prizeBirr))&&Number(e.prizeBirr)>0&&Number.isInteger(Number(e.winningCard))&&Number(e.winningCard)>0&&Number(e.winningCard)<=3000&&Number.isFinite(Date.parse(e.at))).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
 for(const e of events){
  if(seen.has(e.id))continue;
  const age=now-Date.parse(e.at);if(age< -5000)continue;
  // Celebrate ONLY in the actual live game after a confirmed payout
  // for the current paid round. No fake winners, no lobby interception.
  if(!isLiveScreen||!lastStats||lastStats.phase!=='live'||e.roundCode!==lastStats.roundCode)continue;
  remember(e.id);if(age<=MAX_EVENT_AGE_MS)queue.push(e);
 }
 pulse();showNext();
}
window.addEventListener('qimem:verified-rewards',event=>accept(event.detail,event.detail));
async function refresh(){
 if(busy||document.hidden||(lastStats&&Date.now()-lastStats.receivedAt<STATS_FRESH_MS))return;
 busy=true;
 try{
  const res=await fetch('https://qimem-pay.mickeyas2411.workers.dev/api/v1/public/bingo10/rewards',{cache:'no-store'});
  if(res.ok)accept(await res.json(),null);
 }catch{}finally{busy=false}
}
document.addEventListener('visibilitychange',()=>{pulse();if(!document.hidden){showNext();refresh()}});
reduce.addEventListener?.('change',pulse);
setInterval(pulse,1000);setInterval(refresh,12000);refresh();
})();

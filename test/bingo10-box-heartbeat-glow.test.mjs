import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const fx=readFileSync(new URL('../qimem-bingo10-reward-fx.js',import.meta.url),'utf8');
const lobby=readFileSync(new URL('../KIMEM_BINGO_Game_Lobby.html',import.meta.url),'utf8');
const live=readFileSync(new URL('../KIMEM_BINGO_Live_Game.html',import.meta.url),'utf8');
function harness(broadcast=false){
 const timers=[],listeners={},nodes=[],storage=new Map();
 const element=(tag='DIV')=>{
  const classes=new Set();const children=[];
  const node={tagName:tag,children,style:{setProperty(){},removeProperty(){}},classList:{
   add(...keys){keys.forEach(k=>classes.add(k))},remove(...keys){keys.forEach(k=>classes.delete(k))},
   toggle(k,on){on?classes.add(k):classes.delete(k)},contains:k=>classes.has(k)
  },append(...items){children.push(...items);items.forEach(x=>x.parent=node)},prepend(...items){children.unshift(...items);items.forEach(x=>x.parent=node)},remove(){if(node.parent){const arr=node.parent.children,idx=arr.indexOf(node);if(idx>=0)arr.splice(idx,1)}},setAttribute(){},textContent:''};
  nodes.push(node);return node;
 };
 const row=element();const buttons=[element('BUTTON'),element('BUTTON'),element('BUTTON')];if(!broadcast)row.append(...buttons);
 const root={querySelector:()=>row,querySelectorAll:()=>broadcast?buttons:[]};
 const document={hidden:false,head:element(),body:element(),getElementById:()=>root,createElement:tag=>element(tag.toUpperCase()),addEventListener(){}};
 const ctx={document,window:{addEventListener:(event,fn)=>listeners[event]=fn},matchMedia:()=>({matches:false,addEventListener(){}}),sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length},setInterval(){},fetch:async()=>({ok:false}),console,Intl,Date};
 vm.runInNewContext(fx.replace(/\}\)\(\);\s*$/,'globalThis.__fx={heartbeatSpeed,accept};})();'),ctx);
 return {timers,listeners,row,buttons,document,ctx,notice:document.body.children[0]};
}
test('only existing reward boxes get the heartbeat; match paid-player threshold and real target',()=>{
 assert.match(fx,/const row=root\?\.querySelector\('\.bonus-row'\)/);
 assert.match(fx,/buttons\.length!==3/);assert.match(fx,/transform:scale\(1\.018\)/);
 const {ctx}=harness(),beat=ctx.__fx.heartbeatSpeed;
 const now={date:'2026-12-16',day:3,week:'2026-12-14',minutes:1080};
 const context={roundCode:'AA009999',phase:'live',paidParticipants:2,receivedAt:Date.now()};
 const daily={kind:'daily',enabled:true,minPlayers:3,minFund:1,availableBirr:56,drawTime:'18:00',dailyTriggerType:'game_id',targetGameId:'AA009999'};
 assert.equal(beat('daily',daily,now,context),null);
 assert.equal(beat('daily',daily,now,{...context,paidParticipants:3}),'.36s');
 assert.equal(beat('daily',{...daily,targetGameId:'AA009998'},now,{...context,paidParticipants:3}),null);
 assert.equal(beat('daily',{...daily,lastAutoKey:'auto:daily:game:AA009999'},now,{...context,paidParticipants:3}),null);
 assert.equal(beat('weekly',{...daily,weeklyDay:3,drawTime:'17:00'},now,{...context,paidParticipants:3}),'.36s');
 assert.equal(beat('jackpot',{...daily,minPlayers:5,minFund:15000,availableBirr:15000},now,{...context,paidParticipants:3}),null);
 assert.equal(beat('jackpot',{...daily,minPlayers:5,minFund:15000,availableBirr:15000},now,{...context,paidParticipants:5}),'.52s');
});
test('real payout amount and card display exactly 3 seconds each, without duplicate events',()=>{
 const f=harness(),at=new Date().toISOString();
 const ev=(id,kind,prizeBirr)=>({id,kind,prizeBirr,winningCard:7,roundCode:'AA009999',at});
 const data={ok:true,serverTime:Date.now(),funds:{source:'verified_paid_rounds_after_cutover',rewards:[]},events:[ev('one','daily',22345.67),ev('two','weekly',890.12)],roundCode:'AA009999',paidParticipants:3,phase:'live'};
 f.listeners['qimem:verified-rewards']({detail:data});
 assert.match(f.notice.textContent,/22,345.67 ETB/);
 assert.equal(f.notice.classList.contains('show'),true);
 let finish=f.timers.filter(x=>x.ms===3000);assert.equal(finish.length,1);
 f.listeners['qimem:verified-rewards']({detail:data});
 finish[0].fn();
 assert.match(f.notice.textContent,/890.12 ETB/);
 finish=f.timers.filter(x=>x.ms===3000);assert.equal(finish.length,2);
 finish[1].fn();assert.equal(f.notice.classList.contains('show'),false);
 assert.equal(f.timers.filter(x=>x.ms===3000).length,2);
 assert.equal(f.row.children[0].children.filter(e=>e.className==='q-reward-burst-amount').length,0);
});
test('both screens use verified-stat delivery and same cache-busted FX module',()=>{
 for(const page of [lobby,live]){
  assert.match(page,/<script src="\.\/qimem-bingo10-reward-fx\.js\?v=20261216-burst3s-r2" defer><\/script>/);
  assert.match(page,/qimem:verified-rewards/);
  assert.match(page,/paidParticipants:d\.paidParticipants/);
 }
});

test('broadcast TV uses the same three buttons relocated into its header',()=>{
 const f=harness(true); const ev={id:'tv-event',kind:'jackpot',prizeBirr:23456.78,winningCard:12,roundCode:'AA009999',at:new Date().toISOString()};
 f.listeners['qimem:verified-rewards']({detail:{ok:true,serverTime:Date.now(),funds:{source:'verified_paid_rounds_after_cutover',rewards:[]},events:[ev],roundCode:'AA009999',paidParticipants:5,phase:'live'}});
 assert.match(f.notice.textContent,/23,456.78 ETB/);assert.ok(f.buttons[2].classList.contains('q-reward-burst'));
 f.timers.find(x=>x.ms===3000).fn();assert.equal(f.buttons[2].classList.contains('q-reward-burst'),false);
});

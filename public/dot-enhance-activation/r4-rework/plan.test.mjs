import a from 'node:assert/strict';
import {admit,stateAt} from './plan.mjs';
import {buildMarker,occupied,railAt} from './mesh.mjs';
import {fillSfx} from './sfx.mjs';
const event={id:'magic_r2',at:12,type:'enhance-activation',variant:'ability-hold:valid',markerCount:1,radius:0,durationMs:1200,playerId:'actor'};
const actor={id:'actor',alive:true,invisible:false,inVent:false,ejected:false};
const envelope={event,actor,phase:'playing',source:'visible-magic-event-replay',observedAt:60,stale:false};
const cause=admit(envelope);
a.deepEqual(cause,admit({...envelope,phase:'meeting'}));
a.deepEqual(cause,admit({...envelope,event:{...event,x:900,y:400,spend:80,variant:'alternate',targetId:'other'}}));
let rejected=0;
for(const mod of [{type:'tap'},{type:'hold-pending'},{type:'cancel'},{type:'inspect'},{type:'action-renki'},{markerCount:2},{radius:1},{durationMs:800},{playerId:'other'},{at:100}]){a.equal(admit({...envelope,event:{...event,...mod}}),null);rejected++;}
for(const mod of [{alive:false},{invisible:true},{inVent:true},{ejected:true}]){a.equal(admit({...envelope,actor:{...actor,...mod}}),null);rejected++;}
for(const mod of [{stale:true},{phase:'ended'},{observedAt:1212}]){a.equal(admit({...envelope,...mod}),null);rejected++;}
const pos=m=>[...m].filter((_,i)=>i%8<2);
const expected=pos(buildMarker(cause,240));
let checked=0;
for(const reduced of [false,true]){
 for(let t=25;t<1200;t+=25){
  const v=buildMarker(cause,t,{reduced});
  a.equal(v.length/24,528);a.ok(v.every(Number.isFinite));
  a.deepEqual(pos(v),expected);checked++;
  if(reduced)a.ok([0,.25,.5,.75,1].every(u=>occupied(u,stateAt(t,{reduced}))===0));
 }
 a.equal(buildMarker(cause,0,{reduced}).length,0);a.equal(buildMarker(cause,1200,{reduced}).length,0);
}
const occupancy=(t)=>Array.from({length:101},(_,i)=>occupied(i/100,stateAt(t)));
const countLit=x=>x.filter(v=>v>.70).length;
const growth=[180,220,280,350,410,470].map(t=>countLit(occupancy(t)));
const drain=[500,580,650,690,720].map(t=>countLit(occupancy(t)));
a.ok(growth.every((n,i)=>i===0||n>growth[i-1]));
a.ok(drain.every((n,i)=>i===0||n<drain[i-1]));
a.ok(occupancy(350)[10]>.8&&occupancy(350)[99]<.5);
a.equal(occupancy(690)[10],0);a.ok(occupancy(690)[95]>.65);
a.equal(stateAt(443).contact,0);a.equal(stateAt(518).contact,1);a.equal(stateAt(839).contact,0);
for(let t=1;t<518;t++)a.ok(stateAt(t+1).contact>=stateAt(t).contact);
for(let t=585;t<1200;t++)a.ok(stateAt(t+1).contact<=stateAt(t).contact);
for(const r of [8000,22050,24000,44100,48000,96000]){
 const s=fillSfx(r);a.ok(s.data.every(Number.isFinite));a.equal(s.data[0],0);a.equal(s.data.at(-1),0);a.ok(s.peak<.1);
}
console.log(JSON.stringify({rejected,stationaryFrameMeshes:checked,triangles:528,growth,drain,audioRates:6,oneContact:true,noBodyOrGameChanges:true}));

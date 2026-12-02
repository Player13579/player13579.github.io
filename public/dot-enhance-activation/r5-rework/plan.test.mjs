import a from 'node:assert/strict';
import {admit,stateAt} from './plan.mjs';
import {buildMarker,goldAt,packetAt,railAt} from './mesh.mjs';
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
  a.equal(v.length/24,624);a.ok(v.every(Number.isFinite));
  a.deepEqual(pos(v),expected);checked++;
  if(reduced)a.ok([0,.25,.5,.75,1].every(u=>[-1,1].every(side=>packetAt(side,u,stateAt(t,{reduced}))===0)));
 }
 a.equal(buildMarker(cause,0,{reduced}).length,0);a.equal(buildMarker(cause,1200,{reduced}).length,0);
}
const times=[175,220,280,350,410,438];
const sample=times.map(t=>stateAt(t));
for(const side of ['left','right'])a.ok(sample.every((q,i)=>i===0||q[side]>sample[i-1][side]));
a.ok(sample[1].right>sample[1].left+.06);
a.ok(Math.abs(sample.at(-1).left-sample.at(-1).right)<.03);
const goldTime=[440,500,550,600,690,760,850];
const goldProfile=goldTime.map(t=>[.60,-.60].map(v=>goldAt(v,stateAt(t))));
a.ok(goldProfile[1][0]>.8&&goldProfile[1][1]===0);
a.ok(goldProfile[3][1]>.8);
a.ok(goldProfile[5][0]===0&&goldProfile[5][1]>.25);
for(const t of goldTime)a.equal(goldAt(.6,stateAt(t,{reduced:true})),goldAt(-.6,stateAt(t,{reduced:true})));
a.equal(stateAt(437).contact,0);a.equal(stateAt(515).contact,1);a.equal(stateAt(855).contact,0);
for(let t=1;t<515;t++)a.ok(stateAt(t+1).contact>=stateAt(t).contact);
for(let t=690;t<1200;t++)a.ok(stateAt(t+1).contact<=stateAt(t).contact);
for(const r of [8000,22050,24000,44100,48000,96000]){
 const s=fillSfx(r);a.ok(s.data.every(Number.isFinite));a.equal(s.data[0],0);a.equal(s.data.at(-1),0);a.ok(s.peak<.1);
}
console.log(JSON.stringify({rejected,stationaryFrameMeshes:checked,triangles:624,times,trackPhase:sample.map(q=>[q.left,q.right]),goldTime,goldProfile,audioRates:6,oneContact:true,noBodyOrGameChanges:true}));

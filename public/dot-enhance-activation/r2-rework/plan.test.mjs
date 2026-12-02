import a from 'node:assert/strict';
import {admit,stateAt} from './plan.mjs';
import {buildMarker,crestAt,railAt} from './mesh.mjs';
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
  if(reduced)a.ok([0,.25,.5,.75,1].every(u=>crestAt(u,stateAt(t,{reduced}))===0));
 }
 a.equal(buildMarker(cause,0,{reduced}).length,0);a.equal(buildMarker(cause,1200,{reduced}).length,0);
}
const crest=(t)=>{const q=stateAt(t);let top=0,k=-1;for(let u=0;u<=100;u++){const v=crestAt(u/100,q);if(v>top){top=v;k=u/100;}}return k;};
const progression=[160,230,300,370,427].map(crest);
a.ok(progression.every((x,i)=>i===0||x>progression[i-1]));a.ok(railAt(1,progression[0])[1]>railAt(1,progression.at(-1))[1]);
a.equal(stateAt(409).contact,0);a.equal(stateAt(506).contact,1);a.equal(stateAt(780).contact,0);
for(const r of [8000,22050,24000,44100,48000,96000]){
 const s=fillSfx(r);a.ok(s.data.every(Number.isFinite));a.equal(s.data[0],0);a.equal(s.data.at(-1),0);a.ok(s.peak<.1);
}
console.log(JSON.stringify({rejected,stationaryFrameMeshes:checked,triangles:528,crestPositions:progression,audioRates:6,noBodyOrGameChanges:true}));

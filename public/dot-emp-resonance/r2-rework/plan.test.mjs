import a from 'node:assert/strict';
import {admit,stateAt} from './plan.mjs';
import {buildRibbon} from './mesh.mjs';
import {fillSfx} from './sfx.mjs';
const e={id:'magic_a',at:100,x:100,y:200,resolvedEmpPulseIds:['first','second'],type:'emp-resonance',variant:'positive',radius:520,durationMs:0,empSourceAxis:-2.48};
const input={source:'visible-magic-event-replay',stale:false,observedAt:170,phase:'playing',event:e};
a.ok(admit(input));
a.deepEqual(admit(input),admit({...input,event:{...e,empSourceAxis:e.empSourceAxis+Math.PI,resolvedEmpPulseIds:['second','first'],playerId:'hidden',targetId:'unseen',targetX:99,damage:400,variant:"negative"}}));
for(const mod of [{type:'emp-cancel'},{variant:'opposite'},{radius:260},{durationMs:1600},{resolvedEmpPulseIds:['first','first']},{at:171},{x:NaN},{empSourceAxis:7}])
 a.equal(admit({...input,event:{...e,...mod}}),null);
let shapes=0;
for(const reduced of [false,true]){
 for(let t=-1;t<=1001;t++)a.ok(Object.values(stateAt(t,{reduced})).every(x=>x>=0&&x<=1));
 a.equal(stateAt(370,{reduced}).contact,1);a.deepEqual(stateAt(1000,{reduced}),stateAt(0,{reduced}));
 for(const axis of [0,.4,1,2,3])for(let t=9;t<1000;t+=17){
  const v=buildRibbon({axis},t,{reduced});a.equal(v.length,20736);a.ok(v.every(Number.isFinite));
  for(let i=0;i<v.length;i+=8){a.ok(Math.hypot(v[i],v[i+1])<1.95);a.ok(v[i+5]>=0&&v[i+5]<=1)}
  shapes++;
 }
}
for(const rate of [8000,22050,24000,44100,48000,96000]){
 const {data,peak}=fillSfx(rate);
 a.ok(data.every(Number.isFinite));a.equal(data[0],0);a.equal(data.at(-1),0);a.ok(peak>=.025&&peak<=.09);
}
console.log({shapes,states:2006,negative:8,audioRates:6,swapInvariant:true});

const span=(t,reduced,begin,end)=>{
 const mesh=buildRibbon({axis:0},t,{reduced}).subarray(begin,end),active=[];
 for(let i=0;i<mesh.length;i+=8)if(mesh[i+5]>=.2)active.push([mesh[i],mesh[i+1]]);
 const min=j=>Math.min(...active.map(p=>p[j])),max=j=>Math.max(...active.map(p=>p[j]));
 return {minX:min(0),maxX:max(0),minY:min(1),maxY:max(1),n:active.length};
};
for(const reduced of [false,true]){
 const away=span(130,reduced,0,12*6*6*8), close=span(235,reduced,0,12*6*6*8);
 const root=span(320,reduced,12*6*6*8*2), peak=span(635,reduced,12*6*6*8*2);
 a.ok(away.maxX<close.maxX-.17);
 a.ok(peak.maxY>root.maxY+.45 && peak.minY<root.minY-.45);
 a.ok(peak.maxX-peak.minX>root.maxX-root.minX+.25);
 const secondSource=span(420,reduced,0,12*6*6*8*2);a.equal(secondSource.n,0);
}

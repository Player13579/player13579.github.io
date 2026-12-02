import a from 'node:assert/strict';
import {admit,stateAt} from './plan.mjs';
import {buildRibbon,INCOMING_FLOATS,BAND_FLOATS} from './mesh.mjs';
import {fillSfx} from './sfx.mjs';
const e={id:'magic_a',at:100,x:100,y:200,resolvedEmpPulseIds:['first','second'],type:'emp-resonance',variant:'positive',radius:520,durationMs:0,empSourceAxis:-2.48};
const input={source:'visible-magic-event-replay',stale:false,observedAt:170,phase:'playing',event:e};
const p=admit(input);
a.ok(p);
a.deepEqual(p,admit({...input,event:{...e,empSourceAxis:e.empSourceAxis+Math.PI,resolvedEmpPulseIds:['second','first'],playerId:'hidden',targetId:'unseen',targetX:99,damage:400,variant:"negative"}}));
for(const mod of [{type:'emp-cancel'},{variant:'opposite'},{radius:260},{durationMs:1600},{resolvedEmpPulseIds:['first','first']},{at:171},{x:NaN},{empSourceAxis:7}])
 a.equal(admit({...input,event:{...e,...mod}}),null);
for(const mod of [{phase:'meeting'},{stale:true},{observedAt:1100},{source:'manual'}]) a.equal(admit({...input,...mod}),null);
let shapes=0;
const extents=(mesh)=>{
 const ret={x:[Infinity,-Infinity],y:[Infinity,-Infinity],n:0};
 for(let i=0;i<mesh.length;i+=8){
  if(mesh[i+5]<.22)continue;
  ret.n++;for(const[k,j] of [['x',i],['y',i+1]]){ret[k][0]=Math.min(ret[k][0],mesh[j]);ret[k][1]=Math.max(ret[k][1],mesh[j]);}
 }
 return ret;
};
for(const reduced of [false,true]){
 for(let t=-1;t<=1001;t++)a.ok(Object.values(stateAt(t,{reduced})).every(x=>x>=0&&x<=1));
 a.deepEqual(buildRibbon({axis:0},1000,{reduced}),buildRibbon({axis:0},0,{reduced}));
 for(const axis of [0,.4,1,2,3])for(let t=21;t<1000;t+=17){
  const v=buildRibbon({axis},t,{reduced});a.ok([INCOMING_FLOATS,BAND_FLOATS,INCOMING_FLOATS+BAND_FLOATS].includes(v.length));a.ok(v.every(Number.isFinite));
  for(let i=0;i<v.length;i+=8){a.ok(Math.hypot(v[i],v[i+1])<2.0);a.ok(v[i+5]>=0&&v[i+5]<=1);}
  shapes++;
 }
 const early=buildRibbon({axis:0},154,{reduced}),nearing=buildRibbon({axis:0},226,{reduced});
 const neg=extents(early.subarray(0,INCOMING_FLOATS/2)),pos=extents(early.subarray(INCOMING_FLOATS/2,INCOMING_FLOATS));
 const approaching=extents(nearing.subarray(0,INCOMING_FLOATS/2));
 a.ok(pos.x[0]>.15&&neg.x[1]<-.15&&approaching.x[1]>neg.x[1]+.12);
 const seeded=buildRibbon({axis:0},324,{reduced}),resolved=buildRibbon({axis:0},650,{reduced});
 a.equal(resolved.length,BAND_FLOATS);
 const s0=extents(seeded),s1=extents(resolved);
 a.ok(s1.y[1]>s0.y[1]+.4&&s1.y[0]<s0.y[0]-.4&&s1.x[1]-s1.x[0]<.55);
 // Geometry stays connected at each longitudinal station.
 const left=new Set();
 for(let i=0;i<resolved.length;i+=8)if(resolved[i+5]>.22)left.add(resolved[i+1]);
 a.ok(left.size>35);
}
for(const rate of [8000,22050,24000,44100,48000,96000]){
 const {data,peak}=fillSfx(rate);
 a.ok(data.every(Number.isFinite));a.equal(data[0],0);a.equal(data.at(-1),0);a.ok(peak>=.01&&peak<=.2);
}
console.log({shapes,states:2006,negative:12,audioRates:6,swapInvariant:true});

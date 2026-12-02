import a from 'node:assert/strict';
import {admit,stateAt} from './plan.mjs';
import {buildBridge} from './mesh.mjs';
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
 a.equal(stateAt(400,{reduced}).contact,1);a.deepEqual(stateAt(1000,{reduced}),stateAt(0,{reduced}));
 for(const axis of [0,.4,1,2,3])for(let t=5;t<1000;t+=29){
  const v=buildBridge({axis},t,{reduced});a.equal(v.length,27648);a.ok(v.every(Number.isFinite));
  for(let i=0;i<v.length;i+=8){a.ok(Math.hypot(v[i],v[i+1])<1.66);a.ok(v[i+5]>=0&&v[i+5]<=1)}
  shapes++;
 }
}
for(const rate of [8000,22050,24000,44100,48000,96000]){
 const {data,peak}=fillSfx(rate);
 a.ok(data.every(Number.isFinite));a.equal(data[0],0);a.equal(data.at(-1),0);a.ok(peak>=.025&&peak<=.09);
}
console.log({shapes,states:2006,negative:8,audioRates:6,swapInvariant:true});

const q=buildBridge({axis:0},400);
let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
for (let i=0;i<q.length;i+=8){minX=Math.min(minX,q[i]);maxX=Math.max(maxX,q[i]);minY=Math.min(minY,q[i+1]);maxY=Math.max(maxY,q[i+1]);}
a.ok(maxX-minX>2.7 && maxY-minY>.96);
a.equal(buildBridge({axis:0},-1).length,0);a.equal(buildBridge({axis:0},1000).length,0);
for(const u of [.04,.24,.40,.60,.76,.96]){
 const evalFrame=t=>{const v=buildBridge({axis:0},t);let ys=[];for(let i=0;i<v.length;i+=8)if(Math.abs(v[i]-(2*u-1)*1.42)<.043&&v[i+5]>.3)ys.push(v[i+1]);return ys;};
 a.ok(evalFrame(410).length>0);
}

const {Mesh,buildReceipt,drawFixture,basis}=await import('./effect.mjs');
let em=new Mesh(),floor=new Mesh();const effect=buildReceipt(em,{axis:.24},410);
a.equal(effect.branches.length,2);drawFixture(floor,basis(),effect.branches);a.equal(floor.length,2*16*3*8);
for(let i=0;i<floor.length;i+=8){a.equal(floor.data[i+6],0);a.ok(floor.data[i+5]<=.281);}
const expired=new Mesh();a.deepEqual(buildReceipt(expired,{axis:.24},1000).branches,[]);

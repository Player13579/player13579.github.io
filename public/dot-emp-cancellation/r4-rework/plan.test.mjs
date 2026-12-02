import assert from 'node:assert/strict';
import {receipt,fixtureReceipt,Mesh,buildReceipt,LIFE,fillSfx} from './effect.mjs';
const f=fixtureReceipt(10), e=f.event, now=f.observedAt, v=receipt(f,now);
assert(v);
for(const o of [
 {type:'emp'},{type:'emp-resonance'},{variant:'normal'},{variant:'same'},{radius:0},{durationMs:1},
 {empCausalId:'interaction:resonance:fixture-east:fixture-west'},{empCausalId:'interaction:cancel:x:y'},{empCausalId:undefined},
 {resolvedEmpPulseIds:['same','same']},{resolvedEmpPulseIds:['fixture-east']},{resolvedEmpPulseIds:[]},
 {empSourceAxis:Infinity},{empSourceAxis:7},{at:now+1},{at:now-LIFE},
])assert.equal(receipt({...f,event:{...e,...o}},now),null);
for(const o of [{stale:true},{phase:'ended'},{source:'local-suggestion'}])assert.equal(receipt({...f,...o},now),null);
function shape(t,reduced=false,r=v){
 const mesh=new Mesh(),summary=buildReceipt(mesh,r,t,{reduced}),data=Array.from(mesh.data.subarray(0,mesh.length));
 assert(data.every(Number.isFinite));return {summary,data,positions:data.filter((_,i)=>i%8<2)};
}
for(const reduced of [true,false])for(let t=-1;t<=LIFE;t++)assert.equal(shape(t,reduced).summary.triangles,t>0&&t<LIFE?952:0);
const paneGeometry=(t,reduced,side)=>{
 const d=shape(t,reduced).data,verts=28*8*6, result=[];
 let begin=side>0?verts:0, end=begin+verts;
 for(let i=begin*8;i<end*8;i+=8){
  if(d[i+5]<.15)continue;
  const x=Math.cos(v.axis)*d[i]+Math.sin(v.axis)*d[i+1];
  const y=-Math.sin(v.axis)*d[i]+Math.cos(v.axis)*d[i+1];
  if(Math.abs(y)<.15)result.push(Math.abs(x));
 }
 return {inner:Math.min(...result),outer:Math.max(...result)};
};
for(const reduced of [false,true])for(const side of [-1,1]){
 const early=paneGeometry(130,reduced,side);
 const touch=paneGeometry(330,reduced,side);
 const after=paneGeometry(reduced?545:570,reduced,side);
 assert(early.inner>.15 && touch.inner<1e-7);
 assert(after.inner>.18 && after.outer>touch.outer-.10);
}
for(const t of [100,300,550]){
 for(const num of [0,999])assert.deepEqual(shape(t,false,receipt({...f,event:{...e,damage:num,affectedPlayers:num,ownerId:'hidden'}},now)),shape(t));
 const inv=receipt({...f,event:{...e,resolvedEmpPulseIds:[...e.resolvedEmpPulseIds].reverse(),empSourceAxis:e.empSourceAxis+Math.PI}},now);
 assert(inv);assert.deepEqual(shape(t,false,inv),shape(t));
}
for(const r of [22050,32000,44100,48000,88200,96000]){const o=fillSfx(r);assert(o.data.every(Number.isFinite)&&o.peak>0);}
console.log('19 rejects, 2004 finite mesh cases, exact pane contact then growing inner opening, reduced preserves action, exchange and outcome invariance, 6 audio rates PASS');

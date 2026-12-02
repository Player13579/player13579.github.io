import {VERSION,admit,stateAt,LIFE} from './plan.mjs';
import {buildBridge} from './mesh.mjs';
export {fillSfx} from './sfx.mjs';
export {VERSION,LIFE};
export const TYPE='local-emp-resonance-preview', HEIGHT=1.7, CSS_PX_PER_M=64/HEIGHT;
export function fixtureReceipt(serial){
 const stamp=Date.now();
 return {source:'visible-magic-event-replay',phase:'playing',stale:false,observedAt:stamp,event:{
 id:'magic_emp_resonance_fixture_'+serial,type:'emp-resonance',variant:'positive',radius:520,durationMs:0,at:stamp-1,x:0,y:0,empSourceAxis:.24,resolvedEmpPulseIds:['fixture-east','fixture-west']}};
}
export function receipt(raw,now=Date.now()){
 const e=admit(raw);
 if(!e||!Number.isFinite(now)||now<e.at||now>=e.at+LIFE)return null;
 return Object.freeze({...e,life:LIFE});
}
export class Mesh{constructor(){this.data=new Float32Array(16384);this.length=0;}}
export function basis(){return {p:[0,0]};}
// Matte response of the floor at the two stationary nodes, independent of camera bloom.
// No added source light on this receiver (coupling = 0); no circular radius marker.
export function drawFixture(mesh,_basis,lights=[]){
 const need=lights.length*16*3*8;
 if(mesh.length+need>mesh.data.length){const n=new Float32Array(2**Math.ceil(Math.log2(mesh.length+need)));n.set(mesh.data);mesh.data=n}
 for(const b of lights){
  const c=Math.cos(b.axis),s=Math.sin(b.axis);
  const point=(a,outer)=>{const x=outer?.37*Math.cos(a):0,y=outer?.18*Math.sin(a):0;
   mesh.data.set([b.x+x*c-y*s,b.y+x*s+y*c,.20,.42,.38,outer?0:b.lum,0,0],mesh.length);mesh.length+=8;};
  for(let i=0;i<16;i++){point(0,false);point(i*Math.PI/8,true);point((i+1)*Math.PI/8,true);}
 }
}
export function buildReceipt(mesh,e,t,{reduced=false}={}){
 const data=buildBridge(e,t,{reduced}),q=stateAt(t,{reduced});
 if(mesh.length+data.length>mesh.data.length){
  const b=new Float32Array(2**Math.ceil(Math.log2(mesh.length+data.length)));b.set(mesh.data);mesh.data=b;
 }
 mesh.data.set(data,mesh.length);mesh.length+=data.length;
 const branches=q.contact>0&&data.length?[-1,1].map(sign=>{const x=sign*(1.42-.23*q.vanish)/3;return {x:x*Math.cos(e.axis),y:x*Math.sin(e.axis)+.055,axis:e.axis,lum:q.alpha*q.contact*.28}}):[];
 return {p:[0,0],contact:[0,0],lum:q.alpha*(.22+.4*q.contact),triangles:data.length/24,progress:q.reach,
 stage:!data.length?'off':t<290?'two-fibres':t<560?'standing-wave':'settling',branches};
}

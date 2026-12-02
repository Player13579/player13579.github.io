import {VERSION,admit,stateAt,LIFE} from './plan.mjs';
import {buildMarker} from './mesh.mjs';
export {fillSfx} from './sfx.mjs';
export {VERSION,LIFE};
export const TYPE='local-enhance-activation-preview', HEIGHT=1.7, CSS_PX_PER_M=64/HEIGHT;
export function fixtureReceipt(serial){
 const stamp=Date.now();
 return {source:'visible-magic-event-replay',phase:'playing',stale:false,observedAt:stamp,
 actor:{id:'fixture-enhance',alive:true,ejected:false,inVent:false,invisible:false},
 event:{id:'magic_enhance_fixture_'+serial,type:'enhance-activation',variant:'gesture:sample-'+serial,
 playerId:'fixture-enhance',radius:0,markerCount:1,durationMs:1200,at:stamp-1,x:0,y:0}};
}
export function receipt(raw,now=Date.now()){
 const e=admit(raw);
 if(!e||!Number.isFinite(now)||now<e.at||now>=e.at+LIFE)return null;
 return Object.freeze({...e,life:LIFE});
}
export class Mesh{constructor(){this.data=new Float32Array(16384);this.length=0;}}
export function basis(){return {p:[0,0]};}
export function drawFixture(mesh){
 // Neutral, non-emissive 1.7 m mannequin. Actual projected height is 64 CSS px
 // at native scale; do not treat this reference as a production character.
 const poly=(v,c)=>{for(let i=1;i<v.length-1;i++)for(const p of [v[0],v[i],v[i+1]]){mesh.data.set([...p,...c,1,0,0],mesh.length);mesh.length+=8}};
 const cloth=[.078,.103,.140],trim=[.120,.155,.188],shade=[.052,.070,.101],skin=[.178,.190,.201];
 poly([[-.165,-.14],[-.10,-.27],[.095,-.27],[.167,-.175],[.15,-.021],[.069,.039],[-.089,.02],[-.144,-.038]],skin);
 poly([[-.166,-.145],[-.101,-.27],[.095,-.27],[.162,-.174],[.092,-.174],[-.038,-.207],[-.139,-.107]],shade);
 poly([[-.19,.055],[-.087,.012],[.036,.062],[.127,.017],[.208,.072],[.178,.47],[.20,.756],[-.19,.756],[-.155,.46]],cloth);
 poly([[-.19,.055],[-.140,.121],[-.19,.528],[-.251,.687],[-.298,.632],[-.274,.33]],trim);
 poly([[.177,.063],[.248,.137],[.30,.46],[.272,.64],[.20,.62],[.197,.368],[.145,.183]],shade);
 poly([[-.119,.075],[-.063,.025],[.017,.082],[-.065,.232]],trim);
 poly([[-.186,.736],[.002,.736],[-.034,.991],[-.08,1.33],[-.19,1.33],[-.159,.993]],shade);
 poly([[.008,.736],[.182,.736],[.142,1.051],[.192,1.338],[.093,1.338],[.014,1.015]],cloth);
 poly([[-.19,1.294],[-.08,1.299],[-.069,1.372],[-.07,1.43],[-.236,1.43],[-.24,1.39]],trim);
 poly([[.091,1.302],[.192,1.30],[.245,1.386],[.243,1.43],[.087,1.43]],trim);
}
export function buildReceipt(mesh,e,t,{reduced=false}={}){
 const data=buildMarker(e,t,{reduced}),q=stateAt(t,{reduced});
 if(mesh.length+data.length>mesh.data.length){
  const b=new Float32Array(2**Math.ceil(Math.log2(mesh.length+data.length)));b.set(mesh.data);mesh.data=b;
 }
 mesh.data.set(data,mesh.length);mesh.length+=data.length;
 return {p:[0,-.68],contact:[0,-.68],lum:q.alpha*(.22+.4*q.contact),triangles:data.length/24,progress:q.reach,
 stage:!data.length?'off':t<95?'edge':t<510?'turn':t<800?'face':'dissolve',branches:[]};
}

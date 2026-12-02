import {stateAt} from './plan.mjs';
const mix=(a,b,q)=>a+(b-a)*q;
const clamp=x=>Math.max(0,Math.min(1,x));
const ink=[.035,.13,.18], satin=[.099,.40,.49], pearl=[.34,1.39,1.57];
const darkGold=[.57,.33,.11], gilt=[1.30,.85,.26], nearWhite=[1.84,1.28,.53];
const tint=(a,b,k)=>a.map((c,i)=>mix(c,b[i],k));
const top=-.73; // Same fixed joint as the last fully arrived frame of R1.
const railU=Array.from({length:21},(_,i)=>i/20);
const railV=[-1,-.62,-.24,0,.24,.62,1];
const capU=[-1,-.74,-.40,0,.40,.74,1],capV=[-1,-.48,0,.48,1];
export function railAt(side,u){
 // ORIGINAL curve: no time input, so neither track can raise or fold.
 const shape=Math.sin(Math.PI*u);
 return [side*(.028+.115*shape)+.065*(1-u),top+.42*(1-u)+.044*side*shape];
}
export function crestAt(u,q){
 const d=u-q.reach;
 // Sparse light ahead; softer stretched tail descending the same two grooves.
 const scale=d>0?.090:.160;
 const core=Math.exp(-(d*d)/(scale*scale));
 const trail=d<0?.23*Math.exp(-(d+.11)*(d+.11)/.022):0;
 return clamp(.90*core+trail)*q.flight;
}
export function buildMarker(e,t,{reduced=false}={}){
 const q=stateAt(t,{reduced});if(!q.alpha||!e)return new Float32Array();
 const out=[];
 function grid(A,B,point){
   for(let i=0;i<A.length-1;i++)for(let j=0;j<B.length-1;j++){
     const a=point(A[i],B[j]),b=point(A[i+1],B[j]),c=point(A[i+1],B[j+1]),d=point(A[i],B[j+1]);
     out.push(...a,...b,...c,...a,...c,...d);
   }
 }
 for(const side of [-1,1])grid(railU,railV,(u,v)=>{
   const shape=Math.sin(Math.PI*u),[x,y]=railAt(side,u),z=crestAt(u,q);
   const body=1-Math.pow(Math.abs(v),.84),stripe=body*body;
   const c=tint(tint(ink,satin,.17+.65*body),pearl,z*(.31+.69*stripe));
   const a=q.alpha*(.27+.42*body+.23*z*body)*(.70+.30*shape);
   return [x+v*(.015+.022*shape),y,...c,a,.18+z*(.34+.47*stripe),0];
 });
 grid(capU,capV,(u,v)=>{
   const taper=1-.89*Math.abs(u),facets=1-.83*Math.abs(v);
   const mid=clamp(taper*facets),glint=q.contact*mid;
   // Stable amber material before/after; one gradient strengthens from contact at the lower face.
   const join=clamp(.80+.20*v);
   const c=tint(tint(darkGold,gilt,.24+.47*mid),nearWhite,glint*join);
   const a=q.alpha*taper*facets*(.52+.43*q.contact);
   return [u*.077,top+v*.140*taper,...c,a,.22+.66*glint,0];
 });
 return new Float32Array(out);
}

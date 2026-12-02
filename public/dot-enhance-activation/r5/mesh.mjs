// One convex, bevel-cut seal turning about its vertical axis. Painter's order
// replaces a depth target for this isolated convex object; no duplicated markers.
import {stateAt} from './plan.mjs';
const F=[[0,-.32],[.28,-.18],[.43,-.06],[.31,.08],[-.025,.30],[-.30,.16],[-.43,.045],[-.34,-.105]];
const N=F.length;
const mix=(a,b,t)=>a+(b-a)*t;
function basis(q){const y=(80-93*q.reach)*Math.PI/180, r=(-17+6*q.reach)*Math.PI/180;return [Math.cos(y),Math.sin(y),Math.cos(r),Math.sin(r)];}
function project([x,y,z],b){const [c,s,u,v]=b; const px=x*c+z*s;return [px*u-y*v,-.68+px*v+y*u,z*c-x*s];}
const vertex=(p,col,alpha,glow)=>[p[0],p[1],...col,alpha,glow,0];
export function outline(reach){const b=basis({reach});return F.map(([x,y])=>project([x,y,0],b).slice(0,2));}
export function buildMarker(e,t,{reduced=false}={}){
 const q=stateAt(t,{reduced});if(!q.alpha||!e)return new Float32Array();
 const b=basis(q),tri=[],out=[];
 const bloom=mix(.48,.94,q.contact),sweep=mix(-.43,.29,q.reach);
 function add(a,c,d,role,face){
   const A=project(a,b),B=project(c,b),C=project(d,b);
   if(role!=="side"&&(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])<=0)return;
   const side=Math.abs(b[1]), Q=q.contact;
   const emit=([x,y,z])=>{
     const g=Math.exp(-Math.pow((x+.52*y-sweep)/.15,2)), ang=(face+N)%N;
     const directional=.5+.5*Math.cos((ang-.65)*2*Math.PI/N);
     let rgb,glow;
     if(role==='side'){rgb=[.18+.38*side+.16*directional,.038+.12*side,.051+.059*directional];glow=.29+.22*side;}
     else if(role==='bevel'){
       const heat=.35+.59*directional+.42*g*Q;
       rgb=[1.03+heat*.9,.25+.79*heat,.065+.37*heat];glow=.79+.32*Q;
     } else {
       const ridge=z>.10?1:0,light=.48+.40*directional+.43*g*Q+.39*ridge;
       rgb=[.34+.82*light,.072+.40*light*light,.05+.12*light*light];glow=bloom*(.64+.29*ridge+.15*g);
     }
     return vertex(project([x,y,z],b),rgb,q.alpha,glow);
   };
   tri.push({depth:[a,c,d].reduce((v,p)=>v+project(p,b)[2],0)/3,data:[...emit(a),...emit(c),...emit(d)]});
 }
 const v=(i,s,z)=>[F[i%N][0]*s,F[i%N][1]*s,z],axis=[-.062,.036,.121];
 for(let i=0;i<N;i++){
   const j=(i+1)%N,A=v(i,1,.026),B=v(j,1,.026),C=v(i,.79,.079),D=v(j,.79,.079),G=v(i,.94,-.062),H=v(j,.94,-.062);
   // Only front-facing sides are visible; omitting hidden faces also avoids
   // stacking alpha on a single pixel during decay.
   const dy=B[1]-A[1];const front=-dy*b[1];
   if(front>0){add(G,H,A,'side',i);add(A,H,B,'side',i);}
   add(A,B,C,'bevel',i);add(C,B,D,'bevel',i);add(C,D,axis,'front',i);
 }
 tri.sort((a,c)=>a.depth-c.depth);for(const x of tri)out.push(...x.data);return new Float32Array(out);
}

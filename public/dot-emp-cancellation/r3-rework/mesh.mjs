import {stateAt} from './plan.mjs';
const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>{let r=sat(x);return r*r*(3-2*r)};
const lerp=(a,b,t)=>a.map((c,i)=>mix(c,b[i],t));
const ink=[.029,.066,.335], lagoon=[.040,.38,.59], teal=[.045,.94,1.21];
const iris=[.29,.49,1.03], pale=[.68,1.36,1.66];
const W=[0,.055,.13,.25,.41,.57,.72,.86,1];
const HEIGHT_STOPS=28;
export const sheetVertexCount=HEIGHT_STOPS*8*6;
const VERTS=sheetVertexCount*2+HEIGHT_STOPS*6, STRIDE=8;
// Subject of this fictional preview: two luminous opposing panes touch at x=0,
// then lighting and material disappear from that actual shared line, not exterior-first.
export function buildEnds(e,t,{reduced=false}={}){
 const q=stateAt(t,{reduced});
 if(!q.alpha||!Number.isFinite(e?.axis))return new Float32Array();
 const c=Math.cos(e.axis),s=Math.sin(e.axis),ampl=reduced?.85:1;
 const data=new Float32Array(VERTS*STRIDE);let cursor=0;
 const push=([x,y,col,opacity,coupling])=>{
  data.set([x*c-y*s,x*s+y*c,...col,sat(opacity),coupling,0],cursor);cursor+=STRIDE;
 };
 const merge=(make,stops)=>{
  let a=stops.map(u=>make(-1,u));
  for(let i=1;i<=HEIGHT_STOPS;i++){
   const b=stops.map(u=>make(-1+2*i/HEIGHT_STOPS,u));
   for(let j=0;j<stops.length-1;j++){push(a[j]);push(b[j]);push(b[j+1]);push(a[j]);push(b[j+1]);push(a[j+1]);}
   a=b;
  }
 };
 const gap=(reduced?.46:.91)*(1-q.reach);
 const vGap=(reduced?.075:.15)*(1-q.reach);
 for(const side of [-1,1]){
  merge((v,u)=>{
   const av=Math.abs(v),end=(1-v*v)**.45;
   const rim=(.035+.64*end)*(.75+.25*(.5+.5*Math.cos(Math.PI*(v+.22))));
   const heel=.04+av*.15;
   const wing=(.206*Math.max(0,av-.24)**1.60)*(1-q.vanish*.39);
   // At mid-height, the two pane borders share x=0 exactly on contact.
   // Cut distance starts near that line and progressively occupies the inner faces.
   const splitOct=0.86+.14*Math.sin(v*3.1+side*.19);
   const wipe=ease(q.vanish*1.58 - av*.67)*splitOct;
   const near=(gap+wing+rim*wipe);
   const h=side*(near+u*rim*(1-wipe));
   const y=v*(.73 - heel*u)*ampl + side*vGap;
   const crest=mix(.68,.07,q.reach);
   const faceted=1 - ease(Math.abs(u-crest+v*.085)/.38);
   const thin=1-ease((u-.68)/.32);
   const lip=1-ease(u/.27);
   const blue=side<0?teal:iris;
   const facet=lerp(lerp(ink,lagoon,.56+.34*faceted),blue,.48*faceted+.16*lip);
   const heat=q.contact*(1-q.vanish)*end*lip;
   const col=lerp(facet,pale,.64*heat);
   const opacity=q.alpha*end*(.43+.46*faceted+.08*heat)*(.38+.62*thin)
         *(1-.72*ease((q.vanish-.65)/.35))*ease((1-wipe)*7.);
   return [h,y,col,opacity,.13+.43*faceted+.63*heat];
  },W);
 }
 // Only the shared seam is briefly a light source; it is not a separate third shape.
 // Its centre goes dark first as the same two-surface cut opens.
 merge((v,u)=>{
  const av=Math.abs(v),f=ease((1-av)/.65),hole=ease(q.vanish*2.2-av*.86);
  const hot=q.contact*ease((q.reach-.78)/.22)*f*(1-hole);
  const x=(u*2-1)*(.039+.060*q.contact)*f;
  return [x,v*.67*ampl,pale,q.alpha*hot*.80,.34+.46*hot];
 },[0,1]);
 return data;
}

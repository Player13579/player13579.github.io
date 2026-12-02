import {stateAt} from './plan.mjs';
const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const gn=x=>{let r=sat(x);return r*r*(3-2*r)};
const tint=(a,b,t)=>a.map((c,i)=>mix(c,b[i],t));
const dark=[.045,.082,.096], graphite=[.13,.224,.24], silver=[.44,.68,.65];
const silverGreen=[.55,.91,.66], greenEdge=[.71,1.24,.87], pearl=[1.24,1.48,1.26];
const U=[0,.06,.14,.25,.40,.57,.72,.85,1],steps=28,stride=8;
export function buildEnds(e,t,{reduced=false}={}){
 const q=stateAt(t,{reduced});
 if(!q.alpha||!Number.isFinite(e?.axis))return new Float32Array();
 const out=new Float32Array(steps*(2*8+1)*6*stride),c=Math.cos(e.axis),s=Math.sin(e.axis);
 let current=0;
 const vertex=([x,y,col,a,k])=>{
  out.set([x*c-y*s,x*s+y*c,...col,sat(a),k,0],current);current+=stride;};
 function grid(make,us){
  let a=us.map(u=>make(-1,u));
  for(let j=1;j<=steps;j++){
   const b=us.map(u=>make(-1+2*j/steps,u));
   for(let i=0;i<us.length-1;i++){vertex(a[i]);vertex(b[i]);vertex(b[i+1]);vertex(a[i]);vertex(b[i+1]);vertex(a[i+1]);}
   a=b;
  }
 }
 const gap=(reduced?.53:.95)*(1-q.reach);
 const stagger=(reduced?.046:.11)*(1-q.reach);
 const flatten=(reduced?.67:1)*q.vanish;
 for(const side of [-1,1]){
  grid((v,u)=>{
   const absolute=Math.abs(v), coast=gn((1-absolute)*8.5);
   const head=(.088*Math.max(0,absolute-.38)*2.4)+.048*gn((absolute-.66)*3.2);
   const width=.94-.20*absolute-.055*Math.max(0,absolute-.45)*2;
   // Cancellation eats the real inner face first. The outer front stays bounded, while
   // surface thickness/reflectance collapses as the advancing seam moves across it.
   const plane=gn(1.47*q.vanish-(absolute*.23 + .06*side*v)*q.vanish);
   const x=side*(gap+head+width*(plane+(1-plane)*u));
   const wobble=(side*.063*v*u+side*.052*u*u)*(1-.6*flatten);
   const height=(.30+.066*gn(q.reach*.88))*(1-.76*flatten);
   const beveledTop = .9-.12*gn((u-.70)*3.33);
   const y=v*height*beveledTop+wobble+side*stagger;
   const edgeV=gn((absolute-.60)*3.0)*(1-gn((absolute-.91)*11.0));
   const panel=1-gn(Math.abs(u-(.76-.54*q.reach)+v*.14)/.58);
   const outlineU=1-gn(Math.abs(u-.85)/.19);
   const glint=(.19+.54*edgeV)*(.65+.35*panel)+outlineU*.22;
   const milk=1-gn(u/.24);
   const contact=q.contact*milk*(1-q.vanish);
   let color=tint(tint(dark,graphite,.60+.30*panel),side<0?silverGreen:silver,.64*glint);
   color=tint(color,greenEdge,edgeV*(.60+.23*outlineU));
   color=tint(color,pearl,.73*contact);
   const end=1-gn((u-.82)/.18);
   const cover=q.alpha*coast*(.43+.34*panel+.28*edgeV+.28*contact)
               *(.20+.80*end)*gn((1-plane)*7)*(1-.45*gn((q.vanish-.54)/.44));
   return [x,y,color,cover,.13+.34*edgeV+.68*contact];
  },U)
 }
 grid((v,u)=>{
  const a=Math.abs(v),taper=1-gn((a-.35)/.65);
  const charge=q.contact*gn((q.reach-.84)/.16)*taper*(1-gn(q.vanish*3.25-a*.70));
  return [(u*2-1)*(.043+.028*q.contact)*taper,v*.346,pearl,q.alpha*charge*.85,.68*charge];
 },[0,1]);
 return out;
}

import {stateAt} from './plan.mjs';
const sat=x=>Math.min(1,Math.max(x,0));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>{x=sat(x);return x*x*(3-2*x)};
const phase=(a,b,t)=>smooth((t-a)/(b-a));
const tint=(a,b,t)=>a.map((c,i)=>mix(c,b[i],t));
const rust=[.58,.155,.041], orange=[1.33,.435,.12], bronze=[1.57,.608,.225];
const honey=[1.59,1.032,.448], pale=[1.70,1.41,.94];
// Geometry is in the same metres as R1/H64, and is symmetric along the
// unoriented event axis. Paint gets more luminous toward the advancing ends
// while the broad, connected field moves as one band.
export function buildRibbon(effect,t,{reduced=false}={}){
 const q=stateAt(t,{reduced});if(!q.alpha||!Number.isFinite(effect?.axis))return new Float32Array();
 const stripX=[-1,-.66,-.28,0,.28,.66,1], bandX=[-1,-.79,-.51,-.24,.03,.23,.48,.75,1];
 const sideN=12,bandN=36,stride=8;
 const out=new Float32Array((sideN*6*2+bandN*8)*6*stride);
 const co=Math.cos(effect.axis),si=Math.sin(effect.axis);let idx=0;
 function write(p){const [x,y,rgb,a,k]=p;
  out.set([co*x-si*y,si*x+co*y,...rgb,sat(a),k,0],idx);idx+=stride;
 }
 function grid(n,across,point){
  let a=across.map(x=>point(-1,x));
  for (let i=1;i<=n;i++){
   const u=-1+2*i/n,b=across.map(x=>point(u,x));
   for(let k=0;k<across.length-1;k++){write(a[k]);write(b[k]);write(b[k+1]);write(a[k]);write(b[k+1]);write(a[k+1])}
   a=b;
  }
 }
 // Before contact each leading edge bends toward the midpoint. The crease
 // lingers under the joint only briefly, so the final read is never two bands.
 const fadeIn=q.alpha*(1-phase(217,312,t));
 const shift=mix(reduced?.52:.86,.016,q.reach);
 const tail=(1-q.reach)*(reduced?.14:.25);
 for(const side of [-1,1]){
  grid(sideN,stripX,(u,v)=>{
   const bell=(1-u*u)**1.13, tip=bell**.55;
   const edge=Math.abs(v), facing=Math.max(0,-side*v);
   const x=side*(shift+tail*(.15+.85*u*u)+.030*u*(1-q.reach))
      +v*(.045+.082*tip)*(1-.38*q.reach);
   const y=side*(1-q.reach)*(reduced?.07:.145) + u*(.25+.31*(1-q.reach));
   const glaze=(1-edge**1.6)*(.62+.38*facing);
   const c=tint(tint(rust,orange,.70+.28*bell),honey,glaze);
   const light=fadeIn*tip*(.32+.65*glaze)*smooth((1-edge)/.28);
   return [x,y,c,light,.28+glaze*.55];
  });
 }
 // The resolved region grows from its centre; the crest is carried through
 // the same continuous satin surface rather than spawning sparks or a second shape.
 const reach=q.vanish,crestAge=phase(285,446,t),fadeEnds=phase(695,1000,t);
 const halfLen=mix(.16,reduced?1.24:1.83,reach)*(1-.21*fadeEnds);
 const amp=(reduced?.79:1)*(1-.31*fadeEnds)*(.073+.365*crestAge);
 const intensity=q.alpha*q.contact;
 grid(bandN,bandX,(u,v)=>{
  const xval=Math.abs(u), edge=Math.abs(v), outer=(1-u*u)**.73;
  const ridgeCenter=.13*Math.cos(u*Math.PI*1.25)-.10*Math.sin(u*Math.PI*1.5);
  const ridge=1-smooth(Math.abs(v-ridgeCenter)/.53);
  const core=1-smooth(Math.abs(v-ridgeCenter)/.40);
  const sweeps=Math.exp(-((xval-mix(.22,.83,reach))**2)/.073);
  const fold=.89+.11*Math.cos(Math.PI*(2.2*u+v*.56)-reach*.65);
  const centerBand=amp*(.72+.28*Math.cos(xval*Math.PI*.82))+.094*outer*sweeps*crestAge;
  const warp=.074*Math.sin(u*Math.PI)*reach*(1-.29*fadeEnds);
  const x=warp+v*outer*centerBand;
  const y=u*halfLen;
  let c=tint(tint(rust,bronze,.51+.40*ridge),honey,.15+.59*ridge);
  c=tint(c,pale,sat(core*(.25+.40*sweeps)));
  const transparency=smooth((1-edge)/.25)*smooth((1-xval)/.35);
  const opacity=intensity*transparency*(.27+.51*ridge+.17*sweeps)*fold;
  return [x,y,c,opacity,.25+ridge*.49+sweeps*.37];
 });
 return out;
}

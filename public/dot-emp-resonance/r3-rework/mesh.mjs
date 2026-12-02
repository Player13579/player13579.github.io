import {stateAt} from './plan.mjs';
const sat=x=>Math.min(1,Math.max(x,0));
const mix=(a,b,t)=>a+(b-a)*t;
const S=x=>{x=sat(x);return x*x*(3-2*x)};
const ease=(x,a,b)=>S((x-a)/(b-a));
const tint=(a,b,t)=>a.map((c,i)=>mix(c,b[i],t));
const burnt=[.41,.105,.025], amber=[1.15,.34,.081], gold=[1.37,.68,.26], pearl=[1.60,1.27,.76];
const profiles=[-1,-.80,-.57,-.33,-.12,0,.14,.31,.55,.79,1];
const across=[-1,-.86,-.62,-.44,-.22,-.05,.14,.31,.53,.77,1];
const preSteps=20,bandSteps=56;
export const INCOMING_FLOATS=preSteps*(profiles.length-1)*2*6*8;
export const BAND_FLOATS=bandSteps*(across.length-1)*6*8;
export function buildRibbon(effect,t,{reduced=false}={}){
 const s=stateAt(t,{reduced});if(s.alpha<=0||!Number.isFinite(effect?.axis))return new Float32Array();
 const incoming=1-ease(t,235,312);
 const band=s.contact;const countIn=incoming>0?INCOMING_FLOATS:0;
 const out=new Float32Array(countIn+(band>0?BAND_FLOATS:0));
 const cs=Math.cos(effect.axis),sn=Math.sin(effect.axis);
 let i=0;
 const write=([x,y,c,a,k])=>{out.set([x*cs-y*sn,x*sn+y*cs,...c,sat(a),k,0],i);i+=8;};
 const strip=(steps,levels,shape,lo,hi)=>{
  let old=levels.map(v=>shape(lo,v));
  for(let j=1;j<=steps;j++){
   const u=mix(lo,hi,j/steps),next=levels.map(v=>shape(u,v));
   for(let h=0;h<levels.length-1;h++){
    write(old[h]);write(next[h]);write(next[h+1]);
    write(old[h]);write(next[h+1]);write(old[h+1]);
   }
   old=next;
  }
 };
 // Two genuinely disconnected travelling ribbons. Wide trailing faces bend into
 // a pointed leading edge, rather than painting two lines over the same shape.
 if(incoming>0)for(const k of [-1,1]){
  strip(preSteps,profiles,(u,v)=>{
   const amp=reduced?.70:1;
   const bow=amp*(1-.63*s.reach);
   const phase=u*Math.PI;
   const x=k*(mix(reduced?.54:1.06,.014,s.reach)+u*mix(.47*amp,.31,s.reach)+.18*bow*Math.sin(phase*.72));
   const y=k*(.385*Math.sin(phase*1.05)-u*.23*bow+v*(.028+.096*Math.sin(phase)**.81));
   const rim=Math.abs(v);
   const tip=ease(u,0,.13)*(1-ease(u,.68,1));
   const lamella=(1-ease(Math.abs(v-.15),.21,.95));
   const hot=(1-ease(u,.18,.56))*lamella;
   const ratio=.57+.43*ease(u,.02,.84);
   const c=tint(tint(burnt,amber,ratio),pearl,.12+.45*hot+.20*lamella);
   const a=s.alpha*incoming*tip*(1-ease(rim,.52,1))*(.57+.38*lamella);
   return [x,y,c,a,.19+.37*lamella+.22*hot];
  },0.,1.);
 }
 // Resolution is a single connected membrane crossing the two arrival trajectories.
 // One luminous wavefront travels from the midpoint to both ends within this face.
 // No detached islands, spiral, repeated pulses, full-screen haze, or UI readout.
 if(band>0)strip(bandSteps,across,(u,v)=>{
  const a=Math.abs(u), l=s.vanish, fade=ease(t,743,1000);
  const length=mix(.12,reduced?1.40:1.99,l)*(1-.16*fade);
  const half=(reduced?.88:1)*(.121+.062*ease(t,278,400))*(1-.32*fade);
  // Material motion occurs in metres, not per-frame normalised span: the
  // identified bright crest overtakes the slower warm, satin afterglow.
  const y=u*length;
  const wave=Math.exp(-((Math.abs(y)-(mix(.027,reduced?1.32:1.86,s.front)))**2)/.034);
  const loose=.095*Math.sin(Math.PI*u)*ease(t,320,570);
  const x=.104*Math.sin(Math.PI*u)*l+v*(.59+.41*(1-a*a))*half + loose*.27*Math.abs(v);
  const surface=1-ease(Math.abs(v),.72,1);
  const oval=1-ease(a,.87,1);
  const inside=1-ease(Math.abs(v*.96-.11*Math.sin(Math.PI*u)),.29,.95);
  const waveAlive=wave*(1-ease(t,708,837));
  const ridge=inside*(.48+.51*waveAlive);
  const hue=tint(tint(burnt,amber,.69+.29*inside),gold,.21+.69*ridge);
  const c=tint(hue,pearl,.65*waveAlive*(.42+.58*inside));
  const aFx=s.alpha*band*surface*oval*(.40+.32*inside+waveAlive*.24);
  const k=.12+.22*inside+.55*waveAlive;
  return [x,y,c,aFx,k];
 },-1.,1.);
 return out;
}

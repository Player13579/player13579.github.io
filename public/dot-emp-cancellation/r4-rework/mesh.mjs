import {stateAt} from './plan.mjs';
const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const ramp=x=>{let r=sat(x);return r*r*(3-2*r)};
const blend=(a,b,t)=>a.map((c,i)=>mix(c,b[i],t));
const ink=[.19,.044,.061], rust=[.635,.188,.067], brass=[1.48,.626,.24];
const silk=[1.62,.99,.44], pale=[1.71,1.41,.90], wine=[.54,.121,.123];
const steps=28, clip=[0,.045,.11,.19,.31,.48,.65,.85,1],stride=8;
export function buildEnds(e,t,{reduced=false}={}){
 const q=stateAt(t,{reduced});
 if(!q.alpha||!Number.isFinite(e?.axis))return new Float32Array();
 const data=new Float32Array(steps*(2*8+1)*6*stride),co=Math.cos(e.axis),si=Math.sin(e.axis);
 let i=0;
 const write=([x,y,col,a,k])=>{data.set([x*co-y*si,x*si+y*co,...col,sat(a),k,0],i);i+=stride;};
 const raster=(row,us)=>{
  let p=us.map(u=>row(-1,u)); 
  for(let j=1;j<=steps;j++){
   const n=us.map(u=>row(-1+2*j/steps,u));
   for(let k=0;k<us.length-1;k++){write(p[k]);write(n[k]);write(n[k+1]);write(p[k]);write(n[k+1]);write(p[k+1]);}
   p=n;
  }
 };
 const h=reduced?.82:1, xf=(reduced?.49:.86)*(1-q.reach);
 const yt=(reduced?.035:.15)*(1-q.reach);
 for(const side of [-1,1]){
  raster((v,u)=>{
   const av=Math.abs(v), dif=(.5+.5*v)*(side>0?1:-1);
   // Two opposing facets, slanted in shape but with a shared seam near v=0.
   const end=ramp((1-av)*5.4), open=Math.max(0,av-.36);
   const bow=.14*open*open + .11*ramp((av-.52)*1.45);
   const width=(.15+.52*(1-av**1.4))*(.94+.06*Math.sin(v*2.7+side*.47));
   const bite=ramp(1.58*q.vanish-av*.33-.018*dif*q.vanish);
   const lobe=1-ramp(u/.43);
   const tipReturn=(reduced?.62:1)*Math.sin(Math.PI*ramp(q.vanish*1.06))*lobe;
   const hem=u+(u<.43?.23*tipReturn:0);
   const x=side*(xf+bow+width*(bite+(1-bite)*hem));
   const y=v*(.73-(.10+.085*side*v)*u)*h+side*yt+
      side*tipReturn*Math.sin(2.7*v+.36)*.094;
   const originalCrease=.39+.23*(side>0?v:-v);
   const direct=.80+.20*Math.cos((u*2.6+.51*v)*Math.PI);
   const satiny=1-ramp(Math.abs(u-originalCrease+v*.16)/.39);
   const gleam=1-ramp(Math.abs(u-mix(.61,.08,q.reach)+v*.082)/.46);
   const lip=(1-ramp(u/.25))*q.contact*(1-q.vanish);
   const material=blend(blend(ink,rust,.69+.3*satiny),brass,.50*satiny+.12*direct);
   const body=blend(blend(material,silk,gleam*.56),pale,lip*.38);
   const foldSide=tipReturn*ramp((.30-u)/.25);
   const rgb=blend(body,wine,foldSide*.76);
   const alpha=q.alpha*end*(.38+.41*satiny+.16*gleam)*(.34+.66*(1-ramp((u-.78)/.22)))
       *ramp((1-bite)*7.3)*(1-.6*ramp((q.vanish-.57)/.42));
   return [x,y,rgb,alpha,.12+.59*gleam+.29*lip];
  },clip);
 }
 // The same two pane borders actually meet; this narrow light only describes
 // their shared crease. Its disappearing centre drives the visual causality.
 raster((v,u)=>{
  const ext=1-ramp((Math.abs(v)-.20)/.67);
  const charge=q.contact*ramp((q.reach-.90)/.10)*ext*(1-ramp(q.vanish*2.9-Math.abs(v)*.72));
  return [(2*u-1)*(.044+.029*q.contact)*ext,v*.655*h,pale,q.alpha*charge*.85,.36+.37*charge];
 },[0,1]);
 return data;
}

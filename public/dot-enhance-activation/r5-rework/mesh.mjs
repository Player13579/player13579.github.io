import {stateAt} from './plan.mjs';
const mix=(a,b,q)=>a+(b-a)*q;
const tint=(a,b,k)=>a.map((c,i)=>mix(c,b[i],k));
const cut=x=>Math.max(0,Math.min(1,x));
const ramp=(a,b,x)=>{const q=cut((x-a)/(b-a));return q*q*(3-2*q);};
const ink=[.036,.132,.165],glaze=[.09,.419,.50],teal=[.22,1.02,1.16],aqua=[.61,1.65,1.68];
const copper=[.57,.30,.087],alloy=[1.36,.80,.22],ivory=[2.14,1.44,.57];
const U=Array.from({length:23},(_,i)=>i/22);
const V=[-1,-.68,-.26,0,.26,.68,1], capU=[-1,-.70,-.34,0,.34,.70,1],capV=[-1,-.76,-.51,-.22,0,.22,.51,.76,1];
const top=-.73;
export function railAt(side,u){
 const a=Math.sin(Math.PI*u);return [side*(.028+.115*a)+.065*(1-u),top+.42*(1-u)+.044*side*a];
}
export function packetAt(side,u,q){
 const d=u-(side<0?q.left:q.right),w=d>=0?.071:.13;
 const packet=(1.-ramp(.018,w,Math.abs(d)));
 const trailing=d<0?.26*Math.exp(-((d+.119)**2)/.0094):0.;
 return q.power*cut(packet*.93+trailing);
}
export function goldAt(v,q){
 if(q.still)return q.contact;
 const level=(1.-v)*.5;
 return q.contact*(1.-ramp(q.goldReach-.09,q.goldReach+.10,level))*ramp(q.goldClear-.07,q.goldClear+.095,level);
}
export function buildMarker(e,t,{reduced=false}={}){
 const q=stateAt(t,{reduced});if(!q.alpha||!e)return new Float32Array();
 const a=[];
 function grid(X,Y,p){
   for(let i=0;i<X.length-1;i++)for(let j=0;j<Y.length-1;j++){
    const l=p(X[i],Y[j]),r=p(X[i+1],Y[j]),b=p(X[i+1],Y[j+1]),d=p(X[i],Y[j+1]);
    a.push(...l,...r,...b,...l,...b,...d);
   }
 }
 for(const side of [-1,1])grid(U,V,(u,v)=>{
  const [x,y]=railAt(side,u),curve=Math.sin(Math.PI*u),p=packetAt(side,u,q);
  const sub=(1.-Math.abs(v)), spec=1.-ramp(.01,.72,Math.abs(v-side*mix(.29,-.19,u)));
  const body=tint(ink,glaze,.22+.41*sub), shine=tint(teal,aqua,spec*.86);
  const c=tint(body,shine,p*(.38+.62*spec));
  return [x+v*(.017+.025*curve),y,...c,q.alpha*(.29+.40*sub+.27*p*spec)*(.74+.26*curve),.19+p*(.43+.46*spec),0];
 });
 grid(capU,capV,(u,v)=>{
  const taper=1.-.87*Math.abs(u),face=1.-.69*Math.abs(v);
  const contact=goldAt(v,q),g=contact*(.55+.45*face)*Math.exp(-(u*u)/.32);
  // Light can flow within this stationary faceted receiver only. The whole
  // outer profile and both entry points remain, with one gold response.
  const col=tint(tint(copper,alloy,.28+.41*taper*face),ivory,g);
  const a0=q.alpha*taper*face*(.47+.44*contact);
  return [u*.083,top+v*.151*taper,...col,a0,.19+.80*g,0];
 });
 return new Float32Array(a);
}

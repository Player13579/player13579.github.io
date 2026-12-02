import {stateAt} from './plan.mjs';
const mix=(a,b,q)=>a+(b-a)*q;
const tint=(a,b,k)=>a.map((c,i)=>mix(c,b[i],k));
const cut=x=>Math.max(0,Math.min(1,x));
const ramp=(a,b,x)=>{const q=cut((x-a)/(b-a));return q*q*(3-2*q);};
const malachite=[.028,.13,.171], glaze=[.075,.389,.52], litTeal=[.16,.89,1.04], lightMint=[.36,1.46,1.54];
const oldGold=[.54,.29,.089], centerGold=[1.44,.84,.25], lightGold=[2.35,1.58,.61];
const U=Array.from({length:20},(_,i)=>i/19);
const V=[-1,-.68,-.26,0,.26,.68,1];
const cuffU=[-1,-.72,-.39,0,.39,.72,1],cuffV=[-1,-.54,-.18,.02,.39,.72,1];
const top=-.73;
export function railAt(side,u) {
 const arc=Math.sin(Math.PI*u);return [side*(.028+.115*arc)+.065*(1-u),top+.42*(1-u)+.044*side*arc];
}
export function occupied(u,q){
 // Both filaments fill from the heel; the trailing region holds radiance.
 // Travel only in radiance. Shape, width and endpoints are immutable.
 return q.fill*(1.-ramp(q.reach-.031,q.reach+.071,u))*ramp(q.drain-.032,q.drain+.070,u);
}
export function buildMarker(e,t,{reduced=false}={}){
 const q=stateAt(t,{reduced});if(!e||!q.alpha)return new Float32Array();
 const out=[];
 function grid(A,B,p){
   for(let i=0;i<A.length-1;i++)for(let j=0;j<B.length-1;j++){
    const a=p(A[i],B[j]),b=p(A[i+1],B[j]),c=p(A[i+1],B[j+1]),d=p(A[i],B[j+1]);
    out.push(...a,...b,...c,...a,...c,...d);
   }
 }
 for(const side of [-1,1])grid(U,V,(u,v)=>{
   const [x,y]=railAt(side,u),arc=Math.sin(Math.PI*u),light=occupied(u,q);
   const center=1.-Math.abs(v),core=ramp(.10,.96,center);
   const ridge=Math.exp(-((u-q.reach+.039)**2)/.0082)*(1.-q.contact);
   const lit=tint(litTeal,lightMint,cut(.18+.62*ridge+.20*u));
   const reflect=tint(malachite,glaze,.16+.54*center);
   const c=tint(reflect,lit,light*(.22+.78*core));
   const a=q.alpha*(.31+.42*center+.23*light*core)*(.73+.27*arc);
   return [x+v*(.017+.026*arc),y,...c,a,.18+light*(.40+.48*core),0];
 });
 grid(cuffU,cuffV,(u,v)=>{
  const taper=1.-.88*Math.abs(u), fac=1.-.82*Math.abs(v);
  // The mark's gold edge does not move. The bright core alone contracts
  // toward the top-centre during the single intact response.
  const squeeze=ramp(502,659,t)*q.contact;
  const focal=Math.exp(-(u*u)/mix(.64,.19,squeeze));
  const rise=.62+.38*ramp(-.7,.45,v);
  const c=tint(tint(oldGold,centerGold,.28+.42*taper*fac),lightGold,q.contact*fac*focal*rise);
  const a=q.alpha*taper*fac*(.49+.47*q.contact);
  return [u*.082,top+v*.144*taper,...c,a,.22+.70*q.contact*focal*fac,0];
 });
 return new Float32Array(out);
}

import {stateAt} from './plan.mjs';
const mix=(a,b,q)=>a+(b-a)*q;
const tint=(a,b,k)=>a.map((c,i)=>mix(c,b[i],k));
const cut=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const v=cut(x);return v*v*(3-2*v);};
const tealDark=[.025,.119,.151], tealGlaze=[.069,.39,.45];
const jade=[.31,1.4,1.12], aqua=[.33,1.43,1.61];
const copper=[.54,.26,.08], amber=[1.38,.83,.224], goldCore=[2.22,1.50,.59];
const U=Array.from({length:20},(_,i)=>i/19);
const V=[-1,-.63,-.27,0,.27,.63,1];
const cuffU=[-1,-.72,-.39,0,.39,.72,1], cuffV=[-1,-.54,-.18,.02,.39,.72,1];
const top=-.73;
export function railAt(side,u){
 const arc=Math.sin(Math.PI*u);
 return [side*(.028+.115*arc)+.065*(1-u),top+.42*(1-u)+.044*side*arc];
}
export function forward(u,q,side){
 const left=side===-1, advance=left?q.left:q.right;
 const d=u-advance, span=d>0?(left?.103:.087):(left?.175:.133);
 // A flattened short ridge crosses each rail, not a point particle.
 const main=1.-smooth((Math.abs(d)-.024)/span);
 const tail=d<0?.22*(1.-smooth((Math.abs(d+.091))/.16)):0.;
 return cut(main*.92+tail)*(left?q.leftPower:q.rightPower);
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
   const [x,y]=railAt(side,u), arc=Math.sin(Math.PI*u), f=forward(u,q,side);
   const facet=1.-Math.abs(v), coat=.21+.46*facet, gloss=smooth(1.-Math.abs(v-side*.16)/1.06);
   const c=tint(tint(tealDark,tealGlaze,coat),side<0?jade:aqua,f*(.42+.58*gloss));
   const a=q.alpha*(.27+.43*facet+.26*f*gloss)*(.73+.27*arc);
   return [x+v*(.016+.025*arc),y,...c,a,.20+f*(.40+.48*gloss),0];
 });
 grid(cuffU,cuffV,(u,v)=>{
   const taper=1.-.87*Math.abs(u), fac=1.-.83*Math.abs(v);
   // The two feeds join in contiguous gold: light starts on the two sides
   // of the lower face and blooms into the middle, with one time envelope.
   const heat=q.contact*fac;
   const lobes=Math.exp(-((u-.31)**2)*13)+Math.exp(-((u+.31)**2)*13);
   const join=cut(.53*lobes+.35*(1.-Math.abs(u))+.30*q.contact);
   const c=tint(tint(copper,amber,.26+.42*taper*fac),goldCore,heat*join*(.74+.26*(1.+v)*.5));
   return [u*.083,top+v*.142*taper,...c,q.alpha*taper*fac*(.50+.46*q.contact),.19+.75*heat*join,0];
 });
 return new Float32Array(out);
}

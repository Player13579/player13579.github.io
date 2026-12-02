export const VERSION='dot-enhance-activation-r5-rework', LIFE=1200;
const id=(s,n=256)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
export function admit(i){
 const e=i?.event,p=i?.actor;
 if(i?.source!=='visible-magic-event-replay'||!['playing','meeting'].includes(i.phase)||i.stale!==false||
   e?.type!=='enhance-activation'||e.radius!==0||e.markerCount!==1||e.durationMs!==LIFE||
   !id(e.id)||!e.id.startsWith('magic_')||!id(e.variant)||!id(p?.id)||e.playerId!==p.id||
   p.alive!==true||p.ejected!==false||p.inVent!==false||p.invisible!==false||
   ![i.observedAt,e.at].every(Number.isFinite)||e.at<0||i.observedAt<e.at||i.observedAt-e.at>=LIFE)return null;
 return Object.freeze({id:e.id,at:e.at});
}
const ease=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export function stateAt(t,{reduced=false}={}){
 if(!Number.isFinite(t)||t<=0||t>=LIFE)return {alpha:0,reach:0,power:0,left:0,right:0,goldReach:0,goldClear:0,contact:0,still:reduced,vanish:1};
 const rest=1-ease(855,LIFE,t), u=ease(103,454,t);
 // The same two packets begin together, with different transport rates that
 // become equal at the receiver. Neither packet can reverse its direction.
 const skew=.45*u*(1-u)*(1-1.92*u);
 return {alpha:ease(0,145,t)*rest,reach:reduced?1:u,
  left:-.067+1.11*(u-skew),right:-.067+1.11*(u+skew),
  power:reduced?0:ease(95,150,t)*(1-ease(414,523,t)),
  contact:ease(437,515,t)*(1-ease(690,855,t)),
  goldReach:-.12+1.27*ease(436,607,t),goldClear:-.22+1.42*ease(630,872,t),still:reduced,
  vanish:1-rest};
}

export const VERSION='dot-enhance-activation-r3-rework', LIFE=1200;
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
 if(!Number.isFinite(t)||t<=0||t>=LIFE)return {alpha:0,reach:0,contact:0,left:0,right:0,leftPower:0,rightPower:0,vanish:1};
 const tail=1-ease(849,LIFE,t), rise=ease(0,140,t);
 const left=-.08+1.11*Math.pow(ease(76,448,t),.78);
 const right=-.08+1.15*Math.pow(ease(170,472,t),1.19);
 return {
   alpha:rise*tail,
   reach:reduced?.5:Math.min(1,(left+right)*.5),
   left,right,
   leftPower:reduced?0:ease(72,146,t)*(1-ease(386,479,t)),
   rightPower:reduced?0:ease(165,218,t)*(1-ease(459,525,t)),
   contact:ease(449,520,t)*(1-ease(570,796,t)),vanish:1-tail
 };
}

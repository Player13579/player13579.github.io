import {stateAt} from './plan.mjs';
const tau=2*Math.PI,pi=Math.PI;
const sat=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,k)=>a+(b-a)*k;
const palette=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
const night=[.013,.060,.088],ocean=[.036,.50,.64],aqua=[.25,1.08,1.24],brass=[1.45,.76,.28],ivory=[1.62,1.34,.80];
// One manifold strip per oscillation edge. Its surface opens into three fixed bays:
// the crossing points retain their coordinate while both antinodes gain amplitude.
export function buildBridge(e,t,{reduced=false}={}){
 const q=stateAt(t,{reduced});
 if(q.alpha===0||!Number.isFinite(e?.axis))return new Float32Array();
 const N=48,V=6,stride=8,edgePositions=[-1,-.74,-.33,.10,.46,.72,1];
 const out=new Float32Array(N*V*2*6*stride);let at=0;
 const co=Math.cos(e.axis),si=Math.sin(e.axis);
 const mag=reduced?.75:1;
 const len=1.42-.23*q.vanish;
 const build=(u,v,side)=>{
   const env=Math.sin(pi*u)**.62;
   const nodeWave=Math.sin(pi*3*u), bay=Math.abs(nodeWave);
   const center=1-Math.min(1,Math.abs((u-.5)*3));
   const width=(.018+.072*(.32+.68*env))*(1+.35*q.contact)*(1-.42*q.vanish);
   const shoulder=mag*(.04+.43*q.reach*(1-.92*q.vanish))*(.80+.37*center);
   const shift=side*(1-q.reach)*(reduced?.10:.35);
   const x=(2*u-1)*len*(.76+.24*q.reach)+shift;
   const drift=mag*env*(1-q.reach)*Math.sin(tau*(u-.20))* .082;
   const y=side*((1-q.reach)*(reduced?.14:.36)+nodeWave*shoulder)+drift;
   // A torqued woven surface: the front/back colour changes only when the
   // SAME strip passes through one of its fixed nodes, not from a random pulse.
   const face=.5+.5*side*Math.cos(3*pi*u+.25); 
   const twistWidth=width*(.56+.44*bay)*(.11+.89*env);
   const yy=y+v*twistWidth;
   const depth=sat(.42+.65*(1-Math.abs(v-.15))*face);
   let c=palette(night,ocean,depth);
   const sheen=Math.max(0,1-Math.abs(v-.48)/.47);
   c=palette(c,aqua,sheen*(.60+.40*face));
   const node=Math.exp(-14*bay*bay);
   const heat=q.contact*sat(.12+node*.87+center*.25)*(.80+.20*face);
   c=palette(c,brass,sat(heat*(.55+.45*sheen)));
   c=palette(c,ivory,heat*sheen*.78);
   const a=q.alpha*env**.42*(.53+.46*(1-Math.abs(v)**4))*(.82+.18*face);
   return [co*x-si*yy,si*x+co*yy,...c,a,.28+.49*sheen+.57*heat,0];
 };
 for(const side of [-1,1]){
   const rows=[];
   for(let i=0;i<=N;i++)rows.push(edgePositions.map(v=>build(i/N,v,side)));
   for(let i=0;i<N;i++)for(let j=0;j<V;j++){
    const a=rows[i][j],b=rows[i+1][j],c=rows[i+1][j+1],d=rows[i][j+1];
    for(const p of [a,b,c,a,c,d]){out.set(p,at);at+=stride;}
   }
 }
 return out;
}

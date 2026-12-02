const phase=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
export function fillSfx(rate){
 if(!Number.isFinite(rate)||rate<8000||rate>192000)throw RangeError('audio rate');
 const data=new Float32Array(Math.round(rate*.99));let peak=0,pa=0,pb=0;
 for(let i=0;i<data.length;i++){
  const t=i/rate;
  const blend=phase(.072,.321,t), small=phase(.039,.150,t)*(1-phase(.206,.337,t));
  pa+=2*Math.PI*(216+16*blend)/rate;pb+=2*Math.PI*(254-22*blend)/rate;
  const u=Math.max(0,t-.231);
  const warm=phase(.251,.401,t)*(1-phase(.61,.956,t)), rounded=phase(.356,.54,t);
  if(!small&&!warm)continue;
  const phi=2*Math.PI*(232*u-9*u*u);
  data[i]=small*(.018*Math.sin(pa)+.015*Math.sin(pb))+
   warm*(.030*Math.sin(phi)+(.011+.004*rounded)*Math.sin(2*phi+.22)+.006*Math.sin(3*phi+.39));
  peak=Math.max(peak,Math.abs(data[i]));
 }
 return {data,peak};
}

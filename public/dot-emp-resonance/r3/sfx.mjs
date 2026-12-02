const s=x=>{let u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)};
export function fillSfx(rate){
 if(!Number.isFinite(rate)||rate<8000||rate>192000)throw RangeError('audio rate');
 const data=new Float32Array(Math.ceil(rate*.975));let peak=0,pa=0,pb=0;
 for(let i=0;i<data.length;i++){
  const t=i/rate,k=s((t-.09)/.25),a=s((t-.025)/.115)*(1-s((t-.4)/.51));
  const tail=s((t-.20)/.15)*(1-s((t-.49)/.43));
  pa+=2*Math.PI*(216+17*k)/rate;pb+=2*Math.PI*(254-21*k)/rate;
  // Two strands yield one timbre, without a new strike as the resonance settles.
  const locked=2*Math.PI*233*t;
  const dual=.018*Math.sin(pa)+.016*Math.sin(pb);
  const body=.032*Math.sin(locked)+.012*Math.sin(locked*2+.24);
  const harmonic=.014*Math.sin(locked*3-.5);
  data[i]=a*((1-k)*dual+k*body)+tail*harmonic;
  peak=Math.max(peak,Math.abs(data[i]));
 }
 return {data,peak};
}

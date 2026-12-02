// One contact, one spectral bloom (no repeating confirmation or gameplay tiers).
export function fillSfx(rate){
 if(!Number.isFinite(rate)||rate<8000||rate>192000)throw RangeError('audio rate');
 const data=new Float32Array(Math.round(rate*.83));let peak=0;
 const ramp=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)};
 for(let i=1;i<data.length-1;i++){
   const t=i/rate,a=ramp(t/.036)*Math.exp(-6.7*t),face=ramp((t-.09)/.22)*Math.exp(-6*Math.max(0,t-.31)),end=1-ramp((t-.64)/.18);
   const p=2*Math.PI;
   data[i]=end*(a*(.029*Math.sin(p*554*t)+.008*Math.sin(p*1115*t))
      +face*(.029*Math.sin(p*(823*t+19*t*t))+.008*Math.sin(p*1306*t)));
   peak=Math.max(peak,Math.abs(data[i]));
 }
 return {data,peak};
}

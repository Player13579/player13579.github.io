export const VERSION_ID='overheal-benefit-cleanroom-sol61-r10';
export const DURATION_MS=1250, SFX_OFFSET_MS=100, SFX_DURATION_MS=700, UNIFORM_FLOATS=16;
export const DISPLAY_KNEE=0.80;
export const CIRCULATION_MS=Object.freeze({enter:125,full:750,hold:985,expiry:1250});
export function displayRadiance(rgb) {
 const peak=Math.max(...rgb);
 if(peak<=DISPLAY_KNEE)return [...rgb];
 const span=1-DISPLAY_KNEE, above=peak-DISPLAY_KNEE;
 const limit=DISPLAY_KNEE+span*(above/(span+above));
 return rgb.map(value=>value*limit/peak);
}
export function phaseAt(t){return t<0||t>=1250?'idle':t<260?'intake':t<760?'storage':'settle';}
export function frameState({width,height,dpr=1,actorCenterCss=[490,380],actorHeightCss=64,ageMs=0,sourceOn=true,mainOn=true,observerOn=true,showActor=true,reducedMotion=false,direction=1}={}){
 if(![width,height,dpr,actorHeightCss,...actorCenterCss,ageMs].every(Number.isFinite)||width<=0||height<=0||dpr<=0||actorHeightCss<=0)throw Error('Invalid frame dimensions/time');
 const active=sourceOn&&mainOn&&ageMs>=0&&ageMs<1250;
 return {active,phase:active?phaseAt(ageMs):'idle',data:new Float32Array([width,height,dpr,ageMs/1000,...actorCenterCss,actorHeightCss,active?1:0,observerOn?1:0,showActor?1:0,reducedMotion?1:0,direction<0?-1:1,0,0,0,0])};
}
export const WGSL=`
const DISPLAY_KNEE:f32=${DISPLAY_KNEE};
const CIRCULATION_START:f32=${CIRCULATION_MS.enter/1000};
const CIRCULATION_FULL:f32=${CIRCULATION_MS.full/1000};
const RESERVE_RELEASE:f32=${CIRCULATION_MS.hold/1000};
const RESERVE_EXPIRY:f32=${CIRCULATION_MS.expiry/1000};
const TAU:f32=6.28318530718;
struct U {viewport:vec4f, actor:vec4f, flags:vec4f, config:vec4f};
@group(0) @binding(0) var<uniform> u:U;
@group(0) @binding(1) var actorTex:texture_2d<f32>;
@group(0) @binding(2) var actorSampler:sampler;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {var p=array<vec2f,3>(vec2f(-1.,-1.),vec2f(3.,-1.),vec2f(-1.,3.));return vec4f(p[i],0.,1.);}
fn decode(c:vec3f)->vec3f {return select(c/12.92,pow((c+.055)/1.055,vec3f(2.4)),c>vec3f(.04045));}
fn encode(c:vec3f)->vec3f {let v=max(c,vec3f(0.));return select(12.92*v,1.055*pow(v,vec3f(1./2.4))-.055,v>vec3f(.0031308));}
fn actorAt(q:vec2f)->vec4f {let uv=vec2f(q.x*u.flags.w/u.config.x+.5,q.y+.5);if(any(uv<vec2f(0.))||any(uv>vec2f(1.))){return vec4f(0.);}return textureSampleLevel(actorTex,actorSampler,uv,0.);}
fn bell(x:f32)->f32 {return exp(-x*x);}
fn materialRelease(t:f32)->f32 {return smoothstep(0.,.085,t)*(1.-smoothstep(.93,1.25,t));}
fn center(side:f32,t:f32)->vec3f {
 let intake=smoothstep(0.,.29,t);
 let feed=smoothstep(.22,.47,t);
 let release=smoothstep(.75,1.25,t);
 let travel=select(1.,.27,u.flags.z>.5);
 let x=side*(.157+.238*(1.-intake)*travel-.062*feed-.027*release);
 let y=.118-.108*intake+.075*feed+side*.020*travel;
 return vec3f(x,y,-radius(t).z);
}
fn radius(t:f32)->vec3f {
 let shape=mix(vec3f(.124,.079,.108),vec3f(.127,.121,.112),smoothstep(.08,.31,t));
 return shape*(1.-.40*smoothstep(.26,.66,t)-.25*smoothstep(.76,1.25,t));
}
fn density(p:vec3f,c:vec3f,r:vec3f,t:f32)->f32 {let n=(p-c)/r;let v=max(0.,1.-dot(n,n));return v*v*materialRelease(t);}
fn power(t:f32)->f32 {return smoothstep(0.,.085,t)*(1.-smoothstep(.93,1.25,t))*(1.1+.7*bell((t-.30)/.17));}
fn sparkle(q:vec2f,center:vec2f,size:f32)->vec2f {
 let a=.383972435;
 let v=(q-center)/size;
 let p=vec2f(cos(a)*v.x+sin(a)*v.y,-sin(a)*v.x+cos(a)*v.y);
 let x=clamp(1.-abs(p.x),0.,1.);
 let y=clamp(1.-abs(p.y)*1.28,0.,1.);
 let horizontal=pow(x,1.38)*bell(p.y/(.065+.103*x));
 let vertical=pow(y,1.44)*bell(p.x/(.059+.105*y));
 let core=bell(length(p)/.155);
 let halo=bell(length(p)/.43);
 return vec2f(max(horizontal,vertical)*1.07+core*.44,halo);
}

// A normalized participating medium. Both the camera and receiver integrate this same source.
fn sourceColor(t:f32)->vec3f {
 return mix(vec3f(.041,.75,.40),vec3f(.24,1.20,1.14),smoothstep(.11,.49,t)*.83);
}
fn emissivity(d:f32,t:f32)->vec3f {return sourceColor(t)*power(t)*5.8*(.8*d+1.6*d*d);}
fn volumeTransmission(a:vec3f,b:vec3f,t:f32)->f32 {
 let stepLength=length(b-a)/6.;var opticalDepth=0.;let r=radius(t);
 for(var s=0u;s<6u;s++){let p=mix(a,b,(f32(s)+.5)/6.);opticalDepth+=(density(p,center(-1.,t),r,t)+density(p,center(1.,t),r,t))*5.8*stepLength;}
 return exp(-opticalDepth);
}
fn actorTransmission(a:vec3f,b:vec3f)->f32 {
 if(u.flags.y<.5||a.z*b.z>=0.){return 1.;}
 let intersection=mix(a,b,-a.z/(b.z-a.z));return 1.-actorAt(intersection.xy).a;
}
struct MediumSpan {mid:f32,half:f32,lo:f32,hi:f32,peak:f32};
fn mediumSpan(origin:vec3f,ray:vec3f,c:vec3f,r:vec3f)->MediumSpan {
 let o=(origin-c)/r;let d=ray/r;let A=dot(d,d);let B=dot(o,d);let C=dot(o,o)-1.;let h=B*B-A*C;
 var span:MediumSpan;span.lo=0.;span.hi=0.;span.mid=0.;span.half=1.;span.peak=0.;
 if(h<=0.){return span;}
 span.mid=-B/A;span.half=sqrt(h)/A;span.lo=max(0.,span.mid-span.half);span.hi=max(0.,span.mid+span.half);span.peak=h/A;
 return span;
}
fn densityPrimitive(v:f32)->f32 {let v2=v*v;return v*(1.+v2*(-.666666666667+.2*v2));}
fn mediumDepth(span:MediumSpan,distance:f32,t:f32)->f32 {
 if(span.hi<=span.lo||distance<=span.lo){return 0.;}
 let a=(span.lo-span.mid)/span.half;let b=(min(distance,span.hi)-span.mid)/span.half;
 return max(0.,span.peak*span.peak*span.half*(densityPrimitive(b)-densityPrimitive(a)))*materialRelease(t);
}
fn polarSupport(q:vec2f,c:vec3f,r:vec3f,phi:f32)->vec2f {
 // Exact ellipse cut by the receiver/azimuth plane, followed by its two tangent rays.
 let co=cos(phi);let si=sin(phi);let o=vec3f(q,-.001)-c;let rr=r*r;
 let A=co*co/rr.x+si*si/rr.y;let C=1./rr.z;let D=o.x*co/rr.x+o.y*si/rr.y;let E=-o.z*C;
 let F=dot(o*o,1./rr)-1.;if(F<=0.){return vec2f(0.,1.);}
 let rho2=D*D/A+E*E/C-F;if(rho2<=0.){return vec2f(1.,0.);}
 let rc=-D/A;let wc=-E/C;let ar=sqrt(rho2/A);let aw=sqrt(rho2/C);
 let n=vec2f(rc/ar,wc/aw);let root=sqrt(max(0.,F/rho2));let beta=atan2(rc,wc);
 var lo=10.;var hi=-10.;
 for(var k=0u;k<2u;k++){
  let signum=select(-1.,1.,k==1u);
  // Homogeneous tangent direction: cancel the common positive root/n2 factor.
  // This remains finite as F tends to zero; no rounded n2-1 or tangent-point cancellation.
  let theta=atan2(rc*root-signum*ar*n.y,wc*root+signum*aw*n.x);let delta=atan2(sin(theta-beta),cos(theta-beta));
  lo=min(lo,beta+delta);hi=max(hi,beta+delta);
 }
 lo=max(0.,lo);hi=min(1.57079632679,hi);if(hi<=lo){return vec2f(1.,0.);}
 return vec2f(pow(sin(lo),2.),pow(sin(hi),2.));
}
fn receivedIrradiance(q:vec2f,t:f32)->vec3f {
 // Same finite medium as camera, integrated along the flat front Lambert hemisphere.
 let receiver=vec3f(q,-.001);let r=radius(t);let centers=array<vec3f,2>(center(-1.,t),center(1.,t));
 let nodes=array<f32,4>(.069431844203,.330009478208,.669990521792,.930568155797);
 let weights=array<f32,4>(.173927422569,.326072577431,.326072577431,.173927422569);
 var meanIncoming=vec3f(0.);
 for(var azimuth=0u;azimuth<24u;azimuth++){
  let phi=6.28318530718*(f32(azimuth)+.5)/24.;var lo=1.;var hi=0.;
  for(var k=0u;k<2u;k++){let bounds=polarSupport(q,centers[k],r,phi);if(bounds.y>bounds.x){lo=min(lo,bounds.x);hi=max(hi,bounds.y);}}
  if(hi<=lo){continue;}
  for(var radial=0u;radial<4u;radial++){
   let u1=mix(lo,hi,nodes[radial]);let ray=vec3f(sqrt(u1)*cos(phi),sqrt(u1)*sin(phi),-sqrt(max(0.,1.-u1)));
   let spans=array<MediumSpan,2>(mediumSpan(receiver,ray,centers[0],r),mediumSpan(receiver,ray,centers[1],r));var incoming=vec3f(0.);
   for(var emitter=0u;emitter<2u;emitter++){
    let span=spans[emitter];if(span.hi<=span.lo){continue;}
    for(var cell=0u;cell<4u;cell++){
     let distance=mix(span.lo,span.hi,nodes[cell]);let location=receiver+ray*distance;
     let tau=5.8*(mediumDepth(spans[0],distance,t)+mediumDepth(spans[1],distance,t));
     incoming+=emissivity(density(location,centers[emitter],r,t),t)*exp(-tau)*(span.hi-span.lo)*weights[cell];
    }
   }
   meanIncoming+=incoming*(hi-lo)*weights[radial]/24.;
  }
 }
 // Fragment's existing albedo/pi converts irradiance to reflected outgoing radiance.
 return meanIncoming*3.141592654;
}


// Finite normalized observer transfer of the actual main-volume camera source.
// It is an isolated-E image response; inherited coverage/composite is not a scene transport solution.
fn mediumObserverKernel(delta:vec2f)->f32 {
 let spread:f32=.12;let v=max(1.-dot(delta,delta)/(spread*spread),0.);
 return (3./(3.14159265359*spread*spread))*v*v;
}
struct CameraSample {emission:vec3f,frontTransmission:f32,absorbed:f32};
fn mediumCamera(p:vec2f,t:f32)->CameraSample {
 let cs=array<vec3f,2>(center(-1.,t),center(1.,t));let r=radius(t);let origin=vec3f(p,-.25);let ray=vec3f(0.,0.,1.);
 let spans=array<MediumSpan,2>(mediumSpan(origin,ray,cs[0],r),mediumSpan(origin,ray,cs[1],r));
 let nodes=array<f32,5>(.0469100770307,.230765344947,.5,.769234655053,.953089922969);
 let weights=array<f32,5>(.118463442528,.23931433525,.284444444444,.23931433525,.118463442528);
 var totalDepth=0.;var frontDepth=0.;var emission=vec3f(0.);var sourceAlpha=-1.;
 for(var k=0u;k<2u;k++){
  let span=spans[k];if(span.hi<=span.lo){continue;}let whole=mediumDepth(span,.5,t);var front=whole;
  if(span.hi>.25){front=mediumDepth(span,.25,t);}totalDepth+=whole;frontDepth+=front;
  for(var side=0u;side<2u;side++){
   let lo=max(span.lo,select(0.,.25,side==1u));let hi=min(span.hi,select(.25,.5,side==1u));if(hi<=lo){continue;}
   var visibility=1.;if(side==1u){if(sourceAlpha<0.){sourceAlpha=actorAt(p).a*u.flags.y;}visibility=1.-sourceAlpha;}
   for(var line=0u;line<5u;line++){
    let distance=mix(lo,hi,nodes[line]);let location=origin+ray*distance;var optical=mediumDepth(span,distance,t);
    let other=spans[1u-k];if(other.hi>other.lo){optical+=mediumDepth(other,distance,t);}
    emission+=emissivity(density(location,cs[k],r,t),t)*exp(-5.8*optical)*(hi-lo)*weights[line]*visibility;
   }
  }
 }
 var result:CameraSample;result.emission=emission;result.frontTransmission=exp(-5.8*frontDepth);result.absorbed=1.-exp(-5.8*totalDepth);return result;
}
fn mediumObserver(q:vec2f,t:f32)->vec3f {
 if(power(t)<=0.||materialRelease(t)<=0.){return vec3f(0.);}
 let nodes=array<f32,4>(.069431844203,.330009478208,.669990521792,.930568155797);
 let weights=array<f32,4>(.173927422569,.326072577431,.326072577431,.173927422569);var scattered=vec3f(0.);
 for(var azimuth=0u;azimuth<8u;azimuth++){
  let phi=6.28318530718*(f32(azimuth)+.5)/8.;let axis=vec2f(cos(phi),sin(phi));
  for(var radial=0u;radial<4u;radial++){
   let p=q+.12*sqrt(nodes[radial])*axis;let weight=3.*(1.-nodes[radial])*(1.-nodes[radial])*weights[radial]/8.;
   scattered+=mediumCamera(p,t).emission*weight;
  }
 }
 return scattered;
}

fn circulation(t:f32)->f32 {
 return clamp((t-CIRCULATION_START)/(CIRCULATION_FULL-CIRCULATION_START),0.,1.);
}

fn r10Orbit(theta:f32)->vec2f {
 let x=.337*cos(theta);
 return vec2f(x,.100+.144*sin(theta)+.045*x);
}

// Every packet has integral .016*pi/3 before masks. Shear preserves area.
fn r10Packet(q:vec2f,c:vec2f,r:vec2f,shear:f32)->f32 {
 let d=q-c;
 let p=vec2f(d.x,d.y-shear*d.x)/r;
 let v=max(0.,1.-dot(p,p));
 return (.016/(r.x*r.y))*v*v;
}

fn r10Grazing(q:vec2f,head:vec2f)->f32 {
 let leftGap=-.355-head.x;
 let rightGap=.355-head.x;
 let wl=bell(leftGap/.35);
 let wr=bell(rightGap/.35);
 let l=vec2f(head.x+.88*leftGap,head.y+.044+.14*abs(leftGap));
 let r=vec2f(head.x+.88*rightGap,head.y+.044+.14*abs(rightGap));
 let shape=vec2f(.186,.106);
 return (wl*r10Packet(q,l,shape,-.34)+wr*r10Packet(q,r,shape,.34))/max(wl+wr,.0001);
}

struct R10Transport {
 front:vec3f,
 rear:vec3f,
 seat:vec3f,
 scatter:vec3f,
};

fn r10Transport(q:vec2f,t:f32,alpha:f32,observer:bool)->R10Transport {
 let zero=vec3f(0.);
 var result=R10Transport(zero,zero,zero,zero);
 let lap=circulation(t);
 let entry=smoothstep(CIRCULATION_START,CIRCULATION_START+.046,t);
 let budget=entry*(1.-smoothstep(RESERVE_RELEASE,RESERVE_EXPIRY,t));
 let pilotRun=entry*(1.-smoothstep(CIRCULATION_FULL,CIRCULATION_FULL+.102,t));
 let safe=smoothstep(-.150,-.078,q.y);
 if((budget<=0. && pilotRun<=0.)||safe<=0.){return result;}
 let reduced=u.flags.z>.5;
 let openAir=1.-clamp(alpha,0.,1.);
 let windows=array<vec2f,3>(vec2f(.035,.190),vec2f(.310,.490),vec2f(.640,.985));
 let shares=array<f32,3>(.30,.32,.38);
 let jade=vec3f(.43,1.26,.69);
 let mint=vec3f(.17,1.01,.75);
 var captured=0.;
 // Fixed tap sites; only the captured shares change with age.
 for(var k=0u;k<3u;k++){
  let gate=windows[k];
  let mass=shares[k]*smoothstep(gate.x,gate.y,lap);
  captured+=mass;
  if(mass<=0.){continue;}
  let p=r10Orbit(.20+TAU*(.5*(gate.x+gate.y)));
  let c=select(vec2f(.46*p.x,.065+.40*(p.y-.130)),vec2f(0.,.067),reduced);
  let tilt=select(-.24*p.x,0.,reduced);
  let size=select(1.,1.13,reduced);
  let seat=r10Packet(q,c,vec2f(.106,.069)*size,tilt);
  let shoulder=r10Packet(q,c,vec2f(.194,.116)*size,tilt);
  let haloCenter=c+vec2f(0.,.014);
  let halo=r10Packet(q,haloCenter,vec2f(.258,.172)*size,tilt);
  var scatter=halo;
  if(observer){
   let wider=r10Packet(q,haloCenter,vec2f(.332,.213)*size,tilt);
   scatter=mix(halo,wider,.34);
  }
  let charge=mass*budget*safe*select(1.,.81,reduced);
  result.seat+=jade*(charge*(.19*seat+.43*shoulder));
  result.scatter+=jade*(charge*.38*scatter);
 }
 let inFlight=budget*max(0.,1.-captured);
 if(inFlight<=0. && pilotRun<=0.){return result;}
 if(reduced){
  let r=vec2f(.191,.123);
  let feed=.5*(r10Packet(q,vec2f(-.247,.108),r,-.18)+r10Packet(q,vec2f(.247,.108),r,.18));
  result.front=mint*(feed*safe*(.74*inFlight+.14*pilotRun));
  return result;
 }

 let theta=.20+TAU*lap;
 let s=sin(theta);
 let c=r10Orbit(theta);
 let dx=-.337*s;
 let v=vec2f(dx,.144*cos(theta)+.045*dx);
 let axis=v*inverseSqrt(max(dot(v,v),.000001));
 let d=q-c;
 let local=vec2f(dot(d,axis),dot(d,vec2f(-axis.y,axis.x)));
 let axial=max(0.,1.-abs(local.x)/select(.115,.054,local.x>=0.));
 let fin=axial*axial*bell(local.y/(.006+.020*axial));
 let nose=bell((local.x-.010)/.034)*bell(local.y/.018);
 let head=vec3f(.49,1.30,1.08)*(pilotRun*(.55*fin+.76*nose));
 // No front share of the sharp head anywhere on the rear half.
 let headFront=smoothstep(0.,.18,s);
 let wakeTheta=.20+TAU*max(0.,lap-.078);
 let wakeCenter=r10Orbit(wakeTheta);
 let wakeFront=smoothstep(-.15,.20,sin(wakeTheta));
 let tailPower=.21*pilotRun;
 let wake=r10Packet(q,wakeCenter,vec2f(.227,.126),.10*cos(wakeTheta));
 // Divert broad emission while the current head is behind the actor.
 // Only an optically thin, silhouette-clipped field takes this path.
 let rearHead=1.-smoothstep(-.24,0.,s);
 var diverted=0.;
 var graze=0.;
 if(rearHead>0.){
  let covered=clamp(actorAt(c).a*u.flags.y,0.,1.);
  diverted=rearHead*mix(.50,.88,covered);
  graze=r10Grazing(q,c)*diverted;
 }
 let mobile=inFlight+tailPower;
 let wakeLight=mint*(mobile*wake*(1.-diverted));
 result.front=(head*headFront+wakeLight*wakeFront)*safe;
 result.rear=(head*(1.-headFront)+wakeLight*(1.-wakeFront)+mint*(mobile*graze))*(openAir*safe);
 return result;
}

fn transferSparkles(q:vec2f,t:f32,observer:bool)->vec3f {
 let triggers=array<f32,3>(.105,.390,.769);
 let sites=array<vec2f,3>(vec2f(.478,.352),vec2f(-.519,.159),vec2f(.470,-.022));
 let sizes=array<f32,3>(.093,.103,.098);
 let reduced=u.flags.z>.5;
 var color=vec3f(0.);
 for(var k=0u;k<3u;k++){
  let age=t-mix(CIRCULATION_START,CIRCULATION_FULL,triggers[k]);
  if(age<=0.||age>=.206){continue;}
  let life=smoothstep(0.,.034,age)*(1.-smoothstep(.087,.206,age));
  let spark=sparkle(q,sites[k],sizes[k]*select(1.,.88,reduced));
  color+=life*(vec3f(.87,1.42,1.13)*spark.x+vec3f(.21,.54,.38)*spark.y*select(.22,.34,observer));
 }
 return color*(select(1.,.59,reduced)*smoothstep(-.150,-.081,q.y));
}
fn displayShoulder(rgb:vec3f)->vec3f {
 let peak=max(rgb.r,max(rgb.g,rgb.b));
 if(peak<=DISPLAY_KNEE){return rgb;}
 let span=1.-DISPLAY_KNEE;
 let above=peak-DISPLAY_KNEE;
 let limit=DISPLAY_KNEE+span*(above/(span+above));
 return rgb*(limit/peak);
}

@fragment fn fs(@builtin(position) frag:vec4f)->@location(0) vec4f {
 let q=(frag.xy/u.viewport.z-u.actor.xy)/u.actor.z;let a=actorAt(q);let alpha=a.a*u.flags.y;let albedo=decode(a.rgb);var rgb=albedo*alpha;var coverage=alpha;let t=u.viewport.w;
 let actorOnly=rgb;
 if(u.actor.w>.5 && abs(q.x)<.72 && abs(q.y)<.72){
  let camera=mediumCamera(q,t);let light=camera.emission;let frontTransmission=camera.frontTransmission;let absorbed=camera.absorbed;
  var deposited=vec3f(0.);if(alpha>.001){deposited=albedo*receivedIrradiance(q,t)*(alpha/3.141592654);}
  // Background actor and deposited light are behind front volume, never behind itself twice.
  let visibleLight=select(light,light*.85,u.flags.x>.5);
  // Return the actor-only output in the protected strip, including when
  // the inherited observer is enabled. Keep the same premultiplied output.
  if(q.y<=-.150){
   if(alpha<.00001){return vec4f(0.);}
   let original=actorOnly/alpha;
   return vec4f(select(encode(original),original,u.config.y>.5)*alpha,alpha);
  }
  let flow=r10Transport(q,t,alpha,u.flags.x>.5);
  let lap=circulation(t);
  let faceSafe=smoothstep(-.150,-.080,q.y);
  let intakeShare=1.-.80*smoothstep(.11,.76,lap);
  let upperBody=1.-smoothstep(.220,.365,q.y);
  let oldReflection=deposited*(faceSafe*upperBody*intakeShare);
  // The seated charge stays on the receiver. Its surrounding scatter can reach clear air.
  let seated=flow.seat*mix(vec3f(.56),albedo,.44)*alpha;
  let behind=actorOnly+oldReflection+seated+flow.scatter+flow.rear;
  let intakeAir=visibleLight*(faceSafe*intakeShare);
  rgb=behind*frontTransmission+intakeAir+flow.front;
  coverage=coverage+(1.-coverage)*absorbed;
  rgb+=transferSparkles(q,t,u.flags.x>.5);
  if(u.flags.x>.5){rgb+=mediumObserver(q,t)*.15;}
  coverage=max(coverage,clamp(max(max(rgb.r,rgb.g),rgb.b),0.,1.));
 }
 if(coverage<.00001){return vec4f(0.);}
 let straight=rgb/coverage;
 let hasEffect=any(abs(rgb-actorOnly)>vec3f(.000001))||abs(coverage-alpha)>.000001;
 let display=select(straight,displayShoulder(straight),hasEffect);
 let output=select(encode(display),display,u.config.y>.5);
 return vec4f(output*coverage,coverage);
}`;
export async function createRenderer({device,format,actorTexture,actorAspect}){
 if(!device||!actorTexture||!Number.isFinite(actorAspect)||actorAspect<=0)throw Error('Device, actor texture and positive actorAspect required');
 const module=device.createShaderModule({label:VERSION_ID,code:WGSL});const info=await module.getCompilationInfo();const diagnostics=Array.from(info.messages,m=>({message:m.message,type:m.type,lineNum:m.lineNum,linePos:m.linePos,offset:m.offset,length:m.length}));
 if(diagnostics.some(m=>m.type==='error'))throw Error(JSON.stringify(diagnostics));
 const pipeline=await device.createRenderPipelineAsync({label:VERSION_ID,layout:'auto',vertex:{module,entryPoint:'vs'},fragment:{module,entryPoint:'fs',targets:[{format,blend:{color:{srcFactor:'one',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}}]},primitive:{topology:'triangle-list'}});
 const buffer=device.createBuffer({label:VERSION_ID+' uniform',size:64,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});const sampler=device.createSampler({minFilter:'linear',magFilter:'linear',addressModeU:'clamp-to-edge',addressModeV:'clamp-to-edge'});
 const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer}},{binding:1,resource:actorTexture.createView()},{binding:2,resource:sampler}]});let disposed=false;
 const resources={buffers:1,textures:0,samplers:1,pipelines:1};
 return {diagnostics,resources,render(input){if(disposed)throw Error('Renderer disposed');const state=frameState(input);state.data[12]=actorAspect;state.data[13]=format.endsWith('-srgb')?1:0;device.queue.writeBuffer(buffer,0,state.data);const pass=input.encoder.beginRenderPass({label:VERSION_ID,colorAttachments:[{view:input.view,loadOp:'load',storeOp:'store'}]});pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.draw(3);pass.end();return {passes:1,active:state.active,phase:state.phase};},dispose(){if(disposed)return;disposed=true;buffer.destroy();resources.buffers=0;resources.samplers=0;resources.pipelines=0;}};
}
export function synthesizeSfx(sampleRate=48000){
 if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000)throw Error('sampleRate integer 8000..192000 required');
 const pcm=new Float32Array(Math.round(sampleRate*.7));let seed=0x5f217b19,lp=0,prev=0;
 for(let i=0;i<pcm.length;i++){const t=i/sampleRate;seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;const noise=(seed>>>0)/2147483648-1;lp+=.12*(noise-lp);const friction=lp-prev;prev=lp;
 const pressure=(1-Math.exp(-t/.016))*Math.exp(-t/.105);const rub=Math.sin(Math.PI*Math.min(1,t/.27))**2*Math.exp(-t/.18);
 const mode=Math.sin(2*Math.PI*132*t)*Math.exp(-t/.12)+.37*Math.sin(2*Math.PI*221*t)*Math.exp(-t/.075)+.17*Math.sin(2*Math.PI*347*t)*Math.exp(-t/.05);
 const s=Math.max(0,t-.24);const settle=t>.24?(1-Math.exp(-s/.007))*Math.exp(-s/.06):0;const fade=Math.min(1,t/.006)*Math.min(1,(.7-t)/.025);
 pcm[i]=(lp*pressure*.65+friction*rub*.8+mode*pressure*.16+lp*settle*.18)*fade;
 }pcm[0]=0;pcm[pcm.length-1]=0;return pcm;
}

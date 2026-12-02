// inventory-item-transfer-out-astra62-r3 / effect.wgsl
struct View {
  size:vec2f, ageMs:f32, scale:f32,
  reduced:f32, activeFlag:f32, before:f32, after:f32,
  selfVisible:f32, pad0:f32, pad1:f32, pad2:f32,
}
@group(0) @binding(0) var<uniform> view:View;

@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
  let tri=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
  return vec4f(tri[i],0,1);
}

const EDGE:f32=39.0;
const H=vec2f(8.3,8.5);
const RAD:f32=2.1;
const BG=vec3f(0.018,0.021,0.038);

fn finiteF(n:f32)->bool {
  return (bitcast<u32>(n) & 0x7f800000u) != 0x7f800000u;
}
fn unitValue(n:f32)->bool {
  return finiteF(n) && n>=0.0 && n<=1.0;
}
fn legalCount(n:f32)->bool {
  return finiteF(n) && n>=0.0 && n<=3.0 && floor(n)==n;
}
fn srgb(c:vec3f)->vec3f {
  let x=clamp(c,vec3f(0),vec3f(1));
  return select(12.92*x,1.055*pow(x,vec3f(1.0/2.4))-vec3f(0.055),x>vec3f(0.0031308));
}
fn cover(d:f32,aa:f32)->f32 { return 1.0-smoothstep(-aa,aa,d); }
fn boxD(p:vec2f,h:vec2f,r:f32)->f32 {
  let q=abs(p)-h+vec2f(r);
  return length(max(q,vec2f(0)))+min(max(q.x,q.y),0.0)-r;
}
fn segmentD(p:vec2f,a:vec2f,b:vec2f)->f32 {
  let e=b-a;
  return length(p-a-e*clamp(dot(p-a,e)/dot(e,e),0.0,1.0));
}

// Join the approach to a constant-speed crossing of the whole paper width.
fn parcelX(home:f32,ms:f32)->f32 {
  let first=EDGE-H.x;
  let lastX=EDGE+H.x;
  let speed=2.0*H.x/(450.0-366.0);
  if (ms<366.0) {
    let span=366.0-115.0;
    let u=clamp((ms-115.0)/span,0.0,1.0);
    return mix(home,first,u*u*(3.0-2.0*u))+span*speed*u*u*(u-1.0);
  }
  if (ms<450.0) { return first+speed*(ms-366.0); }
  // The remaining route to x=52 is entirely behind the local mask.
  let tail=52.0-lastX;
  let t=clamp((ms-450.0)*speed/(2.0*tail),0.0,1.0);
  return lastX+tail*t*(2.0-t);
}
fn parcelY(home:f32,x:f32,lift:f32)->f32 {
  let t=clamp((x-home)/(52.0-home),0.0,1.0);
  return 4.0-lift*sin(3.14159265*t);
}

// Offset from the nearest point of the exposed rounded paper, not its hidden centre.
fn visibleOffset(q:vec2f,cut:f32)->vec2f {
  let core=clamp(q,-H+vec2f(RAD),H-vec2f(RAD));
  let v=q-core;
  let foot=core+v*min(1.0,RAD/max(length(v),0.0001));
  if (foot.x<=cut) { return q-foot; }
  let side=clamp(abs(cut)-(H.x-RAD),0.0,RAD);
  let chord=H.y-RAD+sqrt(max(0.0,RAD*RAD-side*side));
  return q-vec2f(cut,clamp(q.y,-chord,chord));
}
fn floorSkirt(q:vec2f,cut:f32)->f32 {
  let lower=smoothstep(-6.0,7.0,q.y);
  let reach=mix(vec2f(6.2,5.8),vec2f(8.2,9.4),lower);
  let d=length(visibleOffset(q,cut)/reach);
  return (1.0-smoothstep(0.0,1.0,d))*mix(0.64,1.0,lower);
}
fn patchWeight(z:vec2f)->f32 {
  let t=max(0.0,1.0-dot(z,z));
  return t*t;
}
fn parcelMaterial(q:vec2f,aa:f32,drive:f32)->vec3f {
  let down=smoothstep(-7.8,8.0,q.y);
  let front=smoothstep(-6.0,6.5,q.x);
  let lit=drive*(0.48+0.34*front+0.18*down);
  let paper=mix(vec3f(0.700,0.605,0.805),vec3f(0.465,0.385,0.590),down)
            +lit*vec3f(0.201,0.160,0.186);
  let across=abs(q.x+1.0);
  let band=mix(vec3f(0.343,0.215,0.446),vec3f(0.252,0.146,0.355),smoothstep(0.3,1.8,across))
           +lit*vec3f(0.141,0.094,0.160);
  let sheet=mix(paper,band,cover(across-1.8,aa));
  let label=cover(boxD(q-vec2f(2.8,-3.5),vec2f(2.7,1.8),0.6),aa);
  return mix(sheet,vec3f(0.906,0.677,0.385)+lit*vec3f(0.071,0.120,0.112),label);
}

fn scene(pixel:vec2f)->vec3f {
  if (!unitValue(view.selfVisible) || view.selfVisible<0.5) { return BG; }
  if (!finiteF(view.size.x) || !finiteF(view.size.y) || any(view.size<=vec2f(0)) ||
      !finiteF(view.scale) || view.scale<0.000001) { return BG; }
  if (!legalCount(view.before) || !legalCount(view.after) || view.after>view.before ||
      !unitValue(view.activeFlag) || !unitValue(view.reduced) || !finiteF(view.ageMs)) { return BG; }
  let p=(pixel-view.size*0.5)/view.scale;
  let aa=0.65/view.scale;
  let outer=cover(boxD(p-vec2f(-3,3),vec2f(56,21),5.0),aa);
  let well=cover(boxD(p-vec2f(-3,2),vec2f(54.4,18.8),3.8),aa);
  let rim=mix(vec3f(0.275,0.261,0.370),vec3f(0.186,0.174,0.260),smoothstep(-13.0,21.0,p.y));
  var col=mix(mix(BG,rim,outer),vec3f(0.053,0.052,0.084),well);
  let sender=1.0-smoothstep(EDGE-aa,EDGE,p.x);
  let count=i32(view.before);
  let kept=i32(view.after);
  let live=view.activeFlag>0.5 && view.ageMs>=0.0 && view.ageMs<1310.0;
  let slots=select(kept,count,live);
  let lift=mix(4.5,0.4,view.reduced);
  var centers:array<vec2f,3>;
  var exposed:array<f32,3>;
  var surfaceDrive:array<f32,3>;
  var ride=0.0;
  var sill=0.0;
  var wallDrive=0.0;
  var arrowDrive=0.0;

  for (var i=0;i<slots;i++) {
    let home=-41.0+23.0*f32(i);
    centers[i]=vec2f(home,4.0);
    exposed[i]=2.0*H.x;
    if (!live || i<kept) { continue; }
    let ms=view.ageMs-260.0*f32(count-1-i);
    if (ms<=115.0) { continue; }
    let x=parcelX(home,ms);
    centers[i]=vec2f(x,parcelY(home,x,lift));
    let width=clamp((EDGE+H.x)-x,0.0,2.0*H.x);
    exposed[i]=width;
    let hiddenPart=1.0-width/(2.0*H.x);
    let engage=smoothstep(0.0,1.0,hiddenPart);
    if (width>0.0) {
      let power=smoothstep(115.0,173.0,ms);
      surfaceDrive[i]=power;
      ride=max(ride,power*(1.0-engage)*floorSkirt(p-centers[i],EDGE-x));
    }
    if (hiddenPart>0.0 && ms<634.0) {
      let release=1.0-smoothstep(450.0,634.0,ms);
      let take=engage*release*release;
      let y=parcelY(home,min(x,EDGE+H.x),lift);
      sill=max(sill,take*patchWeight((p-vec2f(EDGE,y+2.4))/vec2f(13.6,12.4)));
      wallDrive=max(wallDrive,take*(1.0-smoothstep(3.4,14.0,abs(p.y-y))));
      arrowDrive=max(arrowDrive,smoothstep(0.18,1.0,hiddenPart)*release*release);
    }
  }
  // Both floor terms are under every parcel and terminate on the sender face.
  col+=well*sender*(ride*vec3f(0.191,0.144,0.224)+sill*vec3f(0.302,0.174,0.098));
  for (var i=0;i<slots;i++) {
    if (exposed[i]<=0.0) { continue; }
    let q=p-centers[i];
    let body=cover(boxD(q,H,RAD),aa)*sender;
    let ink=min(body,exposed[i]/(2.0*aa));
    col=mix(col,parcelMaterial(q,aa,surfaceDrive[i]),ink);
  }
  let wall=cover(boxD(p-vec2f(41,2),vec2f(2.1,17.1),1.1),aa);
  let face=1.0-smoothstep(39.4,42.7,p.x);
  let wallMat=mix(vec3f(0.241,0.211,0.326),vec3f(0.343,0.301,0.424),face);
  col=mix(col,wallMat+wallDrive*mix(0.65,1.0,face)*vec3f(0.454,0.298,0.167),wall);
  let arrow=min(segmentD(p,vec2f(45,-2),vec2f(49,2)),segmentD(p,vec2f(49,2),vec2f(45,6)));
  let arrowMat=mix(vec3f(0.674,0.519,0.363),vec3f(0.980,0.832,0.584),arrowDrive);
  return mix(col,arrowMat,cover(arrow-1.02,aa));
}
@fragment fn fs(@builtin(position) screen:vec4f)->@location(0) vec4f {
  return vec4f(srgb(scene(screen.xy)),1.0);
}

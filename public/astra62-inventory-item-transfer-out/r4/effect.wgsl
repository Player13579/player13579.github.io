// inventory-item-transfer-out-astra62-r4 / effect.wgsl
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

const BG=vec3f(0.018,0.021,0.038);
const BED=vec3f(0.053,0.052,0.084);
const H=vec2f(8.3,8.5);
const R:f32=2.1;
const EDGE:f32=39.0;
const W:f32=2.0*H.x;

fn finiteF(v:f32)->bool {
  return (bitcast<u32>(v) & 0x7f800000u)!=0x7f800000u;
}
fn flagOK(v:f32)->bool { return v==0.0 || v==1.0; }
fn countOK(v:f32)->bool { return finiteF(v) && v>=0.0 && v<=3.0 && floor(v)==v; }
fn srgb(v:vec3f)->vec3f {
  let x=clamp(v,vec3f(0),vec3f(1));
  return select(12.92*x,1.055*pow(x,vec3f(1.0/2.4))-vec3f(0.055),x>vec3f(0.0031308));
}
fn boxD(p:vec2f,h:vec2f,r:f32)->f32 {
  let q=abs(p)-h+vec2f(r);
  return length(max(q,vec2f(0)))+min(max(q.x,q.y),0.0)-r;
}
fn cover(d:f32,aa:f32)->f32 { return 1.0-smoothstep(-aa,aa,d); }
fn segD(p:vec2f,a:vec2f,b:vec2f)->f32 {
  let e=b-a;
  return length(p-a-e*clamp(dot(p-a,e)/dot(e,e),0.0,1.0));
}
fn kernel(z:vec2f)->f32 {
  let k=max(0.0,1.0-dot(z,z));
  return k*k;
}

fn parcelX(home:f32,ms:f32)->f32 {
  let a=EDGE-H.x;
  let b=EDGE+H.x;
  let speed=W/84.0;
  if (ms<366.0) {
    let u=clamp((ms-115.0)/251.0,0.0,1.0);
    return mix(home,a,u*u*(3.0-2.0*u))+251.0*speed*u*u*(u-1.0);
  }
  if (ms<450.0) { return a+(ms-366.0)*speed; }
  let tail=52.0-b;
  let t=clamp((ms-450.0)*speed/(2.0*tail),0.0,1.0);
  return b+tail*t*(2.0-t);
}
fn parcelY(home:f32,x:f32,lift:f32)->f32 {
  return 4.0-lift*sin(3.14159265*clamp((x-home)/(52.0-home),0.0,1.0));
}
fn lowerEdge(s:f32)->f32 {
  let k=clamp(abs(s)-(H.x-R),0.0,R);
  return H.y-R+sqrt(max(0.0,R*R-k*k));
}

// Integrate only the exposed lower hem. x: diffuse return on the bed;
// y: local occlusion between that return and the paper. No history buffer.
fn bedPair(q:vec2f,w:f32,h:f32)->vec2f {
  var flux=0.0;
  var shade=0.0;
  for (var j=0;j<6;j++) {
    let s=-H.x+w*(f32(j)+0.5)/6.0;
    let d=q-vec2f(s,lowerEdge(s));
    let bend=sign(s)*clamp((abs(s)-(H.x-R))/R,0.0,1.0);
    let offset=vec2f(0.65+1.65*bend,1.95+0.73*h);
    let spread=vec2f(5.7+0.50*h,4.4+0.39*h);
    let band=1.0-smoothstep(1.0,2.5,abs(s+1.0));
    let diffuse=mix(0.65,1.0,smoothstep(-6.5,5.2,s))*(1.0-0.33*band);
    flux+=diffuse*kernel((d-offset)/spread)*smoothstep(-1.5,0.7,d.y);
    let pen=(d-vec2f(-0.65-0.22*h,0.50+0.14*h))/vec2f(4.8+0.3*h,1.65+0.25*h);
    shade+=kernel(pen);
  }
  let measure=w/(6.0*W);
  return clamp(measure*vec2f(2.35*flux/(1.0+0.055*h),3.15*shade),vec2f(0),vec2f(1));
}

fn parcelMat(q:vec2f,aa:f32,power:f32)->vec3f {
  let down=smoothstep(-7.8,8.0,q.y);
  let turn=smoothstep(-4.8,5.9,dot(q,vec2f(0.58,0.80)));
  let lit=power*(0.19+0.81*turn);
  let paper=mix(vec3f(0.700,0.605,0.805),vec3f(0.465,0.385,0.590),down)
            +lit*vec3f(0.143,0.184,0.248);
  let across=abs(q.x+1.0);
  let band=mix(vec3f(0.343,0.215,0.446),vec3f(0.252,0.146,0.355),smoothstep(0.3,1.8,across))
           +lit*vec3f(0.079,0.069,0.145);
  let sheet=mix(paper,band,cover(across-1.8,aa));
  let tag=cover(boxD(q-vec2f(2.8,-3.5),vec2f(2.7,1.8),0.6),aa);
  return mix(sheet,vec3f(0.906,0.677,0.385)+lit*vec3f(0.038,0.061,0.054),tag);
}

fn scene(pixel:vec2f)->vec3f {
  if (view.selfVisible!=1.0) { return BG; }
  if (!finiteF(view.size.x) || !finiteF(view.size.y) || any(view.size<=vec2f(0)) ||
      !finiteF(view.scale) || view.scale<0.000001 || !finiteF(view.ageMs) || view.ageMs<0.0 ||
      !countOK(view.before) || !countOK(view.after) || view.after>view.before ||
      !flagOK(view.activeFlag) || !flagOK(view.reduced)) { return BG; }
  let live=view.activeFlag==1.0 && view.ageMs<1310.0;
  if (live && view.before==view.after) { return BG; }
  let p=(pixel-view.size*0.5)/view.scale;
  let aa=max(0.0001,0.65/view.scale);
  if (any(abs(p)>vec2f(61.0+aa,26.0+aa))) { return BG; }
  let outer=cover(boxD(p-vec2f(-3,3),vec2f(56,21),5.0),aa);
  let well=cover(boxD(p-vec2f(-3,2),vec2f(54.4,18.8),3.8),aa);
  let rim=mix(vec3f(0.275,0.261,0.370),vec3f(0.186,0.174,0.260),smoothstep(-13.0,21.0,p.y));
  let sender=smoothstep(0.0,1.0,(EDGE-p.x)/aa);
  let n=i32(view.before);
  let kept=i32(view.after);
  let slots=select(kept,n,live);
  let lift=mix(4.5,0.4,view.reduced);
  var pos:array<vec2f,3>;
  var widths:array<f32,3>;
  var drive:array<f32,3>;
  var bed=vec2f(0);
  var sill=0.0;
  var cheek=0.0;
  var mark=0.0;
  for (var i=0;i<slots;i++) {
    let home=-41.0+23.0*f32(i);
    pos[i]=vec2f(home,4);
    widths[i]=W;
    if (!live || i<kept) { continue; }
    let ms=view.ageMs-f32(n-1-i)*260.0;
    if (ms<=115.0) { continue; }
    let x=parcelX(home,ms);
    let y=parcelY(home,x,lift);
    pos[i]=vec2f(x,y);
    let w=select(clamp((EDGE+H.x)-x,0.0,W),0.0,ms>=450.0);
    widths[i]=w;
    if (w>0.0) {
      drive[i]=smoothstep(115.0,177.0,ms);
      bed=max(bed,drive[i]*bedPair(p-pos[i],w,max(0.0,4.0-y)));
    }
    if (ms>366.0 && ms<618.0) {
      let lost=1.0-w/W;
      let take=smoothstep(0.0,1.0,lost)*(1.0-smoothstep(450.0,618.0,ms));
      // After contact the receiver of the *display light* is stationary:
      // the same sender-side bevel and sill, not a parcel beyond the wall.
      let stopX=min(x,EDGE+H.x);
      let cy=parcelY(home,stopX,lift);
      let chord=lowerEdge(EDGE-stopX);
      let left=max(0.0,EDGE-p.x);
      let taper=1.0-smoothstep(0.0,11.0,left);
      let sillY=cy+chord+0.85+0.16*left;
      let section=1.0-smoothstep(0.0,mix(1.7,4.6,taper),abs(p.y-sillY));
      sill=max(sill,take*taper*section);
      let across=clamp(p.x-EDGE,0.0,4.2);
      let nearFace=1.0-smoothstep(0.25,4.2,across);
      let wallY=cy+0.43*chord-0.74*across;
      let graze=1.0-smoothstep(1.6,10.5,abs(p.y-wallY));
      cheek=max(cheek,take*graze*mix(0.32,1.0,nearFace));
      let pickup=1.0-smoothstep(2.0,11.5,abs(p.y-(cy+0.30*chord)));
      mark=max(mark,take*(0.46+0.54*pickup));
    }
  }
  let bedLight=bed.x*vec3f(0.220,0.215,0.367)*(1.0-0.78*bed.y);
  let floorColor=BED+sender*(bedLight-BED*(0.47*bed.y)+sill*vec3f(0.363,0.158,0.052));
  var col=mix(mix(BG,rim,outer),floorColor,well);
  for (var i=0;i<slots;i++) {
    if (widths[i]<=0.0) { continue; }
    let q=p-pos[i];
    let body=cover(boxD(q,H,R),aa)*sender;
    let ink=min(body,widths[i]/(2.0*aa));
    col=mix(col,parcelMat(q,aa,drive[i]),ink);
  }
  let wall=cover(boxD(p-vec2f(41,2),vec2f(2.1,17.1),1.1),aa);
  let face=1.0-smoothstep(39.4,42.7,p.x);
  let wallMat=mix(vec3f(0.241,0.211,0.326),vec3f(0.343,0.301,0.424),face);
  col=mix(col,wallMat+cheek*vec3f(0.481,0.238,0.080),wall);
  let arrow=min(segD(p,vec2f(45,-2),vec2f(49,2)),segD(p,vec2f(49,2),vec2f(45,6)));
  let arrowMat=mix(vec3f(0.674,0.519,0.363),vec3f(0.956,0.765,0.463),mark);
  return mix(col,arrowMat,cover(arrow-1.02,aa));
}

@fragment fn fs(@builtin(position) screen:vec4f)->@location(0) vec4f {
  return vec4f(srgb(scene(screen.xy)),1.0);
}

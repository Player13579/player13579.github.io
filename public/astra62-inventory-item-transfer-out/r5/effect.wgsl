// inventory-item-transfer-out-astra62-r5 / effect.wgsl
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
const W:f32=2.0*H.x;
const EDGE:f32=39.0;

fn finiteF(v:f32)->bool { return (bitcast<u32>(v)&0x7f800000u)!=0x7f800000u; }
fn bitOK(v:f32)->bool { return finiteF(v) && (v==0.0 || v==1.0); }
fn countOK(v:f32)->bool { return finiteF(v) && v>=0.0 && v<=3.0 && floor(v)==v; }
fn srgb(c:vec3f)->vec3f {
  let x=clamp(c,vec3f(0),vec3f(1));
  return select(12.92*x,1.055*pow(x,vec3f(1.0/2.4))-vec3f(0.055),x>vec3f(0.0031308));
}
fn boxD(q:vec2f,h:vec2f,r:f32)->f32 {
  let d=abs(q)-h+vec2f(r);
  return length(max(d,vec2f(0)))+min(max(d.x,d.y),0.0)-r;
}
fn cov(d:f32,aa:f32)->f32 { return 1.0-smoothstep(-aa,aa,d); }
fn segD(p:vec2f,a:vec2f,b:vec2f)->f32 {
  let e=b-a;
  return length(p-a-e*clamp(dot(p-a,e)/dot(e,e),0.0,1.0));
}
// The two uses of the same rounded profile: hem ordinate and row half-width.
fn chord(s:f32,along:f32,across:f32)->f32 {
  let k=clamp(abs(s)-(along-R),0.0,R);
  return across-R+sqrt(max(0.0,R*R-k*k));
}
fn parcelX(home:f32,ms:f32)->f32 {
  let a=EDGE-H.x;
  let speed=W/84.0;
  if (ms>=450.0) { return EDGE+H.x; }
  if (ms>=366.0) { return a+(ms-366.0)*speed; }
  let u=clamp((ms-115.0)/251.0,0.0,1.0);
  return mix(home,a,u*u*(3.0-2.0*u))+251.0*speed*u*u*(u-1.0);
}

// Integral of the unit tent. Differencing its primitive weights an interval
// by visible length, including when the last sliver is narrower than a pixel.
fn tentInt(t:f32)->f32 {
  let z=clamp(t,-1.0,1.0);
  return 0.5+z*(1.0-0.5*abs(z));
}
fn strip(lo:f32,hi:f32,s:f32,r:f32)->f32 {
  if (hi<=lo) { return 0.0; }
  return max(0.0,tentInt((hi-s)/r)-tentInt((lo-s)/r));
}
// x: paper return on the matte bed; y: contact shadow. q is relative to
// this parcel, hi is the last EXPOSED abscissa, not its unclipped right edge.
fn floorPair(q:vec2f,hi:f32,h:f32)->vec2f {
  let lo=-H.x;
  let sy=q.x+0.45+0.16*h;
  let shadowHem=chord(clamp(sy,lo,hi),H.x,H.y);
  let syDist=abs(q.y-shadowHem-(0.40+0.18*h));
  let shadow=strip(lo,hi,sy,3.2+0.44*h)*(1.0-smoothstep(0.3,2.2+0.30*h,syDist));

  let depth=clamp(q.y-H.y,0.0,11.0);
  let s=q.x-(0.85+0.22*h+0.32*depth);
  let dy=q.y-chord(clamp(s,lo,hi),H.x,H.y);
  let spread=4.4+0.32*h+0.30*depth;
  let cloth=strip(-2.8,min(hi,0.8),s,spread);
  let rearPaper=strip(lo,min(hi,-2.8),s,spread);
  let forePaper=strip(0.8,hi,s,spread);
  let crossY=smoothstep(-0.8,1.15+0.25*h,dy)*(1.0-smoothstep(2.8+0.55*h,9.8+0.80*h,dy));
  return vec2f((0.78*rearPaper+0.44*cloth+forePaper)*crossY/(1.0+0.038*h),shadow);
}

// One-sided near field on the existing narrow exit face. Integrate a
// falling linear weight from the visible end of the row back into the paper.
fn wallPickup(p:vec2f,c:vec2f)->f32 {
  let row=p.y-c.y;
  let side=chord(row,H.y,H.x);
  let lip=EDGE-c.x;
  let hi=min(side,lip);
  if (hi<=-side) { return 0.0; }
  let t1=clamp(1.0-(lip-hi)/16.5,0.0,1.0);
  let t0=clamp(1.0-(lip+side)/16.5,0.0,1.0);
  let skirt=1.0-smoothstep(0.0,5.5,max(0.0,abs(row)-H.y));
  return (t1*t1-t0*t0)*skirt*mix(0.61,1.0,smoothstep(-7.0,5.0,row));
}

fn parcelMat(q:vec2f,aa:f32,power:f32)->vec3f {
  let down=smoothstep(-7.8,8.0,q.y);
  let crease=smoothstep(-2.6,3.1,q.y+0.55*q.x);
  let lit=power*(0.37+0.63*crease);
  let paper=mix(vec3f(0.700,0.605,0.805),vec3f(0.465,0.385,0.590),down)+lit*vec3f(0.207,0.229,0.298);
  let b=abs(q.x+1.0);
  let ribbon=mix(vec3f(0.343,0.215,0.446),vec3f(0.252,0.146,0.355),smoothstep(0.3,1.8,b))+lit*vec3f(0.073,0.065,0.128);
  let bound=mix(paper,ribbon,cov(b-1.8,aa));
  let tag=cov(boxD(q-vec2f(2.8,-3.5),vec2f(2.7,1.8),0.6),aa);
  return mix(bound,vec3f(0.906,0.677,0.385)+lit*vec3f(0.039,0.054,0.048),tag);
}

fn scene(pixel:vec2f)->vec3f {
  if (!finiteF(view.selfVisible) || view.selfVisible!=1.0) { return BG; }
  if (!finiteF(view.size.x) || !finiteF(view.size.y) || any(view.size<vec2f(1.0)) ||
      any(view.size>vec2f(16777216.0)) || !finiteF(view.scale) || view.scale<0.1 || view.scale>16777216.0 ||
      !finiteF(view.ageMs) || view.ageMs<0.0 || !countOK(view.before) || !countOK(view.after) ||
      view.after>view.before || !bitOK(view.activeFlag) || !bitOK(view.reduced)) { return BG; }
  let live=view.activeFlag==1.0 && view.ageMs<1310.0;
  if (live && view.before==view.after) { return BG; }
  let p=(pixel-view.size*0.5)/view.scale;
  let aa=0.65/view.scale;
  if (any(abs(p)>vec2f(61.0+aa,26.0+aa))) { return BG; }
  let outer=cov(boxD(p-vec2f(-3,3),vec2f(56,21),5.0),aa);
  let well=cov(boxD(p-vec2f(-3,2),vec2f(54.4,18.8),3.8),aa);
  let rim=mix(vec3f(0.275,0.261,0.370),vec3f(0.186,0.174,0.260),smoothstep(-13.0,21.0,p.y));
  let sender=smoothstep(0.0,1.0,(EDGE-p.x)/aa);
  let n=i32(view.before);
  let kept=i32(view.after);
  let slots=select(kept,n,live);
  let lift=mix(4.5,0.4,view.reduced);
  var centers:array<vec2f,3>;
  var widths:array<f32,3>;
  var paperDrive:array<f32,3>;
  var bedPair=vec2f(0);
  var faceCool=0.0;
  var faceWarm=0.0;
  var apron=0.0;
  var mark=0.0;
  for (var i=0;i<slots;i++) {
    let home=-41.0+23.0*f32(i);
    centers[i]=vec2f(home,4.0);
    widths[i]=W;
    paperDrive[i]=0.0;
    if (!live || i<kept) { continue; }
    let ms=view.ageMs-260.0*f32(n-1-i);
    if (ms<=115.0) { continue; }
    if (ms>=618.0) { widths[i]=0.0; continue; }
    let x=parcelX(home,ms);
    let h=lift*sin(3.14159265*clamp((x-home)/(52.0-home),0.0,1.0));
    let c=vec2f(x,4.0-h);
    centers[i]=c;
    let w=select(clamp(EDGE+H.x-x,0.0,W),0.0,ms>=450.0);
    widths[i]=w;
    if (w>0.0) {
      let drive=smoothstep(115.0,175.0,ms);
      let gap=max(0.0,EDGE-(x+H.x));
      let nearWall=1.0-smoothstep(0.0,16.5,gap);
      paperDrive[i]=drive*(1.0-0.12*nearWall);
      let pair=floorPair(p-c,-H.x+w,h);
      bedPair=max(bedPair,drive*pair*vec2f(1.0-0.42*nearWall,1.0));
      faceCool=max(faceCool,drive*wallPickup(p,c));
    }
    if (ms>366.0) {
      let take=smoothstep(0.0,1.0,1.0-w/W)*(1.0-smoothstep(450.0,618.0,ms));
      // At and after 450 ms c is pinned. The two warm shapes meet at
      // this last contact level; neither looks up a point behind the wall.
      let jointY=c.y+chord(EDGE-x,H.x,H.y);
      let left=max(0.0,EDGE-p.x);
      let reach=1.0-smoothstep(0.0,20.0,left);
      let axisY=jointY+0.9+0.19*left;
      let plume=1.0-smoothstep(0.7,mix(2.5,7.6,reach),abs(p.y-axisY));
      apron=max(apron,take*reach*plume);
      let across=clamp(p.x-EDGE,0.0,4.2);
      let ordinate=p.y+0.70*across-jointY;
      let outside=max(0.0,max(-12.0-ordinate,ordinate-1.0));
      faceWarm=max(faceWarm,take*(1.0-smoothstep(0.4,9.0,outside)));
      mark=max(mark,take*(0.58+0.42*(1.0-smoothstep(2.0,12.0,abs(p.y-c.y)))));
    }
  }

  let shadow=bedPair.y;
  let floorMat=BED*(1.0-0.49*shadow)+vec3f(0.282,0.255,0.435)*bedPair.x*(1.0-0.76*shadow);
  let floorWarm=mix(floorMat,vec3f(0.589,0.319,0.168)*(1.0-0.30*shadow),apron);
  var col=mix(mix(BG,rim,outer),mix(BED,floorWarm,sender),well);
  for (var i=0;i<slots;i++) {
    if (widths[i]<=0.0) { continue; }
    let q=p-centers[i];
    let ink=min(cov(boxD(q,H,R),aa)*sender,widths[i]/(2.0*aa));
    col=mix(col,parcelMat(q,aa,paperDrive[i]),ink);
  }
  let wall=cov(boxD(p-vec2f(41,2),vec2f(2.1,17.1),1.1),aa);
  let bevel=1.0-smoothstep(39.4,42.7,p.x);
  let stone=mix(vec3f(0.241,0.211,0.326),vec3f(0.343,0.301,0.424),bevel);
  let picked=stone+vec3f(0.169,0.181,0.286)*faceCool*(0.45+0.55*bevel);
  let cheek=mix(picked,vec3f(0.924,0.584,0.311),faceWarm*(0.56+0.44*bevel));
  col=mix(col,cheek,wall);
  let arrow=min(segD(p,vec2f(45,-2),vec2f(49,2)),segD(p,vec2f(49,2),vec2f(45,6)));
  let arrowMat=mix(vec3f(0.674,0.519,0.363),vec3f(0.956,0.765,0.463),mark);
  return mix(col,arrowMat,cov(arrow-1.02,aa));
}

@fragment fn fs(@builtin(position) screen:vec4f)->@location(0) vec4f {
  return vec4f(srgb(scene(screen.xy)),1.0);
}

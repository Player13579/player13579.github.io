// emergency-meeting-convened-astra62-r4 / effect.wgsl
struct View {
  size: vec2f,
  ageMs: f32,
  scale: f32,
  reduced: f32,
  activeFlag: f32,
  pad: vec2f,
}
@group(0) @binding(0) var<uniform> view: View;

@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  var p = vec2f(-1.0,-1.0);
  if (i == 1u) { p.x = 3.0; }
  if (i == 2u) { p.y = 3.0; }
  return vec4f(p,0.0,1.0);
}

const FOND = vec3f(0.012,0.023,0.037);
const HIT = vec2f(-31.5,55.5);
const BALL_R = 6.8;
const THROW_X = 31.5 - BALL_R;
const ARM = (THROW_X*THROW_X + 8.5*8.5)/17.0;
const HINGE = vec2f(0.0,64.0-ARM);
const ROLL_C = vec2f(0.0,55.25);
const ROLL_R = vec2f(32.85,5.68);
const HONEY = vec3f(0.95,0.64,0.245);

fn cover(d: f32, aa: f32) -> f32 {
  return 1.0-smoothstep(-aa,aa,d);
}
fn roundBox(p: vec2f, extent: vec2f, r: f32) -> f32 {
  let v = abs(p)-extent+vec2f(r);
  return length(max(v,vec2f(0)))+min(max(v.x,v.y),0.0)-r;
}
fn ellipse(p: vec2f, r: vec2f) -> f32 {
  let k = length(p/r);
  if (k < 0.0001) { return -min(r.x,r.y); }
  return k*(k-1.0)/max(length(p/(r*r)),0.0001);
}
fn segmentDist(p: vec2f, a: vec2f, b: vec2f) -> f32 {
  let v = b-a;
  let k = clamp(dot(p-a,v)/max(dot(v,v),0.0001),0.0,1.0);
  return length(p-a-k*v);
}
fn turn(p: vec2f, a: f32) -> vec2f {
  let c = cos(a);
  let s = sin(a);
  return vec2f(c*p.x-s*p.y,s*p.x+c*p.y);
}
fn srgb(rgb: vec3f) -> vec3f {
  let c = clamp(rgb,vec3f(0),vec3f(1));
  return select(12.92*c,1.055*pow(c,vec3f(1.0/2.4))-vec3f(0.055),c>vec3f(0.0031308));
}

fn ballCentre(t: f32, s: f32) -> vec2f {
  // Hermite approach joins a short, nonzero-speed last reach at 157 ms.
  let k = clamp((t-20.0)/137.0,0.0,1.0);
  let early = 0.88*k*k*(3.0-2.0*k)+(0.12*137.0/38.0)*k*k*(k-1.0);
  var fraction = select(early,0.88+0.12*clamp((t-157.0)/38.0,0.0,1.0),t>=157.0);
  if (t == 195.0) { return HIT+vec2f(BALL_R,0.0); }
  if (t > 195.0) {
    fraction = exp(-3.0*s)*cos(16.0*s)*(1.0-smoothstep(0.184,0.290,s));
  }
  let x = THROW_X*fraction;
  let dy = x*x/(ARM+sqrt(max(0.0,ARM*ARM-x*x)));
  return vec2f(-x,64.0-dy);
}

struct Plate {
  sd: f32,
  skin: f32,
  mouth: f32,
  rod: f32,
  bob: f32,
  radius: f32,
  brass: vec3f,
}
fn plateAt(q: vec2f, aa: f32, swing: f32, ball: vec2f) -> Plate {
  let dome = ellipse(q-vec2f(0,33),vec2f(25,25));
  let flare = clamp((q.y-33.0)/22.0,0.0,1.0);
  let radius = 25.0+9.0*flare*flare;
  let skirt = max(q.y-55.0,abs(q.x)-radius);
  let lip = ellipse(q-vec2f(0,55),vec2f(34.2,6.3));
  let sd = min(select(dome,skirt,q.y>=33.0),lip);
  let skin = cover(sd,aa);
  let mouth = cover(ellipse(q-vec2f(0,55.5),vec2f(31.5,4.9)),aa);
  // The arm can be seen through the mouth or below the silhouette, not through metal.
  let reveal = 1.0-skin*(1.0-mouth);
  let rod = cover(segmentDist(q,HINGE,ball)-1.6,aa)*reveal;
  let bob = cover(length(q-ball)-BALL_R,aa)*reveal;
  let nx = q.x/radius;
  let slope = nx+0.34+0.9*swing;
  let broad = exp(-slope*slope/0.26);
  let edge = clamp(abs(nx),0.0,1.0);
  let upper = 0.77+0.23*(1.0-smoothstep(13.0,56.0,q.y));
  let brass = mix(vec3f(0.18,0.091,0.038),vec3f(0.72,0.43,0.17),broad)*upper*(1.0-0.32*edge*edge);
  return Plate(sd,skin,mouth,rod,bob,radius,brass);
}

// A stationary witness at the strike and a short run along the front roll.
// Both are metal contributions; occlusion is applied when compositing.
fn rimDrive(q: vec2f, s: f32) -> f32 {
  let v = q-HIT;
  let path = length(v*vec2f(1.0,1.32));
  let stamp = (1.0-smoothstep(1.2,6.2,path))*(1.0-smoothstep(0.054,0.136,s));
  let a = s-0.0027*path;
  let strip = 1.0-smoothstep(0.52,1.90,abs(ellipse(q-ROLL_C,ROLL_R)));
  let arc = strip*smoothstep(53.0,55.5,q.y)*(1.0-smoothstep(8.0,40.0,path));
  let run = smoothstep(0.0,0.023,a)*(1.0-smoothstep(0.048,0.150,a));
  return max(stamp,0.87*arc*run);
}

// A single broad loading and unloading of each patch, not a repeating wave.
fn skirtShoulder(q: vec2f, radius: f32, s: f32) -> vec3f {
  let cap = clamp((33.0-q.y)/25.0,0.0,1.0);
  let parallel = sqrt(max(0.0,1.0-cap*cap));
  let section = select(radius,max(0.001,25.0*parallel),q.y<33.0);
  let nx = clamp(q.x/section,-1.0,1.0);
  let nz = sqrt(max(0.0,1.0-nx*nx));
  let u = 0.5+asin(nx)/3.14159265;
  let h = clamp((54.0-q.y)/46.0,0.0,1.0);
  let arrival = 0.048+0.120*u*(1.0-0.36*h)+h*(0.118+0.096*h);
  let a = s-arrival;
  if (a <= 0.0) { return vec3f(0); }
  let rise = 0.096+0.020*h;
  let load = smoothstep(0.0,rise,a)*exp(-4.7*max(0.0,a-rise));
  let slope = (18.0/22.0)*clamp((q.y-33.0)/22.0,0.0,1.0);
  let n = select(normalize(vec3f(nx,-slope,nz)),vec3f(nx*parallel,-cap,nz*parallel),q.y<33.0);
  let halfDir = normalize(vec3f(0.30,-0.38-0.43*h,0.89));
  let rolloff = pow(clamp(dot(n,halfDir),0.0,1.0),3.0);
  let shape = (0.28+0.23*n.z+0.35*rolloff)*(1.0-0.13*u);
  let field = shape*load*(1.0-smoothstep(49.0,55.0,q.y))*(1.0-smoothstep(0.63,0.84,s));
  return vec3f(0.92,0.53,0.155)*field;
}

// One registered source sample on the roll. Approximate only the short
// directional spread of the rim increment, never sample the spill itself.
fn rollSpill(q: vec2f, aa: f32, swing: f32, ball: vec2f, s: f32) -> vec3f {
  let v = (q-ROLL_C)/ROLL_R;
  let ray = vec2f(v.x,max(0.0,v.y));
  let k = length(ray);
  if (k < 0.0001) { return vec3f(0); }
  let axis = ray/k;
  let src = ROLL_C+ROLL_R*axis;
  let n = normalize(axis/ROLL_R);
  let delta = q-src;
  let uv = vec2f(dot(delta,n)/8.0,dot(delta,vec2f(-n.y,n.x))/4.8);
  let w = max(0.0,1.0-dot(uv,uv));
  if (w <= 0.0) { return vec3f(0); }
  let g = plateAt(src,aa,swing,ball);
  let visible = g.skin*(1.0-g.mouth)*(1.0-g.rod)*(1.0-g.bob);
  let sourceRgb = visible*(vec3f(1)-g.brass)*HONEY*rimDrive(src,s);
  return 0.25*w*w*sourceRgb;
}

@fragment fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let sc = max(view.scale,0.0001);
  let aa = 0.65/sc;
  let p = (pos.xy-view.size*0.5)/sc+vec2f(0,32);
  if (abs(p.x)>84.0+2.0*aa || abs(p.y-32.0)>82.0+2.0*aa) {
    return vec4f(srgb(FOND),1.0);
  }
  let live = view.activeFlag>0.5 && view.ageMs>=0.0 && view.ageMs<1170.0;
  let t = select(0.0,view.ageMs,live && view.ageMs<1140.0);
  let s = max(0.0,(t-195.0)*0.001);
  let settle = 1.0-smoothstep(810.0,1140.0,t);
  let swing = 0.23*exp(-3.95*s)*sin(17.8*s)*settle*mix(1.0,0.27,clamp(view.reduced,0.0,1.0));
  let q = turn(p,-swing);
  let mount = cover(roundBox(p-vec2f(0,-3),vec2f(13,2.2),1.8),aa);
  let lug = cover(roundBox(q-vec2f(0,5),vec2f(3.5,6),2.4),aa);
  let ball = ballCentre(t,s);
  let g = plateAt(q,aa,swing,ball);
  var metal = g.brass;
  var spill = vec3f(0);
  if (live && t>=195.0 && s<0.84) {
    if (g.skin>0.0 && g.mouth<1.0) {
      let rim = HONEY*rimDrive(q,s);
      let sheet = skirtShoulder(q,g.radius,s);
      let lift = rim+(vec3f(1)-rim)*sheet;
      metal += (vec3f(1)-metal)*lift;
    }
    let clearBg = (1.0-mount)*(1.0-lug)*(1.0-g.skin)*(1.0-g.mouth)*(1.0-g.rod)*(1.0-g.bob);
    if (s<0.26 && clearBg>0.0 && g.sd<8.0+aa && q.x<17.0 && q.y>46.0 && q.y<70.0) {
      spill = clearBg*rollSpill(q,aa,swing,ball,s);
    }
  }
  var rgb = mix(FOND,vec3f(0.22,0.27,0.28),mount);
  rgb = mix(rgb,vec3f(0.27,0.20,0.11),lug);
  rgb = mix(rgb,metal,g.skin);
  rgb = mix(rgb,vec3f(0.12,0.063,0.030),g.mouth);
  rgb = mix(rgb,vec3f(0.26,0.19,0.11),g.rod);
  let v = q-ball+vec2f(2,2);
  let ballRgb = vec3f(0.93,0.68,0.36)*(0.28+0.45*exp(-dot(v,v)/21.0));
  rgb = mix(rgb,ballRgb,g.bob);
  return vec4f(srgb(rgb+spill),1.0);
}

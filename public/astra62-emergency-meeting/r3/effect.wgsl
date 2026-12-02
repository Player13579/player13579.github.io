// emergency-meeting-convened-astra62-r3 / effect.wgsl
struct View {
  size: vec2f, ageMs: f32, scale: f32,
  reduced: f32, activeFlag: f32, pad: vec2f,
}
@group(0) @binding(0) var<uniform> view: View;

@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  var v = vec2f(-1.0, -1.0);
  if (i == 1u) { v.x = 3.0; }
  if (i == 2u) { v.y = 3.0; }
  return vec4f(v, 0.0, 1.0);
}

const FOND = vec3f(0.012, 0.023, 0.037);
const HIT = vec2f(-31.5, 55.5);
const BOB_R = 6.8;
const THROW_X = 31.5 - BOB_R;
// A circular arc with rest centre (0,64) and rise 8.5 at full throw.
const ARM = (THROW_X * THROW_X + 8.5 * 8.5) / 17.0;
const HINGE = vec2f(0.0, 64.0 - ARM);

fn coverage(d: f32, aa: f32) -> f32 {
  return 1.0 - smoothstep(-aa, aa, d);
}
fn roundBox(p: vec2f, extent: vec2f, r: f32) -> f32 {
  let v = abs(p) - extent + vec2f(r);
  return length(max(v, vec2f(0))) + min(max(v.x, v.y), 0.0) - r;
}
fn ellipse(p: vec2f, r: vec2f) -> f32 {
  let k = length(p / r);
  if (k < 0.0001) { return -min(r.x, r.y); }
  return k * (k - 1.0) / max(length(p / (r*r)), 0.0001);
}
fn segmentDist(p: vec2f, a: vec2f, b: vec2f) -> f32 {
  let v = b-a;
  let k = clamp(dot(p-a, v) / max(dot(v,v), 0.0001), 0.0, 1.0);
  return length(p-a-k*v);
}
fn turn(p: vec2f, a: f32) -> vec2f {
  let c = cos(a);
  let s = sin(a);
  return vec2f(c*p.x - s*p.y, s*p.x + c*p.y);
}
fn srgb(rgb: vec3f) -> vec3f {
  let v = clamp(rgb, vec3f(0), vec3f(1));
  return select(12.92*v, 1.055*pow(v, vec3f(1.0/2.4))-vec3f(0.055), v > vec3f(0.0031308));
}
fn ballCentre(t: f32, secondsAfter: f32, settle: f32) -> vec2f {
  let k = clamp((t-20.0)/175.0, 0.0, 1.0);
  let approach = k*k*(2.0-k);
  let release = exp(-6.5*secondsAfter)*cos(17.0*secondsAfter);
  let dx = THROW_X * select(approach, release, t >= 195.0) * settle;
  let v = sqrt(max(0.0, ARM*ARM-dx*dx));
  let rise = dx*dx / (ARM+v);
  if (t == 195.0) { return HIT + vec2f(BOB_R, 0.0); }
  return vec2f(-dx, 64.0-rise);
}

struct Layers {
  shellDist: f32, skin: f32, mouth: f32, rod: f32, bob: f32,
  radius: f32, brass: vec3f, bobRgb: vec3f,
}
fn layersAt(q: vec2f, aa: f32, swing: f32, ball: vec2f) -> Layers {
  let dome = ellipse(q-vec2f(0,33), vec2f(25,25));
  let flare = clamp((q.y-33.0)/22.0, 0.0, 1.0);
  let radius = 25.0 + 9.0*flare*flare;
  let skirt = max(q.y-55.0, abs(q.x)-radius);
  let lip = ellipse(q-vec2f(0,55), vec2f(34.2,6.3));
  let sd = min(select(dome, skirt, q.y >= 33.0), lip);
  let mouth = coverage(ellipse(q-vec2f(0,55.5), vec2f(31.5,4.9)), aa);
  let opening = max(mouth, smoothstep(57.0, 62.0, q.y));
  let rod = coverage(segmentDist(q,HINGE,ball)-1.6,aa)*opening;
  let bob = coverage(length(q-ball)-BOB_R,aa)*opening;
  let glint = q-ball+vec2f(2,2);
  let bobRgb = vec3f(0.93,0.68,0.36)*(0.28+0.45*exp(-dot(glint,glint)/21.0));
  let nx = q.x/radius;
  let slope = nx+0.34+0.9*swing;
  let broad = exp(-slope*slope/0.26);
  let edge = clamp(abs(nx),0.0,1.0);
  let upper = 0.77+0.23*(1.0-smoothstep(13.0,56.0,q.y));
  let brass = mix(vec3f(0.18,0.091,0.038),vec3f(0.72,0.43,0.17),broad)*upper*(1.0-0.32*edge*edge);
  return Layers(sd, coverage(sd,aa), mouth, rod, bob, radius, brass, bobRgb);
}

// Linear-light increment, premultiplied by the same visibility as the neutral layers.
// s is seconds since contact. The caller excludes all pre-contact times.
fn visibleLight(q: vec2f, g: Layers, s: f32, swing: f32) -> vec3f {
  let face = g.skin*(1.0-g.mouth)*(1.0-g.rod)*(1.0-g.bob);
  if (face+g.bob <= 0.0) { return vec3f(0); }
  let d = q-HIT;
  let core = exp(-dot(d,d)/18.0)*exp(-12.5*s)*(1.0-smoothstep(0.10,0.19,s));
  let honey = vec3f(0.99,0.78,0.39)*core;
  let onBall = g.bob*(vec3f(1)-g.bobRgb)*honey*0.54;
  if (face <= 0.0) { return onBall; }

  // Unfold the visible half of the plate only. Surface longitude has two ends,
  // not a modulo seam. Its path contracts with the circumference at the crown.
  let cap = clamp((33.0-q.y)/25.0, 0.0, 1.0);
  let parallel = sqrt(max(0.0, 1.0-cap*cap));
  let latRadius = select(g.radius, max(1.0,25.0*parallel), q.y < 33.0);
  let lipBlend = smoothstep(47.0,55.5,q.y);
  let ax = clamp(q.x / mix(latRadius,31.5,lipBlend), -1.0,1.0);
  let u = 0.5+asin(ax)/3.14159265;
  let lipY = 55.5+4.9*sqrt(max(0.0,1.0-ax*ax));
  let h = clamp((lipY-q.y)/(lipY-8.0),0.0,1.0);
  let flight = 0.268*u*(1.0-0.72*h) + h*(0.155+0.140*h);
  let localAge = s-flight;
  let head = smoothstep(0.0,0.038+0.018*h,localAge)
           * (1.0-smoothstep(0.057,0.128+0.052*h+0.018*u,localAge));
  let wake = smoothstep(0.016,0.108,localAge)*exp(-4.1*max(0.0,localAge-0.084));

  // Stylized reflection on the flared / domed normals. The bright part of
  // the sheet first favours left-facing metal, then forward and upward metal.
  let nx = clamp(q.x/latRadius,-1.0,1.0);
  let nz = sqrt(max(0.0,1.0-nx*nx));
  let flareSlope = (18.0/22.0)*clamp((q.y-33.0)/22.0,0.0,1.0);
  let skirtN = normalize(vec3f(nx,-flareSlope,nz));
  let domeN = vec3f(nx*parallel,-cap,nz*parallel);
  let n = select(skirtN,domeN,q.y < 33.0);
  let across = smoothstep(0.025,0.300,s);
  let lift = smoothstep(0.155,0.394,s);
  let halfDir = normalize(vec3f(mix(-0.95,0.46,across)-0.65*swing,
                                mix(-0.21,-0.96,lift), mix(0.47,0.81,across)));
  let mirror = pow(clamp(dot(n,halfDir),0.0,1.0),5.0);
  let roll = smoothstep(50.0,55.3,q.y);
  let carry = (1.0-0.39*u)*(1.0-0.12*h);
  let lipReturn = roll*(1.0-0.82*u)*(1.0-smoothstep(0.30,0.44,s));
  let silk = carry*head*(0.28+0.54*mirror+0.13*lipReturn);
  let stored = carry*wake*(0.18+0.20*n.z+0.08*(-n.y))*(1.0-0.43*roll);
  let gold = vec3f(0.98,0.65,0.23)*silk;
  let amber = vec3f(0.90,0.47,0.12)*stored;
  let plates = vec3f(1)-(vec3f(1)-honey)*(vec3f(1)-gold)*(vec3f(1)-amber);
  return face*(vec3f(1)-g.brass)*plates + onBall;
}

fn binomial5(i: i32) -> f32 {
  if (i == 0) { return 6.0; }
  return select(1.0,4.0,abs(i)==1);
}
// Compact binomial spread of the registered direct increment, not of the
// neutral brass, and never of the spread itself. No history / texture pass.
fn exteriorSpread(q: vec2f, aa: f32, swing: f32, ball: vec2f, s: f32) -> vec3f {
  var sum = vec3f(0);
  for (var j: i32 = -2; j <= 2; j = j+1) {
    for (var i: i32 = -2; i <= 2; i = i+1) {
      let v = q + 1.85*vec2f(f32(i),f32(j));
      let g = layersAt(v,aa,swing,ball);
      sum += (binomial5(i)*binomial5(j))*visibleLight(v,g,s,swing);
    }
  }
  return (0.54/256.0)*sum;
}

@fragment fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let sc = max(view.scale,0.0001);
  let p = (pos.xy-view.size*0.5)/sc + vec2f(0,32);
  let aa = 0.65/sc;
  if (abs(p.x)>84.0+2.0*aa || abs(p.y-32.0)>82.0+2.0*aa) {
    return vec4f(srgb(FOND),1.0);
  }
  let live = view.activeFlag>0.5 && view.ageMs>=0.0 && view.ageMs<1170.0;
  let t = select(0.0,view.ageMs,live);
  let s = max(0.0,(t-195.0)*0.001);
  let settle = 1.0-smoothstep(810.0,1140.0,t);
  let swing = 0.23*exp(-4.8*s)*sin(19.5*s)*settle*mix(1.0,0.27,clamp(view.reduced,0.0,1.0));
  let q = turn(p,-swing);
  let mount = coverage(roundBox(p-vec2f(0,-3),vec2f(13,2.2),1.8),aa);
  let lug = coverage(roundBox(q-vec2f(0,5),vec2f(3.5,6),2.4),aa);
  let ball = ballCentre(t,s,settle);
  let g = layersAt(q,aa,swing,ball);
  var rgb = mix(FOND,vec3f(0.22,0.27,0.28),mount);
  rgb = mix(rgb,vec3f(0.27,0.20,0.11),lug);
  rgb = mix(rgb,g.brass,g.skin);
  rgb = mix(rgb,vec3f(0.12,0.063,0.030),g.mouth);
  rgb = mix(rgb,vec3f(0.26,0.19,0.11),g.rod);
  rgb = mix(rgb,g.bobRgb,g.bob);
  if (live && t>=195.0 && settle>0.0) {
    let direct = visibleLight(q,g,s,swing);
    let clearBg = (1.0-g.skin)*(1.0-g.mouth)*(1.0-g.rod)*(1.0-g.bob)*(1.0-lug)*(1.0-mount);
    var spill = vec3f(0);
    if (clearBg>0.0 && g.shellDist<6.0+aa) {
      spill = clearBg*exteriorSpread(q,aa,swing,ball,s);
    }
    rgb += settle*(direct+spill);
  }
  return vec4f(srgb(rgb),1.0);
}

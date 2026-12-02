// emergency-meeting-convened-astra62-r5 / effect.wgsl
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
  var p = vec2f(-1.0, -1.0);
  if (i == 1u) { p.x = 3.0; }
  if (i == 2u) { p.y = 3.0; }
  return vec4f(p, 0.0, 1.0);
}

const FOND = vec3f(0.012, 0.023, 0.037);
const HIT = vec2f(-31.5, 55.5);
const BALL_R = 6.8;
const REACH = 31.5 - BALL_R;
const ARM = (REACH * REACH + 8.5 * 8.5) / 17.0;
const PIN = vec2f(0.0, 64.0 - ARM);

fn cover(d: f32, aa: f32) -> f32 {
  return 1.0 - smoothstep(-aa, aa, d);
}
fn boxRound(p: vec2f, b: vec2f, r: f32) -> f32 {
  let v = abs(p) - b + vec2f(r);
  return length(max(v, vec2f(0))) + min(max(v.x, v.y), 0.0) - r;
}
fn ellipse(p: vec2f, r: vec2f) -> f32 {
  let k = length(p / r);
  if (k < 0.0001) { return -min(r.x, r.y); }
  return k * (k - 1.0) / max(length(p / (r * r)), 0.0001);
}
fn armDist(p: vec2f, b: vec2f) -> f32 {
  let v = b - PIN;
  let u = clamp(dot(p - PIN, v) / max(dot(v, v), 0.0001), 0.0, 1.0);
  return length(p - PIN - u * v);
}
fn rotate2(p: vec2f, a: f32) -> vec2f {
  let c = cos(a);
  let s = sin(a);
  return vec2f(c*p.x - s*p.y, s*p.x + c*p.y);
}
fn toSrgb(rgb: vec3f) -> vec3f {
  let c = clamp(rgb, vec3f(0), vec3f(1));
  return select(12.92*c, 1.055*pow(c, vec3f(1.0/2.4)) - vec3f(0.055), c > vec3f(0.0031308));
}

fn ballAt(t: f32, s: f32) -> vec2f {
  let u = clamp(t / 195.0, 0.0, 1.0);
  var f = u*u*(1.2 - 0.2*u);
  if (t >= 195.0) {
    f = (1.0 - 6.0*s) * exp(-3.0*s) * (1.0 - smoothstep(0.500, 0.945, s));
  }
  let x = -REACH * f;
  let rise = x*x / (ARM + sqrt(max(0.0, ARM*ARM - x*x)));
  return vec2f(x, 64.0 - rise);
}

fn restingBrass(q: vec2f, radius: f32, angle: f32) -> vec3f {
  let nx = q.x / radius;
  let slope = nx + 0.34 + 0.9*angle;
  let broad = exp(-slope*slope / 0.26);
  let edge = clamp(abs(nx), 0.0, 1.0);
  let upper = 0.77 + 0.23*(1.0 - smoothstep(13.0, 56.0, q.y));
  return mix(vec3f(0.18,0.091,0.038), vec3f(0.72,0.43,0.17), broad) * upper * (1.0 - 0.32*edge*edge);
}

// The core stays at the dent-free inside lip. Only the lit length of the roll changes.
fn lipFoot(q: vec2f, dose: f32) -> f32 {
  let d = length((q - HIT) * vec2f(1.0, 1.20));
  let core = 1.0 - smoothstep(1.0, 5.8, d);
  let bevel = abs(ellipse(q - vec2f(0,55.25), vec2f(32.85,5.68)));
  let roll = (1.0 - smoothstep(0.45, 1.85, bevel)) * smoothstep(53.8, 56.0, q.y);
  let along = max(0.0, q.x - HIT.x) / (5.0 + 30.0*dose);
  return max(core, 0.87 * roll * (1.0 - smoothstep(0.22, 1.0, along)));
}

// An expanding connected footprint in longitude and height, clipped by the shell later.
fn brassFoot(q: vec2f, radius: f32, flare: f32, dose: f32) -> f32 {
  let cap = clamp((33.0 - q.y) / 25.0, 0.0, 1.0);
  let parallel = sqrt(max(0.0, 1.0 - cap*cap));
  let section = select(radius, max(0.001, 25.0*parallel), q.y < 33.0);
  let nx = clamp(q.x / section, -1.0, 1.0);
  let nz = sqrt(max(0.0, 1.0 - nx*nx));
  let sideN = normalize(vec3f(nx, -(18.0/22.0)*flare, nz));
  let n = select(sideN, vec3f(nx*parallel, -cap, nz*parallel), q.y < 33.0);
  let longitude = 0.5 + parallel*asin(nx)/3.14159265;
  let h = clamp((55.5 - q.y)/47.5, 0.0, 1.0);
  let width = mix(0.22, 1.48, dose) * (1.0 - 0.17*h);
  let height = mix(0.19, 1.28, dose) * (1.0 - 0.12*longitude);
  let uv = vec2f(longitude/width, h/height);
  let area = 1.0 - smoothstep(0.23, 1.0, dot(uv,uv));
  let facing = clamp(dot(n, normalize(vec3f(-0.32,-0.38,0.86))), 0.0, 1.0);
  return area * (0.37 + 0.20*n.z + 0.38*facing*facing);
}
fn struckBrass(base: vec3f, q: vec2f, radius: f32, flare: f32, s: f32) -> vec3f {
  let z = clamp(s/0.130, 0.0, 1.0);
  let k = 1.0 - z;
  let pulse = clamp((256.0/27.0)*z*k*k*k, 0.0, 1.0);
  let dose = clamp(1.0 - k*k*k*k*(1.0 + 4.0*z), 0.0, 1.0);
  let retention = exp(-3.7*s) * (1.0 - smoothstep(0.530, 0.830, s));
  let field = brassFoot(q, radius, flare, dose) * dose * retention;
  let wash = vec3f(0.88,0.51,0.165) * field;
  let lip = vec3f(0.97,0.68,0.265) * pulse * lipFoot(q, dose);
  let lift = wash + (vec3f(1) - wash)*lip;
  return base + (vec3f(1) - base)*lift;
}

@fragment fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let sc = clamp(view.scale, 0.0001, 65536.0);
  let p = (pos.xy - view.size*0.5)/sc + vec2f(0,32);
  let aa = 0.65/sc;
  if (abs(p.x) > 84.0 + 2.0*aa || abs(p.y - 32.0) > 82.0 + 2.0*aa) {
    return vec4f(toSrgb(FOND), 1.0);
  }
  let live = view.activeFlag > 0.5 && view.ageMs >= 0.0 && view.ageMs < 1170.0;
  let t = select(0.0, view.ageMs, live && view.ageMs < 1140.0);
  let s = max(0.0, (t - 195.0)*0.001);
  let settle = 1.0 - smoothstep(810.0, 1140.0, t);
  let angle = 0.23*exp(-4.0*s)*sin(18.0*s)*settle*mix(1.0, 0.27, clamp(view.reduced, 0.0, 1.0));
  let q = rotate2(p, -angle);
  let mount = cover(boxRound(p - vec2f(0,-3), vec2f(13,2.2), 1.8), aa);
  let lug = cover(boxRound(q - vec2f(0,5), vec2f(3.5,6), 2.4), aa);
  var rgb = mix(FOND, vec3f(0.22,0.27,0.28), mount);
  rgb = mix(rgb, vec3f(0.27,0.20,0.11), lug);

  let dome = ellipse(q - vec2f(0,33), vec2f(25));
  let flare = clamp((q.y - 33.0)/22.0, 0.0, 1.0);
  let radius = 25.0 + 9.0*flare*flare;
  let skirt = max(q.y - 55.0, abs(q.x) - radius);
  let roll = ellipse(q - vec2f(0,55), vec2f(34.2,6.3));
  let skin = cover(min(select(dome, skirt, q.y >= 33.0), roll), aa);
  let mouth = cover(ellipse(q - vec2f(0,55.5), vec2f(31.5,4.9)), aa);
  var metal = restingBrass(q, radius, angle);
  if (s > 0.0 && s < 0.830 && skin > 0.0 && mouth < 1.0) {
    metal = struckBrass(metal, q, radius, flare, s);
  }
  rgb = mix(rgb, metal, skin);
  rgb = mix(rgb, vec3f(0.12,0.063,0.030), mouth);

  let ball = ballAt(t, s);
  let reveal = 1.0 - skin*(1.0 - mouth);
  let rod = reveal * cover(armDist(q, ball) - 1.6, aa);
  let bob = reveal * cover(length(q - ball) - BALL_R, aa);
  rgb = mix(rgb, vec3f(0.26,0.19,0.11), rod);
  let v = q - ball + vec2f(2);
  let brassBall = vec3f(0.93,0.68,0.36) * (0.28 + 0.45*exp(-dot(v,v)/21.0));
  rgb = mix(rgb, brassBall, bob);
  return vec4f(toSrgb(rgb), 1.0);
}

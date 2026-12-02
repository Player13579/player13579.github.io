// R5. The same revealed cloth sections light the cloth, its immediate edge and the fixed mast.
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
  var v = array<vec2f, 3>(vec2f(-1, -1), vec2f(3, -1), vec2f(-1, 3));
  return vec4f(v[i], 0, 1);
}

fn srgb(c: vec3f) -> vec3f {
  let x = clamp(c, vec3f(0), vec3f(1));
  return select(12.92*x, 1.055*pow(x, vec3f(1.0/2.4))-vec3f(0.055), x > vec3f(0.0031308));
}

fn cov(d: f32, aa: f32) -> f32 {
  return 1.0 - smoothstep(-aa, aa, d);
}

fn line(p: vec2f, a: vec2f, b: vec2f) -> f32 {
  let v = b - a;
  return length(p - a - v*clamp(dot(p-a, v)/dot(v, v), 0.0, 1.0));
}

struct Section {
  mid: f32,
  halfH: f32,
  feed: f32,
  turn: f32,
}

fn sectionAt(u: f32, spread: f32, pull: f32, t: f32, reduced: f32) -> Section {
  let lag = t - 185.0 - 255.0*u;
  var wave = 0.0;
  var turn = 0.0;
  if (lag > 0.0 && reduced < 1.0) {
    let v = lag/158.0;
    let a = 4.7*exp(-0.71*v)*(1.0-reduced);
    let sn = sin(3.25*v);
    let cs = cos(3.25*v);
    wave = u*a*sn;

    // d(wave)/dx at fixed t, x = spread*u. Differentiate the amplitude
    // taper, the damping and the retarded phase, not the static drop.
    let slope = a*(sn - u*(255.0/158.0)*(3.25*cs - 0.71*sn))/spread;
    // Ease in the one-sided slope so the lighting rotation starts smoothly.
    let z = 5.0*smoothstep(0.0, 55.0, lag)*slope;
    turn = smoothstep(0.0, 0.35, u)*0.85*z*inverseSqrt(1.0 + z*z);
  }

  let drop = mix(20.0, 0.0, pull)*(1.0-0.65*reduced)*u;
  // Light peaks as the folded surface first faces the viewer, then becomes a
  // softer transmission through that same section. The 255 ms delay across
  // the pennant is shared with the mechanical wave above.
  let opened = smoothstep(3.0, 112.0, lag);
  let foldExposure = smoothstep(4.0, 51.0, lag)*(1.0-smoothstep(70.0, 193.0, lag));
  let frontWeight = mix(0.39, 0.22, reduced);
  let feed = 0.46 + 0.13*pull + 0.33*opened + frontWeight*foldExposure;
  return Section(9.0-4.5*u+drop+wave, 10.2*(1.0-u)+0.85, feed, turn);
}

fn foldFace(u: f32, y: f32, pull: f32, turn: f32) -> f32 {
  // Project a unit facet normal; rotate the resting fold, don't add light.
  let restAngle = 6.283185*(u-0.16*pull) + 0.95*y;
  return 0.5 + 0.5*cos(restAngle + turn);
}

fn litInterval(x: f32, lo: f32, hi: f32, radius: f32) -> f32 {
  return smoothstep(-radius, radius, x-lo) - smoothstep(-radius, radius, x-hi);
}

fn nearbyLight(q: vec2f, spread: f32, pull: f32, t: f32, reduced: f32) -> vec2f {
  let dx = spread/12.0;
  let radius = 5.9 + 0.096*spread;
  var edgeLight = 0.0;
  var supportLight = 0.0;
  for (var j = 0u; j < 12u; j += 1u) {
    let left = f32(j)*dx;
    let wx = litInterval(q.x, left, left+dx, radius);
    if (wx > 0.0) {
      let u = (f32(j)+0.5)/12.0;
      let s = sectionAt(u, spread, pull, t, reduced);
      let h = s.halfH;
      let ry = 7.5 + 0.30*h + 1.2*abs(s.turn);
      let whole = litInterval(q.y, s.mid-0.90*h, s.mid+0.88*h, ry);
      let dyeLo = clamp((0.35-u)/0.15, -0.90, 0.88);
      let dyeHi = clamp((0.53-u)/0.15, -0.90, 0.88);
      let dyed = litInterval(q.y, s.mid+h*dyeLo, s.mid+h*dyeHi, ry);
      // The indigo dye transmits less light. Attenuate the same nearby
      // contribution by distance when it falls on the fixed support.
      let face = 0.58 + 0.42*foldFace(u, -0.1, pull, s.turn);
      let emitted = wx*s.feed*face*max(0.0, whole-0.84*dyed);
      let lateralDistance = (left + 0.5*dx - q.x) / 7.0;
      edgeLight += emitted;
      supportLight += emitted / (1.0 + lateralDistance*lateralDistance);
    }
  }
  return vec2f(edgeLight, supportLight);
}

@fragment fn fs(@builtin(position) screen: vec4f) -> @location(0) vec4f {
  let bg = vec3f(0.015, 0.022, 0.035);
  if (view.activeFlag < 0.5 || !(view.ageMs >= 0.0 && view.ageMs < 1270.0)) {
    return vec4f(srgb(bg), 1);
  }
  let pixelScale = max(0.1, view.scale);
  let p = (screen.xy-view.size*0.5)/pixelScale;
  let aa = 0.68/pixelScale;
  let q = p-vec2f(-25, -16);
  if (q.x < -16.0-aa || q.x > 73.0+aa || q.y < -20.0-aa || q.y > 46.0+aa) {
    return vec4f(srgb(bg), 1);
  }

  let t = view.ageMs;
  let pull = smoothstep(130.0, 490.0, t);
  let reduced = clamp(view.reduced, 0.0, 1.0);
  let spread = mix(mix(7.0, 31.0, reduced), 58.0, pull);
  let incident = nearbyLight(q, spread, pull, t, reduced);
  var col = bg + vec3f(0.35, 0.53, 0.40)*incident.x;

  let mast = line(q, vec2f(-1.6, -5), vec2f(-1.6, 42));
  let facing = smoothstep(-3.1, -0.15, q.x);
  let metal = vec3f(0.27, 0.35, 0.37)*(0.72+0.28*facing);
  col = mix(col, metal + vec3f(0.37, 0.52, 0.41)*incident.y*facing*facing, cov(mast-1.5, aa));
  let cap = length(q-vec2f(-1.6, -5.5));
  let brass = vec3f(0.73, 0.52, 0.24) + vec3f(0.21, 0.23, 0.11)*incident.y*facing;
  col = mix(col, brass, cov(cap-2.5, aa));

  let u = clamp(q.x/spread, 0.0, 1.0);
  let s = sectionAt(u, spread, pull, t, reduced);
  let d = max(max(-q.x, q.x-spread), abs(q.y-s.mid)-s.halfH);
  let fabric = cov(d, aa);
  let y = clamp((q.y-s.mid)/s.halfH, -1.0, 1.0);
  let band = cov(abs(u+0.15*y-0.44)-0.09, aa/spread);

  let ridge = foldFace(u, y, pull, s.turn);
  let hem = smoothstep(0.72, 0.98, abs(y));
  let windowFace = 1.0-smoothstep(0.0, 1.35, abs(y+0.24-0.28*(1.0-ridge)));
  let relief = 0.73 + 0.25*ridge - 0.10*hem;
  let pigment = mix(vec3f(0.27, 0.34, 0.29), vec3f(0.047, 0.061, 0.15), band);
  let transmission = mix(vec3f(0.54, 0.63, 0.52), vec3f(0.056, 0.082, 0.18), band);
  let litFace = (0.53+0.47*ridge)*(0.75+0.25*windowFace)*(1.0-0.44*hem);
  col = mix(col, pigment*relief + transmission*(litFace*s.feed), fabric);

  let tieMask = cov(abs(q.x-0.8)-0.85, aa)*fabric;
  let tieEdge = smoothstep(0.25, 1.60, q.x);
  let tie = vec3f(0.19, 0.30, 0.30) + vec3f(0.32, 0.46, 0.37)*incident.y*tieEdge;
  col = mix(col, tie, tieMask);

  let alpha = smoothstep(0.0, 88.0, t)*(1.0-smoothstep(915.0, 1234.0, t));
  return vec4f(srgb(mix(bg, col, alpha)), 1);
}
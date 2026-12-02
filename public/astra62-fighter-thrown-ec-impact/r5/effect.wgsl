// Reference pixels. The registered landing and the reach share one projection.
struct View {
  size: vec2f,
  ageMs: f32,
  scale: f32,
  reduced: f32,
  activeFlag: f32,
  showSite: f32,
  pad: f32,
  landing: vec2f,
  spare: vec2f,
}
@group(0) @binding(0) var<uniform> view: View;

@vertex fn vs(@builtin(vertex_index) index: u32) -> @builtin(position) vec4f {
  let corners = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(corners[index], 0.0, 1.0);
}

fn srgb(linear: vec3f) -> vec3f {
  let value = clamp(linear, vec3f(0.0), vec3f(1.0));
  return select(12.92 * value, 1.055 * pow(value, vec3f(1.0 / 2.4)) - 0.055,
                value > vec3f(0.0031308));
}

fn jointOffset(p: vec2f) -> vec2f {
  let cell = vec2f(43.0, 36.0);
  let offset = p + vec2f(3.0, 11.0);
  return (fract(offset / cell + 0.5) - 0.5) * cell;
}

fn seamDistance(p: vec2f) -> f32 {
  let distance = abs(jointOffset(p));
  return min(distance.x, distance.y);
}

fn tileColor(distance: f32, aa: f32) -> vec3f {
  let joint = 1.0 - smoothstep(0.40 - aa, 0.40 + aa, distance);
  return mix(vec3f(0.027, 0.047, 0.062), vec3f(0.018, 0.032, 0.044), joint);
}

fn arrivalMs(distanceFraction: f32) -> f32 {
  return distanceFraction * (105.0 + 539.0 * distanceFraction);
}

@fragment fn fs(@builtin(position) position: vec4f) -> @location(0) vec4f {
  let scale = max(view.scale, 0.1);
  let p = (position.xy - 0.5 * view.size) / scale;
  let aa = 0.65 / scale;
  let local = p - view.landing;
  let radius = length(local);
  let show = view.showSite > 0.5;
  let time = view.ageMs;
  let live = show && view.activeFlag > 0.5 && time >= 0.0 && time < 849.0;
  var color = tileColor(seamDistance(p), aa);
  var hubLight = 0.0;

  if (live && radius < 54.0) {
    // The same arriving impulse supplies compression and the more slowly
    // fading light on tile faces. Each position is exposed only once.
    let u = radius / 54.0;
    let localAge = time - arrivalMs(u);
    let riseMs = 13.0 + 23.0 * u;
    let attack = smoothstep(0.0, riseMs, localAge);
    let pressure = attack * (1.0 - smoothstep(riseMs, 59.0 + 122.0 * u, localAge));
    let surfaceExposure = attack * (1.0 - smoothstep(47.0 + 43.0 * u, 350.0 + 129.0 * u, localAge));
    let edge = 1.0 - smoothstep(51.0, 54.0, radius);
    let ending = 1.0 - smoothstep(664.0, 849.0, time);
    let transfer = edge * ending / (1.0 + 0.38 * u);
    let crest = transfer * pressure;
    let surface = transfer * surfaceExposure;

    let normal = local / max(radius, 4.5);
    let deflection = mix(3.8, 0.45, clamp(view.reduced, 0.0, 1.0));
    let joints = jointOffset(p - normal * (crest * crest * deflection));
    let nearestIsX = abs(joints.x) <= abs(joints.y);
    let signedDistance = select(joints.y, joints.x, nearestIsX);
    let waveDirection = select(normal.y, normal.x, nearestIsX);
    let displacedSeam = abs(signedDistance);
    color = tileColor(displacedSeam, aa);
    let exposedFace = smoothstep(0.32, 2.6 + min(aa, 1.5), displacedSeam);
    let floorReturn = mix(0.34, 1.0, exposedFace);
    let direction = 0.86 + 0.14 * dot(normal, vec2f(-0.8, -0.6));

    hubLight = (1.0 - smoothstep(2.0, 14.2, radius)) * smoothstep(0.0, 19.0, time)
        * (1.0 - smoothstep(44.0, 140.0, time));
    let warmReturn = surface * (0.34 + 0.66 * pressure);
    let coolReturn = surface * (0.84 - 0.30 * pressure);
    let reflected = warmReturn * vec3f(0.215, 0.105, 0.041)
        + coolReturn * vec3f(0.073, 0.270, 0.244);
    color += vec3f(0.54, 0.263, 0.089) * crest * direction;
    // The raised edge across the seam faces the arriving wave. Its return
    // adds warmth only while that same pressure front reaches the edge.
    let facingDistance = signedDistance * sign(waveDirection);
    let bevel = smoothstep(0.55, 1.75, facingDistance)
        * (1.0 - smoothstep(2.7, 5.3, facingDistance));
    let facing = smoothstep(0.15, 0.82, abs(waveDirection));
    color += reflected * floorReturn;
    color += vec3f(0.24, 0.13, 0.053) * crest * bevel * facing;
    color += vec3f(0.30, 0.145, 0.045) * hubLight * mix(0.66, 1.0, exposedFace);
  }

  if (show) {
    let diamond = (abs(local.x) + abs(local.y) - 3.5) * 0.70710678;
    let marker = 1.0 - smoothstep(-aa, aa, abs(diamond) - 0.63);
    color = mix(color, vec3f(0.48, 0.52, 0.49) + vec3f(0.24, 0.14, 0.06) * hubLight, marker);
  }
  return vec4f(srgb(color), 1.0);
}

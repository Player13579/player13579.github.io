struct View {
  size: vec2f,
  ageMs: f32,
  scale: f32,
  reduced: f32,
  activeFlag: f32,
  showOwner: f32,
  pad: f32,
  owner: vec2f,
  reserved: vec2f,
}
@group(0) @binding(0) var<uniform> view: View;

@vertex fn vs(@builtin(vertex_index) index: u32) -> @builtin(position) vec4f {
  let corners = array<vec2f, 3>(vec2f(-1, -1), vec2f(3, -1), vec2f(-1, 3));
  return vec4f(corners[index], 0, 1);
}

fn coverage(distance: f32, aa: f32) -> f32 {
  return 1.0 - smoothstep(-aa, aa, distance);
}

fn capsule(point: vec2f, start: vec2f, end: vec2f, radius: f32) -> f32 {
  let axis = end - start;
  let along = clamp(dot(point - start, axis) / max(dot(axis, axis), 0.001), 0.0, 1.0);
  return length(point - start - axis * along) - radius;
}

fn toDisplay(color: vec3f) -> vec3f {
  let value = clamp(color, vec3f(0), vec3f(1));
  return select(12.92 * value, 1.055 * pow(value, vec3f(1.0 / 2.4)) - 0.055, value > vec3f(0.0031308));
}

fn railEnd(y: f32, approach: f32) -> f32 {
  return 10.0 - 0.43 * y - 3.1 - approach;
}

fn railSpill(point: vec2f, y: f32, span: f32, approach: f32) -> f32 {
  let tip = vec2f(railEnd(y, approach), y);
  let edge = capsule(point, tip - vec2f(span, 0), tip, 2.1);
  return 1.0 - smoothstep(0.3, 5.4, edge);
}

fn reflectedLight(point: vec2f, contact: vec2f) -> f32 {
  let delta = point - contact;
  let reach = length(delta / vec2f(15.5, 9.0));
  return (1.0 - smoothstep(0.08, 1.0, reach)) * exp2(-1.8 * reach);
}

fn scene(screen: vec2f) -> vec3f {
  let background = vec3f(0.014, 0.023, 0.034);
  if (view.showOwner < 0.5) { return background; }

  let point = (screen - view.size * 0.5) / view.scale - view.owner;
  let aa = 0.65 / view.scale;
  let head = length(point - vec2f(0, -5)) - 4.3;
  let shoulders = capsule(point, vec2f(-4, 5), vec2f(4, 5), 4.0);
  let ownerCoverage = coverage(min(head, shoulders), aa);
  let ownerColor = vec3f(0.19, 0.25, 0.29);
  let age = view.ageMs;
  if (view.activeFlag < 0.5 || age >= 940.0) {
    return mix(background, ownerColor, ownerCoverage);
  }

  let mark = point - vec2f(0, -32);
  let reduced = clamp(view.reduced, 0.0, 1.0);
  let glide = smoothstep(0.0, 245.0, age);
  let approach = (1.0 - glide) * mix(18.0, 3.0, reduced);
  let span = mix(15.0, 28.0, glide);
  let laneY = select(-4.8, 4.8, mark.y >= 0.0);
  let across = abs(mark.y - laneY);
  let right = railEnd(mark.y, approach);
  let ribbon = max(across - 2.1, max(right - span - mark.x, mark.x - right));
  let railAlpha = smoothstep(0.0, 105.0, age) * (1.0 - smoothstep(510.0, 780.0, age));
  let bands = coverage(ribbon, aa) * railAlpha;

  let slashStart = vec2f(3.55, 15.0);
  let slashFullEnd = vec2f(16.45, -15.0);
  let slashEnd = mix(slashStart, slashFullEnd, smoothstep(142.0, 245.0, age));
  let axisDistance = capsule(mark, slashStart, slashEnd, 0.0);
  let slashAlpha = smoothstep(142.0, 190.0, age) * (1.0 - smoothstep(640.0, 920.0, age));
  let slash = coverage(axisDistance - 2.85, aa) * slashAlpha;

  // The two stopped tips meet the face at their own contact points.
  let upperContact = vec2f(railEnd(-4.8, 0.0), -4.8);
  let lowerContact = vec2f(railEnd(4.8, 0.0), 4.8);
  let afterContact = max(age - 245.0, 0.0);
  let contact = smoothstep(232.0, 245.0, age) *
    (0.73 * exp2(-afterContact / 78.0) + 0.27 * (1.0 - smoothstep(245.0, 610.0, age)));
  let contactField = min(1.0, reflectedLight(mark, upperContact) + reflectedLight(mark, lowerContact));
  let railField = max(railSpill(mark, -4.8, span, approach), railSpill(mark, 4.8, span, approach));
  let slashField = 1.0 - smoothstep(2.3, 9.0, axisDistance);
  let warm = vec3f(1.0, 0.45, 0.14);

  // Keep the gap optically quiet away from the contact; draw solid faces over the spill.
  let gap = 0.26 + 0.74 * smoothstep(0.7, 2.5, abs(mark.y));
  let spill = warm * gap *
    (0.021 * railAlpha * railField + 0.019 * slashAlpha * slashField + 0.106 * contact * contactField);
  let crownDistance = length((mark - lowerContact) / vec2f(20.0, 29.0));
  let crownLight = (1.0 - smoothstep(0.46, 1.0, crownDistance)) *
    (1.0 - smoothstep(-7.0, 1.5, point.y));
  let ownerLit = ownerColor + warm * (0.11 * contact * crownLight);
  var color = mix(background + spill, ownerLit, ownerCoverage);

  let travel = clamp(right - mark.x, 0.0, span);
  let sheen = 1.0 - smoothstep(0.05, 2.5, abs(mark.y - laneY + 0.36));
  let brass = vec3f(0.36, 0.210, 0.072) + vec3f(0.22, 0.15, 0.060) * sheen;
  // The contact reflection travels from each tip towards the back of its brass face.
  let reflectedDistance = span * smoothstep(245.0, 453.0, age);
  let reached = 1.0 - smoothstep(reflectedDistance - 1.8, reflectedDistance + 3.8, travel);
  let reflectionHead = exp2(-abs(travel - reflectedDistance) / 4.9);
  let waveLife = smoothstep(245.0, 271.0, age) * (1.0 - smoothstep(433.0, 528.0, age));
  let diffuse = contact * exp2(-travel / 16.0) * (0.30 + 0.70 * reached);
  let reflected = (0.11 + 0.16 * sheen) * diffuse + (0.10 + 0.13 * sheen) * waveLife * reflectionHead;
  let received = warm * reflected;
  color = mix(color, brass + received, bands);

  let centerFace = 1.0 - smoothstep(0.4, 2.65, axisDistance);
  let vermilion = vec3f(0.57, 0.083, 0.032) + vec3f(0.20, 0.057, 0.024) * centerFace;
  let hotFace = warm * contact * (0.085 + 0.19 * contactField) * (0.42 + 0.58 * centerFace);
  return mix(color, vermilion + hotFace, slash);
}

@fragment fn fs(@builtin(position) screen: vec4f) -> @location(0) vec4f {
  return vec4f(toDisplay(scene(screen.xy)), 1);
}

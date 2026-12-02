// Reference pixels, y down. The leading edge disappears behind the fixed slot.
struct View {
  size: vec2f,
  ageMs: f32,
  scale: f32,
  reduced: f32,
  activeFlag: f32,
  pad: vec2f,
}
@group(0) @binding(0) var<uniform> view: View;

@vertex fn vs(@builtin(vertex_index) index: u32) -> @builtin(position) vec4f {
  let corners = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(corners[index], 0.0, 1.0);
}

fn roundedRect(p: vec2f, halfSize: vec2f, radius: f32) -> f32 {
  let d = abs(p) - halfSize + vec2f(radius);
  return length(max(d, vec2f(0.0))) + min(max(d.x, d.y), 0.0) - radius;
}

fn coverage(distance: f32, aa: f32) -> f32 {
  return 1.0 - smoothstep(-aa, aa, distance);
}

fn bell(x: f32) -> f32 {
  return exp(-x * x);
}

fn srgb(linear: vec3f) -> vec3f {
  let value = clamp(linear, vec3f(0.0), vec3f(1.0));
  return select(12.92 * value, 1.055 * pow(value, vec3f(1.0 / 2.4)) - 0.055,
                value > vec3f(0.0031308));
}

@fragment fn fs(@builtin(position) position: vec4f) -> @location(0) vec4f {
  let pixelScale = max(view.scale, 0.1);
  let p = (position.xy - 0.5 * view.size) / pixelScale + vec2f(0.0, -10.0);
  let aa = 0.68 / pixelScale;
  let lipY = 1.4;
  let live = view.activeFlag > 0.5 && view.ageMs >= 0.0 && view.ageMs < 830.0;
  let age = select(0.0, view.ageMs, live);

  let caseDistance = roundedRect(p - vec2f(0.0, 8.5), vec2f(47.0, 11.75), 5.8);
  let housing = coverage(caseDistance, aa);
  let mountDistance = roundedRect(p - vec2f(0.0, 10.5), vec2f(52.5, 16.0), 8.2);
  let mount = coverage(mountDistance, aa);
  let opening = coverage(roundedRect(p - vec2f(0.0, 1.1), vec2f(38.0, 2.75), 2.4), aa);
  let sideShade = 1.0 - 0.31 * smoothstep(37.0, 47.0, abs(p.x));
  let faceBevel = smoothstep(0.5, 5.5, p.y) * (1.0 - 0.54 * smoothstep(13.0, 20.25, p.y));
  let topBevel = 1.0 - smoothstep(-2.2, 1.2, p.y);

  let background = vec3f(0.013, 0.022, 0.031);
  let reflection = vec3f(0.031, 0.057, 0.069) * faceBevel + vec3f(0.025, 0.041, 0.044) * topBevel;
  var casing = (vec3f(0.019, 0.032, 0.040) + reflection) * sideShade;
  let edge = coverage(abs(caseDistance + 1.0) - 0.48, aa) * housing;
  casing += edge * vec3f(0.015, 0.023, 0.024);
  let contactShadow = 1.0 - 0.38 * exp(-max(caseDistance, 0.0) / 2.3);
  let mountingPlane = vec3f(0.023, 0.037, 0.043) * contactShadow;
  var color = mix(mix(background, mountingPlane, mount),
                  mix(casing, vec3f(0.004, 0.008, 0.012), opening), housing);

  if (live) {
    let approach = smoothstep(0.0, 235.0, age);
    let progress = smoothstep(240.0, 535.0, age);
    let reduced = select(0.0, 1.0, view.reduced > 0.5);
    let bend = sin(3.14159265 * progress) * (1.0 - reduced);
    let angle = (-0.155 * (1.0 - approach) + 0.051 * bend) * (1.0 - reduced);
    let center = vec2f(-9.5 * (1.0 - approach) * (1.0 - reduced),
                       mix(mix(-51.5, -25.5, approach), -25.5, reduced) + 54.5 * progress);
    let delta = p - center;
    let q = vec2f(cos(angle) * delta.x + sin(angle) * delta.y,
                  (-sin(angle) * delta.x + cos(angle) * delta.y) / (1.0 - 0.085 * bend));
    let foldLine = (q.x - q.y) * 0.70710678;
    let sheetDistance = max(roundedRect(q, vec2f(18.5, 26.0), 1.15), foldLine - 25.7);
    let paperMask = coverage(sheetDistance, aa) * coverage(p.y - lipY, aa) * smoothstep(0.0, 75.0, age);
    let topValue = clamp((26.0 - q.y) / 52.0, 0.0, 1.0);
    let paper = vec3f(0.53, 0.61, 0.59) + vec3f(0.19, 0.18, 0.17) * topValue;
    let fold = smoothstep(18.7 - aa, 18.7 + aa, foldLine);
    let shadow = 1.0 - 0.43 * smoothstep(-10.0, lipY, p.y);
    let foldFace = vec3f(0.33, 0.45, 0.43) + vec3f(0.10, 0.10, 0.08) * topValue;

    // A single source rises as the already engaged sheet nears its seat.
    // Its short paper reflection vanishes with the sheet at the fixed lip.
    let contact = smoothstep(0.62, 0.86, progress);
    let seated = smoothstep(518.0, 546.0, age);
    let decay = 1.0 - smoothstep(649.0, 819.0, age);
    let drive = mix(0.32 * contact, 1.0, seated) * decay;
    let gap = max(lipY - p.y, 0.0);
    let paperReturn = drive * (1.0 - seated) * bell(p.x / 16.5)
                      * (0.72 * exp(-gap / 3.2) + 0.28 * exp(-gap / 10.0));
    let paperColor = mix(paper, foldFace, fold) * shadow
                    + vec3f(0.12, 0.67, 0.38) * (1.0 - 0.30 * fold) * paperReturn;
    color = mix(color, paperColor, paperMask);

    // The same source follows both lips after seating. The front face receives
    // a broader response from that source while the slit stays in shadow.
    let reach = 2.6 + 33.9 * smoothstep(535.0, 663.0, age);
    let x = abs(p.x);
    let source = bell((x - reach) / 8.8);
    let behind = 1.0 - smoothstep(reach - 12.0, reach + 4.0, x);
    let localized = bell(p.x / 12.5);
    let lip = coverage(roundedRect(p - vec2f(0.0, 4.6), vec2f(36.5, 1.1), 1.05), aa);
    let lipSignal = drive * lip * mix(0.47 * localized, 0.67 * source + 0.23 * behind, seated);
    let wideFront = bell((x - reach) / 16.0);
    let nearFace = coverage(p.y - 7.0, aa) * 0.18 + bell((p.y - 8.0) / 8.6) * 0.82;
    let surfaceMask = housing * (1.0 - opening) * (1.0 - paperMask);
    let faceSignal = drive * surfaceMask * nearFace
                   * mix(0.32 * localized, 0.68 * wideFront + 0.32 * behind, seated);
    color += vec3f(0.15, 0.69, 0.44) * lipSignal * surfaceMask;
    color += vec3f(0.052, 0.33, 0.21) * faceSignal;

    // The lit front edge reflects onto the narrow mounting surface below it.
    // This receiver lies behind the housing and has no independently timed light.
    let mountReceiver = mount * (1.0 - housing) * smoothstep(11.0, 20.5, p.y);
    let mountFalloff = exp(-max(caseDistance, 0.0) / 4.0);
    let redirected = 0.72 * bell((x - reach) / 17.0) + 0.28 * behind;
    let mountSignal = drive * seated * mountReceiver * mountFalloff * redirected;
    color += vec3f(0.027, 0.142, 0.088) * mountSignal;
  }
  return vec4f(srgb(color), 1.0);
}

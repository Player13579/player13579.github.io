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
  var corner = vec2f(-1.0, -1.0);
  if (i == 1u) { corner = vec2f(3.0, -1.0); }
  if (i == 2u) { corner = vec2f(-1.0, 3.0); }
  return vec4f(corner, 0.0, 1.0);
}

fn srgb(c: vec3f) -> vec3f {
  let x = clamp(c, vec3f(0.0), vec3f(1.0));
  return select(12.92*x, 1.055*pow(x, vec3f(1.0/2.4))-vec3f(0.055), x > vec3f(0.0031308));
}
fn cov(d: f32, aa: f32) -> f32 { return 1.0-smoothstep(-aa, aa, d); }
fn box(p: vec2f, h: vec2f, r: f32) -> f32 {
  let v = abs(p)-h+vec2f(r);
  return length(max(v, vec2f(0.0)))+min(max(v.x, v.y), 0.0)-r;
}
fn seg(p: vec2f, a: vec2f, b: vec2f) -> f32 {
  let e = b-a;
  return length(p-a-e*clamp(dot(p-a,e)/dot(e,e), 0.0, 1.0));
}
fn imprint(p: vec2f) -> f32 {
  let arc = p-vec2f(-7.15, 0.0);
  let letter = max(abs(length(arc)-6.15)-1.68, arc.x-3.75);
  let tip = vec2f(13.05, -5.25);
  let shaft = seg(p, vec2f(2.45, 4.8), tip);
  let head = min(seg(p, vec2f(6.1, -5.25), tip), seg(p, tip, vec2f(13.05, 1.75)));
  return min(letter, min(shaft,head)-1.56);
}
fn dieOutline(p: vec2f) -> f32 {
  return box(p,vec2f(19.9,11.0),2.9);
}

// Coordinates are in CSS pixels relative to the imprint; +z faces the viewer.
const tubeY: f32 = 12.5;
const tubeZ: f32 = 6.3;
const tubeSpan: f32 = 16.4;
const lipY: f32 = 18.9;
const lipX: f32 = -10.8;
const lipHalf: f32 = 4.2;

// Integrate only a visible interval of the tube. Its projected emitting area,
// the incidence on the fold and the broad brass reflection share each ray.
fn stripPart(lo: f32, hi: f32, surf: vec3f, norm: vec3f, bend: f32) -> vec3f {
  let du = (hi-lo)*0.2;
  var sumLight = vec3f(0.0);
  for (var j = 0u; j < 5u; j = j+1u) {
    let sx = lo+(f32(j)+0.5)*du;
    let ray = vec3f(sx,tubeY,tubeZ)-surf;
    let rr = max(dot(ray,ray),1.0);
    let wi = ray*inverseSqrt(rr);
    let omega = 5.2*du*sqrt(max(0.0,1.0-wi.x*wi.x))/rr;
    let cosine = max(dot(norm,wi),0.0);
    let bisector = normalize(wi+vec3f(0.0,0.0,1.0));
    let lobe = pow(clamp(dot(norm,bisector),0.0,1.0),mix(14.0,26.0,bend));
    let brassResponse = vec3f(1.83,0.72,0.145)+lobe*mix(0.48,2.4,bend)*vec3f(1.0,0.80,0.45);
    sumLight += omega*cosine*brassResponse;
  }
  return sumLight;
}
fn brassReturn(p: vec2f, span: f32, lamp: vec3f) -> vec3f {
  // Flat apron turning up toward the tube along one oblique, rolled fold.
  let across = p.y-(26.3+0.11*p.x);
  let bend = clamp((across+0.9)/1.8,0.0,1.0);
  let rise = 0.85*(max(across-0.9,0.0)+0.9*bend*bend);
  let surf = vec3f(p,-1.0+rise);
  let norm = normalize(vec3f(0.0935*bend,-0.85*bend,1.0));
  let baseMetal = mix(vec3f(0.088,0.071,0.055),vec3f(0.146,0.108,0.069),bend);
  // Back-project the opaque mounting lip onto the finite emitting interval.
  // A near point can lose the whole interval, a farther one only part of it.
  let fraction = clamp((lipY-tubeY)/max(p.y-tubeY,1.0),0.0,0.98);
  let remainder = 1.0-fraction;
  let cutLo = clamp((lipX-lipHalf-fraction*p.x)/remainder,-span,span);
  let cutHi = clamp((lipX+lipHalf-fraction*p.x)/remainder,-span,span);
  let incident = stripPart(-span,cutLo,surf,norm,bend)+stripPart(cutHi,span,surf,norm,bend);
  return baseMetal+lamp*incident;
}

// A finite horizontal emitter illuminates the flat ledger page from below its edge.
// The primitive integrates cosine-weighted falloff along the same rod drawn below.
fn pageIrradiance(p: vec2f, span: f32) -> f32 {
  let depth = tubeZ+1.4;
  let vertical = tubeY-p.y;
  let radiusSquared = vertical*vertical+depth*depth;
  let l = -span-p.x;
  let r = span-p.x;
  let integral = r*inverseSqrt(r*r+radiusSquared)-l*inverseSqrt(l*l+radiusSquared);
  return 8.8*depth*integral/radiusSquared;
}

@fragment fn fs(@builtin(position) screen: vec4f) -> @location(0) vec4f {
  let bg = vec3f(0.018,0.021,0.034);
  let t = view.ageMs;
  if (view.activeFlag < 0.5 || t <= 0.0 || t >= 1800.0) { return vec4f(srgb(bg),1.0); }
  let density = max(view.scale,0.001);
  let p = (screen.xy-0.5*view.size)/density;
  let aa = 0.63/density;
  if (any(abs(p) > vec2f(42.0+aa))) { return vec4f(srgb(bg),1.0); }
  let m = p-vec2f(0.0,3.5);
  let still = clamp(view.reduced,0.0,1.0);
  let stroke = smoothstep(105.0,465.0,t);
  let retreat = smoothstep(670.0,1005.0,t);
  let lift = 1.0-stroke+retreat;
  let travel = vec2f(7.2,-23.5)*lift*mix(1.0,0.43,still);
  let tool = m-travel;
  let dieOn = smoothstep(50.0,150.0,t)*(1.0-smoothstep(825.0,1038.0,t));
  let made = smoothstep(465.0,483.0,t);
  // A single contact energizes the rod. Its white core cools during die release.
  let feed = smoothstep(465.0,483.0,t);
  let cooling = smoothstep(670.0,1100.0,t);
  let power = feed*(1.0-0.53*cooling)*(1.0-smoothstep(1265.0,1630.0,t));
  let lampTint = mix(vec3f(1.0,0.95,0.82),vec3f(1.0,0.72,0.39),cooling);
  let lamp = power*lampTint;
  let span = mix(mix(2.0,tubeSpan,smoothstep(465.0,553.0,t)),tubeSpan,still);

  let back = box(m-vec2f(0.0,7.5),vec2f(39.7,26.5),3.2);
  var col = mix(bg,vec3f(0.072,0.096,0.132),cov(back,aa));
  let well = box(m-vec2f(0.0,17.4),vec2f(36.7,5.0),1.6);
  col = mix(col,vec3f(0.028,0.033,0.041),cov(well,aa));
  let tray = cov(box(m-vec2f(0.0,27.0),vec2f(36.7,6.65),1.65),aa);
  if (tray > 0.0) { col = mix(col,brassReturn(m,span,lamp),tray); }
  let lug = box(m-vec2f(lipX,lipY-0.55),vec2f(lipHalf,1.45),0.65);
  col = mix(col,vec3f(0.119,0.098,0.075),cov(lug,aa));

  let page = cov(box(m-vec2f(0.0,-3.4),vec2f(38.6,15.1),2.3),aa);
  let stock = mix(vec3f(0.300,0.369,0.403),vec3f(0.195,0.266,0.296),smoothstep(-17.0,11.0,m.y));
  // The raised die masks the impression. Its contact shadow retreats with the die.
  let shadowDist = dieOutline(tool-vec2f(-0.5,-0.75));
  let shade = cov(shadowDist,aa+0.95+1.4*lift)*dieOn;
  let received = pageIrradiance(m,span)*(1.0-0.80*shade);
  let diffuse = received*lamp/(1.0+0.42*received*power)*vec3f(0.73,0.39,0.15);
  col = mix(col,stock*(1.0-0.30*shade)+diffuse,page);
  col = mix(col,vec3f(0.53,0.41,0.26)+0.55*diffuse,page*cov(abs(m.x+31.2)-1.36,aa));
  col = mix(col,vec3f(0.172,0.235,0.26)+0.8*diffuse,page*cov(seg(m,vec2f(-24.5,-13.5),vec2f(31.0,-13.5))-0.52,aa));
  let impression = cov(imprint(m),aa);
  // The oblique lower wall catches the rod, while the recess retains its dark floor.
  let lowerWall = cov(imprint(m-vec2f(0.39,0.97))-0.15,aa);
  let copperRim = vec3f(0.655,0.35,0.175)+received*lamp*vec3f(0.80,0.47,0.20);
  col = mix(col,copperRim,made*page*lowerWall);
  col = mix(col,vec3f(0.034,0.047,0.061)+0.07*diffuse,made*page*impression);

  // A dark seat behind the glass, not a halo in front of the receiver.
  let tube = m-vec2f(0.0,tubeY);
  let restDist = length(vec2f(max(abs(tube.x)-tubeSpan,0.0),tube.y));
  let litDist = length(vec2f(max(abs(tube.x)-span,0.0),tube.y));
  col = mix(col,vec3f(0.048,0.052,0.063),cov(restDist-3.65,aa));
  col = mix(col,vec3f(0.183,0.081,0.040),cov(restDist-2.85,aa));
  let mantle = cov(litDist-2.85,aa);
  let core = cov(litDist-1.28,aa);
  let whiteCore = power*(1.0-0.78*cooling);
  col += mantle*lamp*vec3f(1.15,0.47,0.09)+core*whiteCore*vec3f(0.63,0.80,0.73);

  let face = dieOutline(tool);
  let arris = cov(abs(face+0.83)-0.57,aa);
  let copper = mix(vec3f(0.355,0.246,0.163),vec3f(0.163,0.106,0.080),smoothstep(-8.5,8.8,tool.y));
  let footLight = (1.0-smoothstep(0.0,13.0,length(travel)))*smoothstep(5.6,10.7,tool.y);
  col = mix(col,copper+arris*vec3f(0.24,0.146,0.065)+footLight*lamp*vec3f(0.41,0.18,0.056),dieOn*cov(face,aa));
  let stem = box(tool+vec2f(0.0,12.6),vec2f(3.85,4.5),1.1);
  let stemMetal = mix(vec3f(0.436,0.483,0.49),vec3f(0.185,0.237,0.27),smoothstep(-2.6,2.2,tool.x));
  col = mix(col,stemMetal,dieOn*cov(stem,aa));
  let grip = box(tool+vec2f(0.0,17.3),vec2f(8.6,3.5),2.2);
  col = mix(col,vec3f(0.112,0.17,0.205),dieOn*cov(grip,aa));
  let cover = smoothstep(0.0,94.0,t)*(1.0-smoothstep(1410.0,1750.0,t));
  return vec4f(srgb(mix(bg,col,cover)),1.0);
}

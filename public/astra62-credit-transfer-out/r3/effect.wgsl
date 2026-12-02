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
  let arc = p-vec2f(-6.2, 0.0);
  let letter = max(abs(length(arc)-5.5)-1.45, arc.x-3.55);
  let tip = vec2f(10.7, -4.7);
  let shaft = seg(p, vec2f(1.25, 4.0), tip);
  let head = min(seg(p, vec2f(4.8, -4.7), tip), seg(p, tip, vec2f(10.7, 1.2)));
  return min(letter, min(shaft,head)-1.3);
}
fn chase(p: vec2f) -> f32 {
  return max(box(p,vec2f(18.4,10.0),2.7), -box(p,vec2f(14.8,7.8),1.35));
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
fn brassReturn(p: vec2f, span: f32, powerIn: f32) -> vec3f {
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
  return baseMetal+powerIn*incident;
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
  let stroke = clamp((t-105.0)/360.0,0.0,1.0);
  let retreat = clamp((t-670.0)/335.0,0.0,1.0);
  let lift = 1.0-stroke*stroke*(0.35+0.65*stroke)+retreat*(2.0-retreat);
  let travel = vec2f(7.2,-23.5)*lift*(1.0-still);
  let tool = m-travel;
  let dieOn = smoothstep(50.0,150.0,t)*(1.0-smoothstep(825.0,1038.0,t));
  let made = smoothstep(465.0,483.0,t);
  let feed = smoothstep(465.0,480.0,t);
  let afterPress = 1.0-0.16*smoothstep(670.0,850.0,t);
  let heat = feed*afterPress*(1.0-smoothstep(1280.0,1660.0,t));
  let span = mix(mix(2.0,tubeSpan,smoothstep(465.0,553.0,t)),tubeSpan,still);

  let back = box(m-vec2f(0.0,7.5),vec2f(39.7,26.5),3.2);
  var col = mix(bg,vec3f(0.072,0.096,0.132),cov(back,aa));
  let well = box(m-vec2f(0.0,17.4),vec2f(36.7,5.0),1.6);
  col = mix(col,vec3f(0.028,0.033,0.041),cov(well,aa));
  let tray = cov(box(m-vec2f(0.0,27.0),vec2f(36.7,6.65),1.65),aa);
  if (tray > 0.0) { col = mix(col,brassReturn(m,span,heat),tray); }
  let lug = box(m-vec2f(lipX,lipY-0.55),vec2f(lipHalf,1.45),0.65);
  col = mix(col,vec3f(0.119,0.098,0.075),cov(lug,aa));

  let page = cov(box(m-vec2f(0.0,-3.4),vec2f(38.6,15.1),2.3),aa);
  let stock = mix(vec3f(0.354,0.417,0.432),vec3f(0.249,0.318,0.350),smoothstep(-17.0,11.0,m.y));
  col = mix(col,stock,page);
  col = mix(col,vec3f(0.53,0.41,0.26),page*cov(abs(m.x+31.2)-1.36,aa));
  col = mix(col,vec3f(0.172,0.235,0.26),page*cov(seg(m,vec2f(-24.5,-13.5),vec2f(31.0,-13.5))-0.52,aa));
  col = mix(col,vec3f(0.77,0.65,0.46),made*cov(imprint(m-vec2f(0.68,1.0)),aa));
  col = mix(col,vec3f(0.033,0.047,0.060),made*cov(imprint(m),aa));
  let shadowDist = chase(m-0.32*travel-vec2f(0.7,1.0));
  col *= 1.0-0.25*page*dieOn*cov(shadowDist,aa+0.75+1.5*lift*(1.0-still));

  // A dark seat behind the glass, not a halo in front of the receiver.
  let tube = m-vec2f(0.0,tubeY);
  let restDist = length(vec2f(max(abs(tube.x)-tubeSpan,0.0),tube.y));
  let litDist = length(vec2f(max(abs(tube.x)-span,0.0),tube.y));
  col = mix(col,vec3f(0.048,0.052,0.063),cov(restDist-3.65,aa));
  col = mix(col,vec3f(0.183,0.081,0.040),cov(restDist-2.85,aa));
  let mantle = cov(litDist-2.85,aa);
  let core = cov(litDist-1.28,aa);
  col += heat*(mantle*vec3f(1.08,0.35,0.030)+core*vec3f(0.55,0.80,0.72));

  let frame = chase(tool);
  let steel = mix(vec3f(0.316,0.375,0.394),vec3f(0.116,0.15,0.174),smoothstep(-8.5,8.3,tool.y));
  let arris = cov(abs(box(tool,vec2f(18.4,10.0),2.7)+0.82)-0.52,aa);
  col = mix(col,steel+arris*vec3f(0.18,0.17,0.14),dieOn*cov(frame,aa));
  let foot = box(tool-vec2f(0.0,10.1),vec2f(3.45,2.15),0.82);
  let footLight = heat*(1.0-smoothstep(0.0,6.6,length(travel)))*smoothstep(9.2,12.25,tool.y);
  col = mix(col,vec3f(0.35,0.27,0.19)+footLight*vec3f(0.55,0.245,0.055),dieOn*cov(foot,aa));
  let stem = box(tool+vec2f(0.0,12.6),vec2f(3.85,4.5),1.1);
  let stemMetal = mix(vec3f(0.436,0.483,0.49),vec3f(0.185,0.237,0.27),smoothstep(-2.6,2.2,tool.x));
  col = mix(col,stemMetal,dieOn*cov(stem,aa));
  let grip = box(tool+vec2f(0.0,17.3),vec2f(8.6,3.5),2.2);
  col = mix(col,vec3f(0.112,0.17,0.205),dieOn*cov(grip,aa));
  let cover = smoothstep(0.0,94.0,t)*(1.0-smoothstep(1420.0,1800.0,t));
  return vec4f(srgb(mix(bg,col,cover)),1.0);
}

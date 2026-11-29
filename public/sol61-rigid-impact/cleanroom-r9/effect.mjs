export const VERSION='rigid-item-impact-cleanroom-sol61-r9';
export const DURATION_MS=980;
export const SFX_OFFSET_MS=0;
export const SFX_ONSET_WINDOW_MS=45;
export const DEFAULT_VARIANT='rigid:body:0.30:0.00';
export const VARIANTS=Object.freeze(['sword:blade:2.00:0.00','sword:safe-side:0.30:0.00','firearm:body:0.20:0.00','invention:body:0.30:0.00','heavy:body:0.40:0.00','rigid:body:0.30:0.00','gbo:heavy:body:4.00:0.00']);
const KIND=Object.freeze(['sword','firearm','invention','heavy','rigid']);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export function parseVariant(variant=DEFAULT_VARIANT){
 if(typeof variant!=='string')throw new TypeError('variant must be receipt string');
 const m=/^(gbo:)?(sword|firearm|invention|heavy|rigid):(blade|safe-side|body):(\d+\.\d{2}):(-?\d+\.\d{2})$/.exec(variant);
 if(!m)throw new TypeError('invalid rigid impact receipt variant');
 const gbo=!!m[1],kind=m[2],contact=m[3],damage=Number(m[4]),luck=Number(m[5]),multiplier=gbo?10:1;
 if(luck< -1||luck>1)throw new RangeError('luck out of receipt range');
 if(kind==='sword'?!['blade','safe-side'].includes(contact):contact!=='body')throw new TypeError('kind/contact mismatch');
 const bounds=contact==='blade'?[2,2]:kind==='sword'?[0.12,0.51]:kind==='firearm'?[0.08,0.36]:[0.10,0.60];
 if(damage<bounds[0]*multiplier-0.00001||damage>bounds[1]*multiplier+0.00001)throw new RangeError('damage outside kind/contact bounds');
 const durationMs=contact==='blade'?640:kind==='heavy'?980:kind==='firearm'?740:820;
 return {variant,gbo,kind,kindIndex:KIND.indexOf(kind),contact,contactIndex:['blade','safe-side','body'].indexOf(contact),damage,luck,durationMs,graphicsMultiplier:gbo?2.2:1,damageMultiplier:multiplier};
}
export const durationForVariant=v=>parseVariant(v).durationMs;
export function phaseAt(elapsedMs,variant=DEFAULT_VARIANT){
 const v=parseVariant(variant);if(!Number.isFinite(elapsedMs))throw new TypeError('finite elapsedMs required');
 const alive=elapsedMs>0&&elapsedMs<v.durationMs;
 const attack=v.contact==='blade'?16:26,contactEnd=v.contact==='blade'?75:v.kind==='heavy'?142:105;
 const reboundEnd=v.contact==='blade'?250:v.kind==='heavy'?440:330;
 const envelope=alive?smooth(elapsedMs/attack)*smooth((v.durationMs-elapsedMs)/(v.durationMs-reboundEnd))*Math.exp(-elapsedMs/v.durationMs*0.65):0;
 return {phase:elapsedMs<=0?'idle':elapsedMs>=v.durationMs?'ended':elapsedMs<contactEnd?'compression':elapsedMs<reboundEnd?'recoil':'dissipation',alive,elapsedMs,durationMs:v.durationMs,progress:clamp(elapsedMs/v.durationMs),envelope};
}
export function frameState({elapsedMs,variant=DEFAULT_VARIANT,sourceEnabled=true,observerEnabled=true}={}){
 const v=parseVariant(variant),p=phaseAt(elapsedMs,variant),t=elapsedMs/1000;
 const compression=smooth(t/(v.kind==='heavy'?0.142:0.105));
 const recoil=smooth((t-(v.contact==='blade'?0.055:0.10))/(v.kind==='heavy'?0.40:v.contact==='blade'?0.335:0.29));
 return {...v,...p,compression,recoil,sourceEnabled,observerEnabled,incomingDirection:null,surfaceNormal:null,victimDisplacement:0};
}
export const SFX=Object.freeze({offsetMs:0,onsetWindowMs:SFX_ONSET_WINDOW_MS,onsetPolicy:'first-completed-positive-frame-within-window-else-skip-whole-cause',kind:'original-synthesized-contact-friction-and-damped-rigid-modes',channels:1,sampleRate:48000,normalListening:'NOT_RUN',oneShotPerReceipt:true,verifyHardMute:true});
export function synthesizeSfx({variant=DEFAULT_VARIANT,sampleRate=48000,verify=false}={}){
 const v=parseVariant(variant);if(!Number.isInteger(sampleRate)||sampleRate<8000||sampleRate>192000)throw new RangeError('sampleRate');
 const pcm=new Float32Array(Math.round(sampleRate*v.durationMs/1000));
 if(!verify){let seed=0x19d4267a,low=0,mid=0;
  const frequencies=v.contact==='blade'?[1180,1733,2489]:v.kind==='firearm'?[360,973,1411]:v.kind==='invention'?[287,681,1217]:v.kind==='heavy'?[74,167,319]:v.contact==='safe-side'?[179,431,829]:[211,587,1093];
  const damping=v.contact==='blade'?[14,22,35]:v.kind==='heavy'?[6,12,21]:[10,19,29];
  for(let i=0;i<pcm.length;i++){const t=i/sampleRate;seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;const n=(seed>>>0)/2147483648-1;low+=0.025*(n-low);mid+=0.28*(n-mid);
   const contactImpulse=(mid-low)*Math.exp(-t*(v.contact==='blade'?62:95))*(v.contact==='blade'?0.28:0.56);
   const friction=(mid-low)*Math.exp(-Math.pow((t-(v.contact==='blade'?0.07:0.10))/(v.contact==='blade'?0.055:0.04),2))*(v.contact==='blade'?0.14:0.065);
   let modal=0;for(let j=0;j<3;j++)modal+=Math.sin(2*Math.PI*frequencies[j]*t)*Math.exp(-damping[j]*t)/(j+1);
   const body=low*Math.exp(-t*(v.kind==='heavy'?11:24))*0.65;
   const env=smooth(t/0.0015)*smooth((v.durationMs/1000-t)/0.10);
   pcm[i]=clamp((contactImpulse+friction+modal*0.095+body)*env*(v.gbo?1.15:1),-0.92,0.92);
  }
  if(pcm.length){pcm[0]=0;pcm[pcm.length-1]=0;}
 }
 return {sampleRate,channels:[pcm],durationMs:v.durationMs,muted:!!verify};
}
export const WGSL = "struct Params {\n  actor: vec4f,\n  contact: vec4f,\n  clock: vec4f,\n  motion: vec4f,\n}\n@group(0) @binding(0) var<uniform> u: Params;\n@group(0) @binding(1) var actorSampler: sampler;\n@group(0) @binding(2) var actorImage: texture_2d<f32>;\n\n@vertex fn vs(@builtin(vertex_index) index: u32) -> @builtin(position) vec4f {\n  let p = array<vec2f, 3>(vec2f(-1., -1.), vec2f(3., -1.), vec2f(-1., 3.));\n  return vec4f(p[index], 0., 1.);\n}\n\nfn linearRGB(s: vec3f) -> vec3f {\n  return select(s / 12.92, pow((s + 0.055) / 1.055, vec3f(2.4)), s > vec3f(0.04045));\n}\nfn encodedRGB(l: vec3f) -> vec3f {\n  let c = clamp(l, vec3f(0.), vec3f(1.));\n  return select(12.92 * c, 1.055 * pow(c, vec3f(1. / 2.4)) - 0.055, c > vec3f(0.0031308));\n}\nfn actorTap(i: vec2i, size: vec2i) -> vec4f {\n  let uv = (vec2f(clamp(i, vec2i(0), size - vec2i(1))) + vec2f(0.5)) / vec2f(size);\n  let t = textureSampleLevel(actorImage, actorSampler, uv, 0.);\n  return vec4f(linearRGB(t.rgb) * t.a, t.a);\n}\nfn actorAt(px: vec2f) -> vec4f {\n  let uv = (px - u.actor.xy) / u.actor.zw + vec2f(0.5);\n  if (any(uv < vec2f(0.)) || any(uv >= vec2f(1.))) { return vec4f(0.); }\n  let size = vec2i(textureDimensions(actorImage, 0));\n  let texel = uv * vec2f(size) - vec2f(0.5);\n  let i = vec2i(floor(texel));\n  let f = fract(texel);\n  let a = mix(actorTap(i, size), actorTap(i + vec2i(1, 0), size), f.x);\n  let b = mix(actorTap(i + vec2i(0, 1), size), actorTap(i + vec2i(1, 1), size), f.x);\n  return mix(a, b, f.y);\n}\n\nfn compact(q: vec2f) -> f32 {\n  let v = max(0., 1. - dot(q, q));\n  return v * v;\n}\nstruct Medium {\n  tau: vec2f,\n  emitted: vec2f,\n  spill: vec2f,\n}\nfn add(a: Medium, b: Medium) -> Medium {\n  return Medium(a.tau + b.tau, a.emitted + b.emitted, a.spill + b.spill);\n}\nstruct SectionFrame {\n  p: vec2f,\n  d: vec2f,\n  axis: vec2f,\n  head: f32,\n}\n\n// R8 compact sections: squaredness, chamfer, shoulder weight, bow.\nfn section(f: SectionFrame, center: vec2f, halfSize: vec2f, density: f32,\n           energy: f32, front: f32, style: vec4f) -> Medium {\n  var tau = vec2f(0.);\n  var emitted = vec2f(0.);\n  let rr = dot(f.p, f.p);\n  if (rr < 1.) {\n    var q = (f.p - center) / halfSize;\n    if (u.clock.y == 0.) {\n      let upper = smoothstep(0., 0.36, -f.p.x);\n      q.x *= 1. + upper * (0.24 + 0.76 * f.head);\n      q.y -= upper * (0.13 + 0.43 * f.head);\n    }\n    q.y -= style.w * q.x * q.x;\n    let qq = q * q;\n    let corner = 0.77 * (abs(q.x) + abs(q.y));\n    let s = mix(mix(dot(q, q), dot(qq, qq), style.x), corner * corner, style.y);\n    if (s < 1.) {\n      let v = 1. - s;\n      let rim = 1. - smoothstep(0.88, 1., sqrt(rr));\n      let lip = smoothstep(0.24, 0.49, s) * (1. - smoothstep(0.68, 0.94, s));\n      var column = u.clock.w * density * rim * v * sqrt(v) * (1. + 1.48 * s);\n      column *= mix(1., 0.25 + 1.08 * lip, style.z);\n      var viewShare = front;\n      if (u.clock.y == 0.) {\n        let away = smoothstep(0.035, 0.28, sqrt(rr));\n        column *= 1. - 0.40 * f.head * away;\n        viewShare *= 1. - f.head * (0.24 + 0.69 * away);\n      }\n      let plane = (1. - smoothstep(0.32, 0.69, abs(q.y))) * (1. - smoothstep(0.48, 0.94, s));\n      let shoulder = lip * smoothstep(0.28, 0.70, q.y);\n      let faceRelief = max(plane, 0.59 * shoulder);\n      let relief = mix(faceRelief, max(0.12 * plane, lip), style.z);\n      tau = column * vec2f(1. - viewShare, viewShare);\n      emitted = tau * energy * (0.14 + 0.86 * relief);\n    }\n  }\n  var spill = vec2f(0.);\n  if (u.contact.w > 0.5) {\n    let h = u.actor.w;\n    let radius = u.contact.z;\n    let across = vec2f(-f.axis.y, f.axis.x);\n    let dist = f.d - (f.axis * center.x + across * center.y) * radius;\n    let reach = max(halfSize.x, halfSize.y) * radius;\n    let rel = halfSize * radius / h;\n    let area = rel.x * rel.y;\n    let flux = u.clock.w * density * energy * (area / (area + 0.023));\n    let wall = compact(dist / (0.16 * h + 1.20 * reach));\n    let ground = compact(dist / (0.46 * h + 0.96 * reach));\n    let z = 0.29 * h;\n    let incidence = z / length(vec3f(dist, z));\n    spill = flux * vec2f(0.022 * wall, 0.105 * ground * incidence);\n  }\n  return Medium(tau, emitted, spill);\n}\n\nfn bladeMaterial(f: SectionFrame, t: f32) -> Medium {\n  let press = smoothstep(0., 0.073, t);\n  let open = smoothstep(0.024, 0.210, t);\n  let ease = smoothstep(0.30, 1., u.motion.y);\n  let transfer = smoothstep(0.030, 0.142, t);\n  let crest = section(f, vec2f(0.), vec2f(0.143, 0.120),\n      1.02 * (1. - 0.92 * smoothstep(0.028, 0.178, t)), 0.85, 0.67,\n      vec4f(0.61, 0.13, 0., 0.));\n  let face = section(f, vec2f(0.), vec2f(0.302 + 0.215 * press - 0.076 * open, 0.195 - 0.028 * press),\n      1.76 * (1. - 0.82 * transfer), 0.81 - 0.20 * open, 0.63,\n      vec4f(0.42, 0.09, 0., 0.17));\n  let hold = (1. - 0.53 * ease) * exp(-0.95 * t);\n  let leftOpen = smoothstep(0.026, 0.194, t);\n  let rightOpen = smoothstep(0.039, 0.239, t);\n  let folded = section(f, vec2f(-0.34, 0.25) * leftOpen,\n      vec2f(0.245, 0.132) * (1. - 0.19 * ease),\n      1.13 * smoothstep(0.022, 0.117, t) * hold, 0.68, 0.59,\n      vec4f(0.52, 0.11, 0.19, -0.23 * leftOpen));\n  let lower = section(f, vec2f(0.527, -0.112) * rightOpen,\n      vec2f(0.287, 0.155) * (1. - 0.17 * ease),\n      1.29 * smoothstep(0.033, 0.153, t) * hold, 0.73, 0.66,\n      vec4f(0.51, 0.09, 0.08, 0.23 * rightOpen));\n  return add(add(crest, face), add(folded, lower));\n}\n\n// An open face y(x). Its finite column lies inward (smaller y).\n// x is normalized by the current half-span; none of these axes is a hit normal.\nstruct Sheet {\n  span: f32,\n  advance: f32,\n  bow: f32,\n  tilt: f32,\n  depth: f32,\n  returnDepth: f32,\n  density: f32,\n  radiance: f32,\n}\nfn sheetFace(s: Sheet, x: f32) -> f32 {\n  return s.advance - s.bow * x * x + s.tilt * x + 0.046 * x * x * x;\n}\nfn sheetDepth(s: Sheet, x: f32) -> f32 {\n  return s.depth * (1. - 0.40 * x * x + 0.13 * x);\n}\nfn sheetShoulder(x: f32) -> f32 {\n  return (1. - smoothstep(0.51, 1., abs(x))) * (0.82 + 0.18 * x);\n}\nfn fixtureShelter(p: vec2f) -> f32 {\n  let halfAspect = 0.5 * u.actor.z / u.actor.w;\n  let across = 1. - smoothstep(0.56, 1.22, abs(p.x) / halfAspect);\n  let height = smoothstep(-0.59, -0.42, p.y) * (1. - smoothstep(0.42, 0.61, p.y));\n  return across * height;\n}\n\n// Integrate secondary receive with five fixed quadrature nodes on the same\n// sheet, at its luminous shoulder. Broad overlapping kernels do not draw edges.\nfn sheetReceive(f: SectionFrame, s: Sheet) -> vec2f {\n  if (u.contact.w <= 0.5) { return vec2f(0.); }\n  let h = u.actor.w;\n  let radius = u.contact.z;\n  let z = 0.29 * h;\n  var result = vec2f(0.);\n  for (var i = 0; i < 5; i += 1) {\n    let x = (f32(i) - 2.) * 0.36;\n    let depth = sheetDepth(s, x);\n    let node = vec2f(s.span * x, sheetFace(s, x) - 0.30 * depth);\n    let delta = f.d - node * radius;\n    let area = (0.36 * s.span * radius / h) * (depth * radius / h);\n    let wall = compact(delta / (0.18 * h + 0.36 * s.span * radius));\n    let ground = compact(delta / (0.42 * h + 0.42 * s.span * radius));\n    let incidence = z / length(vec3f(delta, z));\n    let flux = u.clock.w * s.density * s.radiance * sheetShoulder(x) * area / (area + 0.038);\n    result += flux * vec2f(0.010 * wall, 0.041 * ground * incidence);\n  }\n  return result;\n}\nfn sheetMaterial(f: SectionFrame, s: Sheet, shelter: f32) -> Medium {\n  var tau = vec2f(0.);\n  var emitted = vec2f(0.);\n  let x = f.p.x / s.span;\n  if (abs(x) < 1.) {\n    let inward = sheetFace(s, x) - f.p.y;\n    let depth = sheetDepth(s, x);\n    let q = inward / depth;\n    let entry = smoothstep(0., 0.22, q);\n    let main = 1. - smoothstep(0.31, 1., q);\n    let trail = 1. - smoothstep(0.28, 1., inward / (depth + s.returnDepth));\n    let column = u.clock.w * s.density * sheetShoulder(x) * entry * (0.80 * main + 0.20 * trail);\n    // Extinction extends farther inward than the bright shoulder. The face\n    // crest is a depth share of this column, not a second bright outline.\n    let face = smoothstep(0.04, 0.25, q) * (1. - smoothstep(0.40, 0.86, q));\n    let flank = smoothstep(0.16, 0.73, abs(x));\n    let nearShare = mix(0.020 + 0.060 * face * flank,\n                        0.16 + face * (0.16 + 0.20 * flank), 1. - shelter);\n    tau = column * vec2f(1. - nearShare, nearShare);\n    let level = s.radiance * (0.21 + 0.79 * face);\n    emitted = tau * level;\n  }\n  return Medium(tau, emitted, sheetReceive(f, s));\n}\nfn heavyMaterial(f: SectionFrame, t: f32, fixture: vec2f) -> Medium {\n  let boost = u.motion.z > 0.5;\n  let reach = select(0.80, 1.17, boost);\n  let transfer = smoothstep(0.018, 0.171, t);\n  let opening = 1. - exp(-4.8 * t);\n  let drift = smoothstep(0.135, 0.980, t);\n  let settle = smoothstep(0.27, 0.980, t);\n  let shelter = fixtureShelter(fixture);\n  let seat = section(f, vec2f(0.),\n      vec2f(0.179 + 0.030 * u.motion.x, mix(0.126, 0.074, transfer)) * select(1., 1.12, boost),\n      select(1.83, 2.42, boost) * (1. - 0.94 * transfer) * exp(-1.9 * t),\n      select(0.74, 0.85, boost) * (1. - 0.26 * transfer), 0.72,\n      vec4f(0.57, 0.14, 0., 0.09));\n  let s = Sheet(\n      reach * (0.40 + 0.59 * opening + 0.15 * drift),\n      reach * (0.124 + 0.47 * opening + 0.19 * drift),\n      reach * (0.062 + 0.31 * opening + 0.10 * drift),\n      0.026 + 0.088 * opening,\n      reach * (0.30 + 0.11 * opening - 0.10 * settle),\n      0.47 * reach * opening,\n      select(1.33, 2.46, boost) * (0.50 + 0.50 * transfer) * (1. - 0.44 * settle),\n      select(0.66, 0.86, boost) * (1. - 0.26 * settle));\n  return add(seat, sheetMaterial(f, s, shelter));\n}\n\nfn firearmMaterial(f: SectionFrame, t: f32) -> Medium {\n  let seatRelease = smoothstep(0.047, 0.141, t);\n  let stepOut = smoothstep(0.026, 0.102, t);\n  let brake = smoothstep(0.097, 0.241, t);\n  let seat = section(f, vec2f(0.), vec2f(0.292 + 0.032 * u.motion.x, 0.129 - 0.024 * seatRelease),\n      1.89 * (1. - 0.91 * seatRelease) * exp(-2.8 * t),\n      0.81, 0.67, vec4f(0.99, 0.02, 0., 0.));\n  let shelf = section(f, vec2f(0.081, 0.151) * stepOut,\n      vec2f(0.272 - 0.060 * brake, 0.086),\n      1.53 * stepOut * (1. - 0.97 * brake) * exp(-2.1 * t),\n      0.76, 0.62, vec4f(0.99, 0.03, 0., 0.));\n  return add(seat, shelf);\n}\n\n// Linear shear and unequal cross-section heights on opposite ends of a\n// compact plane. The origin is fixed; the remap does not move the receiver.\nfn wedge(f: SectionFrame, center: vec2f, size: vec2f, density: f32,\n         energy: f32, nearShare: f32, fold: f32) -> Medium {\n  let local = f.p - center;\n  let taper = mix(1.19, 0.45, smoothstep(-0.84, 0.89, local.x / size.x));\n  let mapped = center + vec2f(local.x, (local.y - fold * local.x) / taper);\n  let warped = SectionFrame(mapped, f.d, f.axis, f.head);\n  return section(warped, center, size, density, energy, nearShare, vec4f(0.75, 0.74, 0., 0.));\n}\nfn rigidMaterial(f: SectionFrame, t: f32, fixture: vec2f) -> Medium {\n  let splitA = smoothstep(0.046, 0.228, t);\n  let splitB = smoothstep(0.106, 0.382, t);\n  let drift = smoothstep(0.25, 0.72, t);\n  let live = (1. - 0.46 * smoothstep(0.34, 0.81, t)) * exp(-0.80 * t);\n  let shelter = fixtureShelter(fixture);\n  let seat = wedge(f, vec2f(0.), vec2f(0.396 + 0.048 * u.motion.x, 0.208),\n      1.87 * (1. - 0.61 * splitA - 0.28 * splitB), 0.80, 0.61, -0.27);\n  let a = wedge(f, vec2f(-0.331, 0.180) * splitA + vec2f(-0.086, 0.027) * drift,\n      vec2f(0.323, 0.143), 1.47 * splitA * live, 0.75, mix(0.65, 0.51, shelter), -0.19);\n  let b = wedge(f, vec2f(0.458, -0.153) * splitB + vec2f(0.071, 0.) * drift,\n      vec2f(0.244, 0.123), 1.29 * splitB * live, 0.70, mix(0.60, 0.49, shelter), 0.30);\n  return add(add(seat, a), b);\n}\n\nfn bodyMaterial(f: SectionFrame, t: f32, fixture: vec2f) -> Medium {\n  let c = u.motion.x;\n  let r = u.motion.y;\n  let fade = (1. - 0.52 * smoothstep(0.33, 0.99, r)) * exp(-1.03 * t);\n  if (u.clock.y == 1.) {\n    let open = smoothstep(0.066, 0.325, t);\n    let face = section(f, vec2f(0.), vec2f(0.388 + 0.124 * c, 0.189),\n        1.71 * (1. - 0.77 * open), 0.77, 0.63, vec4f(0.78, 0.12, 0., 0.));\n    let a = section(f, vec2f(-0.38, 0.095) * open, vec2f(0.281, 0.143),\n        1.08 * open * fade, 0.66, 0.62, vec4f(0.72, 0.13, 0.17, 0.14));\n    let b = section(f, vec2f(0.43, -0.036) * open, vec2f(0.244, 0.144),\n        0.90 * open * fade, 0.64, 0.58, vec4f(0.66, 0.14, 0.21, -0.10));\n    return add(add(face, a), b);\n  }\n  if (u.clock.z == 1.) { return firearmMaterial(f, t); }\n  if (u.clock.z == 2.) {\n    let open = smoothstep(0.030, 0.300, t);\n    let core = section(f, vec2f(0.), vec2f(0.305 + 0.046 * c, 0.244),\n        1.67 * (1. - 0.79 * open), 0.78, 0.63,\n        vec4f(0.48, 0.10, 0., 0.11));\n    let shell = section(f, vec2f(0.025, 0.100) * open,\n        vec2f(0.321 + 0.325 * open, 0.257 + 0.171 * open),\n        1.48 * smoothstep(0.020, 0.161, t) * fade, 0.72, 0.54,\n        vec4f(0.41, 0.09, 0.93, 0.18 * open));\n    return add(core, shell);\n  }\n  return rigidMaterial(f, t, fixture);\n}\n\nfn material(d: vec2f, fixture: vec2f) -> Medium {\n  var axis = vec2f(1., 0.);\n  var head = 0.;\n  if (u.clock.y == 0.) {\n    axis = normalize(vec2f(0.36, 0.93));\n    let headOffset = (fixture - vec2f(0., -0.345)) / vec2f(0.206, 0.207);\n    head = 1. - smoothstep(0.20, 1.20, length(headOffset));\n  } else if (u.clock.z == 4.) {\n    axis = normalize(vec2f(0.86, 0.51));\n  }\n  let local = d / u.contact.z;\n  let p = vec2f(dot(local, axis), dot(local, vec2f(-axis.y, axis.x)));\n  let f = SectionFrame(p, d, axis, head);\n  if (u.clock.y == 0.) { return bladeMaterial(f, u.clock.x); }\n  if (u.clock.z == 3.) { return heavyMaterial(f, u.clock.x, fixture); }\n  return bodyMaterial(f, u.clock.x, fixture);\n}\n\nfn lost(tau: f32, tr: f32) -> f32 {\n  if (tau < 0.01) { return tau * (1. - tau * (0.5 - tau / 6.)); }\n  return 1. - tr;\n}\n\n@fragment fn fs(@builtin(position) position: vec4f) -> @location(0) vec4f {\n  let px = position.xy;\n  let foot = u.actor.xy + vec2f(0., 0.5 * u.actor.w);\n  let g = (px - foot) / u.actor.w;\n  let floorMask = compact((g + vec2f(0., 0.046)) / vec2f(0.67, 0.60));\n  let shadow = compact((g - vec2f(0., 0.006)) / vec2f(0.27, 0.065));\n  let a = actorAt(px);\n  var behind = linearRGB(vec3f(8., 11., 16.) / 255.)\n             + vec3f(0.0035, 0.0040, 0.0047) * floorMask * (1. - 0.88 * shadow);\n  let d = px - u.contact.xy;\n  let limit = 2.1 * u.contact.z + select(0., 0.54 * u.actor.w, u.contact.w > 0.5);\n  if (u.clock.w <= 0. || any(abs(d) >= vec2f(limit))) {\n    return vec4f(encodedRGB(behind * (1. - a.a) + a.rgb), 1.);\n  }\n\n  let m = material(d, (px - u.actor.xy) / u.actor.w);\n  if (all(m.tau == vec2f(0.)) && all(m.spill == vec2f(0.))) {\n    return vec4f(encodedRGB(behind * (1. - a.a) + a.rgb), 1.);\n  }\n  var tint = vec3f(1., 0.81, 0.62);\n  if (u.clock.y == 0.) { tint = vec3f(0.76, 0.88, 1.); }\n  if (u.clock.y == 1.) { tint = vec3f(1., 0.86, 0.65); }\n  if (u.clock.z == 1.) { tint = vec3f(0.71, 0.84, 0.98); }\n  if (u.clock.z == 2.) { tint = vec3f(0.72, 0.95, 0.88); }\n  if (u.clock.z == 3.) { tint = vec3f(1., 0.74, 0.52); }\n  behind += tint * (m.spill.x + floorMask * (1. - 0.64 * shadow) * m.spill.y);\n\n  let tr = exp(-m.tau);\n  let backL = tint * vec3f(0.92, 0.97, 1.) * (m.emitted.x / max(m.tau.x, 1e-8));\n  let frontL = tint * (m.emitted.y / max(m.tau.y, 1e-8));\n  let backWeight = lost(m.tau.x, tr.x);\n  let frontWeight = lost(m.tau.y, tr.y);\n  let rear = behind * tr.x + backL * backWeight;\n\n  var figure = a.rgb;\n  if (a.a > 0. && m.tau.y > 0.) {\n    let z = 0.24 * u.actor.w;\n    let incidence = z / length(vec3f(d, z));\n    let incident = frontL * (frontWeight * incidence);\n    figure += incident * (0.130 * a.rgb + vec3f(0.020 * a.a));\n  }\n  let between = rear * (1. - a.a) + figure;\n  let scene = between * tr.y + frontL * frontWeight;\n  return vec4f(encodedRGB(scene), 1.);\n}";
export function createRenderer({device, format = 'bgra8unorm', actorTexture} = {}) {
  if (!device || typeof device.createShaderModule !== 'function' ||
      typeof device.createRenderPipelineAsync !== 'function' || !device.queue) {
    throw new TypeError('GPUDevice required');
  }
  if (format !== 'bgra8unorm' && format !== 'rgba8unorm') {
    throw new TypeError('expected a non-sRGB rgba8unorm or bgra8unorm target');
  }
  if (!actorTexture || typeof actorTexture.createView !== 'function' ||
      actorTexture.format !== 'rgba8unorm' || actorTexture.dimension !== '2d' ||
      actorTexture.depthOrArrayLayers !== 1 || actorTexture.sampleCount !== 1 ||
      (actorTexture.usage & 4) === 0) {
    throw new TypeError('actorTexture must be a single-layer rgba8unorm 2D texture with TEXTURE_BINDING usage');
  }

  let disposed = false, ready = false;
  let uniform, pipeline, group;
  const data = new Float32Array(16);
  const module = device.createShaderModule({label: VERSION, code: WGSL});
  const diagnosticsReady = module.getCompilationInfo().then(async info => {
    const messages = Array.from(info.messages, m => ({
      message: m.message, type: m.type, lineNum: m.lineNum, linePos: m.linePos,
      offset: m.offset, length: m.length
    }));
    if (messages.some(m => m.type === 'error')) {
      throw Object.assign(new Error('WGSL diagnostics failed'), {messages});
    }
    if (disposed) return {messages, source: VERSION};
    try {
      pipeline = await device.createRenderPipelineAsync({
        label: VERSION, layout: 'auto', vertex: {module, entryPoint: 'vs'},
        fragment: {module, entryPoint: 'fs', targets: [{format}]},
        primitive: {topology: 'triangle-list'}
      });
      if (!disposed) {
        const sampler = device.createSampler({magFilter: 'nearest', minFilter: 'nearest', mipmapFilter: 'nearest'});
        const actorView = actorTexture.createView({dimension: '2d', baseMipLevel: 0, mipLevelCount: 1});
        uniform = device.createBuffer({label: VERSION + '-uniform', size: 64, usage: 72});
        group = device.createBindGroup({layout: pipeline.getBindGroupLayout(0), entries: [
          {binding: 0, resource: {buffer: uniform}},
          {binding: 1, resource: sampler},
          {binding: 2, resource: actorView}
        ]});
        ready = true;
      }
    } catch (cause) {
      uniform?.destroy();
      uniform = undefined;
      throw Object.assign(new Error('R6 renderer initialization failed', {cause}), {messages});
    }
    return {messages, source: VERSION};
  });

  const coordinate = x => Number.isFinite(x) && Math.abs(x) <= 2 ** 24;
  const extent = x => coordinate(x) && x >= 2 ** -16;
  function render({encoder, view, width, height, elapsedMs, variant = DEFAULT_VARIANT,
                   actor, contact, sourceEnabled = true, observerEnabled = true} = {}) {
    if (disposed) throw new Error('renderer destroyed');
    if (!ready) throw new Error('await successful diagnosticsReady before render');
    if (!encoder || typeof encoder.beginRenderPass !== 'function' || !view) {
      throw new TypeError('encoder and target view required');
    }
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
        width > device.limits.maxTextureDimension2D || height > device.limits.maxTextureDimension2D) {
      throw new RangeError('positive integer backing viewport within device limits required');
    }
    if (typeof sourceEnabled !== 'boolean' || typeof observerEnabled !== 'boolean') {
      throw new TypeError('sourceEnabled and observerEnabled must be boolean');
    }
    if (!actor || !coordinate(actor.x) || !coordinate(actor.y) || !extent(actor.height) ||
        !extent(actor.width) || Math.abs(actor.width / actor.height - 134 / 222) > 1e-5) {
      throw new RangeError('actor must supply a finite backing-pixel rectangle with 134:222 aspect');
    }
    if (!contact || !coordinate(contact.x) || !coordinate(contact.y) || !extent(contact.radius)) {
      throw new RangeError('explicit finite backing-pixel contact center and positive radius required');
    }
    const state = frameState({elapsedMs, variant, sourceEnabled, observerEnabled});
    const live = state.alive && sourceEnabled;
    data.set([actor.x, actor.y, actor.width, actor.height,
              contact.x, contact.y, contact.radius, observerEnabled ? 1 : 0,
              live ? elapsedMs / 1000 : 0, state.contactIndex, state.kindIndex, live ? state.envelope : 0,
              live ? state.compression : 0, live ? state.recoil : 0, state.gbo ? 1 : 0, 0]);
    device.queue.writeBuffer(uniform, 0, data);
    const pass = encoder.beginRenderPass({label: VERSION, colorAttachments: [
      {view, loadOp: 'load', storeOp: 'store'}
    ]});
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    pass.draw(3);
    pass.end();
    return 1;
  }

  return {diagnosticsReady, render, destroy() {
    if (disposed) return;
    disposed = true;
    ready = false;
    uniform?.destroy();
    uniform = undefined;
    group = undefined;
    pipeline = undefined;
  }};
}

export const VERSION='rigid-item-impact-cleanroom-sol61-r10';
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
export const WGSL = "struct Params {\n  actor: vec4f,\n  contact: vec4f,\n  clock: vec4f,\n  motion: vec4f,\n}\n@group(0) @binding(0) var<uniform> u: Params;\n@group(0) @binding(1) var actorSampler: sampler;\n@group(0) @binding(2) var actorImage: texture_2d<f32>;\n\n@vertex fn vs(@builtin(vertex_index) index: u32) -> @builtin(position) vec4f {\n  let p = array<vec2f, 3>(vec2f(-1., -1.), vec2f(3., -1.), vec2f(-1., 3.));\n  return vec4f(p[index], 0., 1.);\n}\n\nfn linearRGB(s: vec3f) -> vec3f {\n  return select(s / 12.92, pow((s + 0.055) / 1.055, vec3f(2.4)), s > vec3f(0.04045));\n}\nfn encodedRGB(l: vec3f) -> vec3f {\n  let c = clamp(l, vec3f(0.), vec3f(1.));\n  return select(12.92 * c, 1.055 * pow(c, vec3f(1. / 2.4)) - 0.055, c > vec3f(0.0031308));\n}\nfn actorTap(i: vec2i, size: vec2i) -> vec4f {\n  let uv = (vec2f(clamp(i, vec2i(0), size - vec2i(1))) + vec2f(0.5)) / vec2f(size);\n  let t = textureSampleLevel(actorImage, actorSampler, uv, 0.);\n  return vec4f(linearRGB(t.rgb) * t.a, t.a);\n}\nfn actorAt(px: vec2f) -> vec4f {\n  let uv = (px - u.actor.xy) / u.actor.zw + vec2f(0.5);\n  if (any(uv < vec2f(0.)) || any(uv >= vec2f(1.))) { return vec4f(0.); }\n  let size = vec2i(textureDimensions(actorImage, 0));\n  let texel = uv * vec2f(size) - vec2f(0.5);\n  let i = vec2i(floor(texel));\n  let f = fract(texel);\n  let a = mix(actorTap(i, size), actorTap(i + vec2i(1, 0), size), f.x);\n  let b = mix(actorTap(i + vec2i(0, 1), size), actorTap(i + vec2i(1, 1), size), f.x);\n  return mix(a, b, f.y);\n}\n\nfn compact(q: vec2f) -> f32 {\n  let v = max(0., 1. - dot(q, q));\n  return v * v;\n}\nfn lost(tau: f32, tr: f32) -> f32 {\n  if (tau < 0.01) { return tau * (1. - tau * (0.5 - tau / 6.)); }\n  return 1. - tr;\n}\nstruct Medium {\n  tau: vec2f,\n  emitted: vec2f,\n  spill: vec2f,\n  receive: f32,\n}\nfn add(a: Medium, b: Medium) -> Medium {\n  return Medium(a.tau + b.tau, a.emitted + b.emitted, a.spill + b.spill, a.receive + b.receive);\n}\nstruct SectionFrame {\n  p: vec2f,\n  d: vec2f,\n  axis: vec2f,\n  head: f32,\n}\n\n// Unchanged R9 sections for blade, safe-side and invention.\nfn section(f: SectionFrame, center: vec2f, halfSize: vec2f, density: f32,\n           energy: f32, front: f32, style: vec4f) -> Medium {\n  var tau = vec2f(0.);\n  var emitted = vec2f(0.);\n  let rr = dot(f.p, f.p);\n  if (rr < 1.) {\n    var q = (f.p - center) / halfSize;\n    if (u.clock.y == 0.) {\n      let upper = smoothstep(0., 0.36, -f.p.x);\n      q.x *= 1. + upper * (0.24 + 0.76 * f.head);\n      q.y -= upper * (0.13 + 0.43 * f.head);\n    }\n    q.y -= style.w * q.x * q.x;\n    let qq = q * q;\n    let corner = 0.77 * (abs(q.x) + abs(q.y));\n    let s = mix(mix(dot(q, q), dot(qq, qq), style.x), corner * corner, style.y);\n    if (s < 1.) {\n      let v = 1. - s;\n      let rim = 1. - smoothstep(0.88, 1., sqrt(rr));\n      let lip = smoothstep(0.24, 0.49, s) * (1. - smoothstep(0.68, 0.94, s));\n      var column = u.clock.w * density * rim * v * sqrt(v) * (1. + 1.48 * s);\n      column *= mix(1., 0.25 + 1.08 * lip, style.z);\n      var viewShare = front;\n      if (u.clock.y == 0.) {\n        let away = smoothstep(0.035, 0.28, sqrt(rr));\n        column *= 1. - 0.40 * f.head * away;\n        viewShare *= 1. - f.head * (0.24 + 0.69 * away);\n      }\n      let plane = (1. - smoothstep(0.32, 0.69, abs(q.y))) * (1. - smoothstep(0.48, 0.94, s));\n      let shoulder = lip * smoothstep(0.28, 0.70, q.y);\n      let faceRelief = max(plane, 0.59 * shoulder);\n      let relief = mix(faceRelief, max(0.12 * plane, lip), style.z);\n      tau = column * vec2f(1. - viewShare, viewShare);\n      emitted = tau * energy * (0.14 + 0.86 * relief);\n    }\n  }\n  var spill = vec2f(0.);\n  if (u.contact.w > 0.5) {\n    let h = u.actor.w;\n    let radius = u.contact.z;\n    let across = vec2f(-f.axis.y, f.axis.x);\n    let dist = f.d - (f.axis * center.x + across * center.y) * radius;\n    let reach = max(halfSize.x, halfSize.y) * radius;\n    let rel = halfSize * radius / h;\n    let area = rel.x * rel.y;\n    let flux = u.clock.w * density * energy * (area / (area + 0.023));\n    let wall = compact(dist / (0.16 * h + 1.20 * reach));\n    let ground = compact(dist / (0.46 * h + 0.96 * reach));\n    let z = 0.29 * h;\n    let incidence = z / length(vec3f(dist, z));\n    spill = flux * vec2f(0.022 * wall, 0.105 * ground * incidence);\n  }\n  return Medium(tau, emitted, spill, 0.);\n}\n\nfn bladeMaterial(f: SectionFrame, t: f32) -> Medium {\n  let press = smoothstep(0., 0.073, t);\n  let open = smoothstep(0.024, 0.210, t);\n  let ease = smoothstep(0.30, 1., u.motion.y);\n  let transfer = smoothstep(0.030, 0.142, t);\n  let crest = section(f, vec2f(0.), vec2f(0.143, 0.120),\n      1.02 * (1. - 0.92 * smoothstep(0.028, 0.178, t)), 0.85, 0.67,\n      vec4f(0.61, 0.13, 0., 0.));\n  let face = section(f, vec2f(0.), vec2f(0.302 + 0.215 * press - 0.076 * open, 0.195 - 0.028 * press),\n      1.76 * (1. - 0.82 * transfer), 0.81 - 0.20 * open, 0.63,\n      vec4f(0.42, 0.09, 0., 0.17));\n  let hold = (1. - 0.53 * ease) * exp(-0.95 * t);\n  let leftOpen = smoothstep(0.026, 0.194, t);\n  let rightOpen = smoothstep(0.039, 0.239, t);\n  let folded = section(f, vec2f(-0.34, 0.25) * leftOpen,\n      vec2f(0.245, 0.132) * (1. - 0.19 * ease),\n      1.13 * smoothstep(0.022, 0.117, t) * hold, 0.68, 0.59,\n      vec4f(0.52, 0.11, 0.19, -0.23 * leftOpen));\n  let lower = section(f, vec2f(0.527, -0.112) * rightOpen,\n      vec2f(0.287, 0.155) * (1. - 0.17 * ease),\n      1.29 * smoothstep(0.033, 0.153, t) * hold, 0.73, 0.66,\n      vec4f(0.51, 0.09, 0.08, 0.23 * rightOpen));\n  return add(add(crest, face), add(folded, lower));\n}\n\nstruct Solid {\n  center: vec2f,\n  halfSize: vec2f,\n  optics: vec4f, // density, radiance, near-crest share, garment coupling\n  shape: vec4f,  // squaredness, chamfer, signed taper, signed shear\n  facets: u32,\n}\n\n// One finite column, partitioned into slabs on opposite sides of the actor.\n// Shape axes describe the synthetic medium only.\nfn pressure(p: vec2f, s: Solid) -> Medium {\n  let v = (p - s.center) / s.halfSize;\n  let taper = 1. - s.shape.z * clamp(v.x, -1., 1.);\n  let q = vec2f(v.x, (v.y - s.shape.w * v.x) / taper);\n  let aq = abs(q);\n  let square = max(aq.x, aq.y);\n  let gauge = max(mix(length(q), square, s.shape.x), s.shape.y * (aq.x + aq.y));\n  let axial = u.clock.w * s.optics.x;\n  var tau = vec2f(0.);\n  var emitted = vec2f(0.);\n  if (gauge < 1.) {\n    let r2 = gauge * gauge;\n    let fill = 1. - r2;\n    let column = axial * fill * sqrt(fill) * (1. + 1.22 * r2);\n    let face = (1. - smoothstep(0.34, 0.78, aq.y)) * (1. - smoothstep(0.48, 0.94, gauge));\n    let bevel = smoothstep(0.37, 0.68, gauge) * (1. - smoothstep(0.72, 0.98, gauge));\n    var ridge = bevel * smoothstep(-0.12, 0.56, -q.y);\n    var frontShape = (1. - smoothstep(0.22, 0.67, aq.x)) * (1. - smoothstep(0.25, 0.72, aq.y));\n    if (s.facets == 1u) {\n      // Two short square-face bevels, not an outline.\n      let rails = smoothstep(0.35, 0.55, aq.x) * (1. - smoothstep(0.62, 0.88, aq.x));\n      ridge = rails * (1. - smoothstep(0.39, 0.83, aq.y));\n      frontShape = max(frontShape, 0.91 * ridge);\n    } else if (s.facets == 2u) {\n      // A broad facet and a single chamfer highlight on a filled volume.\n      ridge *= smoothstep(-0.58, 0.24, q.x);\n      frontShape = max(frontShape, 0.57 * face + 0.34 * ridge);\n    } else if (s.facets == 3u) {\n      // A finite internal change in relief on the centered rebound face.\n      let stepFace = smoothstep(0.15, 0.38, aq.y) * (1. - smoothstep(0.53, 0.83, aq.y));\n      ridge = stepFace * (1. - smoothstep(0.40, 0.83, aq.x));\n      frontShape = max(0.64 * frontShape, 0.90 * ridge);\n    }\n    let nearShare = s.optics.z * frontShape;\n    tau = column * vec2f(1. - nearShare, nearShare);\n    let base = 0.24 + 0.57 * face + 0.39 * ridge;\n    emitted = tau * s.optics.y * vec2f(base, base + 0.12 * frontShape);\n  }\n  // Bounded projection of the same column onto the nearby receiver plane.\n  // This term lights premultiplied albedo, not the background or actor alpha.\n  let rq = q / vec2f(1.30, 1.46);\n  let distance2 = dot(rq, rq);\n  let receive = s.optics.w * s.optics.y * lost(axial, exp(-axial))\n                * compact(rq) * inverseSqrt(1. + distance2);\n  return Medium(tau, emitted, vec2f(0.), receive);\n}\n\nfn wingSpill(d: vec2f, support: vec2f, units: vec2f, s: Solid) -> vec2f {\n  if (u.contact.w <= 0.5) { return vec2f(0.); }\n  let h = u.actor.w;\n  let centerPx = s.center * units;\n  let size = s.halfSize * units / h;\n  let area = size.x * size.y;\n  let axial = u.clock.w * s.optics.x;\n  let flux = s.optics.y * lost(axial, exp(-axial)) * area / (area + 0.026);\n  let at = (d - centerPx) / h;\n  let wall = compact(at / (vec2f(0.12, 0.10) + 1.35 * size));\n  let relative = (centerPx - support) / h;\n  let gap = abs(relative.y);\n  let floorCenter = vec2f(0.83 * relative.x, -0.026 + 0.10 * clamp(relative.y, -0.56, 0.12));\n  let ground = (d - support) / h - floorCenter;\n  let footprint = vec2f(0.16, 0.12) + vec2f(0.78, 0.49) * size + vec2f(0.055, 0.080) * gap;\n  let kernel = compact(ground / footprint);\n  let dist = vec3f(ground, gap) / 0.35;\n  let cosine = inverseSqrt(1. + dot(dist, dist));\n  let floorLight = kernel * cosine * cosine * cosine * (1. - smoothstep(0.62, 1.02, gap));\n  return flux * vec2f(0.009 * wall, 0.052 * floorLight);\n}\n\nfn heavyMaterial(d: vec2f, t: f32) -> Medium {\n  let boost = u.motion.z > 0.5;\n  let h = u.actor.w;\n  let radius = u.contact.z;\n  let units = vec2f(min(radius, 0.56 * h), min(radius, 0.50 * h))\n              * select(vec2f(0.79, 0.91), vec2f(1.), boost);\n  let p = d / units;\n  let release = smoothstep(0.027, 0.164, t);\n  let aOpen = 1. - exp(-4.7 * t);\n  let bOpen = 1. - exp(-3.7 * t);\n  let loss = smoothstep(0.22, 0.94, t);\n  let thinning = 1. - 0.65 * loss;\n  let weight = select(1., 1.39, boost);\n  let light = select(0.72, 0.89, boost);\n  let seat = Solid(vec2f(0.), vec2f(0.235 + 0.025 * u.motion.x, mix(0.192, 0.129, release)),\n      vec4f(weight * 1.87 * (1. - release), light, 0.69, 0.34),\n      vec4f(0.76, 0.64, 0., 0.), 0u);\n  let shoulder = Solid(vec2f(0.018 * bOpen, 0.070 + 0.071 * aOpen),\n      vec2f(0.38 + 0.52 * aOpen, (0.187 - 0.053 * aOpen) * (1. - 0.36 * loss)),\n      vec4f(weight * (0.49 * (1. - release) + 0.79 * release) * exp(-1.95 * t) * thinning,\n            0.66 * light, 0., 0.24), vec4f(0.46, 0.55, -0.12, 0.22), 0u);\n  let left = Solid(vec2f(-mix(0.27, 0.86, aOpen), mix(0.035, 0.219, aOpen)),\n      vec2f(0.33 + 0.092 * aOpen - 0.11 * loss, 0.228 + 0.064 * aOpen - 0.099 * loss),\n      vec4f(weight * 1.69 * smoothstep(0.012, 0.151, t) * thinning * exp(-0.95 * t),\n            light * (1. - 0.24 * loss), 0., 0.39), vec4f(0.59, 0.67, -0.36, -0.25), 0u);\n  let right = Solid(vec2f(mix(0.30, 0.93, bOpen), mix(-0.018, 0.138, bOpen)),\n      vec2f(0.31 + 0.104 * bOpen - 0.104 * loss, 0.200 + 0.051 * bOpen - 0.074 * loss),\n      vec4f(weight * 1.50 * smoothstep(0.020, 0.191, t) * thinning * exp(-0.76 * t),\n            light * (0.94 - 0.18 * loss), 0., 0.36), vec4f(0.74, 0.65, 0.31, 0.30), 0u);\n  var m = add(add(pressure(p, seat), pressure(p, shoulder)), add(pressure(p, left), pressure(p, right)));\n  if (u.contact.w > 0.5) {\n    let support = u.actor.xy + vec2f(0., 0.5 * h) - u.contact.xy;\n    m.spill = wingSpill(d, support, units, left) + wingSpill(d, support, units, right);\n  }\n  return m;\n}\n\nfn contactSpill(f: SectionFrame, s: Solid, strength: f32) -> vec2f {\n  if (u.contact.w <= 0.5) { return vec2f(0.); }\n  let h = u.actor.w;\n  let r = u.contact.z;\n  let across = vec2f(-f.axis.y, f.axis.x);\n  let delta = (f.d - r * (f.axis * s.center.x + across * s.center.y)) / h;\n  let size = s.halfSize * r / h;\n  let reach = max(size.x, size.y);\n  let area = size.x * size.y;\n  let axial = u.clock.w * s.optics.x;\n  let flux = strength * s.optics.y * lost(axial, exp(-axial)) * area / (area + 0.025);\n  let wall = compact(delta / (0.14 + 1.19 * reach));\n  let floorLight = compact(delta / (0.39 + 0.92 * reach));\n  let cosine = 0.29 / length(vec3f(delta, 0.29));\n  return flux * vec2f(0.014 * wall, 0.042 * floorLight * cosine);\n}\n\nfn firearmMaterial(f: SectionFrame, t: f32) -> Medium {\n  let release = smoothstep(0.047, 0.139, t);\n  let rebound = smoothstep(0.030, 0.100, t);\n  let decay = smoothstep(0.104, 0.261, t);\n  let seat = Solid(vec2f(0.), vec2f(0.292 + 0.032 * u.motion.x, 0.168 - 0.023 * release),\n      vec4f(2.23 * (1. - release) * exp(-1.32 * t), 0.88, 0.79, 0.28),\n      vec4f(0.98, 0.55, 0., 0.), 1u);\n  let stepBody = Solid(vec2f(0.), vec2f(0.29 + 0.073 * rebound - 0.070 * decay, 0.149 + 0.066 * rebound - 0.045 * decay),\n      vec4f(1.69 * rebound * (1. - 0.96 * decay) * exp(-2.4 * t), 0.81, 0.69, 0.32),\n      vec4f(0.94, 0.59, 0., 0.), 3u);\n  var m = add(pressure(f.p, seat), pressure(f.p, stepBody));\n  m.spill = contactSpill(f, seat, 0.73) + contactSpill(f, stepBody, 0.67);\n  return m;\n}\n\nfn rigidMaterial(f: SectionFrame, t: f32) -> Medium {\n  let open = smoothstep(0.050, 0.298, t);\n  let draw = smoothstep(0.095, 0.505, t);\n  let settle = smoothstep(0.31, 0.82, t);\n  let seat = Solid(vec2f(0.), vec2f(0.366 + 0.041 * u.motion.x - 0.073 * open, 0.228 - 0.057 * open),\n      vec4f(1.94 * (1. - 0.78 * open) * exp(-1.35 * t), 0.82, 0.76, 0.24),\n      vec4f(0.83, 0.76, 0.17, -0.20), 2u);\n  let shoulder = Solid(vec2f(-0.242, 0.116) * open + vec2f(-0.075, 0.019) * draw,\n      vec2f(0.294 + 0.207 * open - 0.094 * settle, 0.164 + 0.047 * open - 0.042 * settle),\n      vec4f(1.66 * open * (1. - 0.48 * settle) * exp(-0.96 * t), 0.77 - 0.13 * settle, 0.62, 0.31),\n      vec4f(0.78, 0.73, -0.34, -0.23), 2u);\n  var m = add(pressure(f.p, seat), pressure(f.p, shoulder));\n  m.spill = contactSpill(f, seat, 0.85) + contactSpill(f, shoulder, 0.85);\n  return m;\n}\n\nfn bodyMaterial(f: SectionFrame, t: f32) -> Medium {\n  let c = u.motion.x;\n  let r = u.motion.y;\n  let fade = (1. - 0.52 * smoothstep(0.33, 0.99, r)) * exp(-1.03 * t);\n  if (u.clock.y == 1.) {\n    let open = smoothstep(0.066, 0.325, t);\n    let face = section(f, vec2f(0.), vec2f(0.388 + 0.124 * c, 0.189),\n        1.71 * (1. - 0.77 * open), 0.77, 0.63, vec4f(0.78, 0.12, 0., 0.));\n    let a = section(f, vec2f(-0.38, 0.095) * open, vec2f(0.281, 0.143),\n        1.08 * open * fade, 0.66, 0.62, vec4f(0.72, 0.13, 0.17, 0.14));\n    let b = section(f, vec2f(0.43, -0.036) * open, vec2f(0.244, 0.144),\n        0.90 * open * fade, 0.64, 0.58, vec4f(0.66, 0.14, 0.21, -0.10));\n    return add(add(face, a), b);\n  }\n  if (u.clock.z == 1.) { return firearmMaterial(f, t); }\n  if (u.clock.z == 2.) {\n    let open = smoothstep(0.030, 0.300, t);\n    let core = section(f, vec2f(0.), vec2f(0.305 + 0.046 * c, 0.244),\n        1.67 * (1. - 0.79 * open), 0.78, 0.63,\n        vec4f(0.48, 0.10, 0., 0.11));\n    let shell = section(f, vec2f(0.025, 0.100) * open,\n        vec2f(0.321 + 0.325 * open, 0.257 + 0.171 * open),\n        1.48 * smoothstep(0.020, 0.161, t) * fade, 0.72, 0.54,\n        vec4f(0.41, 0.09, 0.93, 0.18 * open));\n    return add(core, shell);\n  }\n  return rigidMaterial(f, t);\n}\n\nfn material(d: vec2f, fixture: vec2f) -> Medium {\n  if (u.clock.z == 3.) { return heavyMaterial(d, u.clock.x); }\n  var axis = vec2f(1., 0.);\n  var head = 0.;\n  if (u.clock.y == 0.) {\n    axis = normalize(vec2f(0.36, 0.93));\n    let headOffset = (fixture - vec2f(0., -0.345)) / vec2f(0.206, 0.207);\n    head = 1. - smoothstep(0.20, 1.20, length(headOffset));\n  } else if (u.clock.z == 4.) {\n    axis = normalize(vec2f(0.86, 0.51));\n  }\n  let local = d / u.contact.z;\n  let p = vec2f(dot(local, axis), dot(local, vec2f(-axis.y, axis.x)));\n  let f = SectionFrame(p, d, axis, head);\n  if (u.clock.y == 0.) { return bladeMaterial(f, u.clock.x); }\n  return bodyMaterial(f, u.clock.x);\n}\n\n@fragment fn fs(@builtin(position) position: vec4f) -> @location(0) vec4f {\n  let px = position.xy;\n  let foot = u.actor.xy + vec2f(0., 0.5 * u.actor.w);\n  let g = (px - foot) / u.actor.w;\n  let floorMask = compact((g + vec2f(0., 0.046)) / vec2f(0.67, 0.60));\n  let shadow = compact((g - vec2f(0., 0.006)) / vec2f(0.27, 0.065));\n  let a = actorAt(px);\n  var behind = linearRGB(vec3f(8., 11., 16.) / 255.)\n             + vec3f(0.0035, 0.0040, 0.0047) * floorMask * (1. - 0.88 * shadow);\n  let d = px - u.contact.xy;\n  let heavy = u.clock.z == 3.;\n  let ordinaryLimit = 2.1 * u.contact.z + select(0., 0.54 * u.actor.w, u.contact.w > 0.5);\n  let heavyLimit = 2.1 * min(u.contact.z, 0.56 * u.actor.w);\n  let limit = select(ordinaryLimit, heavyLimit, heavy);\n  // With the heavy observer on, the separately projected support may lie\n  // outside the contact-centered bound. Its own finite kernels do the cull.\n  if (u.clock.w <= 0. || (!(heavy && u.contact.w > 0.5) && any(abs(d) >= vec2f(limit)))) {\n    return vec4f(encodedRGB(behind * (1 - a.a) + a.rgb), 1.);\n  }\n\n  let m = material(d, (px - u.actor.xy) / u.actor.w);\n  if (all(m.tau == vec2f(0.)) && all(m.spill == vec2f(0.)) && m.receive == 0.) {\n    return vec4f(encodedRGB(behind * (1 - a.a) + a.rgb), 1.);\n  }\n  var tint = vec3f(1., 0.81, 0.62);\n  if (u.clock.y == 0.) { tint = vec3f(0.76, 0.88, 1.); }\n  if (u.clock.y == 1.) { tint = vec3f(1., 0.86, 0.65); }\n  if (u.clock.z == 1.) { tint = vec3f(0.71, 0.84, 0.98); }\n  if (u.clock.z == 2.) { tint = vec3f(0.72, 0.95, 0.88); }\n  if (heavy) { tint = vec3f(1., 0.74, 0.52); }\n  let spillShadow = select(0.64, 0.19, heavy);\n  behind += tint * (m.spill.x + floorMask * (1. - spillShadow * shadow) * m.spill.y);\n\n  let tr = exp(-m.tau);\n  let backL = tint * vec3f(0.92, 0.97, 1.) * (m.emitted.x / max(m.tau.x, 1e-8));\n  let frontL = tint * (m.emitted.y / max(m.tau.y, 1e-8));\n  let backWeight = lost(m.tau.x, tr.x);\n  let frontWeight = lost(m.tau.y, tr.y);\n  let rear = behind * tr.x + backL * backWeight;\n\n  var figure = a.rgb;\n  let newProfile = heavy || u.clock.z == 1. || u.clock.z == 4.;\n  if (newProfile) {\n    if (m.receive > 0.) {\n      figure += a.rgb * tint * (m.receive / (1. + 0.38 * m.receive));\n    }\n  } else if (a.a > 0. && m.tau.y > 0.) {\n    let z = 0.24 * u.actor.w;\n    let incidence = z / length(vec3f(d, z));\n    let incident = frontL * (frontWeight * incidence);\n    figure += incident * (0.130 * a.rgb + vec3f(0.020 * a.a));\n  }\n  let between = rear * (1. - a.a) + figure;\n  let scene = between * tr.y + frontL * frontWeight;\n  return vec4f(encodedRGB(scene), 1.);\n}";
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

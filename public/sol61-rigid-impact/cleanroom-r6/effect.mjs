export const VERSION='rigid-item-impact-cleanroom-sol61-r6';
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
export const WGSL = "struct Params {\n  actor: vec4f,   // center xy, width, height in backing pixels\n  contact: vec4f, // center xy, radius, observer gate\n  clock: vec4f,   // seconds, contact index, kind index, gated envelope\n  motion: vec4f,  // compression, recoil, GBO, unused\n}\n@group(0) @binding(0) var<uniform> u: Params;\n@group(0) @binding(1) var actorSampler: sampler;\n@group(0) @binding(2) var actorImage: texture_2d<f32>;\n\n@vertex fn vs(@builtin(vertex_index) index: u32) -> @builtin(position) vec4f {\n  let p = array<vec2f, 3>(vec2f(-1., -1.), vec2f(3., -1.), vec2f(-1., 3.));\n  return vec4f(p[index], 0., 1.);\n}\n\nfn linearRGB(s: vec3f) -> vec3f {\n  return select(s / 12.92, pow((s + 0.055) / 1.055, vec3f(2.4)), s > vec3f(0.04045));\n}\nfn encodedRGB(l: vec3f) -> vec3f {\n  let c = clamp(l, vec3f(0.), vec3f(1.));\n  return select(12.92 * c, 1.055 * pow(c, vec3f(1. / 2.4)) - 0.055, c > vec3f(0.0031308));\n}\nfn actorTap(i: vec2i, size: vec2i) -> vec4f {\n  let uv = (vec2f(clamp(i, vec2i(0), size - vec2i(1))) + vec2f(0.5)) / vec2f(size);\n  let t = textureSampleLevel(actorImage, actorSampler, uv, 0.);\n  return vec4f(linearRGB(t.rgb) * t.a, t.a);\n}\nfn actorAt(px: vec2f) -> vec4f {\n  let uv = (px - u.actor.xy) / u.actor.zw + vec2f(0.5);\n  if (any(uv < vec2f(0.)) || any(uv >= vec2f(1.))) { return vec4f(0.); }\n  let size = vec2i(textureDimensions(actorImage, 0));\n  let texel = uv * vec2f(size) - vec2f(0.5);\n  let i = vec2i(floor(texel));\n  let f = fract(texel);\n  let a = mix(actorTap(i, size), actorTap(i + vec2i(1, 0), size), f.x);\n  let b = mix(actorTap(i + vec2i(0, 1), size), actorTap(i + vec2i(1, 1), size), f.x);\n  return mix(a, b, f.y);\n}\n\nfn compact(q: vec2f) -> f32 {\n  let v = max(0., 1. - dot(q, q));\n  return v * v;\n}\nstruct Medium {\n  tau: vec2f,     // rear, front optical depths\n  emitted: vec2f, // depth-weighted source radiance before spectral tint\n  spill: vec2f,   // incident light on backdrop and foot receiver\n}\nfn add(a: Medium, b: Medium) -> Medium {\n  return Medium(a.tau + b.tau, a.emitted + b.emitted, a.spill + b.spill);\n}\nfn section(p: vec2f, center: vec2f, size: vec2f, bend: f32, strength: f32,\n           power: f32, front: f32, blade: bool) -> Medium {\n  let d = p - center;\n  var q = d / size;\n  if (blade) {\n    q.x -= bend * q.y * q.y;\n  } else {\n    q.y -= bend * q.x * q.x;\n  }\n  let s = dot(q, q);\n  var tau = vec2f(0.);\n  var emitted = vec2f(0.);\n  if (s < 1.) {\n    let v = 1. - s;\n    var excitation = 1.;\n    if (blade) {\n      let delay = (0.19 / 4.) * min(abs(d.y / size.y), 1.);\n      excitation = smoothstep(0., 0.012, u.clock.x - delay);\n    }\n    // Integrated finite chord, with extinction retained into the cooler outer material.\n    let column = u.clock.w * strength * excitation * v * sqrt(v) * (1. + 2.15 * s);\n    tau = vec2f(1. - front, front) * column;\n    let hot = 1. - smoothstep(0.18, 0.79, s);\n    emitted = tau * (0.0014 + power * hot);\n  }\n  var spill = vec2f(0.);\n  if (u.contact.w > 0.5) {\n    // Finite receiver kernels from this same section, in backing-pixel geometry.\n    // The blade's receiver sees the mean excitation along its finite source line.\n    var readiness = 1.;\n    if (blade) { readiness = smoothstep(0., 0.058, u.clock.x); }\n    let h = u.actor.w;\n    let r = u.contact.z;\n    let dist = d * r;\n    let extent = max(size.x, size.y) * r;\n    let area = (size.x * r / h) * (size.y * r / h);\n    let flux = u.clock.w * strength * power * readiness * (area / (area + 0.035));\n    let wall = compact(dist / (0.16 * h + 1.28 * extent));\n    let floorKernel = compact(dist / (0.46 * h + 0.90 * extent));\n    let cosine = (0.23 * h) / length(vec3f(dist, 0.23 * h));\n    spill = flux * vec2f(0.023 * (1. - front) * wall, 0.095 * floorKernel * cosine);\n  }\n  return Medium(tau, emitted, spill);\n}\n\nfn material(p: vec2f) -> Medium {\n  let c = u.motion.x;\n  let r = u.motion.y;\n  let transfer = smoothstep(0., 0.50, r);\n  let remain = 1. - 0.96 * smoothstep(0., 0.88, r);\n  let released = transfer * (1. - 0.76 * smoothstep(0.35, 1., r));\n  if (u.clock.y == 0.) {\n    let span = 0.20 + 0.43 * c;\n    let face = section(p, vec2f(0.), vec2f(0.074 - 0.021 * c, span), 0.,\n                       1.35 * remain, 0.71 - 0.30 * r, 0.56, true);\n    let strip = section(p, vec2f(-0.027 - 0.158 * r, 0.017 * r),\n                        vec2f(0.100 - 0.035 * r, span * (0.94 - 0.18 * r)), -0.28 * r,\n                        1.17 * released, 0.49 - 0.22 * r, 0.68, true);\n    let lip = section(p, vec2f(0.028 + 0.112 * r, -0.045 * r),\n                      vec2f(0.075 - 0.024 * r, span * (0.76 - 0.23 * r)), 0.21 * r,\n                      0.82 * released, 0.34 - 0.17 * r, 0.48, true);\n    return add(add(face, strip), lip);\n  }\n  let kind = u.clock.z;\n  var scale = vec2f(1.);\n  var density = 1.;\n  var energy = 0.51;\n  if (u.clock.y == 1.) { scale = vec2f(1.09, 0.83); density = 0.91; energy = 0.48; }\n  if (kind == 1.) { scale = vec2f(0.81, 0.89); density = 0.93; energy = 0.46; }\n  if (kind == 2.) { scale = vec2f(1.04, 1.13); density = 0.95; energy = 0.52; }\n  if (kind == 3.) { scale = vec2f(1.19, 1.18); density = 1.13; energy = 0.52; }\n  if (u.motion.z > 0.5) { scale *= vec2f(1.08, 1.05); density *= 1.07; energy += 0.045; }\n  let face = section(p, vec2f(0.), scale * vec2f(0.27 + 0.30 * c, 0.30 - 0.115 * c), 0.,\n                     density * (1.25 + 0.22 * c) * remain, energy * (1. - 0.41 * r), 0.59, false);\n  let shoulder = section(p, scale * vec2f(-0.047 - 0.49 * r, 0.040 * r),\n                         scale * vec2f(0.35 + 0.04 * c - 0.105 * r, 0.191 - 0.031 * r), -0.30 * r,\n                         density * 1.18 * released, energy * (0.84 - 0.35 * r), 0.66, false);\n  let heel = section(p, scale * vec2f(0.060 + 0.33 * r, -0.064 * r),\n                     scale * vec2f(0.25 - 0.067 * r, 0.145 - 0.028 * r), 0.22 * r,\n                     density * 0.78 * released, energy * (0.66 - 0.31 * r), 0.49, false);\n  return add(add(face, shoulder), heel);\n}\n\nfn lost(tau: f32, tr: f32) -> f32 {\n  if (tau < 0.01) { return tau * (1. - tau * (0.5 - tau / 6.)); }\n  return 1. - tr;\n}\n\n@fragment fn fs(@builtin(position) position: vec4f) -> @location(0) vec4f {\n  let px = position.xy;\n  let foot = u.actor.xy + vec2f(0., 0.5 * u.actor.w);\n  let g = (px - foot) / u.actor.w;\n  let floorMask = compact((g + vec2f(0., 0.046)) / vec2f(0.67, 0.60));\n  let shadow = compact((g - vec2f(0., 0.006)) / vec2f(0.27, 0.065));\n  let a = actorAt(px);\n  var behind = linearRGB(vec3f(8., 11., 16.) / 255.)\n             + vec3f(0.0035, 0.0040, 0.0047) * floorMask * (1. - 0.88 * shadow);\n  let d = px - u.contact.xy;\n  let limit = 2.1 * u.contact.z + select(0., 0.54 * u.actor.w, u.contact.w > 0.5);\n  if (u.clock.w <= 0. || any(abs(d) >= vec2f(limit))) {\n    return vec4f(encodedRGB(behind * (1. - a.a) + a.rgb), 1.);\n  }\n\n  let m = material(d / u.contact.z);\n  var tint = vec3f(1., 0.72, 0.44);\n  if (u.clock.y == 0.) { tint = vec3f(0.58, 0.81, 1.); }\n  if (u.clock.y == 1.) { tint = vec3f(1., 0.80, 0.51); }\n  if (u.clock.z == 1.) { tint = vec3f(0.50, 0.73, 0.92); }\n  if (u.clock.z == 2.) { tint = vec3f(0.56, 0.91, 0.81); }\n  if (u.clock.z == 3.) { tint = vec3f(0.95, 0.60, 0.34); }\n  if (u.motion.z > 0.5) { tint = vec3f(1., 0.66, 0.40); }\n  behind += tint * (m.spill.x + floorMask * (1. - 0.64 * shadow) * m.spill.y);\n\n  let tr = exp(-m.tau);\n  let backL = tint * vec3f(0.92, 0.97, 1.) * (m.emitted.x / max(m.tau.x, 1e-8));\n  let frontL = tint * (m.emitted.y / max(m.tau.y, 1e-8));\n  let backWeight = lost(m.tau.x, tr.x);\n  let frontWeight = lost(m.tau.y, tr.y);\n  let rear = behind * tr.x + backL * backWeight;\n\n  var figure = a.rgb;\n  if (a.a > 0. && m.tau.y > 0.) {\n    // Viewing-side incidence on the fixture plane, not an inferred contact normal.\n    let z = 0.24 * u.actor.w;\n    let incidence = z / length(vec3f(d, z));\n    let incident = frontL * (frontWeight * incidence);\n    figure += incident * (0.90 * a.rgb + vec3f(0.043 * a.a));\n  }\n  let between = rear * (1. - a.a) + figure;\n  let scene = between * tr.y + frontL * frontWeight;\n  return vec4f(encodedRGB(scene), 1.);\n}";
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

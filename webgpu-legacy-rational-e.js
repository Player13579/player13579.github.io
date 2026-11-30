/* Local candidate only. Historical Alchemy cell 2; no new artwork or rules.
 * Project logical/source quantities separately from physical raster support. */
(function(root) {
  'use strict';
  const TYPE='action-rational-free';
  const SOURCE=Object.freeze({path:'assets/generated/alchemy-effect-rational-free-v311.png',
    width:1254,height:1254,gitBlob:'061616839ef4e957f9156dff9f919809eae5c62a',
    // The original already has transparent matte; the historical corner test
    // returns the source unchanged. The finite square remains authoritative.
    maskSide:256});
  const finite=Number.isFinite,clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(v,hi));
  const ease=x=>1-(1-clamp(x))**3;
  const ownerFields=['targetId','objectId','viewerId','variant','mode','effectKind','completionKind'];
  function sourceMatches(effect, actor) {
    return Boolean(effect?.type===TYPE && /^magic_[0-9a-f]{12}$/.test(effect.id||'') &&
      typeof effect.playerId==='string' && effect.playerId && actor?.id===effect.playerId &&
      [effect.x,effect.y].every(Number.isSafeInteger) && finite(effect.startedAt) &&
      Number.isSafeInteger(effect.at) && effect.at>0 &&
      effect.radius===145 && effect.duration===1200 && effect.durationMs===0 &&
      effect.markerCount===1 && ownerFields.every(k=>effect[k]==='') &&
      effect.targetX===null && effect.targetY===null);
  }
  function plan({effect,actor,now,wallNow=now,viewport,camera,zoom,reducedMotion=false}={}) {
    if (!sourceMatches(effect,actor)) throw new TypeError('Rational E needs exact owned waiver source');
    if (![now,wallNow,camera?.x,camera?.y,zoom,viewport?.width,viewport?.height].every(finite) ||
        viewport.kind!=='main'||zoom<=0||viewport.width<=0||viewport.height<=0||
        ![viewport.pixelWidth,viewport.pixelHeight].every(x=>Number.isSafeInteger(x)&&x>0))
      throw new TypeError('Rational E needs a committed MAIN camera and clock');
    const age=now-effect.startedAt;
    if(age<0||age>=effect.duration)return null;
    const progress=age/effect.duration,size=effect.radius*(1.2+progress*1.05+Math.sin(progress*Math.PI)*.24);
    const sampledTime=reducedMotion?0:Math.floor(wallNow/1000*60)/60;
    const energyClock=sampledTime*.82+.34+progress*.6;
    const pulse=reducedMotion?1:1+Math.sin(sampledTime*(2.1+.18*2.4)+(.34+progress)*Math.PI*2)*.18;
    const envelope=ease(progress/.10)*(1-progress*.32)*(1-ease((progress-.64)/.36));
    const angle=reducedMotion?0:-progress*.18;
    const x=(effect.x-camera.x)*zoom,y=(effect.y-camera.y)*zoom;
    const dprX=viewport.pixelWidth/viewport.width,dprY=viewport.pixelHeight/viewport.height;
    const filterRadius=Math.max(6,15*pulse*.9);
    const shadowBlur=Math.max(8,15*1.72*(.94+pulse*.06)*.9)*.46;
    const spritescale=size*zoom;
    // The exact original alpha support is x:[0,1254), y:[287,946).
    // Expand for bilinear and the 256px mask then analytically rotate.
    // The CSS-shadow comparison established that filter radii are physical px.
    const c=Math.abs(Math.cos(angle)),si=Math.abs(Math.sin(angle));
    const pad=Math.ceil(3*Math.hypot(filterRadius,shadowBlur*.5))+4;
    const rx=(.504*c+.276*si)*spritescale*dprX+pad;
    const ry=(.504*si+.276*c)*spritescale*dprY+pad;
    const support=Object.freeze({left:Math.floor(x*dprX-rx),top:Math.floor(y*dprY-ry),
      right:Math.ceil(x*dprX+rx),bottom:Math.ceil(y*dprY+ry)});
    const motes=reducedMotion?[]:Array.from({length:5},(_,i)=>{
      const t=energyClock*(.48+i*.035)+i*Math.PI*.4;
      return Object.freeze({x:Math.cos(t)*(.11+i*.018),y:Math.sin(t)*(.1+i*.014),radius:.065,
        alpha:clamp((.3+Math.sin(energyClock*2.7+i)*.08)*.9*3*.92)});
    });
    return Object.freeze({source:SOURCE,effectId:effect.id,actorId:actor.id,progress,envelope,angle,
      x,y,size:spritescale,filterRadius,shadowBlur,baseAlpha:.15*3,maskSide:SOURCE.maskSide,
      dprX,dprY,support,motes:Object.freeze(motes),reducedMotion});
  }
  const api=Object.freeze({TYPE,SOURCE,sourceMatches,plan});
  root.DvaWebGPURationalPrototype=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);

/* Candidate: original action-rational-free art, confined scratch and exact source claims. */
(function(root) {
  'use strict';
  const planner=root.DvaWebGPURationalPrototype;
  const RAW="// Local prototype: historical authored texture + source-in breathing-mote E.\n// Glow/shadow filtering and mixture are separate from this raw source pass.\nstruct P {\n  // Physical-pixel tile origin, then physical pixels per logical pixel.\n  originDpr: vec4f,\n  // Logical center, logical size, clockwise angle in y-down space.\n  placement: vec4f,\n  // Envelope, base alpha, reduced flag, unused.\n  optics: vec4f,\n  // Normalized local center (each axis), normalized radius and peak alpha.\n  motes: array<vec4f,5>,\n}\n@group(0) @binding(0) var<uniform> u:P;\n@group(0) @binding(1) var art:texture_2d<f32>;\n@group(0) @binding(2) var linearClamp:sampler;\n@vertex fn vertexMain(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {\n  let corners=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));\n  return vec4f(corners[i],0,1);\n}\nfn sprite(uv:vec2f)->vec4f {\n  if(any(uv<vec2f(0))||any(uv>vec2f(1))){return vec4f(0);}\n  return textureSampleLevel(art,linearClamp,uv,0);\n}\nfn colorFilter(s:vec4f)->vec4f {\n  if(s.a<=0.0){return vec4f(0);}\n  let brightness=s.rgb/s.a*1.14;\n  let contrast=(brightness-vec3f(.5))*1.1+vec3f(.5);\n  let l=dot(contrast,vec3f(.2126,.7152,.0722));\n  let sat=mix(vec3f(l),contrast,1.12);\n  return vec4f(clamp(sat,vec3f(0),vec3f(1))*s.a,s.a);\n}\nfn moteFeather(rad:f32)->f32 {\n  if(rad>=1.0){return 0.0;}\n  if(rad<.45){return mix(1.0,.8,rad/.45);}\n  return .8*(1.0-rad)/.55;\n}\nfn maskAt(uv:vec2f)->f32 {\n  var coverage=0.0;\n  for(var i=0u;i<5u;i++){\n    let m=u.motes[i];\n    let alpha=m.w*moteFeather(length(uv-vec2f(.5)-m.xy)/m.z);\n    coverage=alpha+coverage*(1.0-alpha);\n  }\n  return coverage;\n}\nfn maskCell(i:vec2f)->vec4f {\n  if(any(i<vec2f(0))||any(i>=vec2f(256))){return vec4f(0);}\n  let mid=(i+vec2f(.5))/256.0;\n  return sprite(mid)*maskAt(mid);\n}\nfn sampledMask(uv:vec2f)->vec4f {\n  let p=uv*256.0-vec2f(.5);\n  let i=floor(p);let f=fract(p);\n  let upper=mix(maskCell(i),maskCell(i+vec2f(1,0)),f.x);\n  let lower=mix(maskCell(i+vec2f(0,1)),maskCell(i+vec2f(1,1)),f.x);\n  return mix(upper,lower,f.y);\n}\nstruct Raw {\n  @location(0) base:vec4f,\n  @location(1) overlay:vec4f,\n}\n@fragment fn fragmentMain(@builtin(position) tilePixel:vec4f)->Raw {\n  let logical=(tilePixel.xy+u.originDpr.xy)/u.originDpr.zw-u.placement.xy;\n  let c=cos(u.placement.w);let s=sin(u.placement.w);\n  let local=vec2f(c*logical.x+s*logical.y,-s*logical.x+c*logical.y);\n  let uv=local/u.placement.z+vec2f(.5);\n  var o:Raw;\n  o.base=colorFilter(sprite(uv))*(u.optics.x*u.optics.y);\n  o.overlay=vec4f(0);\n  if(u.optics.z<.5&&all(abs(uv-vec2f(.5))<vec2f(.265,.237))){o.overlay=colorFilter(sampledMask(uv))*u.optics.x;}\n  return o;\n}\n", GLOW="// Finite Gaussian, evaluated on 1/3-size scratch; source T stays full resolution.\nstruct Params { d:vec4f, sig:vec4f }\n@group(0) @binding(0) var<uniform> u:Params;\n@group(0) @binding(1) var<uniform> axisConfig:vec4f;\n@group(0) @binding(2) var a:texture_2d<f32>;\n@group(0) @binding(3) var b:texture_2d<f32>;\n@group(0) @binding(4) var smp:sampler;\n@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {\n let q=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));return vec4f(q[i],0,1);\n}\nfn alphaAt(uv:vec2f)->f32 {\n if(any(uv<vec2f(0))||any(uv>vec2f(1))){return 0.0;}\n return textureSampleLevel(a,smp,uv,0).a+textureSampleLevel(b,smp,uv,0).a;\n}\nfn laneAt(uv:vec2f,lane:i32)->f32 {\n if(any(uv<vec2f(0))||any(uv>vec2f(1))){return 0.0;}\n return textureSampleLevel(a,smp,uv,0)[lane];\n}\n@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{\n // Kernel weights for k = [0, \u00b1.75, \u00b11.5, \u00b12.25, \u00b13], normalized below.\n let weights=array<f32,5>(1,.75483960299,.32465246736,.07955950872,.01110899654);\n var out=vec3f(0);\n if(axisConfig.x>.5){\n  let base=p.xy*3.0/u.d.xy;\n  for(var i=-4;i<=4;i++){\n   let k=f32(i)*.75;let w=weights[abs(i)];\n   for(var j=0;j<3;j++) {out[j]+=w*alphaAt(base+vec2f(k*u.sig[j]/u.d.x,0));}\n  }\n }else{\n  let base=p.xy/u.d.zw;\n  for(var i=-4;i<=4;i++){\n   let k=f32(i)*.75;let w=weights[abs(i)];\n   for(var j=0;j<3;j++) {out[j]+=w*laneAt(base+vec2f(0,k*u.sig[j]/(3.0*u.d.w)),j);}\n  }\n }\n return vec4f(out/3.34032115122,1);\n}\n", COMBINE="// Local transparent readback. Runtime blend (later) must stay premultiplied additive.\n@group(0) @binding(0) var base:texture_2d<f32>;\n@group(0) @binding(1) var overlay:texture_2d<f32>;\n@group(0) @binding(2) var glow:texture_2d<f32>;\n@group(0) @binding(3) var<uniform> origin:vec4f;\n@group(0) @binding(4) var linearClamp:sampler;\n@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {\n let q=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));return vec4f(q[i],0,1);\n}\n@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f {\n let at=p.xy-origin.xy;let xy=vec2i(at);\n let authored=textureLoad(base,xy,0)+textureLoad(overlay,xy,0);\n let g=textureSampleLevel(glow,linearClamp,at/(vec2f(textureDimensions(glow))*3.0),0).rgb;\n let aura=g.r*.42;\n let shadow=(g.g+g.b*.42)*.26;\n return authored+vec4f(vec3f(167,139,250)/255*aura,aura)+vec4f(vec3f(34,211,238)/255*shadow,shadow);\n}\n";
  const planProof=new WeakSet();
  function plan(input) {
    const p=planner.plan(input);
    if(!p)return null;
    const s=p.support,{pixelWidth,pixelHeight}=input.viewport;
    if (s.right<=0||s.bottom<=0||s.left>=pixelWidth||s.top>=pixelHeight || p.envelope===0) {
      const empty=Object.freeze({...p,work:null,pixelWidth,pixelHeight});planProof.add(empty);return empty;
    }
    const blurMargin=Math.ceil(3*Math.hypot(p.filterRadius,p.shadowBlur*.5))+4;
    const left=Math.max(-blurMargin,s.left),top=Math.max(-blurMargin,s.top);
    const right=Math.min(pixelWidth+blurMargin,s.right),bottom=Math.min(pixelHeight+blurMargin,s.bottom);
    const work=Object.freeze({left,top,width:right-left,height:bottom-top,
      bounds:Object.freeze([Math.max(0,left),Math.max(0,top),
        Math.min(pixelWidth,right)-Math.max(0,left),Math.min(pixelHeight,bottom)-Math.max(0,top)])});
    const valid=Object.freeze({...p,work,pixelWidth,pixelHeight});planProof.add(valid);return valid;
  }
  const sourceUrl=image=>String(image?.currentSrc||image?.src||'');
  function matchesImage(image) {
    if(!image?.complete||image.naturalWidth!==planner.SOURCE.width||image.naturalHeight!==planner.SOURCE.height) return false;
    const url=sourceUrl(image);
    return typeof url==='string' && url.split(/[?#]/,1)[0].endsWith('/'+planner.SOURCE.path);
  }
  function create({frameOwner}={}) {
    if(frameOwner?.state!=='ready'||!frameOwner.own||!frameOwner.release||!frameOwner.device)
      throw new TypeError('Rational E needs a shared frame owner');
    const device=frameOwner.device,format=frameOwner.format;
    const owned=new Set();const slots=[];
    let pipelines=null,scratch=null,art=null,prepared=null,destroyed=false;
    let prepares=0,draws=0,textureAllocations=0;
    const own=x=>{frameOwner.own(x);owned.add(x);return x;};
    const release=x=>{if(owned.delete(x)&&frameOwner.release(x))x.destroy();};
    const check=()=>{
      if(destroyed||frameOwner.state!=='ready'||frameOwner.device!==device)
        throw new Error('Rational E frame owner unavailable');
    };
    const point=(code,vertex,fragment,formats,blend)=>{
      const module=device.createShaderModule({code});
      return device.createRenderPipeline({layout:'auto',vertex:{module,entryPoint:vertex},
        fragment:{module,entryPoint:fragment,targets:formats.map(format=>({format,...(blend?{blend}:{})}))}});
    };
    function initialize() {
      if(pipelines)return pipelines;
      const additive={color:{srcFactor:'one',dstFactor:'one',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one',operation:'add'}};
      const raw=point(RAW,'vertexMain','fragmentMain',['rgba16float','rgba16float']);
      const glow=point(GLOW,'vs','fs',['rgba16float']);
      const final=point(COMBINE,'vs','fs',[format],additive);
      const sampler=device.createSampler({magFilter:'linear',minFilter:'linear'});
      pipelines={raw,glow,final,sampler};return pipelines;
    }
    function freeTiles() {
      if(!scratch)return;
      for(const t of scratch.textures)release(t);
      scratch=null;prepared=null;
    }
    function tiles(w,h) {
      if(scratch&&scratch.width>=w&&scratch.height>=h)return scratch;
      const lim=device.limits.maxTextureDimension2D;
      const width=Math.min(lim,Math.ceil(Math.max(w,scratch?.width||0)/32)*32),
        height=Math.min(lim,Math.ceil(Math.max(h,scratch?.height||0)/32)*32);
      if(width<w||height<h||width*height>6_500_000)throw new RangeError('Rational E tile exceeds bounded device area');
      const smallWidth=Math.ceil(width/3),smallHeight=Math.ceil(height/3);
      const textures=[];
      try {
        for(let i=0;i<4;i++){
          textures.push(own(device.createTexture({label:'DVA rational reusable E tile '+i,
            size:i<2?[width,height]:[smallWidth,smallHeight],format:'rgba16float',usage:0x04|0x10})));
        }
      }catch(e){for(const t of textures)release(t);throw e;}
      freeTiles();
      textureAllocations+=textures.length;
      scratch={textures,views:textures.map(t=>t.createView()),width,height,smallWidth,smallHeight};return scratch;
    }
    function prepare({source,generation,plans,viewport}={}) {
      check();
      const {pixelWidth,pixelHeight}=viewport||{};
      if(!Number.isSafeInteger(generation)||generation<0||!Array.isArray(plans)||plans.length>48||
         plans.some(p=>!planProof.has(p)||p.pixelWidth!==pixelWidth||p.pixelHeight!==pixelHeight)||
         new Set(plans.map(p=>p.effectId)).size!==plans.length)throw new TypeError('Rational E needs exact plans for this frame');
      const visible=plans.filter(p=>p.work);
      if(!visible.length) {
        prepared=Object.freeze({device,generation,targetWidth:pixelWidth,targetHeight:pixelHeight});
        active={prepared,claims:new Set(plans),seen:new Set(),visible:null,frame:null};return prepared;
      }
      if(!matchesImage(source))throw Object.assign(new Error('Original rational E image unavailable'),{code:'DVA_WEBGPU_INCOMPLETE_SCENE'});
      initialize();
      const src=sourceUrl(source);
      if(!art||art.source!==source||art.src!==src) {
        const texture=own(device.createTexture({label:'DVA original rational waiver v311',size:[planner.SOURCE.width,planner.SOURCE.height],
          format:'rgba8unorm',usage:0x02|0x04|0x10}));
        try{device.queue.copyExternalImageToTexture({source},{texture,premultipliedAlpha:true},[planner.SOURCE.width,planner.SOURCE.height]);}
        catch(e){release(texture);throw e;}
        if(art)release(art.texture);
        art={texture,source,src};textureAllocations++;
      }
      const tile=tiles(Math.max(...visible.map(p=>p.work.width)),Math.max(...visible.map(p=>p.work.height)));
      prepared=Object.freeze({device,generation,targetWidth:pixelWidth,targetHeight:pixelHeight});
      active={prepared,claims:new Set(plans),seen:new Set(),visible:{tile,art},frame:null};
      prepares++;
      return prepared;
    }
    let active=null;
    function ensureSlot(i) {
      if(slots[i])return slots[i];
      const buffers=[];
      try{for(const size of [128,32,16,16,16])
        buffers.push(own(device.createBuffer({size,usage:0x40|0x08})));}
      catch(e){for(const b of buffers)release(b);throw e;}
      return slots[i]={buffers,groups:null,tile:null,art:null};
    }
    function record({frame,target,viewport,planned,prepared:receipt}={}) {
      check();
      if(!active||receipt!==prepared||active.prepared!==receipt||!active.claims.has(planned)||
          active.seen.has(planned.effectId)||(active.frame&&active.frame!==frame)||
          viewport?.pixelWidth!==receipt.targetWidth||viewport?.pixelHeight!==receipt.targetHeight||
          !frame?.addEncoder||!frame?.stage||!target)
        throw new Error('Rational E needs current plan, frame and material claim');
      const index=active.seen.size;
      active.seen.add(planned.effectId);
      active.frame=frame;
      if(!planned.work)return Object.freeze({effectId:planned.effectId,actorId:planned.actorId,drawn:false});
      if(!active.visible||active.visible.art!==art||active.visible.tile!==scratch||
        !matchesImage(art.source)||sourceUrl(art.source)!==art.src)
        throw Object.assign(new Error('Rational E material changed after prepare'),{code:'DVA_WEBGPU_STALE_SCENE'});
      const {work:p}=planned;
      const slot=ensureSlot(index);
      const [rawBuf,blurBuf,hAxis,vAxis,finalBuf]=slot.buffers;
      if(slot.tile!==scratch||slot.art!==art){
        const {raw,glow,final,sampler}=pipelines;
        const [base,overlay,h,v]=scratch.views;
        const bg=(pi,resources)=>device.createBindGroup({layout:pi.getBindGroupLayout(0),
          entries:resources.map((resource,binding)=>({binding,resource}))});
        slot.groups=[
          bg(raw,[{buffer:rawBuf},art.texture.createView(),sampler]),
          bg(glow,[{buffer:blurBuf},{buffer:hAxis},base,overlay,sampler]),
          bg(glow,[{buffer:blurBuf},{buffer:vAxis},h,overlay,sampler]),
          bg(final,[base,overlay,v,{buffer:finalBuf},sampler])];
        slot.tile=scratch;slot.art=art;
      }
      const sigmaOuter=planned.shadowBlur*.5;
      const sigma=[planned.filterRadius,sigmaOuter,Math.hypot(planned.filterRadius,sigmaOuter),0];
      const parameters=new Float32Array(32);
      parameters.set([p.left,p.top,planned.dprX,planned.dprY,planned.x,planned.y,planned.size,planned.angle,
        planned.envelope,planned.baseAlpha,planned.reducedMotion?1:0,0,
        ...planned.motes.flatMap(m=>[m.x,m.y,m.radius,m.alpha])]);
      device.queue.writeBuffer(rawBuf,0,parameters);
      device.queue.writeBuffer(blurBuf,0,new Float32Array([scratch.width,scratch.height,scratch.smallWidth,scratch.smallHeight,...sigma]));
      device.queue.writeBuffer(hAxis,0,new Float32Array([1,0,0,0]));
      device.queue.writeBuffer(vAxis,0,new Float32Array([0,0,0,0]));
      device.queue.writeBuffer(finalBuf,0,new Float32Array([p.left,p.top,0,0]));
      const groups=slot.groups,[base,overlay,h,v]=scratch.views;
      frame.stage('world:legacy-rational-waiver:'+planned.effectId);
      frame.addEncoder({label:'DVA rational original E '+planned.effectId,reads:[],writes:[target],encode(encoder,info){
        if(info.device!==device||info.format!==format||info.size(target).width!==receipt.targetWidth||
           info.size(target).height!==receipt.targetHeight)throw new Error('Rational E stale target');
        const clear=view=>({view,loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]});
        const rect=[0,0,p.width,p.height],finalRect=p.bounds;
        const low=[0,0,Math.ceil(p.width/3),Math.ceil(p.height/3)];
        function draw(pipeline,index,attachments,clip) {
          const pass=encoder.beginRenderPass({label:"DVA rational E "+planned.effectId+" pass "+index,colorAttachments:attachments});
          try{pass.setPipeline(pipeline);pass.setBindGroup(0,groups[index]);pass.setScissorRect(...clip);pass.draw(3);}
          finally{pass.end();}
        }
        draw(pipelines.raw,0,[clear(base),clear(overlay)],rect);
        draw(pipelines.glow,1,[clear(h)],low);
        draw(pipelines.glow,2,[clear(v)],low);
        draw(pipelines.final,3,[{view:info.view(target),loadOp:'load',storeOp:'store'}],finalRect);
      }});
      draws++;
      return Object.freeze({effectId:planned.effectId,actorId:planned.actorId,drawn:true});
    }
    function releaseTemporaryTargets() {
      freeTiles();active=null;prepared=null;
      for(const slot of slots) { slot.groups=null;slot.tile=null;slot.art=null; }
    }
    function destroy() {
      if(destroyed)return;
      destroyed=true;releaseTemporaryTargets();
      for(const x of owned)release(x);
      slots.length=0;art=pipelines=null;
    }
    const inspect=()=>({prepares,draws,textureAllocations,slotCount:slots.length,
      tile:scratch?{width:scratch.width,height:scratch.height}:null});
    return Object.freeze({prepare,record,releaseTemporaryTargets,destroy,inspect});
  }
  root.DvaWebGPULegacyRationalE=Object.freeze({create,plan,matchesImage,sourceMatches:planner.sourceMatches,SOURCE:planner.SOURCE,TYPE:planner.TYPE});
  if(typeof module!=='undefined'&&module.exports)module.exports=root.DvaWebGPULegacyRationalE;
})(typeof globalThis!=='undefined'?globalThis:window);

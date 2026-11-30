/* Local parity module for exact Station authored facility visual sources. */
(function(root) {
  'use strict';
  const commonLuck=Object.freeze({type:'luckBoost',motion:'orbit',size:118,
    texture:'assets/generated/object-effect-luck-boost-v327.png',artSupport:[.308,.308],
    palette:['#f472b6','#facc15','#c4b5fd','#ffffff'],
    blur:17,pulse:.16,aura:[192,132,252,.42],outer:[251,191,36,.25],tempo:.8,phaseScale:1.8,overlayGain:.9});
  const stamina=Object.freeze({type:'stamina',motion:'flow-up',size:112,
    texture:'assets/generated/object-effect-stamina-v327.png',artSupport:[.338,.352],
    palette:['#34d399','#a7f3d0','#fde047','#ffffff'],
    blur:16,pulse:.2,aura:[74,222,128,.42],outer:[250,204,21,.24],tempo:.58,phaseScale:.9,overlayGain:.96});
  const anchors=Object.freeze({
    'v302-security-cameraTripod-2':Object.freeze({type:'cameraTripod',room:'security',x:1802,y:691,profile:commonLuck}),
    'v302-security-securityConsole-1':Object.freeze({type:'securityConsole',room:'security',x:1452,y:691,profile:commonLuck}),
    'v302-engineering-coolingUnit-3':Object.freeze({type:'coolingUnit',room:'engineering',x:3632,y:1631,profile:stamina}),
  });
  const finite=Number.isFinite;
  const clip=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
  const ease=x=>1-(1-clip(x))**3;
  const unit=x=>((x%1)+1)%1;
  const half=f=>.5*f;
  function matches(effect,data){
    const id=effect?.objectId;
    if(data?.map?.id!=='station'||typeof id!=='string'||!Object.hasOwn(anchors,id))return false;
    const spec=anchors[id],obj=data.map.objects?.find(r=>r.id===id);
    if(!obj||obj.type!==spec.type||obj.room!==spec.room||obj.effectKind!==spec.profile.type||
      obj.x!==spec.x||obj.y!==spec.y||obj.visualWidth!==110||obj.visualHeight!==76||obj.interactive!==true||
      effect.type!=='object-'+spec.type||effect.effectKind!==spec.profile.type||effect.x!==spec.x||effect.y!==spec.y||
      effect.radius!==100||effect.duration!==2200||effect.durationMs!==0||effect.markerCount!==1||
      !finite(effect.startedAt)||!Number.isSafeInteger(effect.at)||effect.at<=0||
      !/^magic_[0-9a-f]{12}$/.test(effect.id||'')||!/^(?:p|bot)_[0-9a-f]{12}$/.test(effect.playerId||'')||
      effect.targetX!==null||effect.targetY!==null||
      ![effect.targetId,effect.viewerId,effect.variant,effect.mode,effect.completionKind].every(d=>d==='')||
      typeof effect.objectCausalId!=='string')return false;
    const [namespace,owner,cause,...tail]=effect.objectCausalId.split(':');
    if(namespace!=='map-object'||owner!==id||!/^object_use_[0-9a-f]{12}$/.test(cause||'')||tail.length)return false;
    const clocked='eClockStartedAt'in effect||'eClockRoomId'in effect;
    return !clocked||(finite(effect.eClockStartedAt)&&effect.eClockRoomId===String(data.roomId||'')&&
      data.players?.some(player=>player.id===effect.playerId));
  }
  function textureRecipe(profile, p, wallNow, reducedMotion=false) {
    const fade=p<=.7?1:1-((p-.7)/.3)**2*(3-2*((p-.7)/.3));
    const reveal=ease(p/.28), wave=Math.sin(p*Math.PI);
    const baseSize=profile.size*(.7+.3*reveal);
    const time=wallNow/1000, sampledTime=reducedMotion?0:Math.floor(time*60)/60;
    const strength=clip(fade*.72,.12,1.6);
    const clock=sampledTime*profile.tempo+p*profile.phaseScale;
    const glowPulse=reducedMotion?1:1+Math.sin(sampledTime*(2.1+profile.pulse*2.4)+p*Math.PI*2)*profile.pulse;
    const halo=Object.freeze({aura:profile.aura,outer:profile.outer,
      auraRadius:Math.max(6,profile.blur*glowPulse*strength),
      outerBlur:Math.max(8,profile.blur*1.72*(.94+glowPulse*.06)*strength)*.46});
    const overlayStrength=fade*.72*profile.overlayGain;
    let shape,mask;
    if(profile.motion==='orbit'){
      const r=p*.22;
      shape=[[baseSize*1.08,fade*.22,0,0,-r*.58,1,1],[baseSize,fade*.84,0,0,r,1,1]];
      mask=Array.from({length:6},(_,i)=>{
        const a=clock*(.9+i*.035)+i*Math.PI/3;
        return {x:Math.cos(a)*.28*.88,y:Math.sin(a)*.2*.88,rx:.065,ry:.065,strength:clip(.34*overlayStrength)};
      });
    }else{
      const rise=(1-reveal)*18-p*9;
      shape=[[baseSize*1.1,fade*.2,0,rise+7,0,1.04,.92],
        [baseSize,fade*.84,0,rise,0,.96+wave*.04,.94+reveal*.06]];
      mask=Array.from({length:3},(_,i)=>{
        const drift=unit(clock*(.19+i*.025)+i*.31);
        return {x:-.24+i*.24,y:.24-drift*(.58-.035),rx:half(.16+i*.015),
          ry:.14,strength:clip(Math.sin(drift*Math.PI)*.42*overlayStrength)};
      });
    }
    const layers=shape.map(([size,alpha,dx,dy,angle,sx,sy])=>
      Object.freeze({size,alpha,dx,dy,angle,sx,sy}));
    return {baseSize,layers,halo,mask:reducedMotion?[]:mask.map(Object.freeze)};
  }
  function random(s) { const v=Math.sin(s*12.9898+78.233)*43758.5453; return v-Math.floor(v); }
  function glyphs(profile, effect, p, wallNow, baseSize) {
    if(p>=.68)return [];
    const sampledTime=Math.floor(wallNow/1000*60)/60;
    const appearanceAlpha=ease(p/.12)*(1-ease(Math.max(0,p-.4)/.28));
    const orbit=profile.motion==='orbit', count=orbit?15:13;
    const key=Array.from(`${effect.type}:${effect.effectKind}:${effect.x}:${effect.y}`).reduce((v,c,i)=>v+c.charCodeAt(0)*(i+3),0);
    const out=[];
    for(let i=0;i<count;i++){
      const seed=key+i*17.37, n1=random(seed),n2=random(seed+9.71),delay=(i%5)*.018;
      if(p<delay)continue;
      const local=clip((p-delay)/Math.max(.2,.62-delay)), life=Math.sin(local*Math.PI),angle=n1*Math.PI*2;
      const x=orbit?(n1-.5)*baseSize*.76:(n1-.5)*baseSize*.66+Math.sin(sampledTime*3+seed)*baseSize*.035;
      const y=orbit?(n2-.5)*baseSize*.68:baseSize*.35-local*baseSize*(.58+n2*.18);
      const size=baseSize*(.025+n2*.028)*(.78+life*.42);
      out.push(Object.freeze({x,y,size,angle:orbit?sampledTime*(.5+n1)+angle:
        (angle+sampledTime*(.7+n2*1.1))*.45,alpha:clip(appearanceAlpha*(.34+life*.66),0,.9),
        shape:orbit?'glint':'shard',color:profile.palette[i%profile.palette.length],shadowBlur:7+size*1.4}));
    }
    return out;
  }
  function supportFor(p,viewport){
    const {x,y,zoom,dprX,dprY,layers,profile,halo,glyphs}=p;
    const [ax,ay]=profile.artSupport;
    const sigma=Math.hypot(halo.auraRadius,halo.outerBlur*.5);
    const haloPad=Math.ceil(3*sigma)+5;
    const glyphPad=g=>Math.ceil(g.shadowBlur*1.65*Math.min(dprX,dprY)*zoom)+3;
    const pad=Math.max(haloPad,...glyphs.map(glyphPad));
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    function add(cx,cy,rx,ry,q){
      left=Math.min(left,cx*dprX-rx*dprX-q);right=Math.max(right,cx*dprX+rx*dprX+q);
      top=Math.min(top,cy*dprY-ry*dprY-q);bottom=Math.max(bottom,cy*dprY+ry*dprY+q);
    }
    for(const l of layers){
      const co=Math.abs(Math.cos(l.angle)),sin=Math.abs(Math.sin(l.angle));
      const sx=l.sx*l.size*zoom*ax,sy=l.sy*l.size*zoom*ay;
      add(x+l.dx*zoom,y+l.dy*zoom,sx*co+sy*sin,sx*sin+sy*co,haloPad);
    }
    for(const g of glyphs)add(x+g.x*zoom,y+g.y*zoom,g.size*zoom,g.size*zoom,glyphPad(g));
    if(right<=0||bottom<=0||left>=viewport.pixelWidth||top>=viewport.pixelHeight)return null;
    const l=Math.max(-pad,Math.floor(left)),t=Math.max(-pad,Math.floor(top));
    const r=Math.min(viewport.pixelWidth+pad,Math.ceil(right)),b=Math.min(viewport.pixelHeight+pad,Math.ceil(bottom));
    return Object.freeze({left:l,top:t,right:r,bottom:b,area:(r-l)*(b-t)});
  }
  function plan({effect,data,camera,zoom,viewport,now,wallNow=now,reducedMotion=false}={}){
    if(!matches(effect,data))throw new TypeError('Station facility needs exact source and clock');
    if(![camera?.x,camera?.y,zoom,viewport?.width,viewport?.height,viewport?.pixelWidth,viewport?.pixelHeight,now,wallNow].every(finite)||
       viewport.kind!=='main'||![viewport.pixelWidth,viewport.pixelHeight].every(Number.isSafeInteger)||[zoom,viewport.width,viewport.height,viewport.pixelWidth,viewport.pixelHeight].some(x=>x<=0))
      throw new TypeError('Station facility needs current MAIN dimensions');
    const age=now-effect.startedAt;
    if(age<0||age>=effect.duration)return null;
    const progress=age/effect.duration, source=anchors[effect.objectId], p=source.profile;
    const t=textureRecipe(p,progress,wallNow,reducedMotion);
    const frame={effectId:effect.id,objectId:effect.objectId,progress,profile:p,texture:p.texture,layers:Object.freeze(t.layers),
      halo:t.halo,mask:Object.freeze(t.mask),glyphs:Object.freeze(glyphs(p,effect,progress,wallNow,t.baseSize)),
      x:(effect.x-camera.x)*zoom,y:(effect.y-camera.y)*zoom,zoom,dprX:viewport.pixelWidth/viewport.width,dprY:viewport.pixelHeight/viewport.height};
    return Object.freeze({...frame,support:supportFor(frame,viewport)});
  }
  const api=Object.freeze({matches,plan,textureRecipe,glyphs,anchors,supportFor});
  root.DvaStationVisibleObjectPrototype=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);

/* Exact Station facility draws, with two screen layers, source-in additive
 * highlights and instanced glyphs. Uses only the existing authored PNGs. */
(function(root){
 'use strict';
 const planAPI=root.DvaStationVisibleObjectPrototype;
 const RAW="// Local WebGPU prototype for the exact Station object texture/overlay. The\n// caller uses separate screen and additive draws in historical layer order.\nstruct Params {\n  placement:vec4f,    // logical center x,y and projected texture width,height\n  viewport:vec4f,     // physical pixel-per-logical ratios, angle, effect alpha\n  optics:vec4f,       // aura radius (physical), shadowBlur (physical), masked pass, count\n  aura:vec4f,         // non-premultiplied tint and alpha\n  outer:vec4f,\n  masks:array<vec4f,6>, // normalized center and radii\n  strengths:array<vec4f,2>\n}\n@group(0) @binding(0) var<uniform> u:Params;\n@group(0) @binding(1) var art:texture_2d<f32>;\n@group(0) @binding(2) var linearClamp:sampler;\n@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {\n let q=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));return vec4f(q[i],0,1);\n}\nfn src(uv:vec2f,lod:f32)->vec4f {\n if(any(uv<vec2f(0))||any(uv>vec2f(1))){return vec4f(0);}\n return textureSampleLevel(art,linearClamp,uv,lod);\n}\nfn uvFor(p:vec2f)->vec2f {\n let q=p/u.viewport.xy-u.placement.xy;\n let c=cos(u.viewport.z);let s=sin(u.viewport.z);\n return (vec2f(c*q.x+s*q.y,-s*q.x+c*q.y)/u.placement.zw)+vec2f(.5);\n}\nfn feather(x:f32)->f32 {\n if(x>=1.0){return 0.0;}\n if(x<.45){return mix(1.0,.8,x/.45);}\n return .8*(1.0-x)/.55;\n}\nfn maskAt(cell:vec2f)->f32 {\n if(any(cell<vec2f(0))||any(cell>=vec2f(256))){return 0.0;}\n let uv=(cell+.5)/256;\n var alpha=0.0;\n for(var i=0u;i<6u;i++){\n  if(f32(i)>=u.optics.w){break;}\n  let m=u.masks[i];let d=(uv-.5-m.xy)/m.zw;\n  if(any(abs(d)>vec2f(1))){continue;}\n  let ell=length(d);\n  let k=u.strengths[i/4u][i%4u]*feather(ell);\n  alpha=k+alpha*(1.0-k);\n }\n return alpha;\n}\nfn maskSample(uv:vec2f, full:bool)->vec4f {\n let cell=uv*256.0-.5;\n if(!full){return src(uv,2.29)*maskAt(floor(cell+.5));}\n let o=floor(cell);let f=fract(cell);\n let o0=src((o+.5)/256,2.29)*maskAt(o);\n let ox=src((o+vec2f(1.5,.5))/256,2.29)*maskAt(o+vec2f(1,0));\n let oy=src((o+vec2f(.5,1.5))/256,2.29)*maskAt(o+vec2f(0,1));\n let oxy=src((o+vec2f(1.5,1.5))/256,2.29)*maskAt(o+vec2f(1,1));\n return mix(mix(o0,ox,f.x),mix(oy,oxy,f.x),f.y);\n}\nfn source(p:vec2f,masked:bool,full:bool)->vec4f {\n let uv=uvFor(p);\n if(masked){\n  if(any(abs(uv-vec2f(.5))>vec2f(.345,.465))){return vec4f(0);}\n  return maskSample(uv,full);\n }\n let lod=log2(1254.0/min(u.placement.z*u.viewport.x,u.placement.w*u.viewport.y));\n return src(uv,clamp(lod,0,5));\n}\n\n@group(0) @binding(3) var<uniform> origin:vec4f;\nstruct Outputs { @location(0) base:vec4f, @location(1) overlay:vec4f }\n@fragment fn fs(@builtin(position) p:vec4f)->Outputs {\n let q=p.xy+origin.xy;\n var o:Outputs;o.base=source(q,false,true);o.overlay=vec4f(0);\n if(u.optics.w>0.0){o.overlay=source(q,true,true);}\n return o;\n}\n",BLUR="// Finite Gaussian, evaluated on 1/3-size scratch; source T stays full resolution.\nstruct Params { d:vec4f, sig:vec4f }\n@group(0) @binding(0) var<uniform> u:Params;\n@group(0) @binding(1) var<uniform> axisConfig:vec4f;\n@group(0) @binding(2) var a:texture_2d<f32>;\n\n@group(0) @binding(3) var smp:sampler;\n@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {\n let q=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));return vec4f(q[i],0,1);\n}\nfn alphaAt(uv:vec2f)->f32 {\n if(any(uv<vec2f(0))||any(uv>vec2f(1))){return 0.0;}\n return textureSampleLevel(a,smp,uv,0).a;\n}\nfn laneAt(uv:vec2f,lane:i32)->f32 {\n if(any(uv<vec2f(0))||any(uv>vec2f(1))){return 0.0;}\n return textureSampleLevel(a,smp,uv,0)[lane];\n}\n@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{\n // Kernel weights for k = [0, \u00b1.75, \u00b11.5, \u00b12.25, \u00b13], normalized below.\n let weights=array<f32,5>(1,.75483960299,.32465246736,.07955950872,.01110899654);\n var out=vec3f(0);\n if(axisConfig.x>.5){\n  let base=p.xy*3.0/u.d.xy;\n  for(var i=-4;i<=4;i++){\n   let k=f32(i)*.75;let w=weights[abs(i)];\n   for(var j=0;j<3;j++) {out[j]+=w*alphaAt(base+vec2f(k*u.sig[j]/u.d.x,0));}\n  }\n }else{\n  let base=p.xy/u.d.zw;\n  for(var i=-4;i<=4;i++){\n   let k=f32(i)*.75;let w=weights[abs(i)];\n   for(var j=0;j<3;j++) {out[j]+=w*laneAt(base+vec2f(0,k*u.sig[j]/(3.0*u.d.w)),j);}\n  }\n }\n return vec4f(out/3.34032115122,1);\n}\n",COMPOSITE="struct Params { origin:vec4f, aura:vec4f, outer:vec4f }\n@group(0) @binding(0) var<uniform> u:Params;\n@group(0) @binding(1) var raw:texture_2d<f32>;\n@group(0) @binding(2) var glow:texture_2d<f32>;\n@group(0) @binding(3) var linearClamp:sampler;\n@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{\n let q=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));return vec4f(q[i],0,1);\n}\nfn over(a:vec4f,b:vec4f)->vec4f{return a+b*(1.0-a.a);}\n@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{\n let at=p.xy-u.origin.xy;\n let t=textureLoad(raw,vec2i(at),0);\n if(u.origin.w>.5){return t*u.origin.z;}\n let g=textureSampleLevel(glow,linearClamp,at/(vec2f(textureDimensions(glow))*3.0),0).rgb;\n let aura=g.r*u.aura.a;\n let outer=min(1.0,(g.g+g.b*u.aura.a)*u.outer.a);\n return over(over(t,vec4f(u.aura.rgb*aura,aura)),vec4f(u.outer.rgb*outer,outer))*u.origin.z;\n}\n",GLYPH="// Finite analytical approximation for the original Station celebration glyphs.\n// Each instance is clipped to its own square, not a full-world fragment loop.\nstruct Glyph {\n  style:vec4f, // world/logical x,y relative included center, logical size, rotation\n  color:vec4f, // original palette RGB and opacity\n  effect:vec4f // radius in physical pixels, shape glint=1/shard=0, reserved\n}\n@group(0) @binding(0) var<uniform> viewport:vec4f;\n@group(0) @binding(1) var<storage,read> glyphs:array<Glyph>;\nstruct V {\n @builtin(position) clip:vec4f,\n @location(0) local:vec2f,\n @location(1) @interpolate(flat) index:u32\n}\n@vertex fn vs(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->V{\n let glyph=glyphs[i];\n let q=array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),\n  vec2f(-1,-1),vec2f(1,1),vec2f(-1,1))[v];\n let pad=glyph.effect.x*1.65*min(viewport.z,viewport.w)*glyph.effect.z+1.0;\n let ext=glyph.style.z*viewport.zw+vec2f(pad);\n let pixel=glyph.style.xy*viewport.zw+q*ext;\n var o:V;\n o.clip=vec4f(pixel.x/viewport.x*2.0-1.0,1.0-pixel.y/viewport.y*2.0,0,1);\n o.index=i;o.local=q*ext/viewport.zw;return o;\n}\nfn point(i:u32)->vec2f{\n let a=f32(i)*.78539816339;\n let r=select(.22,1.0,i%2u==0u);\n return vec2f(cos(a),sin(a))*r;\n}\nfn xprod(a:vec2f,b:vec2f)->f32{return a.x*b.y-a.y*b.x;}\nfn lengthToSegment(v:vec2f,a:vec2f,b:vec2f)->f32{\n let ab=b-a;let t=clamp(dot(v-a,ab)/dot(ab,ab),0,1);\n return length(v-(a+t*ab));\n}\nfn distance(v:vec2f,star:bool)->f32{\n if(!star){\n  let p=abs(v);\n  let inside=(p.x/.42+p.y)<=1.0;\n  let d=lengthToSegment(p,vec2f(0,1),vec2f(.42,0));\n  return select(d,-d,inside);\n }\n var angle=atan2(v.y,v.x);\n if(angle<0){angle+=6.28318530718;}\n let i=clamp(u32(floor(angle/.78539816339)),0u,7u);\n let a=point(i);let b=point((i+1u)%8u);\n var d=10.0;\n for(var j=0u;j<8u;j++){\n  d=min(d,lengthToSegment(v,point(j),point((j+1u)%8u)));\n }\n return select(d,-d,xprod(b-a,v-a)>=0.0);\n}\n@fragment fn fs(v:V)->@location(0) vec4f{\n let glyph=glyphs[v.index];\n let c=cos(glyph.style.w);let s=sin(glyph.style.w);\n let q=vec2f(c*v.local.x+s*v.local.y,-s*v.local.x+c*v.local.y)/glyph.style.z;\n let signed=distance(q,glyph.effect.y>.5)*glyph.style.z*min(viewport.z,viewport.w);\n let aa=clamp(.5-signed,0,1);\n let radius=max(glyph.effect.x*.5*min(viewport.z,viewport.w)*glyph.effect.z,1.);\n let sizePx=glyph.style.z*min(viewport.z,viewport.w);\n let variance=radius*radius+.12*sizePx*sizePx;\n let area=select(.84,.622253967,glyph.effect.y>.5)*sizePx*sizePx;\n let physical=v.local*viewport.zw;\n // A finite small glyph contributes shadow energy in proportion to its\n // filled area, not a broad constant-alpha band along its perimeter.\n let tail=exp(-.5*dot(physical,physical)/variance)*min(1.0,area/(6.28318530718*variance));\n let a=glyph.color.a*(aa+(1.0-aa)*tail);\n return vec4f(glyph.color.rgb*a,a);\n}\n",MIP="@group(0) @binding(0) var level:texture_2d<f32>;\n@group(0) @binding(1) var filtering:sampler;\nstruct V{@builtin(position) clip:vec4f,@location(0) uv:vec2f}\n@vertex fn vs(@builtin(vertex_index) i:u32)->V{\n let p=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3))[i];\n var v:V;v.clip=vec4f(p,0,1);v.uv=vec2f(.5+.5*p.x,.5-.5*p.y);return v;\n}\n@fragment fn fs(v:V)->@location(0) vec4f{return textureSampleLevel(level,filtering,v.uv,0);}\n";
 const proofs=new WeakSet();
 function plan(input){
  const r=planAPI.plan(input);if(!r)return null;
  const recorded=Object.freeze({...r,pixelWidth:input.viewport.pixelWidth,pixelHeight:input.viewport.pixelHeight});
  proofs.add(recorded);return recorded;
 }
 const SOURCE_SIZE=1254,normRgb=a=>[a[0]/255,a[1]/255,a[2]/255,a[3]];
 const pathOf=i=>String(i?.currentSrc||i?.src||'');
 function imageMatches(image,path){
  return Boolean(image?.complete&&image.naturalWidth===SOURCE_SIZE&&image.naturalHeight===SOURCE_SIZE&&
   typeof path==='string'&&pathOf(image).split(/[?#]/,1)[0].endsWith('/'+path));
 }
 const rgbHex=c=>{const v=parseInt(c.slice(1),16);return [(v>>16)/255,((v>>8)&255)/255,(v&255)/255];};
 function create({frameOwner}={}){
  if(frameOwner?.state!=='ready'||!frameOwner.own||!frameOwner.release||!frameOwner.device)
   throw new TypeError('Station facility needs shared frame owner');
  const device=frameOwner.device,format=frameOwner.format,resources=new Set(),assets=new Map(),slots=[];
  const own=o=>{resources.add(o);frameOwner.own(o);return o;};
  const release=o=>{if(resources.delete(o)&&frameOwner.release(o))o.destroy();};
  let config=null,tiles=null,active=null,destroyed=false,allocations=0;
  const check=()=>{
   if(destroyed||frameOwner.state!=='ready'||frameOwner.device!==device)throw new Error('Station facility owner unavailable');
  };
  function initialize(){
   if(config)return config;
   const add={color:{srcFactor:'one',dstFactor:'one',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one',operation:'add'}};
   const screen={color:{srcFactor:'one',dstFactor:'one-minus-src',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha',operation:'add'}};
   const make=(code,formats,blend)=>{
    const module=device.createShaderModule({code});
    return device.createRenderPipeline({layout:'auto',vertex:{module,entryPoint:'vs'},
      fragment:{module,entryPoint:'fs',targets:formats.map(format=>({format,...(blend?{blend}:{})}))}});
   };
   return config={raw:make(RAW,['rgba16float','rgba16float']),blur:make(BLUR,['rgba16float']),
    add:make(COMPOSITE,[format],add),screen:make(COMPOSITE,[format],screen),
    glyph:make(GLYPH,[format],add),mip:make(MIP,['rgba8unorm']),
    linear:device.createSampler({magFilter:'linear',minFilter:'linear'}),
    minifier:device.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear'})};
  }
  function bg(pipeline,entries){return device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
   entries:entries.map((resource,binding)=>({binding,resource}))});}
  const clear=view=>({view,loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]});
  function draw(encoder,pipeline,bind,attachments,rect){
   const pass=encoder.beginRenderPass({colorAttachments:attachments});
   try{if(rect)pass.setScissorRect(...rect);pass.setPipeline(pipeline);pass.setBindGroup(0,bind);pass.draw(3);}
   finally{pass.end();}
  }
  function prepareArt(path,image){
   if(!imageMatches(image,path))throw Object.assign(new Error('Station facility authored material unavailable'),{code:'DVA_WEBGPU_INCOMPLETE_SCENE'});
   const href=pathOf(image);
   const previous=assets.get(path);if(previous?.image===image&&previous.href===href)return previous;
   const texture=own(device.createTexture({label:'DVA original facility '+path,size:[SOURCE_SIZE,SOURCE_SIZE],format:'rgba8unorm',
     mipLevelCount:6,usage:0x02|0x04|0x10}));
   try{
    device.queue.copyExternalImageToTexture({source:image},{texture,premultipliedAlpha:true},[SOURCE_SIZE,SOURCE_SIZE]);
    const cmd=device.createCommandEncoder({label:'Facility authored alpha mip support'});
    for(let i=1;i<6;i++){
     const source=texture.createView({baseMipLevel:i-1,mipLevelCount:1});
     const destination=texture.createView({baseMipLevel:i,mipLevelCount:1});
     draw(cmd,config.mip,bg(config.mip,[source,config.minifier]),[clear(destination)],null);
    }
    device.queue.submit([cmd.finish()]);
   }catch(e){release(texture);throw e;}
   if(previous)release(previous.texture);
   const material={texture,view:texture.createView(),image,href};assets.set(path,material);allocations++;
   return material;
  }
  function freeTiles(){if(tiles){for(const t of tiles.textures)release(t);tiles=null;}}
  function ensureTiles(w,h){
   if(tiles?.w>=w&&tiles?.h>=h)return tiles;
   const width=Math.ceil(Math.max(w,tiles?.w||0)/16)*16,height=Math.ceil(Math.max(h,tiles?.h||0)/16)*16,lowW=Math.ceil(width/3),lowH=Math.ceil(height/3);
   if(width*height>1_800_000||width>device.limits.maxTextureDimension2D||height>device.limits.maxTextureDimension2D)
    throw new RangeError('Station facility scratch exceeds device limits');
   const out=[];
   try{for(let i=0;i<4;i++)out.push(own(device.createTexture({label:'Facility bounded scratch '+i,
     size:i<2?[width,height]:[lowW,lowH],format:'rgba16float',usage:0x04|0x10})));}
   catch(e){out.forEach(release);throw e;}
   freeTiles();allocations+=4;
   return tiles={w:width,h:height,lowW,lowH,views:out.map(t=>t.createView()),textures:out};
  }
  function prepare({images,plans,generation,viewport}={}){
   check();
   if(!Number.isSafeInteger(generation)||generation<0||!Array.isArray(plans)||plans.length>48||
      plans.some(p=>!proofs.has(p)||p.pixelWidth!==viewport?.pixelWidth||p.pixelHeight!==viewport?.pixelHeight)||
      new Set(plans.map(p=>p.effectId)).size!==plans.length)throw new TypeError('Station facility requires exact plans for current frame');
   const visible=plans.filter(p=>p.support),bound=new Map();
   for(const p of visible)if(!bound.has(p.texture)){
    initialize();
    bound.set(p.texture,prepareArt(p.texture,images?.[p.profile.type]));
   }
   if(visible.length)ensureTiles(Math.max(...visible.map(p=>p.support.right-p.support.left)),Math.max(...visible.map(p=>p.support.bottom-p.support.top)));
   const proof=Object.freeze({generation,device,width:viewport.pixelWidth,height:viewport.pixelHeight});
   active={proof,plans:new Set(plans),bound,used:new Set(),tile:visible.length?tiles:null,frame:null};
   return proof;
  }
  function getSlot(i){
   if(slots[i])return slots[i];
   const list=[];
   try{
    for(const size of [16,32,16,16,16,208,48,48,208,48,48,15*48]){
     list.push(own(device.createBuffer({size,usage:0x08|(size===15*48?0x80:0x40)})));
    }
   }catch(e){list.forEach(release);throw e;}
   return slots[i]={list,tile:null,material:null,groups:null};
  }
  function record({frame,target,viewport,planned:p,prepared}={}){
   check();
   if(!active||prepared!==active.proof||!active.plans.has(p)||active.used.has(p.effectId)||!target||
      !frame?.addEncoder||!frame?.stage||(active.frame&&active.frame!==frame)||
      viewport?.pixelWidth!==prepared.width||viewport?.pixelHeight!==prepared.height)
    throw new Error('Station facility requires current source, material and exact target');
   const slotIndex=active.used.size;active.used.add(p.effectId);active.frame=frame;
   if(!p.support)return Object.freeze({effectId:p.effectId,objectId:p.objectId,drawn:false});
   const material=active.bound.get(p.texture);
   if(!material||active.tile!==tiles||!imageMatches(material.image,p.texture)||pathOf(material.image)!==material.href)
    throw Object.assign(new Error('Station facility source changed before draw'),{code:'DVA_WEBGPU_STALE_SCENE'});
   const [raw,mask,tmp,glow]=tiles.views;
   const slot=getSlot(slotIndex);
   const [origin,blur,haxis,vaxis,vpb,raw0,core0,mask0,raw1,core1,mask1,glyphs]=slot.list;
   if(slot.tile!==tiles||slot.material!==material){
    const buffer=b=>({buffer:b});
    slot.groups={horizontal:bg(config.blur,[buffer(blur),buffer(haxis),raw,config.linear]),
     vertical:bg(config.blur,[buffer(blur),buffer(vaxis),tmp,config.linear]),
     glyph:bg(config.glyph,[buffer(vpb),buffer(glyphs)]),
     layers:[[raw0,core0,mask0],[raw1,core1,mask1]].map(([r,c,m])=>({
      raw:bg(config.raw,[buffer(r),material.view,config.minifier,buffer(origin)]),
      core:bg(config.screen,[buffer(c),raw,glow,config.linear]),
      mask:bg(config.add,[buffer(m),mask,glow,config.linear])}))};
    slot.tile=tiles;slot.material=material;
   }
   const {left,top,right,bottom}=p.support,w=right-left,h=bottom-top;
   const write=(b,a,size=a.length)=>{
    const data=new Float32Array(size);data.set(a);device.queue.writeBuffer(b,0,data);
   };
   const sigma=p.halo.outerBlur*.5;
   write(origin,[left,top,0,0]);
   write(blur,[tiles.w,tiles.h,tiles.lowW,tiles.lowH,p.halo.auraRadius,sigma,Math.hypot(p.halo.auraRadius,sigma),0]);
   write(haxis,[1,0,0,0]);write(vaxis,[0,0,0,0]);write(vpb,[prepared.width,prepared.height,p.dprX,p.dprY]);
   const masks=Array.from({length:6},(_,i)=>p.mask[i]||{x:0,y:0,rx:1,ry:1,strength:0});
   const aura=normRgb(p.halo.aura),outer=normRgb(p.halo.outer);
   for(const [i,l] of p.layers.entries()){
    const [r,c,m]=i?[raw1,core1,mask1]:[raw0,core0,mask0];
    write(r,[p.x+l.dx*p.zoom,p.y+l.dy*p.zoom,l.size*l.sx*p.zoom,l.size*l.sy*p.zoom,
     p.dprX,p.dprY,l.angle,l.alpha,p.halo.auraRadius,p.halo.outerBlur,0,p.mask.length,
     ...aura,...outer,...masks.flatMap(q=>[q.x,q.y,q.rx,q.ry]),...masks.map(q=>q.strength)],52);
    write(c,[left,top,l.alpha,0,...aura,...outer]);write(m,[left,top,l.alpha,1,...aura,...outer]);
   }
   if(p.glyphs.length)write(glyphs,p.glyphs.flatMap(g=>[p.x+g.x*p.zoom,p.y+g.y*p.zoom,g.size*p.zoom,g.angle,
      ...rgbHex(g.color),g.alpha,g.shadowBlur,g.shape==='glint'?1:0,p.zoom,0]));
   const groups=slot.groups;
   const high=[0,0,w,h],low=[0,0,Math.ceil(w/3),Math.ceil(h/3)];
   const dl=Math.max(0,left),dt=Math.max(0,top),dr=Math.min(prepared.width,right),db=Math.min(prepared.height,bottom);
   frame.stage('world:station-authored-facility:'+p.effectId);
   frame.addEncoder({label:'DVA Station facility E '+p.effectId,reads:[],writes:[target],encode(encoder,info){
    if(info.device!==device||info.format!==format||info.size(target).width!==prepared.width||
       info.size(target).height!==prepared.height||dr<=dl||db<=dt)throw new Error('Station facility stale viewport');
    const final=[{view:info.view(target),loadOp:'load',storeOp:'store'}],rect=[dl,dt,dr-dl,db-dt];
    for(const [i,g] of groups.layers.entries()){
     draw(encoder,config.raw,g.raw,[clear(raw),clear(mask)],high);
     draw(encoder,config.blur,groups.horizontal,[clear(tmp)],low);
     draw(encoder,config.blur,groups.vertical,[clear(glow)],low);
     const pass=encoder.beginRenderPass({label:'DVA Station facility '+p.effectId+' layer '+i,colorAttachments:final});
     try{
      pass.setScissorRect(...rect);pass.setPipeline(config.screen);pass.setBindGroup(0,g.core);pass.draw(3);
      if(p.mask.length){pass.setPipeline(config.add);pass.setBindGroup(0,g.mask);pass.draw(3);}
      if(i===1&&p.glyphs.length){pass.setPipeline(config.glyph);pass.setBindGroup(0,groups.glyph);pass.draw(6,p.glyphs.length);}
     }finally{pass.end();}
    }
   }});
   return Object.freeze({effectId:p.effectId,objectId:p.objectId,drawn:true});
  }
  function releaseTemporaryTargets(){active=null;freeTiles();for(const s of slots){s.groups=s.tile=s.material=null;}}
  function destroy(){if(destroyed)return;destroyed=true;releaseTemporaryTargets();for(const o of resources)release(o);slots.length=0;assets.clear();config=null;}
  return Object.freeze({prepare,record,releaseTemporaryTargets,destroy,inspect:()=>({allocations,size:tiles&&[tiles.w,tiles.h],slots:slots.length})});
 }
 const api=Object.freeze({create,plan,matches:planAPI.matches,imageMatches});
 root.DvaWebGPUStationAuthoredFacilityE=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);

/* END bundled Station facility renderer; existing pass registry follows. */
/* Shared-device composition for the currently connected main-field passes.
 * This is deliberately a partial registry: a caller must pass the full-frame
 * readiness gate before replacing the visible Canvas 2D frame. */
(function (root) {
  'use strict';

  const defaults = Object.freeze({
    scene: root.DvaWebGPUMainScene || (typeof require === 'function' ? require('./webgpu-main-scene.js') : null),
    field: root.DvaWebGPUFieldPass || (typeof require === 'function' ? require('./webgpu-field-pass.js') : null),
    environmentE: root.DvaWebGPUMedicalEnvironmentE || (typeof require === 'function' ? require('./webgpu-medical-environment-e.js') : null),
    corridorA01E: root.DvaWebGPUCorridorA01E || (typeof require === 'function' ? require('./webgpu-corridor-a01-e.js') : null),
    corridorObjectUseE: root.DvaWebGPUCorridorObjectUseE || (typeof require === 'function' ? require('./webgpu-corridor-object-use-e.js') : null),
    roomObjectUseE: root.DvaWebGPURoomObjectUseE || (typeof require === 'function' ? require('./webgpu-room-object-use-e.js') : null),
    reactorRoomObjectsE: root.DvaWebGPUReactorRoomObjectsE || (typeof require === 'function' ? require('./webgpu-reactor-room-objects-e.js') : null),
    powerRoomObjectsE: root.DvaWebGPUPowerRoomObjectsE || (typeof require === 'function' ? require('./webgpu-power-room-objects-e.js') : null),
    medicalObjectE: root.DvaWebGPUMedicalObjectE || (typeof require === 'function' ? require('./webgpu-medical-object-e.js') : null),
    medicalCabinetE: root.DvaWebGPUMedicalCabinetE || (typeof require === 'function' ? require('./webgpu-medical-cabinet-e.js') : null),
    medicalFootbathUseE: root.DvaWebGPUMedicalFootbathUseE || (typeof require === 'function' ? require('./webgpu-medical-footbath-use-e.js') : null),
    medicalUploadConsoleE: root.DvaWebGPUMedicalUploadConsoleE || (typeof require === 'function' ? require('./webgpu-medical-upload-console-e.js') : null),
    medicalFixtureE: root.DvaWebGPUMedicalFixtureE || (typeof require === 'function' ? require('./webgpu-medical-fixture-e.js') : null),
    shapes: root.DvaWebGPUEffectShapes || (typeof require === 'function' ? require('./webgpu-effect-shapes.js') : null),
    stations: root.DvaWebGPUStations || (typeof require === 'function' ? require('./webgpu-stations.js') : null),
    mapObjects: root.DvaWebGPUMapObjectLabels || (typeof require === 'function' ? require('./webgpu-map-object-labels.js') : null),
    mysteryBoxes: root.DvaWebGPUMysteryBoxes || (typeof require === 'function' ? require('./webgpu-mystery-boxes.js') : null),
    mysteryBoxRevealE: root.DvaWebGPUMysteryBoxRevealE || (typeof require === 'function' ? require('./webgpu-mystery-box-reveal-e.js') : null),
    alchemyObjects: root.DvaWebGPUAlchemyObjects || (typeof require === 'function' ? require('./webgpu-alchemy-objects.js') : null),
    groundItems: root.DvaWebGPUGroundItems || (typeof require === 'function' ? require('./webgpu-ground-items.js') : null),
    facilityEffects: root.DvaWebGPUFacilityEffects || (typeof require === 'function' ? require('./webgpu-facility-effects.js') : null),
    bodies: root.DvaWebGPUBodies || (typeof require === 'function' ? require('./webgpu-bodies.js') : null),
    worldSound: root.DvaWebGPUWorldSoundEffects || (typeof require === 'function' ? require('./webgpu-world-sound-effects.js') : null),
    throwPreview: root.DvaWebGPUThrowPreview || (typeof require === 'function' ? require('./webgpu-throw-preview.js') : null),
    preparationSummons: root.DvaWebGPUPreparationSummons || (typeof require === 'function' ? require('./webgpu-preparation-summons.js') : null),
    players: root.DvaWebGPUPlayerSprite || (typeof require === 'function' ? require('./webgpu-player-sprite.js') : null),
    playerNameplates: root.DvaWebGPUPlayerNameplates || (typeof require === 'function' ? require('./webgpu-player-nameplates.js') : null),
    headMarkers: root.DvaWebGPUHeadMarkers || (typeof require === 'function' ? require('./webgpu-head-markers.js') : null),
    gunnerAim: root.DvaWebGPUGunnerAim || (typeof require === 'function' ? require('./webgpu-gunner-aim.js') : null),
    gunnerShotE: root.DvaWebGPUGunnerShotE || (typeof require === 'function' ? require('./webgpu-gunner-shot-e.js') : null),
    taserHeadshotE: root.DvaWebGPUTaserHeadshotE || (typeof require === 'function' ? require('./webgpu-taser-headshot-e.js') : null),
    killCamera: root.DvaWebGPUKillCameraMarkers || (typeof require === 'function' ? require('./webgpu-kill-camera-markers.js') : null),
    hitEffects: root.DvaWebGPUHitEffects || (typeof require === 'function' ? require('./webgpu-hit-effects.js') : null),
    gravityImpacts: root.DvaWebGPUGravityImpacts || (typeof require === 'function' ? require('./webgpu-gravity-impacts.js') : null),
    grenadeImpacts: root.DvaWebGPUGrenadeImpact || (typeof require === 'function' ? require('./webgpu-grenade-impact.js') : null),
    bodyBenefits: root.DvaWebGPUBodyBenefitPass || (typeof require === 'function' ? require('./webgpu-body-benefit-pass.js') : null),
    staminaBenefitE: root.DvaStaminaBenefitE || (typeof require === 'function' ? require('./webgpu-stamina-benefit-e.js') : null),
    manaBenefitE: root.DvaManaBenefitE || (typeof require === 'function' ? require('./webgpu-mana-benefit-e.js') : null),
    bodyBenefitExtra: root.DvaWebGPUBodyBenefitExtra || (typeof require === 'function' ? require('./webgpu-body-benefit-extra.js') : null),
    statusTempo: root.DvaWebGPUStatusTempoE || (typeof require === 'function' ? require('./webgpu-status-tempo-e.js') : null),
    barrierE: root.DvaWebGPUBarrierE || (typeof require === 'function' ? require('./webgpu-barrier-e.js') : null),
    barrierProR07Game: root.DvaWebGPUBarrierProR07Game || (typeof require === 'function' ? require('./webgpu-barrier-pro-r07-game.js') : null),
    bustE: root.DvaWebGPUBustE || (typeof require === 'function' ? require('./webgpu-bust-e.js') : null),
    dodgeE: root.DvaWebGPUDodgeE || (typeof require === 'function' ? require('./webgpu-dodge-e.js') : null),
    renkiE: root.DvaWebGPURenkiE || (typeof require === 'function' ? require('./webgpu-renki-e.js') : null),
    ideaE: root.DvaWebGPIdeaE || (typeof require === 'function' ? require('./webgpu-idea-e.js') : null),
    alchemyE: root.DvaWebGPUAlchemyE || (typeof require === 'function' ? require('./webgpu-alchemy-e.js') : null),
    hackerRootE: root.DvaWebGPUHackerRootE || (typeof require === 'function' ? require('./webgpu-hacker-root-e.js') : null),
    hackerStatusRecoveryE: root.DvaWebGPUHackerStatusRecoveryE || (typeof require === 'function' ? require('./webgpu-hacker-status-recovery-e.js') : null),
    floraE: root.DvaWebGPUFloraE || (typeof require === 'function' ? require('./webgpu-flora-e.js') : null),
    healE: root.DvaHealAstraE || (typeof require === 'function' ? require('./webgpu-heal-astra-prototype.js') : null),
    healSparkleE: root.DvaHealSparkle || (typeof require === 'function' ? require('./webgpu-heal-sparkle-r1.js') : null),
    healSparkleGameAdapter: root.DvaHealSparkleGameAdapter || (typeof require === 'function' ? require('./webgpu-heal-astra-sparkle-r1-game-adapter.js') : null),
    sunbeamE: root.DvaSunbeamAstraV3GameAdapter || (typeof require === 'function' ? require('./webgpu-sunbeam-astra-v3-game.js') : null),
    fighterEnergyE: root.DvaWebGPUFighterEnergyE || (typeof require === 'function' ? require('./webgpu-fighter-energy-e.js') : null),
    hoverSprintE: root.DvaWebGPUHoverSprintE || (typeof require === 'function' ? require('./webgpu-hover-sprint-e.js') : null),
    gravityFieldE: root.DvaWebGPUGravityFieldE || (typeof require === 'function' ? require('./webgpu-gravity-field-e.js') : null),
    rigidItemImpactE: root.DvaWebGPURigidItemImpactE || (typeof require === 'function' ? require('./webgpu-rigid-item-impact-e.js') : null),
    bottleShardsE: root.DvaWebGPUBottleShardsE || (typeof require === 'function' ? require('./webgpu-bottle-shards-e.js') : null),
    archiveCabinetE: root.DvaWebGPUArchiveCabinetE || (typeof require === 'function' ? require('./webgpu-archive-cabinet-e.js') : null),
    cableSpoolE: root.DvaWebGPUCableSpoolE || (typeof require === 'function' ? require('./webgpu-cable-spool-e.js') : null),
    fireActivation: root.DvaWebGPUFireActivation || (typeof require === 'function' ? require('./webgpu-fire-activation.js') : null),
    empEffect: root.DvaWebGPUEmpEffect || (typeof require === 'function' ? require('./webgpu-emp-effect.js') : null),
    stationAuthoredFacilityE: root.DvaWebGPUStationAuthoredFacilityE || (typeof require === 'function' ? require('./webgpu-station-authored-facility-e.js') : null),
    legacyRationalE: root.DvaWebGPULegacyRationalE || (typeof require === 'function' ? require('./webgpu-legacy-rational-e.js') : null),
    legacyTeleportE: root.DvaWebGPULegacyTeleportE || (typeof require === 'function' ? require('./webgpu-legacy-teleport-e.js') : null),
    legacyHydrationE: root.DvaWebGPULegacyHydrationE || (typeof require === 'function' ? require('./webgpu-legacy-hydration-e.js') : null),
    specialAmmoEffect: root.DvaWebGPUSpecialAmmoEffect || (typeof require === 'function' ? require('./webgpu-special-ammo-effect.js') : null),
    commonActionBodyE: root.DvaWebGPUCommonActionBodyE || (typeof require === 'function' ? require('./webgpu-common-action-body-e.js') : null),
    attackTargets: root.DvaWebGPUAttackTargets || (typeof require === 'function' ? require('./webgpu-attack-targets.js') : null),
    taskIndicators: root.DvaWebGPUTaskIndicators || (typeof require === 'function' ? require('./webgpu-task-indicators.js') : null),
    hud: root.DvaWebGPUHud || (typeof require === 'function' ? require('./webgpu-hud.js') : null),
    minimap: root.DvaWebGPUMinimap || (typeof require === 'function' ? require('./webgpu-minimap.js') : null),
    modeBanner: root.DvaWebGPUModeBanner || (typeof require === 'function' ? require('./webgpu-mode-banner.js') : null),
    killBloom: root.DvaWebGPUKillResidualBloom || (typeof require === 'function' ? require('./webgpu-kill-residual-bloom.js') : null),
    killAnimation: root.DvaWebGPUKillAnimation || (typeof require === 'function' ? require('./webgpu-kill-animation.js') : null),
    sensory: root.DvaWebGPUSensoryBlackout || (typeof require === 'function' ? require('./webgpu-sensory-blackout.js') : null),
    markerExplanation: root.DvaWebGPUMarkerExplanation || (typeof require === 'function' ? require('./webgpu-marker-explanation.js') : null),
    expandedMap: root.DvaWebGPUExpandedMap || (typeof require === 'function' ? require('./webgpu-expanded-map.js') : null),
    acquisition: root.DvaWebGPUAcquisition || (typeof require === 'function' ? require('./webgpu-acquisition.js') : null)
  });
  const BUILT = Object.freeze(['map', 'environmentE', 'stations', 'mapObjects', 'mysteryBoxes',
    'alchemyObjects', 'gravityHazards', 'groundItems', 'facilityEffects',
    'bodies', 'worldSound', 'throwPreview', 'preparationSummons', 'players',
    'gunnerAim', 'killCamera', 'hitEffects', 'magicEffects',
    'attackTargets', 'taskIndicators',
    'hud', 'minimap', 'modeBanner', 'lighting', 'killAnimation', 'sensory',
    'markerExplanation', 'acquisition']);
  const MAGIC_EVENT_TYPES = Object.freeze(['shapes', 'gunnerAimAcquisition', 'gunnerShotE', 'taserHeadshotE', 'gravityImpact', 'grenadeImpact',
    'bodyBenefit', 'staminaBenefitE', 'manaBenefitE', 'bodyBenefitExtra', 'statusTempo', 'barrierE', 'bustE', 'dodgeE', 'renkiE', 'ideaE', 'alchemyE', 'hackerRootE', 'hackerStatusRecoveryE', 'floraE', 'healE', 'sunbeamE', 'fighterEnergyE', 'gravityFieldE', 'rigidItemImpactE', 'bottleShardsE', 'archiveCabinetE', 'fireActivation', 'empEffect', 'specialAmmoEffect', 'legacyTeleportE', 'legacyRationalE', 'stationAuthoredFacilityE', 'legacyHydrationE', 'commonActionBodyE', 'medicalObjectE',
    'medicalCabinetE', 'medicalFootbathUseE', 'medicalUploadConsoleE', 'corridorA01E', 'corridorObjectUseE', 'roomObjectUseE', 'reactorRoomObjectsE', 'powerRoomObjectsE',
    'taskCompletion', 'headMarker', 'mysteryBoxRevealE']);
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

  function coverage(scene, passes) {
    if (!Array.isArray(scene?.ORDER) || !Array.isArray(scene?.REQUIRED))
      throw new TypeError('Main scene stage contract required');
    const supported = scene.ORDER.filter(name => own(passes, name));
    const unsupported = scene.ORDER.filter(name => !own(passes, name));
    const missingRequired = scene.REQUIRED.filter(name => !own(passes, name));
    return Object.freeze({ supported: Object.freeze(supported),
      unsupported: Object.freeze(unsupported),
      missingRequired: Object.freeze(missingRequired),
      fullFrameReady: unsupported.length === 0 });
  }

  function loadOptionalRoomPatchImage(source, { ImageCtor = root.Image,
    timeoutMs = 4000, schedule = root.setTimeout || setTimeout,
    cancel = root.clearTimeout || clearTimeout } = {}) {
    if (typeof ImageCtor !== 'function') return Promise.resolve(null);
    return new Promise(resolve => {
      const image = new ImageCtor();
      let settled = false;
      const finish = result => {
        if (settled) return;
        settled = true;
        cancel(timer);
        image.onload = null;
        image.onerror = null;
        resolve(result);
      };
      const timer = schedule(() => finish(null), timeoutMs);
      image.onload = () => finish(image.naturalWidth > 0 ? image : null);
      image.onerror = () => finish(null);
      image.fetchPriority = 'high';
      try { image.src = source; } catch (_) { finish(null); }
    });
  }

  async function create({ renderer, map, image, patches, textAtlas, atlasMetrics,
    expandedCanvas = null, expandedTarget = 'main-expanded-map',
    acquisitionCanvas = null, acquisitionTarget = 'main-acquisition-overlay',
    modules = defaults, onProgress = () => {}, onTiming = () => {} } = {}) {
    if (!renderer || renderer.state !== 'ready' || !renderer.device ||
        typeof renderer.format !== 'string' || !renderer.format ||
        typeof renderer.createGravityHazardPasses !== 'function')
      throw new TypeError('The active shared WebGPU renderer is required');
    if (typeof textAtlas?.layout !== 'function' ||
        typeof textAtlas?.ensure !== 'function' || !Array.isArray(textAtlas.textures))
      throw new TypeError('The uploaded shared WebGPU text atlas is required');
    if (![atlasMetrics?.ascent, atlasMetrics?.pixelSize].every(Number.isFinite) ||
        atlasMetrics.pixelSize <= 0)
      throw new TypeError('Source GPU text atlas metrics are required for the HUD');
    if (acquisitionCanvas &&
        (typeof renderer.registerTarget !== 'function' ||
          typeof acquisitionTarget !== 'string' || !acquisitionTarget ||
          acquisitionTarget === expandedTarget || acquisitionTarget === 'main'))
      throw new TypeError('Acquisition overlay needs a distinct shared renderer target name');
    const needsCorridorA01E = map?.objects?.some(object =>
      object?.id === 'v317-corridor-a01-1' &&
      object.type === 'airlockGasketReader') === true;
    const methods = { field: 'create', environmentE: 'create',
      ...(needsCorridorA01E ? { corridorA01E: 'create' } : {}),
      ...(modules === defaults || modules.corridorObjectUseE ? { corridorObjectUseE: 'create' } : {}),
      ...(modules === defaults || modules.roomObjectUseE ? { roomObjectUseE: 'create' } : {}),
      ...(modules === defaults || modules.reactorRoomObjectsE ? { reactorRoomObjectsE: 'create' } : {}),
      ...(modules === defaults || modules.powerRoomObjectsE ? { powerRoomObjectsE: 'create' } : {}),
      medicalObjectE: 'create',
      medicalCabinetE: 'create', medicalFootbathUseE: 'create', medicalUploadConsoleE: 'create',
      medicalFixtureE: 'create', shapes: 'create', stations: 'create',
      mapObjects: 'create', mysteryBoxes: 'create',
      ...(modules === defaults || modules.mysteryBoxRevealE ? { mysteryBoxRevealE: 'create' } : {}),
      alchemyObjects: 'create',
      groundItems: 'createTextureCache', facilityEffects: 'create',
      bodies: 'record', worldSound: 'record', throwPreview: 'create',
      preparationSummons: 'create', players: 'createTextureCache',
      playerNameplates: 'create', headMarkers: 'create',
      gunnerAim: 'create', killCamera: 'create', hitEffects: 'record',
      gunnerShotE: 'create', taserHeadshotE: 'create',
      gravityImpacts: 'create', grenadeImpacts: 'record', bodyBenefits: 'create', staminaBenefitE: 'create', manaBenefitE: 'create', bodyBenefitExtra: 'create', statusTempo: 'create', barrierE: 'create', ...(modules === defaults || modules.barrierProR07Game ? { barrierProR07Game: 'create' } : {}), bustE: 'create', dodgeE: 'create', renkiE: 'create', ideaE: 'create', alchemyE: 'create', hackerRootE: 'create', hackerStatusRecoveryE: 'create', floraE: 'create', healE: 'create', healSparkleE: 'create', healSparkleGameAdapter: 'create', sunbeamE: 'create', fighterEnergyE: 'create', hoverSprintE: 'create', gravityFieldE: 'create', rigidItemImpactE: 'create', bottleShardsE: 'create', archiveCabinetE: 'create', fireActivation: 'create', empEffect: 'create', specialAmmoEffect: 'create', legacyTeleportE: 'create', ...(modules.legacyRationalE ? {legacyRationalE:'create'} : {}), ...(modules.stationAuthoredFacilityE ? {stationAuthoredFacilityE:'create'} : {}), legacyHydrationE: 'create',
      attackTargets: 'record', taskIndicators: 'create', hud: 'create',
      minimap: 'create', modeBanner: 'create', killBloom: 'create',
      killAnimation: 'create', sensory: 'enqueue', markerExplanation: 'create',
      acquisition: 'create', ...(expandedCanvas ? { expandedMap: 'create' } : {}) };
    const absent = Object.entries(methods).filter(([name, method]) =>
      typeof modules?.[name]?.[method] !== 'function').map(([name]) => name);
    if (!Array.isArray(modules?.scene?.ORDER) ||
        !Array.isArray(modules.scene.REQUIRED)) absent.unshift('scene');
    if (absent.length) throw new Error(`Missing main pass modules: ${absent.join(', ')}`);
    if (typeof onProgress !== 'function')
      throw new TypeError('Main pass registry progress callback must be a function');
    if (typeof onTiming !== 'function')
      throw new TypeError('Main pass registry timing callback must be a function');
    const owned = [], readiness = [], pendingReadiness = new Set(), passes = Object.create(null);
    let awaitingReadiness = false;
    const progress = stage => onProgress(stage);
    const timingClock = root.performance && typeof root.performance.now === 'function'
      ? () => root.performance.now() : null;
    const timing = (name, startedAt = null) => {
      if (!timingClock) return null;
      const atMs = timingClock();
      if (!Number.isFinite(atMs)) return null;
      const durationMs = startedAt === null ? null : Math.max(0, atMs - startedAt);
      if (durationMs !== null && !Number.isFinite(durationMs)) return null;
      const mark = Object.freeze({ name, atMs,
        ...(durationMs === null ? {} : { durationMs }) });
      try { onTiming(mark); } catch (_) { /* Diagnostics cannot affect pass creation. */ }
      return atMs;
    };
    const progressReadiness = () => progress(`ready:${[...pendingReadiness].join('+') || 'none'}`);
    const add = (name, value, method) => {
      if (!value || typeof value[method] !== 'function' ||
          typeof value.destroy !== 'function' ||
          (value.device && value.device !== renderer.device)) {
        try { value?.destroy?.(); } catch (_) { /* Keep validation error. */ }
        throw new TypeError(`Invalid shared-device WebGPU ${name} pass`);
      }
      owned.push(value);
      try {
        // Shader-backed passes may expose a readiness promise while their
        // pipelines compile. Attach a rejection observer immediately; the
        // aggregate below still propagates failures through create().
        const ready = value.ready;
        if (ready && typeof ready.then === 'function') {
          const promise = Promise.resolve(ready);
          promise.catch(() => {});
          pendingReadiness.add(name);
          promise.then(() => {
            pendingReadiness.delete(name);
            if (awaitingReadiness) progressReadiness();
          }, () => {
            pendingReadiness.delete(name);
            if (awaitingReadiness) progressReadiness();
          });
          readiness.push(promise);
        }
      } catch (error) {
        try { value.destroy(); } catch (_) { /* Preserve readiness error. */ }
        owned.pop();
        throw error;
      }
      passes[name] = value;
    };
    const borrow = (name, value, method = 'record') => {
      if (!value || typeof value[method] !== 'function' ||
          (value.device && value.device !== renderer.device))
        throw new TypeError(`Invalid shared-device WebGPU ${name} module`);
      passes[name] = value;
    };
    try {
      // Every constructor is given the same renderer/device; none opens a new
      // context or obtains a second adapter. The authored field is async.
      add('shapes', modules.shapes.create({ device: renderer.device,
        format: renderer.format }), 'enqueue');
      progress('field');
      // Start field, Sunbeam, stamina, mana, and Heal on the same renderer
      // before yielding. Observe field/Sunbeam outcomes immediately so either
      // rejection is handled while all five builds are still in flight.
      const startRequiredPass = (name, create) => {
        const startedAt = timing(`${name}.invoke`);
        let creation;
        try {
          creation = create();
        } catch (error) {
          timing(`${name}.rejected`, startedAt);
          return Promise.resolve({ status: 'rejected', reason: error });
        }
        timing(`${name}.returned`, startedAt);
        return Promise.resolve(creation).then(value => {
          timing(`${name}.resolved`, startedAt);
          return { status: 'fulfilled', value };
        }, reason => {
          timing(`${name}.rejected`, startedAt);
          return { status: 'rejected', reason };
        });
      };
      const fieldCreation = startRequiredPass('field', () =>
        modules.field.create({ owner: renderer, map, image, patches, onTiming }));
      progress('sunbeam');
      const sunbeamCreation = startRequiredPass('sunbeam', () =>
        modules.sunbeamE.create({ renderer }));
      const barrierR07Creation = modules.barrierProR07Game
        ? startRequiredPass('barrierR07', () => modules.barrierProR07Game.create({
          device: renderer.device, format: renderer.format }))
        : Promise.resolve({ status: 'fulfilled', value: null });
      // These independent E pipelines use the same renderer and can compile
      // while the field and Sunbeam passes initialize. Keep them registry-owned
      // immediately so every later failure follows the normal rollback path.
      const earlyPassFailures = [];
      const startEarlyOwnedPass = (name, create, method = 'record', adapt = value => value) => {
        try { add(name, adapt(create()), method); }
        catch (error) { earlyPassFailures.push(error); }
      };
      startEarlyOwnedPass('staminaBenefitE', () =>
        modules.staminaBenefitE.create({ renderer, frameOwner: renderer }));
      startEarlyOwnedPass('manaBenefitE', () =>
        modules.manaBenefitE.create({ renderer, frameOwner: renderer }));
      startEarlyOwnedPass('healE', () => {
        return modules.healSparkleGameAdapter.create({ renderer,
          baseModule: modules.healE, sparkleModule: modules.healSparkleE });
      });
      const [fieldResult, sunbeamResult, barrierR07Result] = await Promise.all([
        fieldCreation, sunbeamCreation, barrierR07Creation]);
      if (fieldResult.status === 'rejected' || sunbeamResult.status === 'rejected' ||
          barrierR07Result.status === 'rejected') {
        // If the peer succeeded, it has not been published or adopted yet.
        // Retire it here and preserve the original creation error.
        const successful = [fieldResult, sunbeamResult, barrierR07Result]
          .filter(result => result.status === 'fulfilled').map(result => result.value);
        await Promise.allSettled(successful.map(value => Promise.resolve()
          .then(() => value?.destroy?.())));
        throw fieldResult.status === 'rejected' ? fieldResult.reason :
          sunbeamResult.status === 'rejected' ? sunbeamResult.reason : barrierR07Result.reason;
      }
      const fieldPass = fieldResult.value;
      const sunbeam = sunbeamResult.value;
      const barrierR07 = barrierR07Result.value;
      try {
        add('map', fieldPass, 'enqueue');
        add('sunbeamE', sunbeam, 'record');
        if (barrierR07) add('barrierProR07Game', Object.freeze({ device: renderer.device,
          record: barrierR07.record, destroy: barrierR07.destroy }), 'record');
      } catch (error) {
        // add() retires the pass whose registration failed. If map failed
        // first, Sunbeam has not been handed to the registry yet.
        if (!passes.map && !owned.includes(sunbeam)) {
          try { await sunbeam?.destroy?.(); } catch (_) { /* Preserve registration error. */ }
        }
        if (barrierR07 && !passes.barrierProR07Game) {
          try { await barrierR07.destroy(); } catch (_) { /* Preserve registration error. */ }
        }
        throw error;
      }
      if (earlyPassFailures.length) throw earlyPassFailures[0];
      const preSunbeamConstructorsStartedAt = timing('pre-sunbeam-constructors.begin');
      progress('passes');
      add('environmentE', modules.environmentE.create({ device: renderer.device,
        format: renderer.format }), 'record');
      if (needsCorridorA01E)
        add('corridorA01E', modules.corridorA01E.create({ device: renderer.device,
          format: renderer.format }), 'record');
      if (modules.corridorObjectUseE)
        add('corridorObjectUseE', modules.corridorObjectUseE.create({ renderer,
          frameOwner: renderer }), 'record');
      if (modules.roomObjectUseE)
        add('roomObjectUseE', modules.roomObjectUseE.create({ renderer,
          frameOwner: renderer }), 'record');
      if (modules.reactorRoomObjectsE)
        add('reactorRoomObjectsE', modules.reactorRoomObjectsE.create({ renderer,
          frameOwner: renderer }), 'record');
      if (modules.powerRoomObjectsE)
        add('powerRoomObjectsE', modules.powerRoomObjectsE.create({ renderer,
          frameOwner: renderer }), 'record');
      add('medicalFixtureE', modules.medicalFixtureE.create({ device: renderer.device,
        format: renderer.format }), 'record');
      add('medicalUploadConsoleE', modules.medicalUploadConsoleE.create({ device: renderer.device,
        format: renderer.format }), 'record');
      add('stations', modules.stations.create({ device: renderer.device, textAtlas }), 'record');
      add('mapObjects', modules.mapObjects.create({ textAtlas }), 'draw');
      add('mysteryBoxes', modules.mysteryBoxes.create({ device: renderer.device }), 'record');
      if (modules.mysteryBoxRevealE)
        add('mysteryBoxRevealE', modules.mysteryBoxRevealE.create({ frameOwner: renderer }), 'record');
      add('alchemyObjects', modules.alchemyObjects.create({ device: renderer.device, textAtlas }), 'record');
      add('gravityHazards', renderer.createGravityHazardPasses({ textAtlas }), 'record');
      add('groundItems', modules.groundItems.createTextureCache(renderer.device), 'record');
      add('facilityEffects', modules.facilityEffects.create({ device: renderer.device,
        format: renderer.format }), 'record');
      borrow('bodies', modules.bodies);
      borrow('worldSound', modules.worldSound);
      add('throwPreview', modules.throwPreview.create({ device: renderer.device,
        format: renderer.format, textAtlas }), 'record');
      add('preparationSummons', modules.preparationSummons.create({
        device: renderer.device }), 'record');
      add('players', modules.players.createTextureCache(renderer.device), 'record');
      borrow('playerNameplates', modules.playerNameplates.create({ textAtlas }));
      if (typeof passes.playerNameplates.prepareLabels !== 'function')
        throw new TypeError('Shared player nameplates need async label preparation');
      add('headMarkers', modules.headMarkers.create({ frameOwner: renderer }), 'record');
      add('gunnerAim', modules.gunnerAim.create({ device: renderer.device,
        format: renderer.format }), 'record');
      add('gunnerShotE', modules.gunnerShotE.create({ frameOwner: renderer }), 'record');
      add('taserHeadshotE', modules.taserHeadshotE.create(), 'record');
      borrow('killCamera', modules.killCamera.create({ textAtlas,
        shapes: passes.shapes }));
      borrow('hitEffects', modules.hitEffects);
      add('gravityImpacts', modules.gravityImpacts.create({
        device: renderer.device }), 'record');
      borrow('grenadeImpacts', modules.grenadeImpacts);
      add('bodyBenefits', modules.bodyBenefits.create({ renderer }), 'record');
      add('bodyBenefitExtra', modules.bodyBenefitExtra.create({ frameOwner: renderer }), 'record');
      add('statusTempo', modules.statusTempo.create({ frameOwner: renderer }), 'record');
      for (const name of ['barrierE', 'bustE', 'dodgeE', 'renkiE', 'ideaE']) {
        const pass = modules[name].create();
        add(name, Object.freeze({ device: renderer.device,
          record: pass.record, ready: pass.ready, destroy: pass.destroy }), 'record');
      }
      for (const name of ['alchemyE', 'hackerRootE', 'hackerStatusRecoveryE', 'floraE']) {
        const pass = modules[name].create({ renderer, frameOwner: renderer });
        add(name, Object.freeze({ device: renderer.device,
          record: pass.record, ready: pass.ready, destroy: pass.destroy }), 'record');
      }
      timing('pre-sunbeam-constructors.end', preSunbeamConstructorsStartedAt);
      const postSunbeamConstructorsStartedAt = timing('post-sunbeam-constructors.begin');
      progress('passes-after-sunbeam');
      add('fighterEnergyE', modules.fighterEnergyE.create(), 'record');
      const hoverSprint = modules.hoverSprintE.create();
      add('hoverSprintE', Object.freeze({ device: renderer.device,
        record: hoverSprint.record, destroy: hoverSprint.destroy }), 'record');
      for (const name of ['gravityFieldE', 'rigidItemImpactE', 'bottleShardsE',
        'archiveCabinetE', 'cableSpoolE']) {
        const pass = modules[name].create({ renderer, frameOwner: renderer });
        add(name, Object.freeze({ device: renderer.device,
          record: pass.record, ready: pass.ready, destroy: pass.destroy }), 'record');
      }
      add('fireActivation', modules.fireActivation.create({ renderer }), 'record');
      add('empEffect', modules.empEffect.create({ frameOwner: renderer }), 'record');
      add('specialAmmoEffect', modules.specialAmmoEffect.create({ frameOwner: renderer }), 'record');
      add('legacyTeleportE', modules.legacyTeleportE.create({frameOwner:renderer}), 'record');
      if(modules.legacyRationalE)add('legacyRationalE', modules.legacyRationalE.create({frameOwner:renderer}), 'record');
      if(modules.stationAuthoredFacilityE)add('stationAuthoredFacilityE', modules.stationAuthoredFacilityE.create({frameOwner:renderer}), 'record');
      add('legacyHydrationE', modules.legacyHydrationE.create({frameOwner:renderer}), 'record');
      add('commonActionBodyE', modules.commonActionBodyE.create(), 'record');
      add('medicalObjectE', modules.medicalObjectE.create({ device: renderer.device,
        format: renderer.format }), 'record');
      add('medicalCabinetE', modules.medicalCabinetE.create({ device: renderer.device,
        format: renderer.format }), 'record');
      add('medicalFootbathUseE', modules.medicalFootbathUseE.create({ device: renderer.device,
        format: renderer.format }), 'record');
      // MainScene records each source event in order. Shapes already owns the
      // `magicEffects` stage method; the other five event routes are real pass
      // dependencies, with taskCompletion reusing facilityEffects + shapes.
      passes.magicEffects = passes.shapes;
      borrow('attackTargets', modules.attackTargets);
      add('taskIndicators', modules.taskIndicators.create({ textAtlas }), 'draw');
      borrow('hud', modules.hud.create({ textAtlas, atlasMetrics }), 'draw');
      add('minimap', modules.minimap.create({ device: renderer.device,
        format: renderer.format }), 'draw');
      borrow('modeBanner', modules.modeBanner.create({ textAtlas }), 'draw');
      const bloom = modules.killBloom.create({ device: renderer.device });
      if (!bloom || typeof bloom.prepare !== 'function' ||
          typeof bloom.release !== 'function') {
        try { bloom?.release?.(); } catch (_) { /* Keep validation error. */ }
        throw new TypeError('Invalid shared-device kill bloom pass');
      }
      owned.push({ destroy: () => bloom.release() });
      borrow('killAnimation', modules.killAnimation.create({ textAtlas, bloom }));
      borrow('sensory', modules.sensory, 'enqueue');
      borrow('markerExplanation', modules.markerExplanation.create({ textAtlas }), 'draw');
      if (expandedCanvas) {
        if (typeof renderer.registerTarget !== 'function' ||
            typeof expandedTarget !== 'string' || !expandedTarget)
          throw new TypeError('Expanded map needs a shared renderer target name');
        const expanded = modules.expandedMap.create({ device: renderer.device,
          format: renderer.format, text: textAtlas });
        if (!expanded || typeof expanded.prepare !== 'function' ||
            typeof expanded.draw !== 'function' || typeof expanded.destroy !== 'function') {
          try { expanded?.destroy?.(); } catch (_) { /* Keep validation error. */ }
          throw new TypeError('Invalid shared-device expanded-map pass');
        }
        let targetHandle;
        try {
          targetHandle = renderer.registerTarget(expandedTarget, expandedCanvas, {
            width: Math.max(1, expandedCanvas.width || 1),
            height: Math.max(1, expandedCanvas.height || 1),
            logicalWidth: 1200, logicalHeight: 760 });
        } catch (error) { expanded.destroy(); throw error; }
        const prepared = new WeakSet();
        // The app must prove that its visible expanded-map surface is the one
        // registered on this shared device before admitting a candidate frame.
        const wrapper = Object.freeze({ device: renderer.device,
          canvas: expandedCanvas, target: expandedTarget,
          async prepare({ scene, viewport } = {}) {
            if (!scene?.map || viewport?.kind !== 'expanded' ||
                viewport.width !== 1200 || viewport.height !== 760 ||
                !Number.isInteger(viewport.pixelWidth) ||
                !Number.isInteger(viewport.pixelHeight))
              throw new TypeError('Expanded map needs its scene and committed viewport');
            await expanded.prepare(scene);
            targetHandle.resize(viewport.pixelWidth, viewport.pixelHeight,
              { width: viewport.width, height: viewport.height });
            const value = Object.freeze({ scene, viewport });
            prepared.add(value);
            return value;
          },
          record({ frame, preparedPlan } = {}) {
            if (!prepared.has(preparedPlan))
              throw new TypeError('Prepare expanded map before main-frame recording');
            prepared.delete(preparedPlan);
            return expanded.draw({ frame, target: expandedTarget,
              scene: preparedPlan.scene, viewport: preparedPlan.viewport });
          },
          destroy() {
            let error;
            try { expanded.destroy(); } catch (caught) { error = caught; }
            try { targetHandle.unregister(); } catch (caught) { error ||= caught; }
            if (error) throw error;
          }
        });
        add('expandedMap', wrapper, 'record');
      }
      // app.js drawLighting is currently a literal return (no Canvas output).
      // Keep this explicit, so a later nontrivial lighting implementation must
      // replace this stage rather than being silently dropped.
      borrow('lighting', Object.freeze({ device: renderer.device,
        record() { return Object.freeze({ drawn: false, reason: 'Canvas lighting is no-op' }); } }));
      let acquisitionFailure = '';
      let acquisitionHandle = null;
      if (acquisitionCanvas) {
        acquisitionHandle = renderer.registerTarget(acquisitionTarget, acquisitionCanvas, {
          width: Math.max(1, acquisitionCanvas.width || 1),
          height: Math.max(1, acquisitionCanvas.height || 1),
          logicalWidth: 1, logicalHeight: 1, alphaMode: 'premultiplied'
        });
      }
      const preparedAcquisition = new WeakSet();
      let acquisitionDestroyed = false, acquisition = null;
      const acquisitionAbort = typeof root.AbortController === "function" ? new root.AbortController() : null;
      // The overlay has no pixels in an ordinary field frame. Compile its
      // pipeline on the shared device without holding the first map/player
      // submission. An active acquisition is admitted only after it is ready.
      progress('acquisition-background');
      const acquisitionPending = Promise.resolve().then(() =>
        modules.acquisition.create(null, { frameOwner: renderer, timeoutMs: 30000,
          ...(acquisitionAbort ? { initializationSignal: acquisitionAbort.signal } : {}),
          onFailure(reason) { acquisitionFailure = String(reason || ''); } }))
        .then(value => {
          if (acquisitionDestroyed && acquisitionAbort) { value?.destroy?.(); return; }
          if (!value || value.state !== 'ready' ||
              typeof value.enqueue !== 'function' ||
              typeof value.destroy !== 'function') {
            value?.destroy?.();
            acquisitionFailure ||= 'invalid shared-frame acquisition pass';
            return;
          }
          if (acquisitionDestroyed) value.destroy();
          else acquisition = value;
        }, error => { if (!acquisitionDestroyed || !acquisitionAbort) acquisitionFailure = error?.message || String(error); });
      add('acquisition', Object.freeze({ device: renderer.device,
        target: acquisitionHandle ? acquisitionTarget : null,
        whenReady: acquisitionPending,
        get state() { return acquisitionDestroyed ? 'destroyed' :
          acquisition?.state === 'ready' ? 'ready' :
            acquisitionFailure ? 'failed' : 'initializing'; },
        get failure() { return acquisitionFailure; },
        prepare({ viewport, drawFrame } = {}) {
          if (acquisitionDestroyed || renderer.state !== 'ready' || acquisition?.state !== 'ready')
            throw new Error(`Shared acquisition pass unavailable: ${acquisitionFailure || 'initializing'}`);
          if (!acquisitionHandle) throw new Error('Acquisition overlay canvas is required');
          if (viewport?.kind !== 'acquisition' ||
              ![viewport.width, viewport.height].every(value => Number.isFinite(value) && value > 0) ||
              ![viewport.pixelWidth, viewport.pixelHeight].every(value => Number.isInteger(value) && value > 0) ||
              !Array.isArray(drawFrame?.effects) ||
              drawFrame.width !== viewport.width || drawFrame.height !== viewport.height ||
              drawFrame.pixelWidth !== viewport.pixelWidth ||
              drawFrame.pixelHeight !== viewport.pixelHeight)
            throw new TypeError('Acquisition needs effects and exact overlay viewport dimensions');
          acquisitionHandle.resize(viewport.pixelWidth, viewport.pixelHeight,
            { width: viewport.pixelWidth, height: viewport.pixelHeight });
          const plan = Object.freeze({ viewport, drawFrame });
          preparedAcquisition.add(plan);
          return plan;
        },
        record({ frame, target, viewport, drawFrame, preparedPlan } = {}) {
          if (acquisitionDestroyed || acquisition?.state !== 'ready' || renderer.state !== 'ready')
            throw new Error('Shared acquisition pass unavailable');
          if (acquisitionHandle) {
            if (!preparedAcquisition.has(preparedPlan) || target !== acquisitionTarget ||
                viewport !== preparedPlan.viewport)
              throw new TypeError('Prepare the acquisition overlay before main-frame recording');
            preparedAcquisition.delete(preparedPlan);
            if (acquisition.enqueue(frame, target, preparedPlan.drawFrame,
              { clear: { r: 0, g: 0, b: 0, a: 0 } }) !== true)
              throw new Error('Shared acquisition overlay pass did not enqueue');
            return true;
          }
          if (drawFrame?.effects?.length)
            throw new Error('Active acquisition effects require an overlay canvas');
          if (viewport?.kind !== 'main' || !drawFrame ||
              !Array.isArray(drawFrame.effects) ||
              drawFrame.width !== viewport?.width ||
              drawFrame.height !== viewport?.height ||
              drawFrame.pixelWidth !== viewport?.pixelWidth ||
              drawFrame.pixelHeight !== viewport?.pixelHeight)
            throw new TypeError('Acquisition needs effects and exact main viewport dimensions');
          if (acquisition.enqueue(frame, target, drawFrame) !== true)
            throw new Error('Shared acquisition pass did not enqueue');
          return true;
        },
        destroy() {
          if (acquisitionDestroyed) return acquisitionPending;
          acquisitionDestroyed = true;
          acquisitionAbort?.abort();
          let error;
          try { acquisition?.destroy(); } catch (caught) { error = caught; }
          try { acquisitionHandle?.unregister(); } catch (caught) { error ||= caught; }
          if (error) throw error;
          return acquisitionPending;
        }
      }), 'record');
      // create() is already asynchronous (the field pass is asynchronous),
      // so complete optional GPU pipeline compilation before publishing the
      // registry to a caller that can record the first frame.
      timing('post-sunbeam-constructors.end', postSunbeamConstructorsStartedAt);
      awaitingReadiness = true;
      progressReadiness();
      const readinessStartedAt = timing('readiness.await.begin');
      try {
        await Promise.all(readiness);
      } catch (error) {
        timing('readiness.await.rejected', readinessStartedAt);
        throw error;
      }
      timing('readiness.await.end', readinessStartedAt);
      awaitingReadiness = false;
      progress('complete');
      timing('registry.ready');
      let destroyed = false;
      const status = coverage(modules.scene, passes);
      return Object.freeze({
        device: renderer.device, passes: Object.freeze(passes), status,
        magicEventTypes: MAGIC_EVENT_TYPES,
        assertFullFrameReady() {
          if (destroyed) throw new Error('Main pass registry destroyed');
          if (status.unsupported.length)
            throw new Error(`Main WebGPU frame incomplete: ${status.unsupported.join(', ')}`);
          return true;
        },
        destroy() {
          if (destroyed) return;
          destroyed = true;
          let firstError;
          const pending = [];
          for (let i = owned.length - 1; i >= 0; i--) {
            try {
              const result = owned[i].destroy();
              if (result && typeof result.then === 'function') pending.push(result);
            } catch (error) { firstError ||= error; }
          }
          owned.length = 0;
          if (firstError) throw firstError;
          if (pending.length) {
            const settled = Promise.allSettled(pending).then(results => {
              const rejected = results.find(result => result.status === 'rejected');
              if (rejected) throw rejected.reason;
            });
            settled.catch(error => root.console?.error?.(
              'Main WebGPU async pass destruction failed', error));
            return settled;
          }
        }
      });
    } catch (error) {
      const pending = [];
      for (let i = owned.length - 1; i >= 0; i--) {
        try {
          const result = owned[i].destroy();
          if (result && typeof result.then === 'function') pending.push(result);
        } catch (_) { /* Keep construction error. */ }
      }
      if (pending.length) await Promise.allSettled(pending);
      throw error;
    }
  }

  const api = Object.freeze({ create, BUILT, loadOptionalRoomPatchImage });
  root.DvaWebGPUMainPassRegistry = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);

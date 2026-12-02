/* Limited v749 legacy action-teleport migration. NOT teleport-smoke-gust-r5.
 * The provider support is the entire current MAIN viewport: no event is culled.
 * Fixed old texture and equations; Canvas shadow/filter is a declared finite
 * separable Gaussian approximation (13 taps, +/-3 sigma). Native comparison
 * remains required. No adapter/device/context/RAF/audio owner is created here. */
(function(root){
'use strict';
const validId=x=>(typeof x==='string'&&x.trim()!=='')||(typeof x==='number'&&Number.isFinite(x));
const finite=Number.isFinite, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// Fixed padding includes every finite blur tap, including a source just beyond the visible edge.
const PAD_LOGICAL=Math.ceil(3*Math.hypot(19*1.24*.86,Math.max(8,19*1.72*(.94+1.24*.06)*.86)*.46*.5))+2;
const SOURCE=Object.freeze({commit:'71572ea29e79d02928a15ba6d9e86c5106340036',
 path:'assets/generated/action-effect-teleport-v311.png',gitBlob:'8bfeaa53275a7ed7525730c6db2fcc850bb29e43',width:1254,height:1254});
function support(viewport){
 if(viewport?.kind!=='main'||![viewport.width,viewport.height].every(finite)||viewport.width<=0||viewport.height<=0||
 ![viewport.pixelWidth,viewport.pixelHeight].every(x=>Number.isInteger(x)&&x>0))throw new TypeError('Legacy teleport requires current MAIN viewport');
 return Object.freeze({kind:'full-main-viewport',x:0,y:0,width:viewport.pixelWidth,height:viewport.pixelHeight});
}
function plan({effect,now,wallNow=now,camera,zoom,viewport,reducedMotion=false}={}){
 const bounds=support(viewport);
 if(!effect||effect.type!=='action-teleport'||!validId(effect.id)||![effect.x,effect.y,effect.startedAt,effect.duration,now,wallNow,camera?.x,camera?.y,zoom].every(finite)||
 effect.duration<=0||zoom<=0||!['','arrival'].includes(String(effect.variant||''))||
 (effect.radius!=null&&(!finite(effect.radius)||effect.radius<=0)))throw new TypeError('Legacy teleport source invalid');
 const elapsed=now-effect.startedAt;
 if(elapsed<0||elapsed>=effect.duration)return null;
 const p=elapsed/effect.duration, radius=Math.max(80,Number(effect.radius)||110), size=radius*(1.15+p*1.25+Math.sin(Math.min(1,p)*Math.PI)*.2);
 const ease=x=>1-Math.pow(1-clamp(x),3);
 const inherited=(1-p*.42)*(1-ease((p-.58)/.42));
 const sampledTime=reducedMotion?0:Math.floor(wallNow/1000*60)/60;
 const dprX=viewport.pixelWidth/viewport.width,dprY=viewport.pixelHeight/viewport.height;
 const layers=[0,1].map(layer=>{
  const phase=layer*.43, rotation=reducedMotion?0:-(p*.28+layer*.08), layerSize=size*(.88+layer*.16),
   pulse=reducedMotion?1:1+Math.sin(sampledTime*(2.1+.24*2.4)+(phase+p)*Math.PI*2)*.24,
   aura=Math.max(6,19*pulse*.86), outer=Math.max(8,19*1.72*(.94+pulse*.06)*.86)*.46;
  // Canvas shadowBlur has implementation-dependent kernel semantics. sigma=.5*shadowBlur
  // is an explicit candidate approximation, NOT a source-defined finite bound.
  return Object.freeze({layer,phase,progress:p,rotation,size:layerSize,
   x:(effect.x-camera.x)*zoom,y:(effect.y-camera.y)*zoom,offsetY:-p*(8+layer*5),
   alpha:inherited*(.78-layer*.26),sampledTime,
   clock:sampledTime*1.12+phase*1.1+p*1.2,auraSigma:aura,outerSigma:outer*.5,
   glyphSigma:Math.max(4,19*.42*(.86*.82))*.5,
   values:new Float32Array([viewport.pixelWidth,viewport.pixelHeight,dprX,dprY,
    (effect.x-camera.x)*zoom,(effect.y-camera.y)*zoom,zoom,layerSize,
    rotation,-p*(8+layer*5),inherited*(.78-layer*.26),p,
    sampledTime,phase,reducedMotion?1:0,0])});
 });
 return Object.freeze({effectId:String(effect.id),type:effect.type,variant:String(effect.variant||''),progress:p,
  duration:effect.duration,support:bounds,layers:Object.freeze(layers),source:SOURCE});
}
const shader=/* wgsl */`
struct P { vp:vec4f, world:vec4f, state:vec4f, time:vec4f, roi:vec4f };
@group(0) @binding(0) var<uniform> p:P;
@group(0) @binding(1) var image:texture_2d<f32>;
@group(0) @binding(2) var samp:sampler;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
 let q=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));return vec4f(q[i],0,1);
}
fn over(a:vec4f,b:vec4f)->vec4f{return a+b*(1.0-a.a);}
fn pixelSource(uv:vec2f)->vec4f{
 if(any(uv<vec2f(0))||any(uv>vec2f(1))){return vec4f(0);}
 return textureSampleLevel(image,samp,uv,0.0);
}
fn filtered(c:vec4f)->vec4f{
 if(c.a<=0.0){return vec4f(0);}
 var rgb=c.rgb/c.a;rgb=rgb*1.14;rgb=(rgb-vec3f(.5))*1.1+vec3f(.5);
 let l=dot(rgb,vec3f(.2126,.7152,.0722));rgb=mix(vec3f(l),rgb,1.12);
 return vec4f(clamp(rgb,vec3f(0),vec3f(1))*c.a,c.a);
}
fn feather(x:f32)->f32{
 if(x<0.0||x>1.0){return 0.0;}
 if(x<.3){return x/.3*.8;}if(x<.5){return .8+(x-.3);}
 if(x<.7){return 1.0-(x-.5);}return (1.0-x)/.3*.8;
}
fn maskAt(uv:vec2f)->f32{
 // v749 sourceOffsetY argument is unused by its Canvas helper. Keep bands fixed.
 let q=uv-vec2f(.5);
 var alpha=0.0;
 for(var i=0;i<6;i=i+1){
  let fi=f32(i);let left=-.42+fi*.14;
  if(abs(q.y)<=.42){let a=feather((q.x-left)/.095)*clamp((.28+fi*.025)*.86*3.0,0.0,1.0);alpha=a+alpha*(1.0-a);}
 }return alpha;
}
fn maskPixel(cell:vec2f)->vec4f{
 let uv=(cell+vec2f(.5))/256.0;return pixelSource(uv)*maskAt(uv);
}
fn masked(uv:vec2f)->vec4f{
 // The historical overlay was rasterized onto a 256-square mask before resizing.
 let xy=uv*256.0-vec2f(.5);let cell=floor(xy);let f=fract(xy);
 return mix(mix(maskPixel(cell),maskPixel(cell+vec2f(1,0)),f.x),mix(maskPixel(cell+vec2f(0,1)),maskPixel(cell+vec2f(1,1)),f.x),f.y);
}
fn local(pixel:vec2f)->vec2f{
 let delta=(pixel/p.vp.zw-p.world.xy)/p.world.z;let c=cos(p.state.x);let s=sin(p.state.x);
 return vec2f(c*delta.x+s*delta.y,-s*delta.x+c*delta.y)-vec2f(0,p.state.y);
}
struct Raw { @location(0) textureColor:vec4f, @location(1) glyphColor:vec4f };
@fragment fn raw(@builtin(position) pos:vec4f)->Raw{
 let q=local(pos.xy+p.roi.xy);let uv=q/p.world.w+vec2f(.5);var o:Raw;
 var color=filtered(pixelSource(uv))*.42;
 if(p.time.z<.5){color+=filtered(masked(uv));}
 o.textureColor=color*p.state.z;o.glyphColor=vec4f(0);
 if(p.time.z>.5){return o;}
 let w=p.world.w;let t=p.time.x;let phase=p.time.y+p.state.w;let strength=.86*.82;
 for(var i=0;i<5;i=i+1){
  let fi=f32(i);let seed=phase*7.13+fi*1.917;let cycle=fract(t*(.34+fi*.013)+seed);
  let angle=t*(.9+fi*.04)+seed;let x=cos(angle)*w*(.25+f32(i%2)*.06);
  let y=sin(angle)*w*(.2+f32(i%3)*.025)+(cycle-.5)*w*.24;
  let rot=angle+.78539816339;let d=q-vec2f(x,y);let c=cos(rot);let s=sin(rot);
  let v=vec2f(c*d.x+s*d.y,-s*d.x+c*d.y);let sw=max(2.0,w*(.018+f32(i%3)*.005));let sh=sw*(1.6+f32(i%2)*.7);
  let aa=max(1.0/(p.world.z*min(p.vp.z,p.vp.w)),.01);
  let cover=(1.0-smoothstep(sw*.5-aa,sw*.5+aa,abs(v.x)))*(1.0-smoothstep(sh*.5-aa,sh*.5+aa,abs(v.y)));
  let a=clamp((.16+sin(cycle*3.14159265359)*.5)*strength,0.0,.82)*cover*p.state.z;
  let col=select(vec4f(139.0/255.0,92.0/255.0,246.0/255.0,.44),vec4f(245.0/255.0,243.0/255.0,1,.54),i%2==1);
  o.glyphColor+=vec4f(col.rgb*col.a,col.a)*a;
 }return o;
}
`;
const blurShader=/* wgsl */`
struct B { sizeDirection:vec4f, sigma:vec4f, roi:vec4f };
@group(0) @binding(0) var<uniform> b:B;
@group(0) @binding(1) var src:texture_2d<f32>;
@group(0) @binding(2) var smp:sampler;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{let q=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));return vec4f(q[i],0,1);}
@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{
 var c=vec4f(0);var w=0.0;
 for(var i=-6;i<=6;i=i+1){let f=f32(i);let weight=exp(-f*f*.125);let xy=p.xy+b.roi.xy+b.sizeDirection.zw*f*.5*b.sigma.xy;
  if(all(xy>=vec2f(0))&&all(xy<b.sizeDirection.xy)){var uv=xy/b.sizeDirection.xy; if(any(b.roi.zw!=b.sizeDirection.xy)){uv=((uv*b.sizeDirection.xy)-b.roi.xy)/b.roi.zw;} c+=textureSampleLevel(src,smp,uv,0.0)*weight;}
  w+=weight;
 }return c/w;
}`;
const finalShader=/* wgsl */`
@group(0) @binding(0) var raw:texture_2d<f32>;
@group(0) @binding(1) var aura:texture_2d<f32>;
@group(0) @binding(2) var outer:texture_2d<f32>;
@group(0) @binding(3) var combined:texture_2d<f32>;
@group(0) @binding(4) var glyph:texture_2d<f32>;
@group(0) @binding(5) var glyphBlur:texture_2d<f32>;
@group(0) @binding(6) var<uniform> offset:vec4f;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{let q=array<vec2f,3>(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));return vec4f(q[i],0,1);}
@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f{
 let at=vec2i(p.xy+offset.xy);let r=textureLoad(raw,at,0);let a=textureLoad(aura,at,0).a*.44;
 let o=(textureLoad(outer,at,0).a+textureLoad(combined,at,0).a*.44)*.27;
 let g=textureLoad(glyph,at,0);let gb=textureLoad(glyphBlur,at,0).a*.44;
 // Additive legacy source order; finite Gaussian replaces implementation-defined Canvas shadows.
 return r+vec4f(vec3f(139.0/255.0,92.0/255.0,246.0/255.0)*a,a)+
  vec4f(vec3f(34.0/255.0,211.0/255.0,238.0/255.0)*o,o)+g+
  vec4f(vec3f(139.0/255.0,92.0/255.0,246.0/255.0)*gb,gb);
}`;
// Internal texture-only scissors. Public support, glyph/AA and final remain full MAIN.
// The radius encloses the texture square and its pre-rotation offset. For normal
// f32 ranges, 1% inverse-rotation allowance plus8 physical pixels covers arithmetic
// and WGSL's sin/cos error bound. Unsupported ranges fall back to full backing.
function textureScissor(values,width,height){
 const full=()=>[0,0,width,height],dx=values[2],dy=values[3],z=values[6],size=values[7],rot=values[8],off=values[9];
 if(![...values,width,height].every(finite)||width<=0||height<=0||width>8192||height>8192||dx<.5||dx>4||dy<.5||dy>4||z<.125||z>8||size<=0||Math.abs(rot)>Math.PI)return full();
 const cx=values[4]*dx,cy=values[5]*dy,r=(size/Math.SQRT2+Math.abs(off))*1.01,rx=r*z*dx+8,ry=r*z*dy+8;
 if(![cx,cy,rx,ry].every(finite)||Math.max(Math.abs(cx),Math.abs(cy),rx,ry)>32768)return full();
 const x=Math.max(0,Math.min(width,Math.floor(cx-rx))),y=Math.max(0,Math.min(height,Math.floor(cy-ry))),right=Math.max(0,Math.min(width,Math.ceil(cx+rx))),bottom=Math.max(0,Math.min(height,Math.ceil(cy+ry)));
 return [x,y,Math.max(0,right-x),Math.max(0,bottom-y)];
}
function expandScissor(rect,x,y,width,height){
 if(![x,y].every(finite)||x<0||y<0)return [0,0,width,height];
 if(!rect[2]||!rect[3])return [0,0,0,0];
 const left=Math.max(0,rect[0]-x),top=Math.max(0,rect[1]-y),right=Math.min(width,rect[0]+rect[2]+x),bottom=Math.min(height,rect[1]+rect[3]+y);
 return [left,top,Math.max(0,right-left),Math.max(0,bottom-top)];
}
// Bounds only internal writes; the public support and final composition remain full MAIN.
function glyphScissor(values,width,height){
 const dx=values[2],dy=values[3],z=values[6],w=values[7],rot=values[8],off=values[9];
 const full=()=>[0,0,width,height];
 if(![...values,width,height].every(finite)||width<=0||height<=0||width>8192||height>8192||
    dx<.5||dx>4||dy<.5||dy>4||z<.125||z>8||w<=0||Math.abs(rot)>Math.PI||
    Math.abs(values[12])>524288||Math.abs(values[13])>8) return full();
 if(values[14]>.5)return [0,0,0,0];
 // In raw WGSL the centers lie within ±.31w × ±.37w. The greatest
 // halfwidth is max(2,.028w)/2; halfheight adds at most factor 2.3.
 // Enclose the rotated corners, including world-space smoothstep AA.
 const aa=Math.max(1/(z*Math.min(dx,dy)),.01),sw=Math.max(2,w*.028);
 const local=Math.hypot(w*.31,w*.37)+Math.hypot(sw*.5+aa,sw*1.15+aa);
 const radius=(local+Math.abs(off))*1.02;
 const cx=values[4]*dx,cy=values[5]*dy,rx=radius*z*dx+10,ry=radius*z*dy+10;
 if(![cx,cy,rx,ry].every(finite)||Math.max(Math.abs(cx),Math.abs(cy),rx,ry)>32768)return full();
 const x=Math.max(0,Math.min(width,Math.floor(cx-rx))),y=Math.max(0,Math.min(height,Math.floor(cy-ry)));
 const endX=Math.max(0,Math.min(width,Math.ceil(cx+rx))),endY=Math.max(0,Math.min(height,Math.ceil(cy+ry)));
 return [x,y,Math.max(0,endX-x),Math.max(0,endY-y)];
}
// Bounding boxes for internal raster work only. Public support is still full MAIN.
function unionClip(a,b){
 if(!a[2]||!a[3])return b;
 if(!b[2]||!b[3])return a;
 const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]);
 return [x,y,Math.max(a[0]+a[2],b[0]+b[2])-x,Math.max(a[1]+a[3],b[1]+b[3])-y];
}
function paddedClipToMain(rect,row){
 if(!rect[2]||!rect[3])return [0,0,0,0];
 const x=Math.min(row.width,Math.max(0,rect[0]-row.padX));
 const y=Math.min(row.height,Math.max(0,rect[1]-row.padY));
 const r=Math.min(row.width,Math.max(0,rect[0]+rect[2]-row.padX));
 const b=Math.min(row.height,Math.max(0,rect[1]+rect[3]-row.padY));
 return [x,y,Math.max(0,r-x),Math.max(0,b-y)];
}

 // Derive support in the original virtual padded pixels. Local sampling
 // keeps the original taps, including their bilinear neighbors.
 function layerWork(layer, viewport, compactScratch, device) {
  const scaleX=viewport.pixelWidth/viewport.width,scaleY=viewport.pixelHeight/viewport.height;
  const padX=Math.ceil(PAD_LOGICAL*scaleX),padY=Math.ceil(PAD_LOGICAL*scaleY);
  const width=viewport.pixelWidth+padX*2,height=viewport.pixelHeight+padY*2;
  if(width>(device.limits?.maxTextureDimension2D||8192)||height>(device.limits?.maxTextureDimension2D||8192))
   throw new RangeError("Legacy teleport padded viewport exceeds shared device limits");
  const values=new Float32Array(layer.values);
  values[0]=width;values[1]=height;values[4]+=padX/values[2];values[5]+=padY/values[3];
  const textureClip=textureScissor(values,width,height),glyphClip=glyphScissor(values,width,height),rawClip=unionClip(textureClip,glyphClip);
  const jobs=[],sigmas=[layer.auraSigma,layer.outerSigma,Math.hypot(layer.auraSigma,layer.outerSigma),layer.glyphSigma];
  let finalPadded=rawClip,readWrite=rawClip;
  sigmas.forEach((sigma,j)=>{
   const sx=Math.fround(sigma*viewport.pixelWidth/viewport.width),sy=Math.fround(sigma*viewport.pixelHeight/viewport.height);
   const rx=Math.ceil(3*Math.abs(sx))+2,ry=Math.ceil(3*Math.abs(sy))+2;
   const horizontal=expandScissor(j===3?glyphClip:textureClip,rx,2,width,height);
   const vertical=expandScissor(horizontal,2,ry,width,height);
   jobs.push({clip:horizontal,sx,sy},{clip:vertical,sx,sy});
   readWrite=unionClip(readWrite,expandScissor(horizontal,rx,2,width,height));
   readWrite=unionClip(readWrite,expandScissor(vertical,2,ry,width,height));
   finalPadded=unionClip(finalPadded,vertical);
  });
  const finalClip=paddedClipToMain(finalPadded,{padX,padY,width:viewport.pixelWidth,height:viewport.pixelHeight});
  const roi=[0,0,width,height],smallW=Math.min(width,Math.ceil(640*scaleX)),smallH=Math.min(height,Math.ceil(640*scaleY));
  if(compactScratch&&scaleX<=1.25&&scaleY<=1.25&&finalClip[2]&&finalClip[3]&&readWrite[2]&&readWrite[3]&&
     smallW*smallH<width*height*.8&&readWrite[2]<=smallW&&readWrite[3]<=smallH){
   roi[0]=Math.min(readWrite[0],width-smallW);roi[1]=Math.min(readWrite[1],height-smallH);
   roi[2]=smallW;roi[3]=smallH;
  }
  return {values,roi,virtual:[width,height],padX,padY,rawClip,jobs,finalClip};
 }
 function scratchClip(clip,roi){
  if(!clip[2]||!clip[3])return [0,0,0,0];
  const x=clip[0]-roi[0],y=clip[1]-roi[1];
  if(x<0||y<0||x+clip[2]>roi[2]||y+clip[3]>roi[3])throw new Error('Legacy teleport compact scratch bounds');
  return [x,y,clip[2],clip[3]];
 }
 function create({frameOwner,compactScratch=true}={}){

 if(frameOwner?.state!=='ready'||!frameOwner.device?.createTexture||!frameOwner.own||!frameOwner.release)throw new TypeError('Legacy teleport needs shared frame owner');
 const device=frameOwner.device,format=frameOwner.format,owned=[],slots=[],framePlans=new WeakMap();let destroyed=false,material=null,backing=null,scratch=null,scratchEpoch=0,promoted=null;
 const own=x=>{frameOwner.own(x);owned.push(x);return x;};
 const release=x=>{const i=owned.indexOf(x);if(i>=0)owned.splice(i,1);if(frameOwner.release(x))x.destroy();};
 const rawModule=device.createShaderModule({label:'DVA legacy teleport raw v749',code:shader});
 const rawPipe=device.createRenderPipeline({layout:'auto',vertex:{module:rawModule,entryPoint:'vs'},fragment:{module:rawModule,entryPoint:'raw',targets:[{format:'rgba16float'},{format:'rgba16float'}]},primitive:{topology:'triangle-list'}});
 const blurModule=device.createShaderModule({label:'DVA finite legacy Gaussian',code:blurShader});
 const blurPipe=device.createRenderPipeline({layout:'auto',vertex:{module:blurModule,entryPoint:'vs'},fragment:{module:blurModule,entryPoint:'fs',targets:[{format:'rgba16float'}]},primitive:{topology:'triangle-list'}});
 const finalModule=device.createShaderModule({label:'DVA legacy teleport composition',code:finalShader});
 const finalPipe=device.createRenderPipeline({layout:'auto',vertex:{module:finalModule,entryPoint:'vs'},fragment:{module:finalModule,entryPoint:'fs',targets:[{format,blend:{color:{srcFactor:'one',dstFactor:'one',operation:'add'},alpha:{srcFactor:'one',dstFactor:'one',operation:'add'}}}]},primitive:{topology:'triangle-list'}});
 const sampler=device.createSampler({magFilter:'linear',minFilter:'linear'});
 function prepare({source,generation}={}){
  if(destroyed||frameOwner.state!=='ready'||frameOwner.device!==device)throw new Error('Legacy teleport unavailable');
  if(!Number.isSafeInteger(generation)||generation<0||!source?.complete||source.naturalWidth!==SOURCE.width||source.naturalHeight!==SOURCE.height)throw new Error('Legacy teleport original image pending or invalid');
  const src=String(source.currentSrc||source.src||'');
  const reusable=backing?.source===source&&backing.src===src&&(src||material?.generation===generation);
  if(reusable&&material?.generation===generation)return material;
  if(!reusable){
   if(backing)release(backing.texture);
   backing=null;material=null;
   const texture=own(device.createTexture({label:'DVA original teleport v311',size:[SOURCE.width,SOURCE.height],format:'rgba8unorm',usage:0x02|0x04|0x10}));
   try{device.queue.copyExternalImageToTexture({source},{texture,premultipliedAlpha:true},[SOURCE.width,SOURCE.height]);}
   catch(e){release(texture);throw e;}
   backing={source,src,texture};
  }
  // Room authority is a fresh proof even when resident immutable pixels match.
  promoted=null;
  material=Object.freeze({source,generation,texture:backing.texture,device});return material;
 }

 function allocate(index,viewport,work){
  const scratchW=work.roi[2],scratchH=work.roi[3];
  if(!scratch||scratch.width!==scratchW||scratch.height!==scratchH){
   if(scratch)for(const texture of scratch.textures)release(texture);
   scratch=null;
   const textures=[];
   try{
    for(let i=0;i<7;i++)textures.push(own(device.createTexture({
     label:'DVA legacy teleport shared scratch '+i,size:[scratchW,scratchH],format:'rgba16float',usage:0x04|0x10})));
   }catch(error){
    for(const texture of textures)release(texture);
    throw error;
   }
   scratch={width:scratchW,height:scratchH,textures};
  }
  const textures=scratch.textures;
  let row=slots[index];
  if(row&&row.width===viewport.pixelWidth&&row.height===viewport.pixelHeight)return {...row,textures};
  if(row)for(const x of row.resources)release(x);
  const resources=[],o=x=>{resources.push(own(x));return x;};
  const uniform=o(device.createBuffer({size:80,usage:0x40|0x08}));
  const finalOffset=o(device.createBuffer({size:16,usage:0x40|0x08}));
  const blurBuffers=Array.from({length:8},()=>o(device.createBuffer({size:48,usage:0x40|0x08})));
  row={width:viewport.pixelWidth,height:viewport.pixelHeight,resources,uniform,blurBuffers,finalOffset};
  slots[index]=row;return {...row,textures};
 }
 function selectPool(batch){
  if(batch.useFull!==null)return batch.useFull;
  // A live effect that has needed full storage must not oscillate as it moves.
  if(promoted?.key===batch.key&&promoted.target===batch.target){
   for(const id of promoted.owners)if(batch.active.has(id))batch.fullOwners.add(id);
  }
  batch.useFull=batch.fullOwners.size>0;
  promoted=batch.useFull?{key:batch.key,target:batch.target,owners:batch.fullOwners}:null;
  return batch.useFull;
 }
 function record({frame,target,viewport,planned,prepared}={}){
  if(destroyed||frameOwner.state!=='ready'||frameOwner.device!==device||!frame?.addEncoder||!frame?.stage||!target)throw new Error('Legacy teleport current shared frame required');
  const bounds=support(viewport);
  if(!planned||planned.type!=='action-teleport'||planned.source!==SOURCE||planned.support.width!==bounds.width||planned.support.height!==bounds.height||planned.layers?.length!==2||prepared!==material||prepared?.device!==device)throw new Error('Legacy teleport current exact plan and source required');
  if(String(prepared.source.currentSrc||prepared.source.src||'')!==backing.src ||
     !prepared.source.complete || prepared.source.naturalWidth!==SOURCE.width || prepared.source.naturalHeight!==SOURCE.height)
   throw Object.assign(new Error('Legacy teleport original image changed after prepare'),{code:'DVA_WEBGPU_STALE_SCENE'});
  const currentScratchEpoch=scratchEpoch;
  const key=[viewport.width,viewport.height,viewport.pixelWidth,viewport.pixelHeight].join('x');
  let batch=framePlans.get(frame);
  if(!batch){
   batch={key,target,active:new Set(),fullOwners:new Set(),useFull:null,count:0};
   framePlans.set(frame,batch);
  }else if(batch.key!==key||batch.target!==target||batch.useFull!==null){
   throw new Error('Legacy teleport layers need one current MAIN viewport');
  }
  batch.active.add(planned.effectId);
  for(const layer of planned.layers){
   if(!(layer.values instanceof Float32Array)||layer.values.length!==16||!layer.values.every(finite)||layer.values[0]!==bounds.width||layer.values[1]!==bounds.height)throw new Error('Legacy teleport invalid layer');
   const visibleWork=layerWork(layer,viewport,compactScratch,device),finalClip=visibleWork.finalClip;
   const validate=info=>{
    if(destroyed||frameOwner.state!=='ready'||frameOwner.device!==device||prepared!==material||currentScratchEpoch!==scratchEpoch)
     throw Object.assign(new Error('Legacy teleport scratch or source epoch changed before encode'),{code:'DVA_WEBGPU_STALE_SCENE'});
    if(info.device!==device||info.format!==format||info.size(target).width!==bounds.width||info.size(target).height!==bounds.height)
     throw new Error('Legacy teleport stale target');
   };
   // Offscreen retains validation/ordering but allocates and submits no GPU work here.
   if(!finalClip[2]||!finalClip[3]){
    frame.stage('world:legacy-teleport:'+planned.effectId+':'+layer.layer);
    frame.addEncoder({label:'DVA legacy teleport '+planned.effectId+'/'+layer.layer,reads:[],writes:[target],encode(encoder,info){validate(info);selectPool(batch);}});
    continue;
   }
   if(visibleWork.roi[2]===visibleWork.virtual[0]&&visibleWork.roi[3]===visibleWork.virtual[1])
    batch.fullOwners.add(planned.effectId);
   const index=batch.count++;
   frame.stage('world:legacy-teleport:'+planned.effectId+':'+layer.layer);
   frame.addEncoder({label:'DVA legacy teleport '+planned.effectId+'/'+layer.layer,reads:[],writes:[target],encode(encoder,info){
    validate(info);
    const work=selectPool(batch)?{...visibleWork,roi:[0,0,...visibleWork.virtual]}:visibleWork;
    const row=allocate(index,viewport,work),tex=row.textures.map(t=>t.createView());
    const packed=new Float32Array(20);packed.set(work.values);packed.set(work.roi,16);
    device.queue.writeBuffer(row.uniform,0,packed);
    const [ox,oy]=work.roi;
    device.queue.writeBuffer(row.finalOffset,0,new Float32Array([work.padX-ox,work.padY-oy,0,0]));
    const rawGroup=device.createBindGroup({layout:rawPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:row.uniform}},{binding:1,resource:prepared.texture.createView()},{binding:2,resource:sampler}]});
    const blurred=[2,3,4,5],rawClip=scratchClip(work.rawClip,work.roi);
    const jobs=work.jobs.map(({clip,sx,sy},i)=>{
     const j=i>>1,axis=i%2,buffer=row.blurBuffers[i];
     const blurValues=new Float32Array([work.virtual[0],work.virtual[1],axis===0?1:0,axis===1?1:0,sx,sy,0,0,...work.roi]);
     device.queue.writeBuffer(buffer,0,blurValues);
     const source=axis===0?(j===3?tex[1]:tex[0]):tex[6],dest=axis===0?tex[6]:tex[blurred[j]];
     const group=device.createBindGroup({layout:blurPipe.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer}},{binding:1,resource:source},{binding:2,resource:sampler}]});
     return {group,dest,clip:scratchClip(clip,work.roi)};
    });
    const finalGroup=device.createBindGroup({layout:finalPipe.getBindGroupLayout(0),entries:[...[0,2,3,4,1,5].map((n,binding)=>({binding,resource:tex[n]})),{binding:6,resource:{buffer:row.finalOffset}}]});
    const draw=(pipeline,group,attachments,label,clip=null)=>{const pass=encoder.beginRenderPass({label,colorAttachments:attachments});try{pass.setPipeline(pipeline);pass.setBindGroup(0,group);if(clip)pass.setScissorRect(...clip);pass.draw(3);}finally{pass.end();}};
    const clear=view=>({view,loadOp:'clear',storeOp:'store',clearValue:{r:0,g:0,b:0,a:0}});
    draw(rawPipe,rawGroup,[clear(tex[0]),clear(tex[1])],'Legacy teleport source + glyph',rawClip);
    for(const job of jobs)draw(blurPipe,job.group,[clear(job.dest)],'Legacy finite Gaussian',job.clip);
    draw(finalPipe,finalGroup,[{view:info.view(target),loadOp:'load',storeOp:'store'}],'Legacy teleport additive',finalClip);
   }});
  }
  return Object.freeze({effectId:planned.effectId,type:planned.type,variant:planned.variant,drawn:true,support:bounds});
 }
 function releaseTemporaryTargets(){
  if(destroyed)return;
  const oldScratch=scratch;scratch=null;scratchEpoch++;promoted=null;
  const oldSlots=slots.splice(0);
  for(const row of oldSlots)if(row)for(const resource of row.resources)release(resource);
  for(const texture of oldScratch?.textures||[])release(texture);
 }
 return Object.freeze({device,plan,prepare,record,releaseTemporaryTargets,destroy(){if(destroyed)return;destroyed=true;for(const x of [...owned])release(x);slots.length=0;material=null;backing=null;scratch=null;promoted=null;}});
}
const api=Object.freeze({SOURCE,PAD_LOGICAL,support,plan,create,shader,blurShader,finalShader});root.DvaWebGPULegacyTeleportE=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);

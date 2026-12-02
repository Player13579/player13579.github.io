export const versionId = 'dot-station-greenhouse-light-r3';
export const shader = /* wgsl */`
struct Scene { time:f32, enabled:f32, reduced:f32, textured:f32 };
@group(0) @binding(0) var<uniform> scene: Scene;
@vertex fn vertex(@builtin(vertex_index) k:u32)->@builtin(position) vec4f{
 let v=array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
 return vec4f(v[k],0,1);
}
fn box(p:vec2f,l:vec2f,h:vec2f,w:f32)->f32{
 let q=min(p-l,h-p);return smoothstep(0,w,min(q.x,q.y));
}
fn ellipse(p:vec2f,r:vec2f)->f32{ return length(p/r); }
fn linear_leaf(p:vec2f,ang:f32,len:f32,w:f32,blur:f32)->f32 {
 let ca=cos(ang);let sa=sin(ang);
 let d=vec2f(dot(p,vec2f(ca,sa)),dot(p,vec2f(-sa,ca)));
 let form=pow(abs(d.x)/len,1.45)+pow(abs(d.y)/w,1.6);
 return 1.-smoothstep(1.-blur,1.+blur,form);
}
fn branch(p:vec2f,t:f32,o:vec2f,angle:f32)->f32{
 let d=p-o;let axis=vec2f(cos(angle),sin(angle));
 let u=dot(d,axis);let v=dot(d,vec2f(-axis.y,axis.x));
 let x=clamp(u/188.,0.,1.);
 let center=sin(x*2.4)*15.+sin(t*.51+x*2.6)*12.*x;
 let w=4.1*(1.-x)+.55;
 let tip=(1.-smoothstep(168.,189.,u))*smoothstep(-5.,8.,u);
 var shape=(1.-smoothstep(w*.46,w+2.,abs(v-center)))*tip;
 for(var j:u32=0;j<9;j++){
  let i=f32(j);
  let ux=19.+i*17.5;
  let frac=ux/188.;
  let stem=sin(frac*2.4)*15.+sin(t*.51+frac*2.6)*12.*frac;
  let sign=select(-1.,1.,(j%2u)==0u);
  let sway=3.2*sin(t*.73+frac*4.8+i*.7);
  let leaf=vec2f(ux+3.,stem+sign*(11.5+2.7*sin(i*2.1))+sway);
  let sprig=linear_leaf(vec2f(u,v)-vec2f(ux,stem+sign*5.),sign*.96,8.,1.65,.42);
  let blade=linear_leaf(vec2f(u,v)-leaf,sign*(.78+.15*sin(t*.61+i)),11.+3.*sin(i*.75),5.4+.7*cos(i),.34+frac*.13);
  shape=max(shape,max(sprig,blade));
 }
 return shape;
}
fn fromWindow(p:vec2f, origin:vec2f, tilt:f32, span:f32)->vec2f{
 let d=p-origin;let a=normalize(vec2f(1.,tilt));let b=vec2f(-a.y,a.x);
 let u=dot(d,a);let v=dot(d,b);let w=span+.058*max(0.,u);
 let fall=exp(-max(0.,u)*.00205)*smoothstep(-5.,20.,u)*(1.-smoothstep(350.,550.,u));
 let core=(1.-smoothstep(.61,1.03,abs(v)/w))*fall;
 let near=(1.-smoothstep(.11,1.,ellipse(vec2f(u,v),vec2f(71.,span+8.))))*.08;
 return vec2f(core,near);
}
fn renderEffect(p:vec2f)->vec4f {
 if(scene.enabled<.5){return vec4f(0.);}
let t=select(scene.time,2.7,scene.reduced>.5);
 let light=fromWindow(p,vec2f(43,288),.28,39.)+fromWindow(p,vec2f(36,375),.24,40.)+fromWindow(p,vec2f(41,463),.22,33.);
 let floorMask=max(box(p,vec2f(104,341),vec2f(891,470),13.),
                  box(p,vec2f(407,125),vec2f(498,800),13.));
 let fixtureMask=1.-max(box(p,vec2f(111,449),vec2f(404,591),7.),box(p,vec2f(491,361),vec2f(876,492),7.));
 let a=branch(p,t,vec2f(189.,359.),.33);
 let b=branch(p,t+.8,vec2f(309.,423.),.51);
 let c=branch(p,t+1.4,vec2f(432.,505.),1.47);
 let shade=max(a,max(b,c*.72));
 let support=min(1.,light.x)*floorMask*fixtureMask;
 let lit=support*(1.-.94*shade)*.35;
 let leafShadow=smoothstep(.06,.48,support)*shade*.32;
 let origin=light.y*fixtureMask;
 let outAlpha=clamp(lit+leafShadow+origin,0.,.86);
 let rgb=vec3f(1.,.89,.59)*lit+vec3f(.18,.23,.19)*leafShadow+vec3f(1.,.965,.77)*origin;
 return vec4f(min(rgb,vec3f(outAlpha)),outAlpha);
}
// Gallery stage only: three window apertures and the bare stone receiving paths.
fn prevRect(p:vec2f, lo:vec2f, hi:vec2f)->f32 {
 let d=min(p-lo,hi-p);
 return smoothstep(0.,1.35,min(d.x,d.y));
}
fn prevPane(p:vec2f, c:vec2f)->vec4f {
 let q=p-c;
 let rim=prevRect(q,vec2f(-22.,-35.),vec2f(22.,35.));
 let reveal=prevRect(q,vec2f(-18.,-31.),vec2f(18.,31.));
 let glazing=prevRect(q,vec2f(-12.,-26.),vec2f(12.,26.));
 let mull=glazing*(1.-smoothstep(1.4,2.8,abs(q.y+4.)));
 let glint=glazing*(1.-smoothstep(0.,1.8,abs(q.x+8.+q.y*.055)));
 var col=vec3f(.085,.115,.117)*rim;
 col=mix(col,vec3f(.179,.243,.243),reveal);
 col=mix(col,vec3f(.382,.534,.536),glazing);
 col=mix(col,vec3f(.104,.145,.153),mull*.92);
 col=mix(col,vec3f(.66,.77,.70),glint*.47);
 return vec4f(col,rim);
}
fn prevStage(p:vec2f)->vec4f {
 let arm=prevRect(p,vec2f(83.,334.),vec2f(561.,473.));
 let leg=prevRect(p,vec2f(401.,268.),vec2f(500.,665.));
 let slab=max(arm,leg);
 let lip=max(prevRect(p,vec2f(87.,338.),vec2f(557.,469.)),
             prevRect(p,vec2f(405.,272.),vec2f(496.,661.)));
 let local=vec2f((p.x+fract(floor(p.y/43.)*.5)*40.)/80.,p.y/43.);
 let jointX=1.-smoothstep(.006,.023,abs(fract(local.x)-.5));
 let jointY=1.-smoothstep(.009,.022,abs(fract(local.y)-.5));
 let joint=max(jointX,jointY);
 let tile=fract(sin(floor(local.x)*27.1+floor(local.y)*93.9)*753.19);
 let stone=vec3f(.242,.242,.225)+vec3f(.085,.084,.074)*tile;
 let floor=mix(vec3f(.113,.125,.126)*slab,mix(stone,vec3f(.166,.177,.172),joint*.79),lip);
 let win=prevPane(p,vec2f(43.,288.))+prevPane(p,vec2f(36.,375.))+prevPane(p,vec2f(41.,463.));
 return vec4f(win.rgb+floor*(1.-win.a),max(slab,win.a));
}
@fragment fn fragment(@builtin(position) f:vec4f)->@location(0) vec4f {
 let p=f.xy+vec2f(0.,225.);
 let fx=renderEffect(p);
 if(scene.textured>.5){
  // Leave the real room to the DOM below the transparent WebGPU canvas. Static radiance
  // lift retains the edition's authored colour, geometry, clock, and fully transparent OFF.
  let alpha=min(fx.a*1.4,.94);
  return vec4f(fx.rgb*(alpha/max(fx.a,.00001)),alpha);
 }
 let base=prevStage(p);
 return fx + base*(1.-fx.a);
}
`; 

const ui=typeof document==='undefined'?null:{
 canvas:document.querySelector('canvas'),status:document.getElementById('status'),
 toggle:document.getElementById('toggle'),play:document.getElementById('play')
};
if(ui?.play){start().catch(e=>{ ui.status.textContent='描画エラー: '+e.message; window.__greenhouseError=e.message;});}
async function start(){
 const q=new URLSearchParams(location.search); const token=q.get('galleryStartupToken');
 const epoch=Number(q.get('galleryAttemptEpoch'));
 const id=q.get('galleryVersionId'); let seq=0,dead=false,metadata=null;
 const identity=token&&id===versionId&&Number.isSafeInteger(epoch)&&epoch>0&&parent!==window;
 const message=(status,stage,extra={})=>{
  const data={schema:'dva-gallery-startup/v1',token,attemptEpoch:epoch,versionId,sequence:++seq,status,stage,...extra};
  metadata=data; if(identity)parent.postMessage(data,location.origin);
 };
 window.__dvaGalleryStartupSnapshot=()=>metadata;
 let parked=false,restart=()=>{};
 // Never put image fetch/decode on the adapter, pipeline, first-frame or animation critical path.
 // Keep rendering the procedural receiver until both matching map layers are available.
 const sceneEl=ui.canvas.parentElement;
 let texturesDecoded=false;
 const readyImage=async(id,w,h)=>{
  const img=document.getElementById(id);
  await img.decode();
  if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('Unexpected gallery texture: '+id);
 };
 Promise.all([readyImage('map',4800,3400),readyImage('patch',372,647)]).then(()=>{
  if(dead)return;
  texturesDecoded=true;
  restart(); // Request a frame even when paused, reduced-motion, held, or effect-off.
 }).catch(()=>{if(!dead)sceneEl.dataset.texture='fallback';});
 let raf=0,s=0,device=null, ctx=null, effect=q.get('effect')!=='off';
 const safeTime=()=>{const x=Number(q.get('hold'));return q.has('hold')&&Number.isFinite(x)?Math.max(0,Math.min(120,x)):null;};
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let playback=null, pausedAt=null, elapsed=0, lastTick=null;
 const canAnimate=()=>safeTime()===null&&(playback??!motion.matches);
 const syncPlayback=()=>{
  const playing=canAnimate();
  ui.play.disabled=!effect||safeTime()!==null;
  ui.play.textContent=playing?'一時停止':'WebGPUで再生';
  ui.status.textContent=!effect?'WebGPU · 環境E オフ':
   safeTime()!==null?'WebGPU · フレーム固定':
   playing?'WebGPU 再生中 · 石床を揺れる枝影':
   playback===null&&motion.matches?'WebGPU 静止表示 · 端末の動きの低減を適用中':'WebGPU 静止表示 · 一時停止中';
 };
 const cleanup=()=>{
  if(dead)return;dead=true;cancelAnimationFrame(raf);ctx?.unconfigure();device?.destroy();
 };
 addEventListener('pagehide',event=>{
  if(!event.persisted){cleanup();return;}
  parked=true;cancelAnimationFrame(raf);
 });
 addEventListener('pageshow',event=>{
  if(!event.persisted||dead||!parked)return;
  parked=false;restart();
 });
 window.addEventListener('message',event=>{
  const data=event.data;
  if(!identity||event.source!==parent||event.origin!==location.origin||data?.schema!=='dva-gallery-startup/v1'||data.token!==token||data.versionId!==versionId||data.attemptEpoch!==epoch||data.action!=='retire')return;
  cleanup();message('cancelled','playing',{action:'retired'});
 });
 try{
  message('pending','adapter');
  if(!navigator.gpu)throw Error('WebGPU を利用できません');
  const adapter=await navigator.gpu.requestAdapter();
  if(!adapter||dead)throw Error('WebGPU アダプターがありません');
  message('pending','device');device=await adapter.requestDevice();if(dead){device.destroy();return;}
  device.lost.then(info=>{if(!dead){dead=true;cancelAnimationFrame(raf);message('error','playing',{code:'DEVICE_LOST',message:info.message});ui.status.textContent='描画を停止しました';}});
  message('pending','pipelines');
  const format=navigator.gpu.getPreferredCanvasFormat();
  ctx=ui.canvas.getContext('webgpu');if(!ctx)throw Error('WebGPUキャンバスを開けません');
  ctx.configure({device,format,alphaMode:'premultiplied'});
  const module=device.createShaderModule({code:shader});
  const bad=(await module.getCompilationInfo()).messages.filter(m=>m.type==='error');
  if(bad.length)throw Error(bad.map(m=>m.message).join(' / '));
  const pipeline=await device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vertex'},
   fragment:{module,entryPoint:'fragment',targets:[{format}]},primitive:{topology:'triangle-list'}});
  const input=device.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
  const bind=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:input}}]});
  if(dead)return;
  const u=new Float32Array(4);
  const draw=(now)=>{
   const moving=canAnimate()&&effect;
   if(moving&&lastTick!==null)elapsed+=Math.max(0,now-lastTick)/1000;
   lastTick=moving?now:null;
   const t=safeTime()??(moving?elapsed:(pausedAt??2.7));
   u.set([t,effect?1:0,0,texturesDecoded?1:0]);device.queue.writeBuffer(input,0,u);
   const enc=device.createCommandEncoder();
   const pass=enc.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]}]});
   pass.setPipeline(pipeline);pass.setBindGroup(0,bind);pass.draw(3);pass.end();device.queue.submit([enc.finish()]);
   // Switch the visible backdrop on the same paint as its matching submitted shader frame.
   if(texturesDecoded&&sceneEl.dataset.texture!=='ready')sceneEl.dataset.texture='ready';
   return {t,submissionId:++s};
  };
  message('pending','first-frame');
  device.pushErrorScope('validation');
  const proof=draw(performance.now());
  await device.queue.onSubmittedWorkDone();
  const drawError=await device.popErrorScope();if(drawError)throw Error(drawError.message);
  if(dead)return;
  const firstFrame={recorded:true,submitted:true,completed:true,validationCompleted:true,canvasConnected:ui.canvas.isConnected,passes:1,viewportWidth:ui.canvas.width,viewportHeight:ui.canvas.height,submissionId:proof.submissionId,ageMsAtSubmission:proof.t*1000};
  window.__greenhouseReady={versionId,firstFrame,adapter:adapter.info?.description||null};
  message('ready','playing',{firstFrame});
  const visibleFrame=(now)=>{if(dead||parked||document.hidden)return;draw(now);if(effect&&canAnimate())raf=requestAnimationFrame(visibleFrame);};
  restart=()=>{cancelAnimationFrame(raf);lastTick=null;if(!dead&&!parked&&!document.hidden)raf=requestAnimationFrame(visibleFrame);};
  ui.play.addEventListener('click',()=>{
   if(dead||ui.play.disabled)return;
   if(canAnimate()){pausedAt=elapsed;playback=false;}
   else{elapsed=pausedAt??2.7;playback=true;}
   syncPlayback();restart();
  });
  ui.toggle.disabled=false;syncPlayback();restart();motion.addEventListener('change',()=>{syncPlayback();restart();});
  document.addEventListener('visibilitychange',()=>{restart();});
  ui.toggle.addEventListener('click',()=>{effect=!effect;syncPlayback();ui.toggle.textContent=effect?'環境E オン':'環境E オフ';ui.toggle.setAttribute('aria-pressed',String(effect));restart();});
 }catch(e){if(!dead){message('error','pipelines',{code:'START_FAILED',message:e.message});cleanup();}throw e;}
}

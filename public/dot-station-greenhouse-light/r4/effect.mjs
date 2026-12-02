export const versionId = 'dot-station-greenhouse-light-r4';
export const shader = /* wgsl */`
struct Scene { time: f32, enabled: f32, reduced: f32, unused: f32 };
@group(0) @binding(0) var<uniform> scene:Scene;
@vertex fn vertex(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
 let triangle=array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
 return vec4f(triangle[i],0,1);
}
fn step_in(a:f32,b:f32,f:f32,x:f32)->f32 {
 return smoothstep(a,a+f,x)*(1.-smoothstep(b-f,b,x));
}
// West glass across the existing aisle. The plants and bench edges narrow
// the open air volume progressively. World pixels, not image brightness.
fn aisle(p:vec2f)->f32 {
 let top=mix(339.,355.,smoothstep(132.,317.,p.x));
 let bottom=mix(432.,421.,smoothstep(134.,380.,p.x));
 return step_in(top,bottom,9.,p.y)*step_in(45.,480.,10.,p.x);
}
fn pane(p:vec2f,o:vec2f,reach:f32,span:f32)->f32 {
 let r=p-o;
 let sharp=1.-smoothstep(span-6.,span+4.,abs(r.y-.08*r.x));
 let mullion=.37+.63*smoothstep(1.8,4.8,abs(r.y-.08*r.x-5.));
 return step_in(-12.,reach,12.,r.x)*sharp*mullion*exp(-max(r.x,0.)/62.);
}
@fragment fn fragment(@builtin(position) f:vec4f)->@location(0) vec4f {
 if(scene.enabled<.5){return vec4f(0);}
 let p=f.xy;
 // Skip untouched fragments before computing the window and moisture fields.
 if(p.x<23.||p.x>=480.||p.y<260.||p.y>=497.){return vec4f(0);}
 // 18 s seamless ventilation cycle. The density packet follows a closed
 // ellipse along/across the aisle; the opening and fixed floor stay put.
 let t=select(scene.time,4.50,scene.reduced>.5);
 let k=(t%18.)*.34906585;
 let east=p.x-43.;
 let side=p.y-(375.+.070*east);
 let beamW=23.+clamp(east,0.,400.)*.041;
 let gate=aisle(p)*step_in(0.,420.,21.,east);
 let core=(1.-smoothstep(.58,1.00,abs(side)/beamW))*gate;
 // Edge softness and mullion shadow (sharp near opening, soft towards the aisle).
 let shoulder=(1.-smoothstep(.72,1.32,abs(side)/beamW))*gate;
 let breakWidth=2.5+max(0.,east)*.022;
 let penumbra=.32+.68*smoothstep(1.6,breakWidth+2.,abs(side+6.+.012*east));
 let distance=1.-smoothstep(30.,438.,east);
 let incoming=(.23+.55*distance)*core*penumbra;
 let warmFloor=incoming*.41;
 let driftCenter=196.-123.*cos(k);
 let cross=-13.+13.*sin(k);
 let ribbon=(side-cross-8.*sin(east*.010+k))/19.;
 let along=(east-driftCenter-23.*cos(side*.045+k))/88.;
 let diffuse=(1.-smoothstep(.18,1.33,sqrt(along*along+ribbon*ribbon)));
 let sheet=shoulder*diffuse*distance;
 // Thin light-catching humidity brightens and softens the core, leaving
 // the texture and local glass shadow visible. No freestanding white plume.
 let filament=(1.-smoothstep(.12,.79,abs(ribbon+.23+along*.18)))*diffuse;
 let air=sheet*.54+shoulder*distance*filament*.13;
 let closeLight=pane(p,vec2f(43.,288.),46.,18.)*.20
               +pane(p,vec2f(36.,375.),70.,23.)*.43
               +pane(p,vec2f(41.,463.),42.,19.)*.16;
 let spread=shoulder*(.17+.13*diffuse)*distance;
 let direct=warmFloor*(1.-.31*diffuse);
 let a=clamp(direct+air+closeLight+spread,0.,.88);
 let rgb=vec3f(1.,.77,.44)*direct+vec3f(1.,.95,.78)*air+
   vec3f(1.,.94,.72)*closeLight+vec3f(.95,.70,.47)*spread;
 return vec4f(min(rgb,vec3f(a)),a);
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
 let raf=0,s=0,device=null, ctx=null, effect=q.get('effect')!=='off';
 const safeTime=()=>{const x=Number(q.get('hold'));return q.has('hold')&&Number.isFinite(x)?Math.max(0,Math.min(120,x)):null;};
 const syncToggle=()=>{ui.toggle.textContent=effect?'環境E オン':'環境E オフ';ui.toggle.setAttribute('aria-pressed',String(effect));};
 syncToggle();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let playback=null, pausedAt=null, elapsed=0, lastTick=null;
 const canAnimate=()=>safeTime()===null&&(playback??!motion.matches);
 const syncPlayback=()=>{
  const playing=canAnimate();
  ui.play.disabled=!effect||safeTime()!==null;
  ui.play.textContent=playing?'一時停止':'WebGPUで再生';
  ui.status.textContent=!effect?'WebGPU · 環境E オフ':
   safeTime()!==null?'WebGPU · フレーム固定':
   playing?'WebGPU 再生中 · 窓光を横切る薄い湿気':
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
  const compilation=(await module.getCompilationInfo()).messages.map(m=>({type:m.type,message:m.message,line:m.lineNum}));
  const bad=compilation.filter(m=>m.type==='error');
  if(bad.length)throw Error(bad.map(m=>m.message).join(' / '));
  const pipeline=await device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vertex'},
   fragment:{module,entryPoint:'fragment',targets:[{format}]},primitive:{topology:'triangle-list'}});
  const input=device.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
  const bind=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:input}}]});
  const fixture=[...document.querySelectorAll('#scene img')];
  await Promise.all(fixture.map(i=>i.decode()));
  if(fixture[0].naturalWidth!==4800||fixture[0].naturalHeight!==3400||fixture[1].naturalWidth!==372||fixture[1].naturalHeight!==647)throw Error('温室マップ寸法が一致しません');
  if(dead)return;
  const u=new Float32Array(4);
  const draw=(now)=>{
   const moving=canAnimate()&&effect;
   if(moving&&lastTick!==null)elapsed+=Math.max(0,now-lastTick)/1000;
   lastTick=moving?now:null;
   const t=safeTime()??(moving?elapsed:(pausedAt??4.50));
   u.set([t,effect?1:0,0,0]);device.queue.writeBuffer(input,0,u);
   const enc=device.createCommandEncoder();
   const pass=enc.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]}]});
   pass.setPipeline(pipeline);pass.setBindGroup(0,bind);pass.draw(3);pass.end();device.queue.submit([enc.finish()]);
   return {t,submissionId:++s};
  };
  message('pending','first-frame');
  device.pushErrorScope('validation');
  const proof=draw(performance.now());
  await device.queue.onSubmittedWorkDone();
  const drawError=await device.popErrorScope();if(drawError)throw Error(drawError.message);
  if(dead)return;
  const firstFrame={recorded:true,submitted:true,completed:true,validationCompleted:true,canvasConnected:ui.canvas.isConnected,passes:1,viewportWidth:ui.canvas.width,viewportHeight:ui.canvas.height,submissionId:proof.submissionId,ageMsAtSubmission:proof.t*1000};
  window.__greenhouseReady={versionId,firstFrame,adapter:{vendor:adapter.info?.vendor,architecture:adapter.info?.architecture,fallback:adapter.info?.isFallbackAdapter},compilation};
  message('ready','playing',{firstFrame});
  const visibleFrame=(now)=>{if(dead||parked||document.hidden)return;draw(now);if(effect&&canAnimate())raf=requestAnimationFrame(visibleFrame);};
  restart=()=>{cancelAnimationFrame(raf);lastTick=null;if(!dead&&!parked&&!document.hidden)raf=requestAnimationFrame(visibleFrame);};
  ui.play.addEventListener('click',()=>{
   if(dead||ui.play.disabled)return;
   if(canAnimate()){pausedAt=elapsed;playback=false;}
   else{elapsed=pausedAt??4.50;playback=true;}
   syncPlayback();restart();
  });
  ui.toggle.disabled=false;syncPlayback();restart();motion.addEventListener('change',()=>{syncPlayback();restart();});
  document.addEventListener('visibilitychange',()=>{restart();});
  ui.toggle.addEventListener('click',()=>{effect=!effect;syncPlayback();syncToggle();restart();});
 }catch(e){if(!dead){message('error','pipelines',{code:'START_FAILED',message:e.message});cleanup();}throw e;}
}

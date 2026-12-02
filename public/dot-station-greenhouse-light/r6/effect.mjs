export const versionId = 'dot-station-greenhouse-light-r6';
export const shader = /* wgsl */`
struct Scene { time: f32, enabled: f32, reduced: f32, textured: f32 };
@group(0) @binding(0) var<uniform> scene:Scene;
@vertex fn vertex(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
 let triangle=array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
 return vec4f(triangle[i],0,1);
}
// Glass/receiver registered in the unchanged greenhouse crop. No environment-wide grading.
fn sat6(x:f32)->f32{return clamp(x,0.,1.);}
fn faded6(x:f32,a:f32,b:f32)->f32{return 1.-smoothstep(a,b,x);}
fn ridge6(x:f32,a:f32,b:f32)->f32{return faded6(abs(x),a,b);}
fn over6(top:vec4f,under:vec4f)->vec4f{return top+under*(1.-top.a);}
fn layer6(color:vec3f,alpha:f32)->vec4f{return vec4f(color*alpha,alpha);}
fn wet6(q:vec2f, width:f32, height:f32, t:f32, offset:f32)->vec4f{
 // Local system: x across a slanted piece of glass, y from the pane head down to its own sill.
 let glass=smoothstep(0.,2.1,min(q.x,width-q.x))*smoothstep(0.,2.0,min(q.y,height-q.y));
 if(glass<.001){return vec4f(0.);}
 let across=q.x/width;let along=q.y/height;
 // Wet film's broad transmitted reflection is attached to glass, not to air or the room.
 let band=.50+.17*sin(along*4.3+.9*offset)+.13*cos(along*7.6+across*4.1);
 let paneFilm=.20+.80*ridge6(across-band,.08,.62);
 let tint=mix(vec3f(.29,.59,.58),vec3f(.76,.87,.80),(.5+.5*cos(along*3.7-across*4.6+offset)));
 var out=layer6(tint,.37*paneFilm);
 var contact=0.;
 for(var i:i32=0;i<3;i=i+1){
  let k=f32(i);
  // Each bead fills, unpins and descends under gravity, then flattens against its own sill.
  // Staggered beads share a material response; there is no independent flicker.
  let ph=fract(t/(5.7+.62*k+.29*offset)+k*.318+.112*offset);
  let travel=smoothstep(.10,.78,ph);
  let headY=6.+(height-9.)*(.18*travel+.82*travel*travel);
  let age=smoothstep(0.,.20,ph)*faded6(ph,.76,.88);
  let anchor=width*(.19+.29*k)+sin(k*1.62+offset)*1.35;
  let bend=.55+.64*k;
  let center=anchor+2.1*sin(q.y*.038+bend)+.96*sin(q.y*.074+offset+.53*k);
  let cx=anchor+2.1*sin(headY*.038+bend)+.96*sin(headY*.074+offset+.53*k);
  let dx=q.x-center;let dy=q.y-headY;
  // The track clears an optically finite area of dew: cool dark glass in the center,
  // a soft reflected shoulder on the window side, then one sharp meniscus and a tiny caustic.
  let behind=-dy;
  let trailRun=smoothstep(-1.,5.,behind)*faded6(behind,height*.47,height*.88);
  let track=trailRun*(.56+.44*age)*smoothstep(.10,.27,ph)*faded6(ph,.84,.995);
  let wide=(3.0+1.35*sin(sat6(behind/height)*3.0)+k*.38)*(width/46.);
  let groove=ridge6(dx,.36*wide,1.10*wide);
  out=over6(layer6(vec3f(.09,.28,.29),track*.57*groove),out);
  out=over6(layer6(vec3f(.77,.91,.84),track*.53*ridge6(dx+wide*.78,.30,1.95)),out);
  let m=vec2f((q.x-cx)/(2.6+k*.32),dy/(4.0+1.6*travel));
  let d=length(m);let body=age*faded6(d,.75,1.4);
  let hollow=faded6(length(m-vec2f(.25,.18)),.28,1.10);
  out=over6(layer6(vec3f(.105,.28,.28),body*.68*hollow),out);
  let lit=age*ridge6(d-.93,.07,.30)*(.32+.68*sat6((.25-m.x-m.y)*.63));
  out=over6(layer6(vec3f(.88,.98,.84),lit*.78),out);
  // Contact optically spreads along the existing lead/stone join only after arrival.
  let arrival=smoothstep(.67,.81,ph);
  let spread=.8+13.5*arrival;
  let radial=abs(q.x-cx)/spread;
  let foot=height-q.y;
  contact+=arrival*faded6(ph,.86,.999)*faded6(radial,.60,1.30)
           *(.57*ridge6(foot-1.8,.38,2.0)+.33*faded6(foot,1.1,7.2));
 }
 out=over6(layer6(vec3f(.81,.94,.80),min(.73,contact)),out);
 return out*glass;
}
fn sill6(x:f32,y:f32,w:f32,h:f32,t:f32,offset:f32)->vec4f{
 // Same bead clock and down-slope as wet6: wet glass spills onto the bevel, not into the room.
 if(x<1.||x>w-1.||abs(y)>5.){return vec4f(0.);}
 var sum=0.;
 for(var i:i32=0;i<3;i=i+1){
  let k=f32(i);let ph=fract(t/(5.7+.62*k+.29*offset)+k*.318+.112*offset);
  let fill=smoothstep(.67,.82,ph);let refl=fill*faded6(ph,.85,.998);
  let anchor=w*(.19+.29*k)+sin(k*1.62+offset)*1.35;
  let tip=anchor+2.1*sin((h-3.)*.038+.55+.64*k)+.96*sin((h-3.)*.074+offset+.53*k);
  let spread=2.+15.*fill;let run=abs(x-tip)/spread;
  sum+=refl*faded6(run,.34,1.2)*(.78*ridge6(y,.5,2.1)+.22*ridge6(y+.4,.9,4.8));
 }
 let span=smoothstep(0.,3.,min(x,w-x));
 return layer6(vec3f(.83,.91,.73),min(.54,sum*.53)*span);
}
fn renderEffect(p:vec2f)->vec4f{
 if(scene.enabled<.5){return vec4f(0.);}
 let q=p-vec2f(0,225);
 if(q.x<17.||q.x>79.){return vec4f(0.);}
 let t=select(scene.time,3.25,scene.reduced>.5);
 // Gates and panes follow the real west window; do not wet timber, planting beds, or paths.
 // A glass light at the north and the three adjoining panels in the lower western bay.
 let left=18.6+max(q.y-315.,0.)*.002;
 let w=46.8-max(q.y-280.,0.)*.042;
 let x=q.x-left;
 let cutIn=316.-1.33*x;
 let bar1=329.+.62*x;let bar2=410.+.36*x;let bar3=505.+.20*x;
 var out=vec4f(0.);
 if(q.y>=cutIn&&q.y<bar1-1.8){out=wet6(vec2f(x,q.y-cutIn),w,bar1-1.8-cutIn,t,.23);}
 if(q.y>=bar1+2.&&q.y<bar2-2.){out=wet6(vec2f(x,q.y-bar1-2.),w,bar2-bar1-4.,t,1.12);}
 if(q.y>=bar2+2.&&q.y<bar3-1.3){out=wet6(vec2f(x,q.y-bar2-2.),w,bar3-bar2-3.3,t,2.07);}
 out=over6(sill6(x,q.y-bar1,w,bar1-1.8-cutIn,t,.23),out);
 out=over6(sill6(x,q.y-bar2,w,bar2-bar1-4.,t,1.12),out);
 out=over6(sill6(x,q.y-bar3,w,bar3-bar2-3.3,t,2.07),out);
 let topX=q.x-(23.+q.y*.045);
 let cap=32.+.79*topX;
 if(q.y>0.&&q.y<cap&&topX>=0.&&topX<=43.){out=wet6(vec2f(topX,q.y),43.,cap,t,3.14);}
 return out;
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
if(ui?.canvas&&ui?.status&&ui?.toggle&&ui?.play){start().catch(e=>{ ui.status.textContent='描画エラー: '+e.message; window.__greenhouseError=e.message;});}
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
   playing?'WebGPU 再生中 · 西窓の結露が流れ、桟で光が横へ広がる':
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
  device.addEventListener('uncapturederror', e=>{if(!dead){window.__greenhouseError=e.error.message;message('error','playing',{code:'GPU_VALIDATION',message:e.error.message});ui.status.textContent='描画を停止しました';cleanup();}});
  device.lost.then(info=>{if(!dead){dead=true;cancelAnimationFrame(raf);message('error','playing',{code:'DEVICE_LOST',message:info.message});ui.status.textContent='描画を停止しました';}});
  message('pending','pipelines');
  const format=navigator.gpu.getPreferredCanvasFormat();
  ctx=ui.canvas.getContext('webgpu');if(!ctx)throw Error('WebGPUキャンバスを開けません');
  ctx.configure({device,format,alphaMode:'premultiplied'});
  const module=device.createShaderModule({code:shader,label:'Station greenhouse dew-front R6'});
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
   const t=safeTime()??(moving?elapsed:(pausedAt??3.25));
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
   else{elapsed=pausedAt??3.25;playback=true;}
   syncPlayback();restart();
  });
  ui.toggle.disabled=false;syncPlayback();restart();motion.addEventListener('change',()=>{syncPlayback();restart();});
  document.addEventListener('visibilitychange',()=>{restart();});
  ui.toggle.addEventListener('click',()=>{effect=!effect;ui.toggle.textContent=effect?'環境E オン':'環境E オフ';ui.toggle.setAttribute('aria-pressed',String(effect));syncPlayback();restart();});
 }catch(e){if(!dead){message('error','pipelines',{code:'START_FAILED',message:e.message});cleanup();}throw e;}
}

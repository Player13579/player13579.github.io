export const versionId = 'dot-station-greenhouse-light-r2-rework';
export const shader = /* wgsl */`
struct Scene { time: f32, enabled: f32, reduced: f32, textured: f32 };
@group(0) @binding(0) var<uniform> scene:Scene;
@vertex fn vertex(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let p = array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
  return vec4f(p[i],0,1);
}
fn hash2(n:f32)->f32 {return fract(sin(n*127.1+41.73)*43758.5453);}
fn lum2(x:f32,l:f32,r:f32)->f32 {return 1.-smoothstep(l,r,x);}
fn soft2(x:f32,w:f32)->f32 {let s=x/w;return exp(-s*s);}
fn rect2(p:vec2f,a:vec2f,b:vec2f,e:f32)->f32 {
 let d=min(p-a,b-p);return smoothstep(0.,e,min(d.x,d.y));
}
fn crossflow2(x:f32,id:f32,t:f32)->f32{
 // Room air curls gently on two scales. Both beam density and dust use this same flow.
 return 6.1*sin(.012*x-t*.57+.8*id)+3.2*sin(.025*x+t*.31+1.13*id);
}
fn sash2(u:f32,v:f32,r:f32)->f32{
 let z=clamp(u*.0022,0.,1.);
 let soft=mix(2.65,12.0,z);
 let spread=max(u,0.)*.053;
 let paneA=(v+(.38*r+spread*.37));
 let paneB=(v-(.39*r+spread*.55));
 let broadA=lum2(abs(paneA),max(4.,.50*r+spread*.42-soft),.56*r+spread*.52+soft);
 let broadB=lum2(abs(paneB),max(4.,.48*r+spread*.35-soft),.54*r+spread*.61+soft);
 // A well-lit pair of volumes, plus a half-light penumbra in their shared fan.
 let split=1.-.73*soft2(v-(.057*r+z*2.4),mix(2.5,8.8,z));
 return min(1.,(.92*broadA+.76*broadB)*split);
}
fn tendril2(u:f32,v:f32,flow:f32,id:f32)->f32{
 // Faceted depth from wide translucent stream beds, not spectral stripes or pulses.
 let center=-8.+6.*sin(u*.018+id*.87)+flow;
 let inner=soft2(v-center,6.+max(u,0.)*.024);
 let outer=soft2(v-center-16.+4.*sin(u*.031-id),10.+max(u,0.)*.032);
 return .61*inner+.39*outer;
}
fn window2(p:vec2f,anchor:vec2f,id:f32,r:f32,stop:f32,floor:f32,t:f32)->vec4f{
 // Keep the published R1 entrance geometry and azimuth; the layers live inside that same shaft.
 let axis=normalize(vec2f(.90,.40));
 let normal=vec2f(-axis.y,axis.x);
 let xy=p-anchor;let u=dot(xy,axis);let v=dot(xy,normal);
 if(u < -6. || u > stop || abs(v)>r+46.){return vec4f(0.);}
 let aperture=smoothstep(-6.,38.,u)*lum2(u,stop*.61,stop)*exp(-max(u,0.)*.0016);
 let direct=aperture*sash2(u,v,r);
 if(direct<.002){return vec4f(0.);}
 let flow=crossflow2(u,id,t);
 let blade=.63+.15*sin(.032*v+.010*u-.57*flow+.81*id)
              +.12*sin(.072*v-.024*u+.31*flow-1.27*id);
 let channel=tendril2(u,v,flow,id);
 let near=direct*(.37+.54*channel)*blade;
 let veil=direct*(.17+.15*soft2(v+flow*.64,18.+max(u,0.)*.032));
 let receiver=direct*floor*(.51+.38*blade)*smoothstep(32.,139.,u)*lum2(u,307.,458.);
 var glints=0.;
 // Eleven dust paths per west window. They are visible only inside the illuminated volumes.
 for(var j:i32=0;j<11;j=j+1){
  let k=f32(j)+1.+id*11.;
  let pop=hash2(k*2.73);let layer=hash2(k*3.24);
  let life=fract(t*(.041+.072*pop)+hash2(k));
  let ux=27.+life*(stop-32.);
  if(abs(u-ux)<11.){
    let side=(hash2(k*1.82)-.5)*1.30*r;
    let vy=side+crossflow2(ux,id,t)*(.66+.40*layer)+5.3*sin(life*5.9+k*.92);
    let gravity=2.6*(life-.25)*layer;
    let uv=vec2f((u-ux)*.84,(v-vy-gravity)*1.07);
    // Small sharp grains and a few defocused grains; never self-luminous.
    let size=.98+2.08*layer*layer;
    let shape=lum2(length(uv),size*.29,size);
    let halo=soft2(length(uv),size*(1.06+.37*layer));
    let visibility=smoothstep(.02,.13,life)*lum2(life,.79,.995);
    glints+=visibility*(shape*(.78-.20*layer)+.24*halo)*(.69+.31*pop);
  }
 }
 return vec4f(near,veil,receiver,min(1.,glints)*min(1.,direct*1.56));
}
fn renderEffect(p:vec2f)->vec4f{
 if(scene.enabled<.5){return vec4f(0.);}
 let t=select(scene.time,2.7,scene.reduced>.5);
 // Existing aisle material is a receiver only; the locus is always air.
 let receiver=max(rect2(p,vec2f(98,341),vec2f(524,455),14.),
                  rect2(p,vec2f(411,126),vec2f(497,745),12.));
 let block=max(rect2(p,vec2f(110,447),vec2f(406,591),7.),
               rect2(p,vec2f(491,355),vec2f(876,492),8.));
 let stone=receiver*(1.-block);
 let w=window2(p,vec2f(43,288),0.,33.,447.,stone,t)
      +window2(p,vec2f(36,375),1.,38.,475.,stone,t)
      +window2(p,vec2f(41,463),2.,32.,411.,stone,t);
 let direct=w.x*.57;
 let veil=w.y*.40;
 let receiverGlow=w.z*.20;
 let motes=w.w*.78;
 let exposure=direct+veil+receiverGlow+motes;
 let alpha=min(.75,exposure);
 let color=vec3f(1.,.880,.594)*direct
          +vec3f(.93,.93,.80)*veil
          +vec3f(1.,.92,.72)*receiverGlow
          +vec3f(1.,.99,.89)*motes;
 return vec4f(color*(alpha/max(exposure,.00001)),alpha);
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
 toggle:document.getElementById('toggle'),play:document.getElementById('play'),sound:document.getElementById('sound')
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
 let raf=0,s=0,device=null, ctx=null, audio=null, source=null, gain=null, effect=q.get('effect')!=='off';
 const safeTime=()=>{const x=Number(q.get('hold'));return q.has('hold')&&Number.isFinite(x)?Math.max(0,Math.min(120,x)):null;};
 const quiet=q.has('verify')||q.get('mute')==='1';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let playback=null, pausedAt=null, elapsed=0, lastTick=null;
 const canAnimate=()=>safeTime()===null&&(playback??!motion.matches);
 const syncPlayback=()=>{
  const playing=canAnimate();
  ui.play.disabled=!effect||safeTime()!==null;
  ui.play.textContent=playing?'一時停止':'WebGPUで再生';
  ui.status.textContent=!effect?'WebGPU · 環境E オフ':
   safeTime()!==null?'WebGPU · フレーム固定':
   playing?'WebGPU 再生中 · 窓からの木漏れ日と舞う微粒子':
   playback===null&&motion.matches?'WebGPU 静止表示 · 端末の動きの低減を適用中':'WebGPU 静止表示 · 一時停止中';
 };
 const soundGain=(value)=>{if(gain&&audio){gain.gain.setTargetAtTime(value,audio.currentTime,.25);}};
 const cleanup=()=>{
  if(dead)return;dead=true;cancelAnimationFrame(raf);soundGain(0);
  if(source){source.stop();source.disconnect();}
  audio?.close().catch(()=>{});device?.destroy();
 };
 const syncSound=()=>soundGain(!dead&&!parked&&!document.hidden&&effect&&ui.sound.getAttribute('aria-pressed')==='true'?.035:0);
 addEventListener('pagehide',event=>{
  if(!event.persisted){cleanup();return;}
  parked=true;cancelAnimationFrame(raf);syncSound();
 });
 addEventListener('pageshow',event=>{
  if(!event.persisted||dead||!parked)return;
  parked=false;restart();syncSound();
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
  device.lost.then(info=>{if(!dead){dead=true;cancelAnimationFrame(raf);soundGain(0);message('error','playing',{code:'DEVICE_LOST',message:info.message});ui.status.textContent='描画を停止しました';}});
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
  const firstFrame={recorded:true,submitted:true,completed:true,validationCompleted:true,canvasConnected:ui.canvas.isConnected,passes:1,width:ui.canvas.width,height:ui.canvas.height,viewportWidth:ui.canvas.width,viewportHeight:ui.canvas.height,submissionId:proof.submissionId,ageMsAtSubmission:proof.t*1000};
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
  document.addEventListener('visibilitychange',()=>{restart();syncSound();});
  ui.toggle.addEventListener('click',()=>{effect=!effect;syncPlayback();ui.toggle.textContent=effect?'環境E オン':'環境E オフ';ui.toggle.setAttribute('aria-pressed',String(effect));syncSound();restart();});
  ui.sound.addEventListener('click',async()=>{
   if(quiet)return;
   try{
    if(!audio){
     audio=new AudioContext();const rate=audio.sampleRate;const n=rate*8;const buf=audio.createBuffer(1,n,rate);const ch=buf.getChannelData(0);
     let rng=0xa23153,low=0; for(let i=0;i<n;i++){rng=(Math.imul(rng,1664525)+1013904223)>>>0;low=low*.91+((rng/4294967296)*2-1)*.09;ch[i]=low*(.79+.15*Math.sin(2*Math.PI*i/n))*(.8+.2*Math.sin(Math.PI*i/n)**2);}
     for(let i=0;i<192;i++){const w=i/192;ch[n-192+i]=ch[n-192+i]*(1-w)+ch[0]*w;}
     source=audio.createBufferSource();source.buffer=buf;source.loop=true;
     const air=audio.createBiquadFilter();air.type='bandpass';air.frequency.value=510;air.Q.value=.37;
     gain=audio.createGain();gain.gain.value=0;source.connect(air).connect(gain).connect(audio.destination);source.start();
    }
    const on=ui.sound.getAttribute('aria-pressed')!=='true';
    if(on)await audio.resume();else await audio.suspend();
    ui.sound.setAttribute('aria-pressed',String(on));syncSound();ui.sound.textContent=on?'環境音 オン':'環境音 オフ';
   }catch(e){ui.sound.textContent='環境音を開始できません';}
  });
  if(quiet)ui.sound.disabled=true;
 }catch(e){if(!dead){message('error','pipelines',{code:'START_FAILED',message:e.message});cleanup();}throw e;}
}

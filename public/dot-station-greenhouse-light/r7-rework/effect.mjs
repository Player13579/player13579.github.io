export const versionId = 'dot-station-greenhouse-light-r7-rework';
export const shader = /* wgsl */`
struct Scene { time: f32, enabled: f32, reduced: f32, textured: f32 };
@group(0) @binding(0) var<uniform> scene:Scene;
@vertex fn vertex(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let p = array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
  return vec4f(p[i],0,1);
}
fn h7(n:f32)->f32{return fract(sin(n*127.1+41.73)*43758.5453);}
fn fade7(x:f32,a:f32,b:f32)->f32{return 1.-smoothstep(a,b,x);}
fn g7(x:f32,w:f32)->f32{let z=x/w;return exp(-z*z);}
fn box7(p:vec2f,a:vec2f,b:vec2f,e:f32)->f32{
 let d=min(p-a,b-p);return smoothstep(0.,e,min(d.x,d.y));
}
fn depth7(u:f32,v:f32,id:f32,t:f32)->vec3f{
 // A patch of direct sky advances across the external cloud opening. The three
 // depth bands intersect the same physical window ray, not three added rays.
 let phase=fract((t+1.7+id*.68)/12.8);
 let clear=smoothstep(.04,.23,phase)*fade7(phase,.61,.94);
 let sweep=-60.+188.*smoothstep(.07,.87,phase);
 let lower=v+5.2*sin(.015*u+id)+3.8*sin(t*.23+id);
 let nearX=79.+.30*sweep;let midX=190.+.42*sweep;let farX=306.+.52*sweep;
 let nearY=-10.+6.*sin(.038*u+id*.5)+.15*sweep;
 let midY=11.-.13*sweep+6.0*sin(u*.022+1.5+id*.51);
 let farY=-2.5+.06*sweep+8.7*sin(u*.016+id*1.08);
 let nearPos=g7(u-nearX,53.)*g7(lower-nearY,8.9+8.*clear);
 let midPos=g7(u-midX,75.)*g7(lower-midY,14.6+11.*clear);
 let farPos=g7(u-farX,93.)*g7(lower-farY,24.+13.*clear);
 let early=clear*(.62+.38*fade7(phase,.31,.64));
 let center=clear*(.55+.45*g7(phase-.49,.24));
 let late=clear*smoothstep(.15,.45,phase);
 return vec3f(early*nearPos,center*midPos,late*farPos);
}
fn shaft7(p:vec2f,anchor:vec2f,id:f32,pane:f32,floor:f32,t:f32)->vec4f{
 let axis=normalize(vec2f(.90,.40));let n=vec2f(-axis.y,axis.x);
 let d=p-anchor;let u=dot(d,axis);let v=dot(d,n);
 if(u< -6.||u>475.||abs(v)>pane+28.){return vec4f(0.);}
 let ap=smoothstep(-6.,35.,u)*fade7(u,281.+id*4.,475.)*exp(-max(0.,u)*.002);
 let width=pane+.047*max(0.,u);
 let support=fade7(abs(v),width*.56,width);
 let ray=ap*support;
 if(ray<.003){return vec4f(0.);}
 let depths=depth7(u,v,id,t);
 let rim=ray*(.55+.22*g7(v+.14*width,width*.63));
 let stone=ray*floor*.37*smoothstep(28.,113.,u)*fade7(u,308.,455.);
 // Near zone crisp, middle zone full, far zone wide and soft; separate support.
 let shell=ray*(depths.x*.69+depths.y*.83+depths.z*.41);
 let room=ray*(depths.x*.16+depths.y*.29+depths.z*.68);
 var motes=0.;
 for(var i:i32=0;i<12;i=i+1){
   let k=f32(i)+1.+12.*id;
   let n2=h7(k*3.24);let run=h7(k*2.6);
   let age=fract(t*(.039+.057*run)+h7(k*.967));
   let ux=27.+age*(404.+10.*n2);
   if(abs(u-ux)<8.6){
    let side=(h7(k*1.77)-.5)*pane*1.39;
    let vy=side+3.7*sin(.41*t+k*1.09+age*2.8)+3.3*cos(ux*.015-t*.42+id);
    let dist=length(vec2f((u-ux)*(.92-.12*n2),(v-vy)*1.01));
    let size=1.06+1.78*n2*n2;
    let grain=fade7(dist,size*.23,size)+.26*n2*g7(dist,size*1.51);
    let ageMask=smoothstep(.008,.14,age)*fade7(age,.79,.997);
    // Grains keep traveling if no direct sky reaches them. The same depth mask
    // that illuminates the air changes the reflection off each moving grain.
    let flash=dot(depths,vec3f(.41,.83,.63));
    let contrast=(.78+.22*run)*(.90+.52*flash);
    motes+=ageMask*grain*contrast;
   }
 }
 return vec4f(rim+stone*.41,shell,room,min(1.,motes)*min(1.,ray*1.79));
}
fn renderEffect(p:vec2f)->vec4f {
 if(scene.enabled<.5){return vec4f(0.);}
 let t=select(scene.time,2.7,scene.reduced>.5);
 let aisle=max(box7(p,vec2f(100,342),vec2f(526,459),13.),
               box7(p,vec2f(407,126),vec2f(500,745),12.));
 let furniture=max(box7(p,vec2f(110,446),vec2f(405,591),7.),
                    box7(p,vec2f(490,355),vec2f(877,494),8.));
 let floor=aisle*(1.-furniture);
 let sum=shaft7(p,vec2f(43,288),0.,33.,floor,t)
        +shaft7(p,vec2f(36,375),1.,38.,floor,t)
        +shaft7(p,vec2f(41,463),2.,32.,floor,t);
 let beam=sum.x*.52;
 let depth=sum.y*.46;
 let spread=sum.z*.25;
 let grain=sum.w*.85;
 let w=beam+depth+spread+grain;
 let a=min(w,.66);
 let rgb=vec3f(1.,.890,.634)*beam
       +vec3f(1.,.919,.719)*depth
       +vec3f(.991,.946,.828)*spread
       +vec3f(1.,.988,.881)*grain;
 return vec4f(rgb*(a/max(w,.00001)),a);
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
   playing?'WebGPU 再生中 · 雲間の光で奥行きが現れる斜光と浮遊微粒子':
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
  let soundIntent=0;
  const setEnvironmentAudio=async(on,fromGallery=false)=>{
   if(quiet||dead||parked||document.hidden)return {ok:false,reason:'preview audio is unavailable'};
   if(fromGallery&&on&&!effect)return {ok:false,reason:'environment effect is off'};
   const intent=++soundIntent;
   try{
    if(!audio){
     audio=new AudioContext();const rate=audio.sampleRate;const n=rate*8;const buf=audio.createBuffer(1,n,rate);const ch=buf.getChannelData(0);
     let rng=0xa23153,low=0; for(let i=0;i<n;i++){rng=(Math.imul(rng,1664525)+1013904223)>>>0;low=low*.91+((rng/4294967296)*2-1)*.09;ch[i]=low*(.79+.15*Math.sin(2*Math.PI*i/n))*(.8+.2*Math.sin(Math.PI*i/n)**2);}
     for(let i=0;i<192;i++){const w=i/192;ch[n-192+i]=ch[n-192+i]*(1-w)+ch[0]*w;}
     source=audio.createBufferSource();source.buffer=buf;source.loop=true;
     const air=audio.createBiquadFilter();air.type='bandpass';air.frequency.value=510;air.Q.value=.37;
     gain=audio.createGain();gain.gain.value=0;source.connect(air).connect(gain).connect(audio.destination);source.start();
    }
    if(on && audio.state!=='running') await audio.resume();
    if(!on && audio.state!=='suspended') await audio.suspend();
    if(intent!==soundIntent||dead||parked||document.hidden)return {ok:false,reason:'preview changed before audio confirmation'};
    if((audio.state==='running')!==on)return {ok:false,reason:'audio context did not reach the requested state'};
    ui.sound.setAttribute('aria-pressed',String(on));syncSound();ui.sound.textContent=on?'環境音 オン':'環境音 オフ';
    return {ok:on&&effect,reason:on&&effect?'using the preview’s authored SFX':'environment audio is off'};
   }catch(e){if(intent===soundIntent)ui.sound.textContent='環境音を開始できません';return {ok:false,reason:'preview could not start audio'};}
  };
  window.__gallerySfx=Object.freeze({activateFromGesture:()=>setEnvironmentAudio(true,true)});
  ui.sound.addEventListener('click',()=>{void setEnvironmentAudio(ui.sound.getAttribute('aria-pressed')!=='true');});
  if(quiet)ui.sound.disabled=true;
 }catch(e){if(!dead){message('error','pipelines',{code:'START_FAILED',message:e.message});cleanup();}throw e;}
}

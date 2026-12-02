export const versionId = 'dot-station-greenhouse-light-r3-rework';
export const shader = /* wgsl */`
struct Scene { time: f32, enabled: f32, reduced: f32, textured: f32 };
@group(0) @binding(0) var<uniform> scene:Scene;
@vertex fn vertex(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
  let p = array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
  return vec4f(p[i],0,1);
}
fn hash3(n:f32)->f32 {return fract(sin(n*127.1+41.73)*43758.5453);}
fn end3(x:f32,a:f32,b:f32)->f32 {return 1.-smoothstep(a,b,x);}
fn lobe3(x:f32,w:f32)->f32 {let q=x/w;return exp(-q*q);}
fn box3(p:vec2f,a:vec2f,b:vec2f,w:f32)->f32 {
 let d=min(p-a,b-p);return smoothstep(0.,w,min(d.x,d.y));
}
fn air3(u:f32,n:f32,t:f32)->f32 {
 return 4.3*sin(.014*u-.56*t+n*.75)+2.4*sin(.025*u+.52*t-n*1.17);
}
fn blade3(p:vec2f,start:vec2f,axis:vec2f,len:f32,width:f32,soft:f32,bend:f32)->f32 {
 // Pointed taper with a curved, asymmetric belly; petiole stays at x=0.
 let q=p-start;
 let u=dot(q,axis);let v=dot(q,vec2f(-axis.y,axis.x));
 let t=u/len;
 if(t<-.13||t>1.13){return 0.;}
 let x=clamp(t,0.,1.);
 let belly=1.04*sqrt(max(0.,4.*x*(1.-x)))*(.62+.38*end3(x,.33,1.));
 let center=bend*(4.*x*(1.-x));
 let edge=belly*width-abs(v-center);
 let cover=smoothstep(-soft,soft*.73,min(edge,min(u,len-u)));
 // A fraction of light leaks along the vein, tinted by the same enclosing light.
 let vein=.14*lobe3(v-center,.83+soft*.32);
 return cover*(1.-vein);
}
fn canopy3(u:f32,v:f32,n:f32,t:f32)->f32{
 if(u<55.||u>330.){return 0.;}
 // Coordinated branch-like curl, taking around eleven seconds to open and return.
 let sway=sin(.58*t+n*.82);
 let roll=sin(.36*t+n*1.03+.37);
 let offset=vec2f((n-1.)*9.+7.*roll,-16.+6.8*sway+7.*roll-4.*n);
 let p=(vec2f(u,v)-offset)*vec2f(.71,1.);
 let softness=2.0+(u-55.)*.026;
 let tip=normalize(vec2f(.96,.20+sway*.19));
 let a=blade3(p,vec2f(78.,-1.),normalize(vec2f(.51,.86+.20*roll)),57.+roll*9.,11.9,softness,3.2);
 let b=blade3(p,vec2f(103.,3.),normalize(vec2f(.73,.68-.32*sway)),59.+6.*sway,14.5,softness,4.3);
 let c=blade3(p,vec2f(128.,12.),normalize(vec2f(.58,-.78+.22*roll)),56.,15.1,softness,-4.0);
 let d=blade3(p,vec2f(150.,13.),tip,74.,15.7,softness,5.+2.*sway);
 let branch=.44*lobe3(p.y-(-5.+(p.x-59.)*(.168+sway*.038)),1.15+softness*.32)
             *smoothstep(60.,76.,p.x)*end3(p.x,155.,175.);
 return max(branch,max(a*.82,max(b*.92,max(c*.91,d))));
}
fn window3(p:vec2f,anchor:vec2f,id:f32,h:f32,stop:f32,floor:f32,t:f32)->vec4f{
 let axis=normalize(vec2f(.90,.40));
 let n=vec2f(-axis.y,axis.x);
 let d=p-anchor;let u=dot(d,axis);let v=dot(d,n);
 if(u< -6.||u>stop||abs(v)>h+29.){return vec4f(0.);}
 let width=h+u*.048;
 let aperture=smoothstep(-6.,38.,u)*end3(u,stop*.60,stop)*exp(-max(u,0.)*.00161);
 let outer=end3(abs(v),width*.52,width);
 let frame=1.-.19*lobe3(v+width*.07,2.6+u*.017)*end3(u,47.,128.);
 let beam=aperture*outer*frame;
 if(beam<.003){return vec4f(0.);}
 let wind=air3(u,id,t);
 let canop=canopy3(u,v,id,t);
 // Remove illumination, not the original backdrop: no opaque dark drawing.
 let body=beam*(.60+.27*lobe3(v+.22*width+wind*.48,width*.69))*(1.-canop*.81);
 let halo=beam*(.48+.12*lobe3(v+wind,width*.73))*(1.-canop*.77);
 let stone=beam*floor*(1.-canop*.83)*smoothstep(23.,109.,u)*end3(u,311.,439.);
 var grains=0.;
 for(var i:i32=0;i<11;i=i+1){
   let k=f32(i)+1.+11.*id;
   let near=hash3(k*3.24);let speed=hash3(k*2.73);
   let cycle=fract(t*(.054+.061*speed)+hash3(k*.956));
   let ux=29.+cycle*(stop-34.);
   if(abs(u-ux)<7.9){
     let shift=air3(ux,id,t)*(.84+.39*near);
     let cy=(hash3(k*1.82)-.5)*h*1.48+shift+3.6*sin(k*.91+5.5*cycle);
     let dp=vec2f((u-ux)*.98,(v-cy)*1.04);
     let size=1.06+1.87*near*near;
     let core=end3(length(dp),size*.22,size);
     let fluff=lobe3(length(dp),size*1.37)*near*.35;
     let eye=smoothstep(.02,.15,cycle)*end3(cycle,.75,.99);
     grains+=eye*(core+fluff)*(.60+.40*speed);
   }
 }
 let seen=min(1.,grains)*min(1.,beam*1.85)*(1.-canop*.90);
 return vec4f(body,halo,stone,seen);
}
fn renderEffect(p:vec2f)->vec4f{
 if(scene.enabled<.5){return vec4f(0.);}
 let t=select(scene.time,2.7,scene.reduced>.5);
 let path=max(box3(p,vec2f(101,343),vec2f(522,457),13.),
              box3(p,vec2f(410,126),vec2f(498,745),12.));
 let items=max(box3(p,vec2f(111,446),vec2f(405,591),7.),
               box3(p,vec2f(489,355),vec2f(877,491),8.));
 let floor=path*(1.-items);
 let sum=window3(p,vec2f(43,288),0.,33.,451.,floor,t)
        +window3(p,vec2f(36,375),1.,38.,475.,floor,t)
        +window3(p,vec2f(41,463),2.,32.,423.,floor,t);
 let air=sum.x*.48;
 let halo=sum.y*.24;
 let stone=sum.z*.19;
 let grains=sum.w*.83;
 let amount=air+halo+stone+grains;
 let alpha=min(amount,.72);
 let color=vec3f(1.,.873,.543)*air
          +vec3f(.973,.924,.698)*halo
          +vec3f(1.,.937,.770)*stone
          +vec3f(1.,.987,.852)*grains;
 return vec4f(color*(alpha/max(amount,.00001)),alpha);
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
   playing?'WebGPU 再生中 · 葉影でゆらぐ斜光と舞う微粒子':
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

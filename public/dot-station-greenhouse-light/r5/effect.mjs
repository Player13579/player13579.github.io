export const versionId = 'dot-station-greenhouse-light-r5';
export const shader = /* wgsl */`
struct Scene { time: f32, enabled: f32, reduced: f32, textured: f32 };
@group(0) @binding(0) var<uniform> scene:Scene;
@vertex fn vertex(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
 let triangle=array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
 return vec4f(triangle[i],0,1);
}
fn easebox(p:vec2f,lo:vec2f,hi:vec2f,w:f32)->f32 {
 let ins=min(p-lo,hi-p);return smoothstep(0.,w,min(ins.x,ins.y));
}
fn crest(x:f32,w:f32)->f32 {return 1.-smoothstep(0.,w,abs(x));}
fn fall(x:f32,a:f32,b:f32)->f32 {return 1.-smoothstep(a,b,x);}
fn blade(p:vec2f, sz:vec2f, side:f32, soft:f32)->f32 {
 // A curved leaf blade, pointed away from the stem; no drawing outside its support.
 let x=p.x/sz.x;
 let y=(p.y-side*p.x*.48)/sz.y;
 let d=abs(x)+abs(y)*(.38+.06*side)+y*y*.59;
 return fall(d,1.-soft,1.+soft);
}
fn transmitted(p:vec2f, o:vec2f, k:f32, t:f32, surface:vec2f)->vec4f {
 let main=normalize(vec2f(1.,.19+k*.042));
 let n=vec2f(-main.y,main.x);
 let delta=p-o;let u=dot(delta,main);let v=dot(delta,n);
 if(u < -32. || u > 477. || abs(v) > 74.){ return vec4f(0.); }
 let veg=sin(t*.43+.66*k+u*.012);
 let gust=sin(t*.26+1.15*k)*6.;
 let glass=fall(abs(u),3.,27.)*fall(abs(v),16.,25.);
 let seam=fall(abs(u+.7*sin(v*.27+k)),.7,3.1);
 let bead=fall(abs(v-9.*sin((u+1.)*.11)-5.*sin(u*.31+.44*k)),1.,4.8);
 let glazing=glass*(seam*.35+bead*.25+.10);
 // Brief transparency near glass; no broad shaft/air curtain.
 let air=glass*.037+smoothstep(7.,28.,u)*fall(u,36.,105.)
          *fall(abs(v-(gust*.36)),7.,31.)*.041;
 if(surface.x+surface.y < .001 || u<13.){return vec4f(0.,0.,glazing,air);}
 let spread=13.+u*.095;
 let r=(v-gust*.38)/spread;
 let exposure=smoothstep(15.,70.,u)*fall(u,315.+k*12.,469.)
              *fall(abs(r),.56,1.01)*exp(-u*.0016);
 if(exposure < .001){return vec4f(0.,0.,glazing,air);}
 let drive=sin(u*.034+k*.41+veg*.3);
 let fold1=r - (.19*drive + .27*sin(u*.014+1.8+k*.33));
 let fold2=r + .49 + .18*sin(u*.023+veg*.29+k*.73);
 let fold3=r - .46 + .13*sin(u*.028+k*.36+veg*.22);
 // Split transmission into finite-width soft folded seams with warm faint shoulders.
 let flat=crest(fold1,.40)*.27+crest(fold2,.28)*.20+crest(fold3,.28)*.15;
 // A partial fan of lozenges follows the optical folds; none is a free-floating fleck.
 let beadArc=sin(u*.106+1.5*k+.40*veg);
 let a=crest(fold1,.132+u*.00022)*.71;
 let b=crest(fold2,.104+u*.00022)*.68;
 let c=crest(fold3,.110+u*.00022)*.52;
 let web=crest(fold1+.17*beadArc,.055+u*.00011)
     *smoothstep(.17,.93,beadArc)*.29;
 let focused=(a+b+c+web) *
              (.68+.32*fall(abs(r),.35,.94));
 let gs=u+gust*.64+veg*4.;
 let tile=floor(gs/49.);let su=fract(gs/49.)*49.-24.5;
 let sprig=sin(tile*2.13+k*1.2)*12.+veg*7.+spread*.20*sin(gs*.037);
 let blur=.11+u*.00051;
 let large=blade(vec2f(su+6.,v-sprig),vec2f(13.3,7.6),1.,blur);
 let small=blade(vec2f(su-10.8,v-sprig+9.7),vec2f(7.8,4.5),-1.,blur+.07);
 let fin=blade(vec2f(su-18.1,v-sprig-7.),vec2f(4.9,3.0),.55,blur+.16);
 let shade=max(large,max(small*.82,fin*.62));
 let floor=exposure*(.090+flat)*(1.-shade*.88)*surface.x;
 let pin=exposure*focused*(1.-shade*.89)*(surface.x+surface.y*.38);
 return vec4f(floor,pin,glazing,air);
}
fn renderEffect(p:vec2f)->vec4f {
 if(scene.enabled<.5){return vec4f(0.);}

 // Include only pre-existing stone footways and the exposed western edge.
 let cross=easebox(p,vec2f(98,345),vec2f(529,455),13.);
 let center=easebox(p,vec2f(414,126),vec2f(502,767),13.);
 let stoneWest=easebox(p,vec2f(75,335),vec2f(127,657),11.);
 let protect=1.-max(easebox(p,vec2f(111,449),vec2f(405,594),5.),
   easebox(p,vec2f(490,354),vec2f(875,497),5.));
 let floor=max(max(cross,center),stoneWest)*protect;
 let edge=max(easebox(p,vec2f(45,317),vec2f(105,447),7.),
   easebox(p,vec2f(52,481),vec2f(118,592),8.))*protect;
 let t=select(scene.time,3.25,scene.reduced>.5);
 let surf=vec2f(floor,edge);
 let lit=transmitted(p,vec2f(43,288),0.,t,surf)+transmitted(p,vec2f(36,375),1.,t,surf)
         +transmitted(p,vec2f(41,463),2.,t,surf);
 let warm=lit.x*.74;let focus=lit.y*.95;
 let pane=lit.z*.87;let thin=lit.w*.56;
 let amount=warm+focus+pane+thin;
 // Premultiplied with a restrained shoulder. Off means no influence at all.
 let a=min(amount,.68);
 let rgb=(vec3f(1.,.74,.32)*warm+vec3f(1.,.97,.78)*focus+
          vec3f(.64,.97,.88)*pane+vec3f(.84,.92,.78)*thin)*a/max(amount,1e-5);
 return vec4f(rgb,a);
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
   playing?'WebGPU 再生中 · 葉越しに石床へほどける光':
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
  const module=device.createShaderModule({code:shader,label:'Station greenhouse transmitted leafwork R5'});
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

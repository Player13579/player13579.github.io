export const versionId = 'dot-station-greenhouse-light-r7';
export const shader = /* wgsl */`
struct Scene { time: f32, enabled: f32, reduced: f32, textured: f32 };
@group(0) @binding(0) var<uniform> scene:Scene;
@vertex fn vertex(@builtin(vertex_index) i:u32) -> @builtin(position) vec4f {
 let triangle=array(vec2f(-1,-1),vec2f(3,-1),vec2f(-1,3));
 return vec4f(triangle[i],0,1);
}
fn ramp(x:f32,a:f32,b:f32)->f32 {return smoothstep(a,b,x);}
fn span(x:f32,lo:f32,hi:f32,soft:f32)->f32 {
 return smoothstep(lo,lo+soft,x)*(1.-smoothstep(hi-soft,hi,x));
}
fn rect(q:vec2f,lo:vec2f,hi:vec2f,s:f32)->f32 {
 return span(q.x,lo.x,hi.x,s)*span(q.y,lo.y,hi.y,s);
}
fn side(a:vec2f,b:vec2f,p:vec2f)->f32 {
 let v=b-a;return (v.x*(p.y-a.y)-v.y*(p.x-a.x))/max(length(v),.001);
}
fn quad(q:vec2f,a:vec2f,b:vec2f,c:vec2f,d:vec2f)->f32 {
 return smoothstep(0.,1.25,min(min(side(a,b,q),side(b,c,q)),min(side(c,d,q),side(d,a,q))));
}
// Wind moves the whole bough before its distal leaf pairs respond. A blade is a
// tapering surface with a bowed midrib and a face turned towards the room, not a line.
fn air(t:f32,k:f32)->f32 {
 return sin(t*.83+k*.25)*.71 + sin(t*1.41+.67+k*.34)*.20 + sin(t*.36-1.)*.09;
}
fn leaflet(q:vec2f,a:vec2f,b:vec2f,w:f32,sg:f32,turn:f32)->vec3f{
 let axis=b-a;let len=length(axis);let dir=axis/len;let along=dot(q-a,dir);
 let u=clamp(along/len,0.,1.);let n=vec2f(-dir.y,dir.x);
 let arch=4.*u*(1.-u);let center=sg*arch*w*.24;
 let across=dot(q-a,n)-center;
 let halfw=w*arch*(1.10-.21*u);
 let dist=max(abs(across)-halfw,max(-along,along-len));
 let body=1.-smoothstep(-.40,1.1,dist);
 let folded=ramp(sg*across/max(halfw,1.),-.58,.80)*(.68+.32*turn);
 let rib=(1.-smoothstep(.15,1.05,abs(across)))*span(u,0.,.91,.13);
 return vec3f(body,body*folded,body*rib);
}
fn crown(q:vec2f,root:vec2f,k:f32,t:f32,scale:f32)->vec3f{
 // Express curved stem and leaves in the image plane; local lengths survive glazing clips.
 let ang=.33*sin(.7+k*1.63);let pp=(q-root)/scale;
 let z=vec2f(pp.x*cos(ang)-pp.y*sin(ang),pp.x*sin(ang)+pp.y*cos(ang));
 if(z.y < -114.||z.y>7.||abs(z.x)>75.){return vec3f(0.);}
 let y=clamp(-z.y/100.,0.,1.);
 let bend=air(t,k);
 let center=-8.+y*24.+y*y*(16.*bend+3.*sin(1.03*t-2.+k));
 let stem=(1.-smoothstep(.40,1.75,abs(z.x-center)))*span(z.y,-100.,2.,2.);
 var leaf=vec3f(stem,stem*.39,stem*.63);
 for(var i:i32=0;i<4;i++){
  let f=f32(i);let h=.16+.205*f;
  let bx=-8.+h*24.+h*h*(16.*bend+3.*sin(1.03*t-2.+k));
  let oy=-h*100.;
  for(var j:i32=0;j<2;j++){
   let s=f32(j)*2.-1.;
   let linger=air(t-.28-.07*f,k+s*.52);
   let len=(28.+5.7*sin(f*1.41+k*.4+s*.83))*(1.-.36*h);
   let a=vec2f(bx,oy-5.*f32(j));let b=a+vec2f(s*len+linger*(5.+3.*h),-14.-f*1.5+s*linger*6.);
   let v=leaflet(z,a,b,6.9+1.25*sin(f+k+s)+.8*(1.-h),s,.5+linger*.44);
   leaf=max(leaf,v);
  }
 }
 return leaf;
}
fn renderEffect(p:vec2f)->vec4f {
 if(scene.enabled<.5){return vec4f(0.);}
 let q=p-vec2f(0.,225.);
 if(q.x<13.||q.x>249.){return vec4f(0.);}
 let t=select(scene.time,3.25,scene.reduced>.5);
 var pane=0.;var touch=0.;
 if(scene.textured>.5){
  // Pixel anchors are in the unchanged 620x520 v318+registered-patch gallery crop.
  // Only existing glazing, not the hinged timber panel, copper pantry or south sash.
  let north=quad(q,vec2f(35.,-19.),vec2f(71.,18.),vec2f(70.,70.),vec2f(34.,36.));
  let south=quad(q,vec2f(20.,305.),vec2f(61.,267.),vec2f(53.,524.),vec2f(16.,524.));
  // East jamb gradually leans west; glazing never paints over physical cross bars.
  let left=19.-(q.y-302.)*.019;let right=62.-(q.y-285.)*.041;
  let outline=south*span(q.x,left,right,1.8);
  let cross1=abs(q.y-(319.+.55*(q.x-18.)));
  let cross2=abs(q.y-(410.+.45*(q.x-19.)));
  let cross3=abs(q.y-(505.+.32*(q.x-16.)));
  let upright=abs(q.x-(38.-(q.y-300.)*.014));
  pane=max(north,outline*ramp(min(min(cross1,cross2),cross3),2.6,4.3)*ramp(upright,.7,1.65));
  // Open diagonal stones at the north entrance. The pots, hinges and workbench remain untouched.
  let lip=quad(q,vec2f(49.,167.),vec2f(82.,167.),vec2f(79.,247.),vec2f(45.,249.));
  let paving=quad(q,vec2f(83.,175.),vec2f(177.,150.),vec2f(218.,186.),vec2f(85.,218.));
  let fade=1.-smoothstep(.37,1.,length((q-vec2f(98.,190.))/vec2f(135.,43.)));
  touch=max(lip*.53,paving)*fade;
 }else{
  // Same three glass openings drawn by the isolated fallback while real textures decode.
  for(var i:i32=0;i<3;i++){
   let c=array(vec2f(43.,63.),vec2f(36.,150.),vec2f(41.,238.))[i];
   let z=q-c;pane=max(pane,rect(z,vec2f(-12.,-26.),vec2f(12.,26.),1.4)*ramp(abs(z.y+4.),1.2,2.5));
  }
  touch=rect(q,vec2f(88.,120.),vec2f(236.,226.),14.);
 }
 if(max(pane,touch)<.001){return vec4f(0.);}
 if(pane>.001){
  let longBank=q.y>252.&&scene.textured>.5;
  let idx=select(floor((q.y+8.)/86.),floor((q.y-278.)/84.),longBank);
  let a=vec2f(29.+5.*sin(idx*2.),select(98.+idx*86.,363.+idx*84.,longBank));
  var leaves=crown(q,a,idx+1.8,t,1.09);
  if(longBank){
   let b=vec2f(29.+5.*sin((idx+1.)*2.),447.+idx*84.);
   let c=vec2f(29.+5.*sin((idx-1.)*2.),279.+idx*84.);
   leaves=max(leaves,max(crown(q,b,idx+2.8,t,1.09),crown(q,c,idx+.8,t,1.09)));
  }
  // Cool sky between dark leaf fronts is reflected too. Alternating broad faces
  // catch silver-green light, with thin midribs only as a subordinate detail.
  let wash=.105+.085*ramp(q.x,18.,60.);
  let sky=vec3f(.67,.86,.81);let face=mix(vec3f(.068,.238,.198),vec3f(.57,.73,.54),leaves.y);
  let col=mix(sky,face,leaves.x);let cel=mix(col,vec3f(.80,.87,.60),leaves.z*.44);
  let slope=ramp(air(t-.28,idx+1.8),-1.,1.);
  let aFx=pane*mix(wash,.53+.06*slope,leaves.x);
  return vec4f(cel*aFx,aFx);
 }
 // Optical footprint of the same swaying crown nearest the entrance: stretched,
 // warmer, lower-contrast where the rough limestone scatters the reflected light.
 let inward=(q.x-70.)*.055;
 let footprint=vec2f((q.x-106.)*.61+35.,(q.y-190.)*1.29+32.+inward);
 let radius=mix(.8,3.7,ramp(q.x,64.,212.));
 let root=vec2f(29.,98.);
 let source=crown(footprint,root,1.8,t,1.09)*.34+
  .22*crown(footprint+vec2f(.75,1.)*radius,root,1.8,t,1.09)+
  .22*crown(footprint+vec2f(.58,-1.2)*radius,root,1.8,t,1.09)+
  .22*crown(footprint+vec2f(-1.12,.19)*radius,root,1.8,t,1.09);
 let shadow=source.x;let edge=source.y;
 let shade=mix(vec3f(.99,.91,.61),vec3f(.27,.34,.245),shadow*.88);
 let cream=mix(shade,vec3f(.68,.71,.43),edge*.40);
 let aFx=touch*(.17+shadow*.15);
 return vec4f(cream*aFx,aFx);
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
   playing?'WebGPU 再生中 · 西窓で枝葉がしなり、石へ揺れが返る':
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
  const module=device.createShaderModule({code:shader,label:'Station greenhouse wind-reflected boughs R7'});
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

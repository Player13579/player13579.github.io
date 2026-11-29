import {ExcaliburGalleryHost} from './runtime-host.mjs';
import {ExcaliburCreativeAdapter} from '../r7/creative-adapter.mjs';
import {ExcaliburSfxAdapter} from '../r7/sfx.mjs';
import {EDITION} from '../r7/creative-plan.mjs';
import {buildParentFirstFrameProof,activateSfxFromGesture,VERSION_ID} from '../r7/gallery-contract.mjs';

import {makeRetirement,parseIdentity,receiptIsClean} from './retirement.mjs';

const $=id=>document.getElementById(id),params=new URL(location.href).searchParams;
const parentVerify=(()=>{try{return parent!==window&&new URL(parent.location.href).searchParams.has('verify')}catch{return parent!==window}})();
const verify=params.has('verify')||parentVerify,embed=params.get('embed')==='1',autoLoop=params.get('galleryAutoLoop')==='1';
const startup={token:params.get('galleryStartupToken'),versionId:params.get('galleryVersionId'),attemptEpoch:Number(params.get('galleryAttemptEpoch')),sequence:0,stage:'child-document',ready:false,retired:false};
if(embed)document.documentElement.classList.add('gallery-embed');
let host,adapter,sfx,disposed=false,raf=0,loopTimer=0,frameSerial=0,cycleSerial=0,startedAtMs=0,causeId='excalibur-zero-r7-held-0',completed=0,lastSubmission=null,lastProof=null,fixtureFingerprint=null,currentStage='child-document',targetGeneration=0,firstSubmitRecorded=false,resizeObserver=null,live=null,playIntent=0,hostFrameRecords=new Set(),startupObservationPending=false,heldCompletion=null;
const lease={active:true,terminal:false,owners:new Set(),diagnostics:[],isCurrent(){return this.active&&!this.terminal;},record(name,event,error){if(this.diagnostics.length>=32)this.diagnostics.shift();this.diagnostics.push(Object.freeze({name,event,at:performance.now(),...(error?{error:String(error?.message||error).slice(0,160)}:{})}));}};
function current(){return lease.isCurrent()&&!disposed;}
const identity=parseIdentity(params,VERSION_ID);
const validStartup=Boolean(identity&&parent!==window&&embed&&autoLoop);
const pins=identity&&Object.freeze({packageManifestSha256:identity.packageManifestSha256,packageSealSha256:identity.packageSealSha256});
let latest, bootTask;
window.__dvaGalleryStartupSnapshot=()=>latest;
function emit(stage,status,extra={}){
 currentStage=stage;
 if(!validStartup||(!current()&&!['retired','retire-error'].includes(extra.action)))return false;
 latest={schema:'dva-gallery-startup/v1',token:startup.token,versionId:startup.versionId,attemptEpoch:startup.attemptEpoch,
  sequence:++startup.sequence,stage,status,...pins,...extra};
 parent.postMessage(latest,location.origin);
 return true;
}
function status(data){if($('status'))$('status').textContent=JSON.stringify(data,null,2);if(embed&&data?.error!==undefined&&data?.error!==null){const box=$('embed-error');if(box){box.textContent='Preview error: '+String(data.error?.message??data.error).slice(0,320);box.hidden=false;box.classList.add('is-visible');}}}
function settings(){return {mainOn:$('mainOn').checked,sourceOn:$('sourceOn').checked,obsOn:$('obsOn').checked,supply:Number($('supply').value),observer:{nearOn:$('nearOn').checked,flareOn:$('flareOn').checked,ghostOn:$('ghostOn').checked},material:{roughness:Number($('roughness').value),keyIntensity:Number($('keyLight').value),environmentIntensity:.65,keyDirection:$('lightSide').value==='right'?[.45,-.35,.82]:[-.45,-.35,.82],reflectionOn:$('reflectionOn').checked}};}
function sameViewport(a,b){return !!a&&!!b&&a.width===b.width&&a.height===b.height&&a.dpr===b.dpr&&a.cssWidth===b.cssWidth&&a.cssHeight===b.cssHeight;}
function resizeTracked(){if(host?.resize()){targetGeneration++;if(sfx)sfx.invalidate('target-resize');live=null;}}
function sourceEpochFor(id){return JSON.stringify([id,'fixture',`${id}-stationary-fixture-epoch`,0]);}
function sample(ageMs,options={}){
 resizeTracked();host.camera2D={x:0,y:0,pixelsPerWorld:host.viewport.dpr};const L=Math.hypot(388-220,138-1050);const sourceSize=Number($('size').value);const fixture={gripWorld:[-sourceSize*.6,0],gripVelocityWorld:[0,0],aimRadians:Number($('aim').value),worldUnitsPerSourcePx:sourceSize/L,mirrorAnatomy:$('mirror').checked,...options};const fingerprint=JSON.stringify(fixture);
 if(fixtureFingerprint!==null&&fixtureFingerprint!==fingerprint){if(live){sfx.invalidate('fixture-change');live=null;}host.stopCause(causeId);causeId=`excalibur-zero-r7-fixture-${++cycleSerial}`;}
 fixtureFingerprint=fingerprint;const token=live&&live.causeId===causeId&&ageMs<650?live.token:null;return host.holdFixture({causeId,ageMs,sourceId:`${causeId}-stationary-fixture-epoch`,eventToken:token,playbackAllowed:!!token&&!verify&&$('audioOn').checked&&$('mainOn').checked&&$('sourceOn').checked&&Number($('supply').value)>0,...fixture});
}
function liveAge(){return live?Math.max(0,performance.now()-live.startedAtMs):Number($('age').value);}
function copySettings(value){return Object.freeze({...value,observer:Object.freeze({...value.observer}),material:Object.freeze({...value.material,keyDirection:Object.freeze([...value.material.keyDirection])})});}
function completedFrame(record,outcomes){
 const [validationOutcome,doneOutcome]=outcomes,validationValue=validationOutcome.status==='fulfilled'?validationOutcome.value:validationOutcome.reason,doneFulfilled=doneOutcome.status==='fulfilled';
 const proofReady=validationOutcome.status==='fulfilled'&&validationValue===null&&doneFulfilled&&current()&&record.result?.submitted===true&&record.plan?.active===true&&record.plan?.emitting===true&&record.result?.adapterResult?.passes===3&&record.result.adapterResult.plan===record.plan&&sameViewport(record.viewport,host.viewport)&&record.viewport.width===host.canvas.width&&record.viewport.height===host.canvas.height&&(!record.eventToken||record.sourceEpoch===record.eventToken.sourceEpoch&&record.sourceEpoch===host.sourceEpoch)&&host.canvas.isConnected===true;
 let proof=null;
 if(proofReady){proof=buildParentFirstFrameProof({result:record.result,plan:record.plan,capturedCauseId:record.plan.causeId,currentCauseId:causeId,capturedAgeMs:record.plan.ageMs,deviceGeneration:record.deviceGeneration,currentDeviceGeneration:host.generation,targetGeneration:record.targetGeneration,currentTargetGeneration:targetGeneration,capturedViewport:record.viewport,currentViewport:host.viewport,canvas:host.canvas,queueCompleted:true});if(proof)proof=Object.freeze({...proof,frameSerial:record.frameId});}
 else if(record.result?.submitted===true){lease.record('observed-frame','rejected',validationOutcome.status==='rejected'?validationOutcome.reason:doneOutcome.status==='rejected'?doneOutcome.reason:new Error('three-scope submission proof did not validate'));}
 if(record.ticket&&sfx){const currentControls={allowed:current()&&live===record.live&&!!record.live&&record.live.token.serial===record.eventToken?.serial&&record.sourceEpoch===record.eventToken?.sourceEpoch&&record.actualSettings.mainOn&&record.actualSettings.sourceOn&&record.actualSettings.supply>0&&$('audioOn').checked&&$('mainOn').checked&&$('sourceOn').checked&&Number($('supply').value)>0};sfx.completeObservedTicket(record.ticket,{proof,validationValue,doneFulfilled,frameSerial:record.frameId,plan:record.plan,currentAge:record.live?performance.now()-record.live.startedAtMs:NaN,currentToken:sfx.currentEventToken,currentControls});}
 if(proof&&!startup.ready){lastProof=proof;startup.ready=true;startupObservationPending=false;emit('playing','ready',{firstFrame:{...proof,...pins,versionId:VERSION_ID,attemptEpoch:startup.attemptEpoch}});}
 completed=record.appFrame;status({edition:EDITION,versionId:VERSION_ID,frame:record.appFrame,completed,ageMs:record.plan?.ageMs,causeId:record.plan?.causeId,active:record.plan?.active,emitting:record.plan?.emitting,passes:record.result?.adapterResult?.passes,viewport:record.viewport,deviceGeneration:record.deviceGeneration,targetGeneration:record.targetGeneration,settings:record.actualSettings,firstFrameProof:lastProof,verifyMuted:verify,sfxRecordsOutstanding:hostFrameRecords.size});
}
function releaseObserved(record){if(record.released)return;record.released=true;if(record.reservation&&!record.ticket)sfx?.releaseTicketReservation(record.reservation);hostFrameRecords.delete(record);if(record.startup)startupObservationPending=false;}
function renderAge(ageMs,options={}){
 if(!host||!current())return null;sample(ageMs,options);if(!firstSubmitRecorded)lease.record('first-submit','enter');const actualSettings=copySettings(settings());const startupNeeded=validStartup&&!startup.ready&&!startupObservationPending;const soundNeeded=!!(live&&sfx?.hasPendingTickets);
 if(hostFrameRecords.size>=4&&soundNeeded){sfx.dropPending('observer-capacity');lease.record('sfx-observer','capacity');}
 const observe=(startupNeeded||soundNeeded)&&hostFrameRecords.size<4;const record={startup:observe&&startupNeeded,appFrame:++frameSerial,released:false};if(observe){hostFrameRecords.add(record);if(record.startup)startupObservationPending=true;if(soundNeeded)record.reservation=sfx.reserveTicketForFrame({eventToken:live?.token,frameSerial:host.observedFrameSerial+1});}
 try{
  const result=host.render({...actualSettings,observeSubmission:observe});if(!firstSubmitRecorded){firstSubmitRecorded=true;lease.record('first-submit','exit');}lastSubmission=result;
  if(!observe)return Object.freeze({...result,appFrame:record.appFrame});
  const proof=result?.submissionProof;if(!proof||!proof.validation||!proof.done){const failedDrain=host.lastObservedFailureDrain;if(failedDrain&&typeof failedDrain.then==='function'){record.drainPromise=Promise.resolve(failedDrain);record.drainPromise.then(()=>releaseObserved(record),()=>releaseObserved(record)).catch(()=>{});}else releaseObserved(record);throw new Error('Observed render omitted its exact validation/done proof');}record.drainPromise=Promise.allSettled([proof.validation,proof.done]);record.drainPromise.catch(()=>{});
  const plan=result.adapterResult?.plan||null,viewport=Object.freeze({...host.viewport});record.result=result;record.plan=plan;record.frameId=proof.frameId;record.validation=proof.validation;record.done=proof.done;record.viewport=viewport;record.deviceGeneration=host.generation;record.targetGeneration=targetGeneration;record.eventToken=live?.token||null;record.live=live;record.actualSettings=actualSettings;
  record.sourceEpoch=host.sourceEpoch;
  if(record.reservation&&live&&plan&&sfx){record.ticket=sfx.validateReservedTicket(record.reservation,{eventToken:record.eventToken,plan,frameAge:plan.ageMs,emitting:plan.active===true&&plan.emitting===true});if(proof.frameId!==record.reservation.frameSerial){record.ticket=null;sfx.releaseTicketReservation(record.reservation);lease.record('sfx-observer','frame-identity-error',new Error('Observed frame serial did not match pre-render ticket reservation'));}}
  if(record.startup&&plan?.active&&plan.emitting){emit('first-frame','pending');}
  record.drainPromise.then(outcomes=>{try{completedFrame(record,outcomes);}catch(error){lease.record('observed-frame','handler-error',error);}finally{releaseObserved(record);}}).catch(error=>{lease.record('observed-frame','join-error',error);releaseObserved(record);});
  return Object.freeze({...result,appFrame:record.appFrame});
 }catch(error){if(observe&&!record.released){const drain=record.drainPromise||host?.lastObservedFailureDrain;if(drain&&typeof drain.then==='function'){record.drainPromise=Promise.resolve(drain);record.drainPromise.then(()=>releaseObserved(record),()=>releaseObserved(record)).catch(()=>{});}else releaseObserved(record);}if(live){sfx?.invalidate('observed-render-failure');live=null;}if(current()){status({edition:EDITION,error:String(error?.message||error)});if(validStartup&&!startup.ready)emit(currentStage,'error',{error:{code:'OBSERVED_RENDER_FAILED',message:String(error?.message||error)}});}return null;}
}
function stopPump(){if(raf)cancelAnimationFrame(raf);raf=0;if(loopTimer)clearTimeout(loopTimer);loopTimer=0;}
function hold(ageMs=Number($('age').value)){if(!current())return null;++playIntent;stopPump();sfx?.invalidate('hold-or-scrub');live=null;$('age').value=ageMs;$('ageValue').textContent=String(ageMs);return renderAge(ageMs);}
function startLiveEvent(){stopPump();host.stopCause(causeId);causeId=`excalibur-zero-r7-cycle-${++cycleSerial}`;startedAtMs=performance.now();const sourceEpoch=sourceEpochFor(causeId);const token=sfx.beginEvent({causeId,sourceEpoch,startedAtMs,audioAllowed:$('audioOn').checked&&!verify});live={causeId,token,startedAtMs};$('age').value='0';$('ageValue').textContent='0.0';renderAge(0);raf=requestAnimationFrame(tick);}
async function startCycle({fromGesture=false}={}){
 if(!current())return;const intent=++playIntent;stopPump();
 if(fromGesture&&!verify&&$('audioOn').checked){const activation=parentActivate({id:VERSION_ID});await activation;if(!current()||intent!==playIntent)return;}
 if(intent!==playIntent||!current())return;startLiveEvent();
}
function tick(now){raf=0;if(!current()||!live)return;const age=Math.max(0,now-live.startedAtMs);$('age').value=String(age);$('ageValue').textContent=age.toFixed(1);renderAge(age);if(age<650){raf=requestAnimationFrame(tick);return;}const finishedCause=live.causeId;live=null;host.stopCause(finishedCause);renderAge(650);if(autoLoop&&(!verify||validStartup))loopTimer=setTimeout(()=>{void startCycle().catch(error=>{lease.record('auto-loop','error',error);status({edition:EDITION,error:String(error?.message||error)});});},320);}
async function parentActivate(item){if(!current())return {state:'stale',reason:'child lease ended'};return activateSfxFromGesture({item,verify,audioAllowed:$('audioOn').checked,audioContextAvailable:typeof globalThis.AudioContext==='function',sfx,isCurrent:()=>current()&&$('audioOn').checked});}
function retire(event){
 if(!validStartup||event.origin!==location.origin||event.source!==parent)return;
 const d=event.data;
 if(d?.schema!=='dva-gallery-startup/v1'||d.action!=='retire'||d.token!==startup.token||
    d.versionId!==startup.versionId||d.attemptEpoch!==startup.attemptEpoch)return;
 if(latest?.action==='retired'){parent.postMessage(latest,location.origin);return;}
 void shutdown('retire').catch(error=>lease.record('cleanup','error',error));
}
const shutdown=makeRetirement({
 halt(reason){
  lease.active=false;lease.terminal=true;lease.record('attempt','cancel');startup.retired=true;
  disposed=true;live=null;++playIntent;resizeObserver?.disconnect();
  delete window.__excaliburZeroR7;delete window.__gallerySfx;stopPump();
  sfx?.invalidate(reason);host?.stopCause(causeId);
 },
 async release(){
  await bootTask;
  await Promise.allSettled([...Array.from(hostFrameRecords,record=>record.drainPromise),heldCompletion]);
  const cleanupErrors=[];
  if(adapter&&!host?.disposePromise&&host?.creativeAdapter!==adapter){
   try{await adapter.dispose();}catch(error){cleanupErrors.push(String(error?.message||error));}
  }
  const lifecycle=host ? await host.dispose() : {
   disposeSettled:true,teardown:'disposed',contextUnconfigured:true,resourcesDisposed:true,
   deviceLifecycle:'no-device-settled',device:{status:'no-device-settled',drained:true,destroyCalled:false,lostReason:null},
   audio:{disposeSettled:true,voiceCount:0},cleanupErrors:[]
  };
  return {...lifecycle,...pins,pendingWork:hostFrameRecords.size+Number(Boolean(heldCompletion)),
    cleanupErrors:[...lifecycle.cleanupErrors,...cleanupErrors]};
 },
 validate:receiptIsClean,
 report:emit
});
function pagehide(){if(!lease.active)return;void shutdown('pagehide').catch(error=>lease.record('cleanup','error',error));}
window.__excaliburR7StartupDiagnostics=()=>Object.freeze([...lease.diagnostics]);window.addEventListener('pagehide',pagehide,{once:true});window.addEventListener('message',retire);
bootTask=(async()=>{
try{
 if(validStartup){emit('child-document','pending');emit('child-document','ready');}if(startup.token&&!validStartup)throw new Error('Gallery startup token/version/attempt contract mismatch');emit('adapter','pending');
 host=await ExcaliburGalleryHost.create($('stage'),{renderMode:'creative-only',lease,record:lease.record.bind(lease),onConstructing:value=>{host=value;lease.owners.add(value);},onPhase:phase=>{if(phase==='adapter')emit('adapter','pending');else if(phase==='device'){emit('adapter','ready');emit('device','pending');}else if(phase==='pinned-source'){emit('device','ready');emit('assets','pending');}else if(phase==='texture-scaffold'){emit('assets','ready');emit('pipelines','pending');}else if(phase==='ready')status({phase});},onError:error=>{status({error:String(error?.message||error)});if(validStartup&&!startup.ready)emit(currentStage,'error',{error:{code:'WEBGPU_RUNTIME_ERROR',message:String(error?.message||error)}});}});
 if(!current())throw Object.assign(new Error('startup retired'),{code:'EXCALIBUR_STARTUP_RETIRED'});targetGeneration=1;
 adapter=await ExcaliburCreativeAdapter.create(host.device,{presentationFormat:host.format,lease,record:lease.record.bind(lease),onConstructing:value=>{adapter=value;lease.owners.add(value);}});
 if(!current()){await adapter.dispose();throw Object.assign(new Error('startup retired'),{code:'EXCALIBUR_STARTUP_RETIRED'});}
 host.attachCreativeAdapter(adapter);sfx=new ExcaliburSfxAdapter({verify,record:lease.record.bind(lease)});host.attachSfxAdapter(sfx);if(!current())throw Object.assign(new Error('startup retired'),{code:'EXCALIBUR_STARTUP_RETIRED'});
 emit('pipelines','ready');if(verify){$('audioOn').checked=false;$('audioOn').disabled=true;sfx.setEnabled(false);}else sfx.setEnabled($('audioOn').checked);
 window.__gallerySfx=Object.freeze({activateFromGesture:parentActivate});$('play').onclick=()=>{void startCycle({fromGesture:true}).catch(error=>{lease.record('play','error',error);status({sfxActivation:{state:'unsupported',reason:String(error?.message||error)}});});};$('hold').onclick=()=>hold();$('clear').onclick=()=>{++playIntent;stopPump();sfx.invalidate('clear');live=null;host.stopCause(causeId);const result=host.render({mainOn:false,sourceOn:false,obsOn:false});lastSubmission=result;status({edition:EDITION,state:'cleared',passes:result.adapterResult?.passes});};
 $('age').oninput=()=>{$('ageValue').textContent=$('age').value;};$('age').onchange=()=>hold();
 for(const id of ['mainOn','sourceOn','mirror','aim','size','reflectionOn'])$(id).onchange=()=>hold();for(const id of ['supply','roughness','keyLight','lightSide'])$(id).onchange=()=>hold();
 for(const id of ['obsOn','nearOn','flareOn','ghostOn'])$(id).onchange=()=>{if(live)renderAge(liveAge());else renderAge(Number($('age').value));};
 $('audioOn').onchange=()=>{++playIntent;if(!$('audioOn').checked){sfx.setEnabled(false);live=null;}else if(!verify){sfx.setEnabled(true);void parentActivate({id:VERSION_ID}).then(result=>status({sfxActivation:result})).catch(error=>status({sfxActivation:{state:'unsupported',reason:String(error?.message||error)}}));}};
 resizeObserver=new ResizeObserver(()=>{if(current()&&host){resizeTracked();renderAge(live?liveAge():Number($('age').value));}});
 if(!current())throw Object.assign(new Error('startup retired'),{code:'EXCALIBUR_STARTUP_RETIRED'});resizeObserver.observe($('stage'));
 const dispose=async()=>{void shutdown('api-dispose').catch(error=>lease.record('cleanup','error',error));resizeObserver.disconnect();window.removeEventListener('message',retire);};
 const api=Object.freeze({version:EDITION,versionId:VERSION_ID,hold:options=>{
  if(typeof options==='number')return hold(options);const {ageMs=180,mainOn=true,sourceOn=true,obsOn=true,observer={},material={},supply=1,...fixture}=options||{};for(const [id,value]of Object.entries({mainOn,sourceOn,obsOn,nearOn:observer.nearOn??true,flareOn:observer.flareOn??true,ghostOn:observer.ghostOn??true,reflectionOn:material.reflectionOn??true,supply}))if($(id)&&$(id).type==='checkbox')$(id).checked=value;else if($(id))$(id).value=String(value);
  ++playIntent;stopPump();sfx.invalidate('api-hold');live=null;sample(ageMs,fixture);const result=host.render({...settings(),material:{...settings().material,...material},observer:{...settings().observer,...observer},mainOn,sourceOn,obsOn,supply});lastSubmission=result;if(!heldCompletion){const pending=Promise.resolve().then(()=>host.device.queue.onSubmittedWorkDone()).then(()=>frameSerial).catch(error=>{lease.record('held-completion','error',error);return null;}).finally(()=>{if(heldCompletion===pending)heldCompletion=null;});heldCompletion=pending;}return Object.freeze({...result,completion:heldCompletion});
 },play:()=>startCycle({fromGesture:true}).catch(error=>{lease.record('api-play','error',error);status({edition:EDITION,error:String(error?.message||error)});return null;}),clear:()=>{++playIntent;stopPump();sfx.invalidate('api-clear');live=null;host.stopCause(causeId);return renderAge(650);},snapshot:()=>({edition:EDITION,versionId:VERSION_ID,submitted:frameSerial,completed,causeId,plan:adapter.lastPlan,viewport:host.viewport,deviceGeneration:host.generation,targetGeneration,firstFrameProof:lastProof,lastSubmission,sourceEpoch:host.sourceEpoch,releaseEpoch:host.releaseEpoch,sourceClockAgeMs:live?performance.now()-live.startedAtMs:null,verify,verifyMuted:verify,embed,autoLoop,sfxEnabled:sfx.enabled,quality:'pending',adoption:'unknown',gameIntegration:'not_connected',outstandingObservedSubmissions:hostFrameRecords.size}),dispose});
 window.__excaliburZeroR7=api;if(autoLoop)void startCycle().catch(error=>{lease.record('auto-loop','error',error);status({edition:EDITION,error:String(error?.message||error)});});else hold(180);
}catch(error){lease.record(error?.code==='EXCALIBUR_STARTUP_RETIRED'?'attempt':'startup','error',error);if(current())status({edition:EDITION,error:String(error?.message||error)});if(validStartup)emit(currentStage,'error',{error:{code:'PREVIEW_STARTUP_FAILED',message:String(error?.message||error)}});await host?.dispose();}

})();

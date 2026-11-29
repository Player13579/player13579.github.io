// Responses API implementation, tightened for the current parent and renderer proof.
export function readAttempt(href, versionId) {
  try {
    const u=new URL(href), q=u.searchParams;
    const required=['galleryStartupToken','galleryVersionId','galleryAttemptEpoch','packageManifestSha256','packageSealSha256','embed','galleryAutoLoop'];
    if(u.username||u.password||u.hash||required.some(key=>q.getAll(key).length!==1)||
       q.get('embed')!=='1'||q.get('galleryAutoLoop')!=='1'||q.get('galleryVersionId')!==versionId)return null;
    const token=q.get('galleryStartupToken'), epoch=q.get('galleryAttemptEpoch'), attemptEpoch=Number(epoch);
    const packageManifestSha256=q.get('packageManifestSha256'), packageSealSha256=q.get('packageSealSha256');
    if(!/^[0-9a-f]{32}$/i.test(token)||!/^[1-9]\d*$/.test(epoch)||!Number.isSafeInteger(attemptEpoch)||
       ![packageManifestSha256,packageSealSha256].every(x=>/^[0-9a-f]{64}$/.test(x)))return null;
    return {token,versionId,attemptEpoch,packageManifestSha256,packageSealSha256};
  } catch {return null;}
}

export function isClean(lifecycle){
  const d=lifecycle?.device;
  return lifecycle?.teardown==='disposed'&&lifecycle.disposeSettled===true&&lifecycle.pendingWork===0&&
    lifecycle.contextUnconfigured===true&&lifecycle.resourcesDisposed===true&&lifecycle.audio?.disposeSettled===true&&
    lifecycle.audio.voiceCount===0&&Array.isArray(lifecycle.cleanupErrors)&&lifecycle.cleanupErrors.length===0&&
    d?.status===lifecycle.deviceLifecycle&&d.drained===true&&Number.isSafeInteger(lifecycle.submitted)&&lifecycle.submitted===lifecycle.completed&&
    (d.status==='destroyed-loss-settled'&&d.destroyCalled===true&&d.lostReason==='destroyed'||
     d.status==='no-device-settled'&&d.destroyCalled===false&&d.lostReason===null);
}

export function createRetirement({halt,drain,report}){
  let sticky;
  return function retire(reason){
    if(sticky)return sticky;
    let resolve,reject;
    sticky=new Promise((yes,no)=>{resolve=yes;reject=no;});
    let haltError;
    try{halt(reason);}catch(error){haltError=error;}
    void Promise.resolve().then(drain).then(lifecycle=>{
      if(haltError)throw haltError;
      if(!isClean(lifecycle))throw Error('Acceleration Benefit R5 retirement did not settle');
      report('playing','cancelled',{action:'retired',lifecycle});
      resolve(lifecycle);
    }).catch(error=>{
      try{report('playing','error',{action:'retire-error',error:{code:'ACCELERATION_BENEFIT_R5_RETIRE_FAILED',message:String(error?.message||error)}});}
      finally{reject(error);}
    });
    return sticky;
  };
}

// Responses API draft, integrated with the existing host and parent attempt contract.
export function parseIdentity(params, expected) {
  const names = {
    token: 'galleryStartupToken', versionId: 'galleryVersionId', attemptEpoch: 'galleryAttemptEpoch',
    packageManifestSha256: 'packageManifestSha256', packageSealSha256: 'packageSealSha256'
  };
  if (Object.values(names).some(key => params.getAll(key).length !== 1)) return null;
  const values = Object.fromEntries(Object.entries(names).map(([name,key]) => [name,params.get(key)]));
  if (!/^[a-f\d]{32}$/i.test(values.token) || values.versionId !== expected ||
      !/^[1-9]\d*$/.test(values.attemptEpoch) ||
      ![values.packageManifestSha256, values.packageSealSha256].every(value => /^[a-f\d]{64}$/.test(value))) return null;
  values.attemptEpoch = Number(values.attemptEpoch);
  return Number.isSafeInteger(values.attemptEpoch) ? Object.freeze(values) : null;
}

export function makeRetirement({halt, release, report, validate}) {
  let sticky;
  return function retire(reason) {
    if (sticky) return sticky;
    let resolve, reject;
    sticky = new Promise((yes, no) => { resolve = yes; reject = no; });
    let haltError;
    try { halt(reason); } catch (error) { haltError = error; }
    Promise.resolve().then(release).then(lifecycle => {
      if (haltError) throw haltError;
      if (!validate(lifecycle)) throw new Error('Excalibur retirement did not settle');
      const receipt = {action:'retired', lifecycle};
      report('playing', 'cancelled', receipt);
      resolve(receipt);
    }).catch(error => {
      try { report('playing', 'error', {action:'retire-error', error:{code:'EXCALIBUR_RETIRE_FAILED',message:String(error?.message||error)}}); }
      finally { reject(error); }
    });
    return sticky;
  };
}

export function receiptIsClean(lifecycle) {
  const device = lifecycle?.device;
  return lifecycle?.disposeSettled === true && lifecycle?.teardown === 'disposed' &&
    lifecycle?.pendingWork === 0 && lifecycle?.contextUnconfigured === true && lifecycle?.resourcesDisposed === true &&
    lifecycle?.audio?.disposeSettled === true && lifecycle.audio.voiceCount === 0 && lifecycle.cleanupErrors?.length === 0 &&
    device?.status === lifecycle.deviceLifecycle && device?.drained === true &&
    (device.status === 'destroyed-loss-settled' && device.destroyCalled === true && device.lostReason === 'destroyed' ||
     device.status === 'no-device-settled' && device.destroyCalled === false && device.lostReason === null);
}

export function createRetirement({ setTerminal, stopPlayback, awaitHost, report, pins }) {
  const identity = Object.freeze({ ...pins });
  let sharedPromise;

  function validate(proof) {
    if (proof?.disposeSettled !== true || proof.teardown !== 'disposed' || proof.pendingWork !== 0 ||
        proof.contextUnconfigured !== true || proof.resourcesDisposed !== true || proof.cleanupErrors?.length !== 0 ||
        proof.audio?.disposeSettled !== true || proof.audio.voiceCount !== 0) return false;
    const d = proof.device;
    return (proof.deviceLifecycle === 'destroyed-loss-settled' && d?.status === proof.deviceLifecycle &&
      d.drained === true && d.destroyCalled === true && d.lostReason === 'destroyed') ||
      (proof.deviceLifecycle === 'no-device-settled' && d?.status === proof.deviceLifecycle &&
      d.drained === true && d.destroyCalled === false && d.lostReason === null);
  }

  return function retire() {
    if (sharedPromise) return sharedPromise;
    let stopError;
    sharedPromise = Promise.resolve().then(async () => {
      try {
        const proof = await awaitHost();
        if (stopError) throw stopError;
        if (!validate(proof)) throw Error('Iai retirement proof is incomplete');
        report({ action: 'retired', stage: 'playing', status: 'cancelled', lifecycle: { ...proof, ...identity } });
        return proof;
      } catch (error) {
        report({ action: 'retire-error', stage: 'playing', status: 'error',
          error: { code: 'IAI_RETIRE_FAILED', message: String(error?.message ?? error).slice(0, 500) } });
        return null;
      }
    });
    sharedPromise.catch(() => {});
    try { setTerminal(); stopPlayback(); }
    catch (error) { stopError = error; }
    return sharedPromise;
  };
}

export function readAttachedIdentity(params, expectedId) {
  const names = ['galleryStartupToken', 'galleryVersionId', 'galleryAttemptEpoch', 'packageManifestSha256', 'packageSealSha256'];
  const fields = names.map(name => params.getAll(name));
  if (!fields.every(field => field.length === 1)) return null;
  const [[token], [versionId], [epoch], [packageManifestSha256], [packageSealSha256]] = fields;
  const attemptEpoch = Number(epoch);
  if (!/^[a-f0-9]{32}$/.test(token) || versionId !== expectedId || !/^[1-9]\d*$/.test(epoch) ||
      !Number.isSafeInteger(attemptEpoch) || ![packageManifestSha256, packageSealSha256].every(x => /^[a-f0-9]{64}$/.test(x))) return null;
  return { token, versionId, attemptEpoch, packageManifestSha256, packageSealSha256 };
}

export function createReloadRetirement({ stop, release, report, pins, validate }) {
  const fixedPins = Object.freeze({ ...pins });
  let retirement;
  return function retire() {
    if (retirement) return retirement;
    let stopError;
    retirement = Promise.resolve().then(async () => {
      try {
        const proof = await release();
        if (stopError) throw stopError;
        if (!validate(proof)) throw Error('Reload retirement proof is incomplete');
        const payload = { ...fixedPins, action: 'retired', stage: 'playing', status: 'cancelled',
          lifecycle: { ...proof, ...fixedPins } };
        report(payload);
        return payload;
      } catch (error) {
        const payload = { ...fixedPins, action: 'retire-error', stage: 'playing', status: 'error',
          error: { code: 'RELOAD_RETIRE_FAILED', message: String(error?.message ?? error).slice(0, 500) } };
        report(payload);
        return payload;
      }
    });
    retirement.catch(() => {});
    try { stop(); } catch (error) { stopError = error; }
    return retirement;
  };
}

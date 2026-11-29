const startupSchema = 'dva-gallery-startup/v1';

export function parseStartup(query, versionId) {
  const fields = ['galleryStartupToken', 'galleryVersionId', 'galleryAttemptEpoch'];
  const parts = fields.map(key => query.getAll(key));
  if (parts.every(part => part.length === 0)) return null;
  if (!parts.every(part => part.length === 1)) throw Error('不完全なプレビュー起動情報です');
  const [[token], [id], [epoch]] = parts;
  const attemptEpoch = Number(epoch);
  if (!/^[a-f0-9]{32}$/.test(token) || id !== versionId || !/^[1-9]\d*$/.test(epoch) ||
      !Number.isSafeInteger(attemptEpoch)) throw Error('不正なプレビュー起動情報です');
  return { token, versionId, attemptEpoch };
}

export function createLifecycle({ identity, post, now, schedule, cancel, init, draw, teardown, presentError }) {
  let sequence = 0;
  let lastMessage = null;
  let closing = false;
  let retirement;
  let boot;
  let resource;
  let drawing;
  let scheduled = null;
  let ready = false;
  let failed = false;

  function emit(payload) {
    lastMessage = { ...identity, ...payload, schema: startupSchema, sequence: ++sequence };
    post(lastMessage);
  }

  function report(error, retiring = false) {
    failed = true;
    presentError(error);
    emit({ ...(retiring ? { action: 'retire-error' } : {}), stage: 'playing', status: 'error',
      error: { code: retiring ? 'STAMINA_RETIRE_FAILED' : 'STAMINA_HOST_FAILED', message: String(error) } });
  }

  function scheduleFrame() {
    if (closing || failed || scheduled !== null) return;
    scheduled = schedule(() => {
      scheduled = null;
      if (closing || failed) return;
      drawing = (async () => {
        try {
          const receipt = await draw(resource, now());
          if (!closing && !ready && receipt?.active === true && receipt.recorded === true &&
              receipt.submitted === true && receipt.completed === true && receipt.canvasConnected === true) {
            ready = true;
            emit({ stage: 'playing', status: 'ready', firstFrame: receipt });
          }
        } catch (error) {
          if (!closing) report(error);
        } finally {
          drawing = null;
          scheduleFrame();
        }
      })();
    });
  }

  function start() {
    if (closing || boot) return boot;
    emit({ stage: 'child-document', status: 'pending' });
    boot = (async () => {
      try {
        emit({ stage: 'device', status: 'pending' });
        resource = await init();
        if (closing) return;
        emit({ stage: 'pipelines', status: 'pending' });
        scheduleFrame();
      } catch (error) {
        if (!closing) report(error);
      }
    })();
    return boot;
  }

  function retire() {
    if (retirement) return retirement;
    closing = true;
    if (scheduled !== null) cancel(scheduled);
    scheduled = null;
    retirement = (async () => {
      await boot;
      await drawing;
      try {
        const proof = await teardown(resource);
        emit({ action: 'retired', stage: 'playing', status: 'cancelled', lifecycle: proof });
        return proof;
      } catch (error) {
        report(error, true);
        return undefined;
      }
    })();
    return retirement;
  }

  return { start, retire, snapshot: () => lastMessage };
}

import { createLifecycle, parseStartup } from './lifecycle.mjs';
import { pins } from './pins.mjs';

const query = new URLSearchParams(location.search);
const revision = query.get('revision');
const versionId = 'stamina-gain-astra-legacy-' + revision;
const pin = pins[versionId];
const canvas = document.querySelector('canvas');
const notice = document.querySelector('#error');
const verify = query.has('verify');
const bodyHeight = Math.max(16, Math.min(256, Number(query.get('height')) || 64));
const origin = location.origin;
const width = canvas.width;
const height = canvas.height;

try {
  if (!pin || query.getAll('revision').length !== 1 || query.getAll('sourceSha256').length !== 1 ||
      query.get('sourceSha256') !== pin.sourceSha256) throw Error('版IDと原本の固定値が一致しません');
  const startup = parseStartup(query, versionId);
  if (!startup || window.parent === window) throw Error('ギャラリーから開いてください');
  attach(startup, pin);
} catch (error) {
  showError(error);
}

function showError(error) {
  notice.textContent = error.message || String(error);
  notice.hidden = false;
}

function attach(startup, pin) {
  const identity = { ...startup, sourceSha256: pin.sourceSha256 };
  const actor = { id: 'recipient', alive: true, visible: true, x: 0, y: 0, eTimeMs: 0,
    actorTimeScale: 1, movementAccActive: false };
  const sessionId = 'preview-session';
  let resource;
  let last;
  let startedAt = 0;
  let frame = 0;
  let sequence = 0;
  let submissions = 0;
  let completions = 0;
  let acquiring = false;
  let closing = false;
  let unlockInFlight;

  function startCause({ runtime, sound }) {
    runtime.cancel();
    sound.stop();
    const id = 'preview-' + ++sequence;
    const result = runtime.admit({ id, type: 'gain-stamina', effectKind: 'stamina', playerId: actor.id },
      { sessionId, actor, proof: { kind: 'authoritative-discrete-delta', eventId: id,
        recipientId: actor.id, actualDelta: 30 } });
    if (!result) throw Error('旧版プレビューの受領が成立しません');
    startedAt = actor.eTimeMs;
  }

  async function init() {
    const folder = '../versions/' + pin.revision;
    const [{ createRenderer }, { StaminaRuntime, DURATION_MS }, { StaminaSound }] = await Promise.all([
      import(folder + '/renderer.mjs'), import(folder + '/runtime.mjs'), import(folder + '/sound.mjs')
    ]);
    if (closing) return undefined;
    if (!navigator.gpu) throw Error('WebGPUを利用できません');
    acquiring = true;
    const renderer = await createRenderer(canvas);
    resource = { renderer, runtime: new StaminaRuntime(sessionId), sound: new StaminaSound({ verify }),
      duration: DURATION_MS };
    acquiring = false;
    if (!closing) startCause(resource);
    return resource;
  }

  async function draw({ renderer, runtime, sound, duration }, now) {
    if (document.hidden) {
      last = undefined;
      return null;
    }
    actor.eTimeMs += last === undefined ? 0 : Math.max(0, Math.min(100, now - last));
    last = now;
    if (actor.eTimeMs - startedAt > duration + 620) startCause(resource);
    const plans = runtime.prepare({ sessionId, actors: [actor], phase: 'playing', visible: true,
      frameId: ++frame, reducedMotion: false });
    const age = plans[0]?.elapsedMs ?? -1;
    const render = renderer.render([{ x: 0, y: 0, width, height, bodyHeight, elapsedMs: age,
      light: false, footX: width * .54, footY: height * .75, reducedMotion: false, layers: 15 }]);
    submissions = renderer.submissions;
    const success = await render;
    completions++;
    if (!success) throw Error('旧スタミナの描画に失敗しました');
    if (!closing && !document.hidden) {
      for (const plan of plans) {
        const cue = runtime.commit(plan, { submitted: true, visible: true, sessionId, frameId: frame });
        if (cue) sound.play(cue);
      }
      sound.sync(plans);
    }
    return { recorded: true, submitted: submissions > 0, completed: true,
      active: !closing && !document.hidden && age >= 100 && age < duration, sourceSha256: pin.sourceSha256, versionId,
      canvasConnected: canvas.isConnected, viewportWidth: width, viewportHeight: height,
      passes: 1, submissionId: submissions, ageMsAtSubmission: age };
  }

  async function teardown() {
    if (acquiring) throw Error('GPUの初期化失敗後に、旧描画所有物の解放を確認できません');
    if (unlockInFlight) await unlockInFlight.catch(() => {});
    const hadDevice = Boolean(resource);
    let lostReason = null;
    if (resource) {
      const { renderer, runtime, sound } = resource;
      await renderer.device.queue.onSubmittedWorkDone();
      runtime.dispose();
      const audioRelease = sound.dispose();
      const loss = renderer.device.lost;
      renderer.dispose();
      canvas.getContext('webgpu')?.unconfigure();
      lostReason = (await loss).reason;
      await audioRelease;
      if (lostReason !== 'destroyed' || sound.voices.size ||
          (sound.context && sound.context.state !== 'closed') || submissions !== completions) {
        throw Error('GPUまたは音声資源の解放を確認できません');
      }
      resource = undefined;
    }
    return { disposeSettled: true, teardown: 'disposed', pendingWork: 0, sourceSha256: pin.sourceSha256,
      submitted: submissions, completed: completions, deviceAcquired: hadDevice,
      deviceLifecycle: hadDevice ? 'destroyed-loss-settled' : 'no-device-settled',
      lostReason, activeVoices: 0, contextUnconfigured: true };
  }

  const lifecycle = createLifecycle({ identity, post: message => parent.postMessage(message, origin),
    now: () => performance.now(), schedule: callback => requestAnimationFrame(callback),
    cancel: id => cancelAnimationFrame(id),
    init, draw, teardown, presentError: showError });
  const retire = () => {
    closing = true;
    return lifecycle.retire();
  };
  window.__dvaGalleryStartupSnapshot = lifecycle.snapshot;
  window.__gallerySfx = Object.freeze({ activateFromGesture() {
    if (verify || closing || !resource) return false;
    const current = resource;
    unlockInFlight = current.sound.unlock().then(ok => {
      if (ok && !closing && resource === current) startCause(current);
      return ok && !closing;
    });
    return unlockInFlight;
  }});
  const onMessage = event => {
    const data = event.data;
    if (event.source !== parent || event.origin !== origin || data?.schema !== 'dva-gallery-startup/v1' ||
        data.action !== 'retire' || data.token !== identity.token ||
        data.versionId !== versionId || data.attemptEpoch !== identity.attemptEpoch) return;
    window.removeEventListener('message', onMessage);
    void retire();
  };
  window.addEventListener('message', onMessage);
  window.addEventListener('pagehide', () => { void retire(); }, { once: true });
  document.addEventListener('visibilitychange', () => {
    last = undefined;
    if (closing || !resource) return;
    if (document.hidden) {
      resource.runtime.cancel();
      resource.sound.stop();
    } else {
      startCause(resource);
    }
  });
  void lifecycle.start();
}

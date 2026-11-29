/**
 * Optional opaque Station rectangles. The renderer invokes kickoff after a base
 * frame is already available; its return value is diagnostic, not a boot gate.
 * Successful and failed rectangles are terminal. Only a revoked generation's
 * stale outcome can be retried after a new visible base frame on that driver.
 */
function browserLoad(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.fetchPriority = 'low';
    let timer;
    const finish = (success) => {
      clearTimeout(timer);
      image.onload = image.onerror = null;
      if (success) resolve(image);
      else reject(new Error('Optional Station texture unavailable'));
    };
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    timer = setTimeout(() => {
      finish(false);
      image.removeAttribute('src');
    }, 12000);
    try { image.src = url; }
    catch { finish(false); }
  });
}
function browserCheckOpaque(image, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return false;
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, width, height).data;
  for (let offset = 3; offset < pixels.length; offset += 4) {
    if (pixels[offset] !== 255) return false;
  }
  return true;
}
function validateDescriptor(map, patch, baseURL) {
  try {
    if (!baseURL || map?.id !== 'station' || !patch ||
        ![map.width, map.height, patch.x, patch.y, patch.width, patch.height].every(Number.isSafeInteger) ||
        patch.x < 0 || patch.y < 0 || patch.width < 1 || patch.height < 1 ||
        patch.x > map.width - patch.width || patch.y > map.height - patch.height ||
        typeof patch.source !== 'string' || !patch.source.trim()) return null;
    const base = new URL(baseURL);
    const url = new URL(patch.source, base);
    if (!/^https?:$/.test(base.protocol) || !/^https?:$/.test(url.protocol) ||
        url.origin !== base.origin || url.username || url.password || url.hash) return null;
    return Object.freeze({ url: url.href, x: patch.x, y: patch.y,
      width: patch.width, height: patch.height });
  } catch { return null; }
}

/**
 * Returns one shared loader. A driver's rectangle table is held weakly.
 * kickoff returns ordered per-input statuses, not a requirement for callers to await.
 * apply(image, placement) must enqueue synchronously; isCurrent(driver, map)
 * checks the current ownership. A declared destroyed state also blocks apply.
 */
export function createStationOptionalMapPatchLoader({
  baseURL = globalThis.document?.baseURI ?? globalThis.location?.href,
  load = browserLoad, checkOpaque = browserCheckOpaque
} = {}) {
  const drivers = new WeakMap();

  function kickoff({driver, map, patches, apply, isCurrent} = {}) {
    if (!Array.isArray(patches)) return Promise.resolve([]);
    if (driver === null || !['object', 'function'].includes(typeof driver) ||
        typeof apply !== 'function' || typeof isCurrent !== 'function') {
      return Promise.resolve(Array.from(patches, () => 'invalid'));
    }
    const current = () => {
      try {
        return driver.state !== 'destroyed' && driver.destroyed !== true &&
          isCurrent(driver, map) === true;
      } catch { return false; }
    };
    let entries = drivers.get(driver);
    if (!entries) drivers.set(driver, entries = new Map());
    return Promise.all(Array.from(patches, patch => {
      const placement = validateDescriptor(map, patch, baseURL);
      if (!placement) return 'invalid';
      const key = [placement.x, placement.y, placement.width, placement.height].join(':');
      const prior = entries.get(key);
      if (prior) return prior;
      if (!current()) return 'stale';
      const work = Promise.resolve().then(async () => {
        try {
          if (!current()) return 'stale';
          const image = await load(placement.url);
          if (!current()) return 'stale';
          if (!image || image.complete === false ||
              (image.naturalWidth ?? image.width) !== placement.width ||
              (image.naturalHeight ?? image.height) !== placement.height) return 'invalid';
          const opaque = await checkOpaque(image, placement.width, placement.height);
          if (!current()) return 'stale';
          if (opaque !== true) return 'invalid';
          const result = apply(image, placement);
          if (result && typeof result.then === 'function') {
            // Bad integration contract: consume a rejection, never await or retry.
            Promise.resolve(result).catch(() => {});
            return 'unavailable';
          }
          return result === true ? 'applied' : current() ? 'unavailable' : 'stale';
        } catch {
          return current() ? 'unavailable' : 'stale';
        }
      });
      entries.set(key, work);
      work.then(status => {
        if (status === 'stale' && entries.get(key) === work) entries.delete(key);
      });
      return work;
    }));
  }
  return Object.freeze({ kickoff });
}

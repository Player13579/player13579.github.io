function plan({scene, camera, zoom, viewport, visibility} = {}) {
  const out = [];
  if (!scene || !Array.isArray(scene.effects) || !finite(scene.now) || !camera || !viewport ||
      !finite(camera.x) || Math.abs(camera.x) > 1e7 || !finite(camera.y) || Math.abs(camera.y) > 1e7 ||
      !finite(zoom) || zoom <= 0 || zoom > 64 ||
      !finite(viewport.width) || viewport.width <= 0 || viewport.width > 1e6 ||
      !finite(viewport.height) || viewport.height <= 0 || viewport.height > 1e6) return out;

  const canCull = visibility?.allowCull === true && scene.effects.length <= 53 &&
    viewport.kind === 'main' && scene.now >= 0 && scene.now <= 86400000 && zoom >= 0.5 && zoom <= 2 &&
    [viewport.width, viewport.height, viewport.pixelWidth, viewport.pixelHeight]
      .every(value => Number.isInteger(value) && value >= 1 && value <= 32768) &&
    Math.abs(camera.x) <= 32768 && Math.abs(camera.y) <= 32768;

  const smooth = value => {
    const bounded = clamp(value);
    return bounded * bounded * (3 - 2 * bounded);
  };

  for (const effect of scene.effects) {
    if (out.length + 12 > 4096) break;
    if (!effect ||
        !(typeof effect.id === 'string' ? effect.id.length <= 1024 : typeof effect.id === 'number' && finite(effect.id)) ||
        !finite(effect.x) || Math.abs(effect.x) > 1e7 || !finite(effect.y) || Math.abs(effect.y) > 1e7 ||
        !finite(effect.startedAt) || !finite(effect.duration) || effect.duration <= 0 || effect.duration > 60000) continue;

    const age = scene.now - effect.startedAt;
    if (!finite(age) || age < 0 || age >= effect.duration) continue;
    const t = clamp(age / effect.duration);
    const x = (effect.x - camera.x) * zoom;
    const y = (effect.y - camera.y) * zoom;
    if (!finite(x) || !finite(y) || Math.abs(x) > 1e8 || Math.abs(y) > 1e8) continue;
    if (canCull && typeof effect.id === 'string' && Math.abs(effect.x) <= 32768 && Math.abs(effect.y) <= 32768) {
      const extent = 162 * zoom + 6;
      if (x + extent < 0 || y + extent < 0 || x - extent > viewport.width || y - extent > viewport.height) {
        visibility.culled = true;
        continue;
      }
    }

    const alpha = smooth(t / 0.055) * (1 - smooth((t - 0.68) / 0.32));
    if (alpha <= 0) continue;
    const rotation = seedFor(effect.id) / 4294967296 * TAU;
    const growth = 0.65 + 0.35 * smooth(t / 0.65);
    const size = zoom * growth;
    const spread = smooth((t - 0.035) / 0.27);

    // The front starts inside the luminous body. The nucleus dims as the
    // existing curved crest becomes stronger and moves out.
    const nucleus = 0.73 - 0.19 * spread;
    out.push(
      {kind:'glow', x, y, radius:76 * size, color:hsl(197, 0.92, 0.55), alpha:0.32 * alpha, mode:'additive'},
      {kind:'ellipse', x, y, rx:47 * size, ry:37 * size, rotation, color:hsl(185, 0.92, 0.57), alpha:0.67 * alpha, mode:'additive'},
      {kind:'glow', x, y, radius:43 * size, color:hsl(179, 0.89, 0.61), alpha:nucleus * alpha, mode:'additive'},
      {kind:'ellipse', x, y, rx:33 * size, ry:26 * size, rotation, color:hsl(175, 0.84, 0.65), alpha:0.48 * alpha, mode:'additive'},
    );

    const crest = smooth(t / 0.1) * (1 - smooth((t - 0.58) / 0.42));
    if (crest <= 0) continue;
    const radius = 23 + 39 * smooth(t / 0.78) - 9 * (1 - spread);
    const crestGain = 0.64 * (0.66 + 0.34 * spread + 0.15 * spread * (1 - smooth((t - 0.45) / 0.20)));
    // A piece follows the tangent of the same crest. Scale its span with
    // sample separation so the compact crest stays thin when it first forms.
    const halfChord = radius * Math.sin(0.95 / 7);
    const tangent = Math.max(5.5, 1.40 * halfChord);
    const curvedDepth = smooth((t - 0.075) / 0.22) * (1 - smooth((t - 0.57) / 0.28));
    // Withdraw light from the two ends while the middle follows the existing decay.
    const retreat = smooth((t - 0.60) / 0.27);
    const overlap = smooth((t - 0.13) / 0.19) * (1 - smooth((t - 0.64) / 0.17));
    for (let i = 0; i < 8; i++) {
      const angle = rotation - 0.95 + 1.9 * i / 7;
      const midArc = Math.sin(Math.PI * (i + 0.5) / 8);
      const profile = 0.72 + 0.28 * midArc;
      const tip = 1 - smooth((midArc - 0.26) / 0.60);
      const localDecay = 1 - 0.72 * retreat * tip;
      const depth = 3.8 + curvedDepth * (2.8 * midArc - 1.0);
      // Spread each panel's original light over its wider tangent. This
      // softens the joins without a second crest or raised overall exposure.
      const span = 1 + overlap * (0.14 + 0.27 * midArc);
      out.push({
        kind:'ellipse',
        x:x + Math.cos(angle) * radius * zoom,
        y:y + Math.sin(angle) * radius * zoom,
        rx:tangent * span * zoom,
        ry:depth * zoom,
        rotation:angle + TAU / 4,
        color:hsl(173, 0.88, 0.73),
        alpha:crestGain * crest * profile * localDecay / span,
        mode:'additive',
      });
    }
  }
  return out;
}

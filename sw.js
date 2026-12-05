// Keep the deployed cache contract explicit so old Plicy workers are evicted.
// Previous contract: dva-static-v173-gameplay-polish.
// v468 hotfix keeps Heart Transfer on its dedicated fist-glow route while the
// raster finishes decoding, so the generic teleport ring never takes over.
// v520 adds independent Natural Recovery resources and its persistent marker,
// fixed Renki rewards, background resume repair, wall-default vector attacks,
// and evidence-bound enemy Bot corpse investigation.
const RUNTIME_RELEASE = "dva-single-game-shell-v1";
const CACHE_NAME = "dva-static-single-game-shell-v1";
const RUNTIME_RECOVERY_REVISION = "v591-movement-transport-resilience-1";
// These constructors are required even before the corresponding effect is used.
const BARRIER_BOOT_SHADER = "/barrier-pro-r07/barrier-pro-shader.wgsl";
const BARRIER_BOOT_SHADER_SIZE = 9859;
const BARRIER_BOOT_SHADER_SHA256 = "098abc2c5f532fc6d4929eef706d7465ac0a39cd8417a953196e783b0af4de45";
const REQUIRED_RENDER_BOOT_ADDITIONS = Object.freeze([
  BARRIER_BOOT_SHADER,
  "/webgpu-gunner-shot-e.js",
  "/webgpu-taser-headshot-e.js",
  "/webgpu-barrier-pro-r07-game.js",
  "/webgpu-heal-sparkle-r1.js",
  "/webgpu-heal-astra-sparkle-r1-game-adapter.js",
  "/webgpu-legacy-teleport-e.js",
  "/webgpu-legacy-hydration-e.js",
  "/webgpu-legacy-rational-e.js"
]);
const STATIC_ASSETS = [
  "/assets/generated/webgpu-text/atlas.json",
  "/assets/generated/webgpu-text/atlas-00.png",
  "/assets/generated/webgpu-text/atlas-01.png",
  "/assets/generated/webgpu-text/atlas-02.png",
  "/assets/generated/webgpu-text/atlas-03.png",
  "/assets/generated/webgpu-text/atlas-04.png",
  "/assets/generated/acceleration-body-original-v909.png",
  "/assets/generated/overheal-body-original-v913.png",
  "/assets/generated/mana-body-original-v903.png",
  "/assets/generated/physical-motion-white-hood-slash-v483-webgpu-alpha-v1.png",
  "/assets/generated/physical-motion-blue-dress-slash-v483-webgpu-alpha-v1.png",
  "/assets/generated/physical-motion-male-bot-slash-v465-webgpu-alpha-v1.png",
  "/assets/generated/philia-taser-switch-front-20260922.png",
  "/assets/generated/philia-taser-switch-back-20260922.png",
  "/assets/generated/philia-taser-switch-left-20260922.png",
  "/assets/generated/philia-taser-switch-right-20260922.png",
  "/assets/generated/sophia-assault-switch-front-20260922.png",
  "/assets/generated/sophia-assault-switch-back-20260922.png",
  "/assets/generated/sophia-assault-switch-left-20260922.png",
  "/assets/generated/sophia-assault-switch-right-20260922.png",
  "/assets/generated/sophia-smg-switch-left-v906.png",
  "/assets/generated/sophia-smg-switch-right-v906.png",
  "/assets/generated/sophia-sniper-switch-front-v907.png",
  "/assets/generated/sophia-sniper-switch-back-v907.png",
  "/assets/generated/sophia-sniper-switch-left-v907.png",
  "/assets/generated/sophia-sniper-switch-right-v907.png",
  "/assets/generated/heal-body-original-v902.png",
  "/assets/generated/stamina-body-original-v897.png",
  "/assets/generated/levitation-support-field-v901.png",
  "/assets/generated/philia-sniper-switch-back-source-v1.png",
  "/assets/generated/philia-sniper-switch-front-source-v1.png",
  "/assets/generated/philia-sniper-switch-left-source-v1.png",
  "/assets/generated/philia-sniper-switch-right-source-v1.png",
  "/assets/generated/sophia-taser-switch-back-v898.png",
  "/assets/generated/sophia-taser-switch-front-v898.png",
  "/assets/generated/sophia-taser-switch-left-v898.png",
  "/assets/generated/sophia-taser-switch-right-v898.png",
  "/assets/generated/philia-smg-moving-lower-left-direct-v898-candidate.png",
  "/assets/generated/philia-smg-moving-lower-right-direct-v898-candidate.png",
  "/assets/generated/taser-fire-male-bot-back-source-v1.png",
  "/assets/generated/taser-fire-male-bot-front-source-v1.png",
  "/assets/generated/taser-fire-male-bot-left-source-v1.png",
  "/assets/generated/taser-fire-male-bot-right-source-v1.png",
  "/assets/generated/taser-reload-male-bot-back-authored-20260915.png",
  "/assets/generated/taser-reload-male-bot-front-authored-20260915.png",
  "/assets/generated/taser-reload-male-bot-left-authored-20260915.png",
  "/assets/generated/taser-reload-male-bot-right-authored-20260915.png",
  "/assets/generated/sophia-sunbeam-front-v896.png",
  "/assets/generated/sophia-sunbeam-left-v896.png",
  "/assets/generated/sophia-sunbeam-right-v896.png",
  "/assets/generated/sophia-sunbeam-back-v896.png",
  "/assets/generated/philia-sunbeam-front-v894.png",
  "/assets/generated/philia-sunbeam-left-v894.png",
  "/assets/generated/philia-sunbeam-right-v894.png",
  "/assets/generated/philia-sunbeam-back-v894.png",
  "/assets/generated/gunner-weapon-handgun-crop-v892.png",
  "/assets/generated/gunner-weapon-smg-crop-v892.png",
  "/assets/generated/gunner-weapon-assault-crop-v892.png",
  "/assets/generated/gunner-weapon-sniper-crop-v892.png",
  "/assets/generated/tactics-novel-digest-poster-v890.png",
  "/assets/generated/item-frag-grenade-v889.png",
  "/assets/generated/item-stun-grenade-v889.png",
  "/assets/generated/grenade-frag-impact-v889.png",
  "/assets/generated/grenade-stun-impact-v889.png",
  "/assets/generated/bust-charge-v886.png",
  "/assets/generated/bust-fracture-v886.png",
  "/assets/generated/barrier-closed-shell-v886.png",
  "/assets/generated/sophia-handgun-switch-front-source-v1.png",
  "/assets/generated/sophia-handgun-switch-back-source-v1.png",
  "/assets/generated/sophia-handgun-switch-left-source-v1.png",
  "/assets/generated/sophia-handgun-switch-right-source-v1.png",
  "/assets/generated/philia-assault-switch-front-source-v1.png",
  "/assets/generated/philia-assault-switch-back-source-v1.png",
  "/assets/generated/philia-assault-switch-left-source-v1.png",
  "/assets/generated/philia-assault-switch-right-source-v1.png",
  "/assets/generated/sniper-fire-male-bot-front.png",
  "/assets/generated/sniper-fire-male-bot-back.png",
  "/assets/generated/sniper-fire-male-bot-left.png",
  "/assets/generated/sniper-fire-male-bot-right.png",
  "/assets/generated/philia-smg-switch-back-source-v1.png",
  "/assets/generated/philia-smg-switch-front-source-v1.png",
  "/assets/generated/philia-smg-switch-left-source-v1.png",
  "/assets/generated/philia-smg-switch-right-source-v1.png",
  "/assets/generated/assault-fire-male-bot-back.png",
  "/assets/generated/assault-fire-male-bot-front.png",
  "/assets/generated/assault-fire-male-bot-left.png",
  "/assets/generated/assault-fire-male-bot-right.png",
  "/assets/generated/philia-handgun-switch-front-source-v1.png",
  "/assets/generated/philia-handgun-switch-back-source-v1.png",
  "/assets/generated/philia-handgun-switch-left-source-v1.png",
  "/assets/generated/philia-handgun-switch-right-source-v1.png",
  "/assets/generated/sniper-reload-male-bot-front-authored-20260915.png",
  "/assets/generated/sniper-reload-male-bot-back-authored-20260915.png",
  "/assets/generated/sniper-reload-male-bot-left-authored-20260915.png",
  "/assets/generated/sniper-reload-male-bot-right-authored-20260915.png",
  "/assets/generated/assault-reload-male-bot-front-authored-20260915.png",
  "/assets/generated/assault-reload-male-bot-back-authored-20260915.png",
  "/assets/generated/assault-reload-male-bot-left-authored-20260915.png",
  "/assets/generated/assault-reload-male-bot-right-authored-20260915.png",
  "/assets/generated/smartphone-prepared-cell1-source-exact-v874.png",
  "/assets/generated/philia-sniper-fire-front-20260915.png",
  "/assets/generated/philia-sniper-fire-back-20260915.png",
  "/assets/generated/philia-sniper-fire-left-20260915.png",
  "/assets/generated/philia-sniper-fire-right-20260915.png",
  "/assets/generated/philia-taser-fire-front-20260915.png",
  "/assets/generated/philia-taser-fire-back-20260915.png",
  "/assets/generated/philia-taser-fire-left-20260915.png",
  "/assets/generated/philia-taser-fire-right-20260915.png",
  "/assets/generated/smg-fire-male-bot-front.png",
  "/assets/generated/smg-fire-male-bot-back.png",
  "/assets/generated/smg-fire-male-bot-left.png",
  "/assets/generated/smg-fire-male-bot-right.png",
  "/assets/generated/sophia-sniper-fire-front-20260915.png",
  "/assets/generated/sophia-sniper-fire-back-20260915.png",
  "/assets/generated/sophia-sniper-fire-left-20260915.png",
  "/assets/generated/sophia-sniper-fire-right-20260915.png",
  "/assets/generated/sophia-assault-fire-front-20260915.png",
  "/assets/generated/sophia-assault-fire-back-20260915.png",
  "/assets/generated/sophia-assault-fire-left-20260915.png",
  "/assets/generated/sophia-assault-fire-right-20260915.png",
  "/assets/generated/sophia-taser-fire-front-20260915.png",
  "/assets/generated/sophia-taser-fire-back-20260915.png",
  "/assets/generated/sophia-taser-fire-left-20260915.png",
  "/assets/generated/sophia-taser-fire-right-20260915.png",
  "/assets/generated/smg-reload-male-bot-front.png",
  "/assets/generated/smg-reload-male-bot-back.png",
  "/assets/generated/smg-reload-male-bot-left.png",
  "/assets/generated/smg-reload-male-bot-right.png",
  "/assets/generated/sophia-assault-reload-muted-front-20260915.png",
  "/assets/generated/sophia-assault-reload-muted-left-20260915.png",
  "/assets/generated/sophia-assault-reload-muted-right-20260915.png",
  "/assets/generated/sophia-assault-reload-muted-back-20260915.png",
  "/assets/generated/handgun-reload-male-bot-front.png",
  "/assets/generated/handgun-reload-male-bot-back.png",
  "/assets/generated/handgun-reload-male-bot-left.png",
  "/assets/generated/handgun-reload-male-bot-right.png",
  "/assets/generated/philia-assault-fire-back-v867.png",
  "/assets/generated/philia-assault-fire-front-v867.png",
  "/assets/generated/philia-assault-fire-left-v867.png",
  "/assets/generated/philia-assault-fire-right-v867.png",
  "/assets/generated/philia-assault-reload-back-alpha-repair-v867.png",
  "/assets/generated/philia-smg-fire-back-v867.png",
  "/assets/generated/philia-smg-fire-front-v867.png",
  "/assets/generated/philia-smg-fire-left-v867.png",
  "/assets/generated/philia-smg-fire-right-v867.png",
  "/assets/generated/sophia-smg-fire-back-v868.png",
  "/assets/generated/sophia-smg-fire-front-v868.png",
  "/assets/generated/sophia-smg-fire-left-v868.png",
  "/assets/generated/sophia-smg-fire-right-v868.png",
  "/assets/generated/sophia-smg-reload-front-palette-20260915-e585b28d.png",
  "/assets/generated/sophia-smg-reload-back-palette-20260915-ff926a7a.png",
  "/assets/generated/sophia-smg-reload-left-palette-20260915-34f574a2.png",
  "/assets/generated/sophia-smg-reload-right-palette-20260915-81fff2d2.png",
  "/assets/generated/sophia-handgun-reload-muted-back-20260915.png",
  "/assets/generated/sophia-handgun-reload-muted-front-20260915.png",
  "/assets/generated/sophia-handgun-reload-muted-left-20260915.png",
  "/assets/generated/sophia-handgun-reload-muted-right-20260915.png",
  "/assets/generated/handgun-fire-blue-dress-back.png",
  "/assets/generated/handgun-fire-blue-dress-front.png",
  "/assets/generated/handgun-fire-blue-dress-left.png",
  "/assets/generated/handgun-fire-blue-dress-right.png",
  "/assets/generated/handgun-fire-male-bot-back.png",
  "/assets/generated/handgun-fire-male-bot-front.png",
  "/assets/generated/handgun-fire-male-bot-left.png",
  "/assets/generated/handgun-fire-male-bot-right.png",
  "/assets/generated/handgun-fire-white-hood-back.png",
  "/assets/generated/handgun-fire-white-hood-front.png",
  "/assets/generated/handgun-fire-white-hood-left.png",
  "/assets/generated/handgun-fire-white-hood-right.png",
  "/assets/generated/sophia-taser-reload-front-v860-candidate.png",
  "/assets/generated/sophia-taser-reload-back-v860-candidate.png",
  "/assets/generated/sophia-taser-reload-left-v860-candidate.png",
  "/assets/generated/sophia-taser-reload-right-v860-candidate.png",
  "/assets/generated/sophia-sniper-reload-front-candidate.png",
  "/assets/generated/sophia-sniper-reload-back-candidate.png",
  "/assets/generated/sophia-sniper-reload-left-candidate.png",
  "/assets/generated/sophia-sniper-reload-right-candidate.png",
  "/assets/generated/sophia-left-dash-ten.png",
  "/assets/generated/sophia-right-dash-ten.png",
  "/assets/generated/philia-taser-reload-front-v857-candidate.png",
  "/assets/generated/philia-taser-reload-back-v857-candidate.png",
  "/assets/generated/philia-taser-reload-left-v857-candidate.png",
  "/assets/generated/philia-taser-reload-right-v857-candidate.png",
  "/assets/generated/philia-sniper-reload-front-v857-candidate.png",
  "/assets/generated/philia-sniper-reload-back-v857-candidate.png",
  "/assets/generated/philia-sniper-reload-left-v857-candidate.png",
  "/assets/generated/philia-sniper-reload-right-v857-candidate.png",
  "/assets/generated/pair-warning-material-20260915.png",
  "/assets/generated/pair-warning-flow-20260915.png",
  "/assets/generated/philia-left-dash-eight.png",
  "/assets/generated/philia-right-dash-eight.png",
  "/assets/generated/taser-contact-material-20260915.png",
  "/assets/generated/taser-contact-flow-20260915.png",
  "/assets/generated/sophia-assault-reload-front-v853.png",
  "/assets/generated/sophia-assault-reload-back-v853.png",
  "/assets/generated/sophia-assault-reload-left-v853.png",
  "/assets/generated/sophia-assault-reload-right-v853.png",
  "/assets/generated/philia-assault-reload-front-v851.png",
  "/assets/generated/philia-assault-reload-back-v851.png",
  "/assets/generated/philia-assault-reload-left-v851.png",
  "/assets/generated/philia-assault-reload-right-v851.png",
  "/assets/generated/kill-cutin-platinum-frame-v850.png",
  "/assets/generated/mystery-box-registered-material-v848.png",
  "/assets/generated/sophia-smg-reload-front-v847.png",
  "/assets/generated/sophia-smg-reload-back-v847.png",
  "/assets/generated/sophia-smg-reload-left-v847.png",
  "/assets/generated/sophia-smg-reload-right-v847.png",
  "/assets/generated/quantum-electric-material-prepared-v846.png",
  "/assets/generated/quantum-electric-conduction-v846.png",
  "/assets/generated/philia-smg-reload-front-v845.png",
  "/assets/generated/philia-smg-reload-back-v845.png",
  "/assets/generated/philia-smg-reload-left-v845.png",
  "/assets/generated/philia-smg-reload-right-v845.png",
  "/assets/generated/enhance-source-propagation-v844.png",
  "/assets/generated/enhance-hold-material-prepared-v844.png",
  "/assets/generated/sophia-handgun-reload-front-v843.png",
  "/assets/generated/sophia-handgun-reload-back-v843.png",
  "/assets/generated/sophia-handgun-reload-left-v843.png",
  "/assets/generated/sophia-handgun-reload-right-v843.png",
  "/assets/generated/philia-handgun-reload-front-v842.png",
  "/assets/generated/philia-handgun-reload-back-v842.png",
  "/assets/generated/philia-handgun-reload-left-v842.png",
  "/assets/generated/philia-handgun-reload-right-v842.png",
  "/assets/generated/accelerate-time-membrane-v841.png",
  "/assets/generated/accelerate-time-caustics-v841.png",
  "/assets/generated/decelerate-time-membrane-v841.png",
  "/assets/generated/decelerate-time-caustics-v841.png",
  "/assets/generated/credit-initial-metal-reflection-lossless-v840.png",
  "/assets/generated/world-kill-filament-transport-v839.png",
  "/assets/generated/timekeeper-local-caustics-v838.png",
  "/assets/generated/human-kill-cutin-white-hood-five-phase-v837.png",
  "/assets/generated/human-kill-cutin-blue-dress-five-phase-v837.png",
  "/assets/generated/gravity-storm-material-packed-v836.png",
  "/assets/generated/gravity-safeeye-pressure-packed-v836.png",
  "/assets/generated/gravity-safeeye-residue-packed-v836.png",
  "/assets/generated/heart-transfer-pressure-v835.png",
  "/assets/generated/bot-kill-cutin-five-phase-v832.png",
  "/assets/generated/poison-marker-membrane-v833.png",
  "/assets/generated/poison-material-transport-v832.png",
  "/assets/generated/benefit-credit-gold-coin-v831.png",
  "/assets/generated/benefit-credit-gold-coin-sheen-atlas-v831.png",
  "/assets/generated/water-material-transport-v831.png",
  "/assets/generated/fire-material-transport-v830.png",
  "/assets/generated/aroma-scent-transport-atlas-v829.png",
  "/assets/generated/barrier-closed-shell-v827.png",
  "/assets/generated/philia-front-fire-v824.png",
  "/assets/generated/philia-left-fire-v824.png",
  "/assets/generated/philia-right-fire-v824.png",
  "/assets/generated/philia-back-fire-v824.png",
  "/assets/generated/sophia-front-fire-v824.png",
  "/assets/generated/sophia-left-fire-v824.png",
  "/assets/generated/sophia-right-fire-v824.png",
  "/assets/generated/sophia-back-fire-v824.png",
  "/assets/generated/renki-normal-material-v824.png",
  "/assets/generated/renki-tenfold-material-v824.png",
  "/assets/generated/philia-front-dodge-v823.png",
  "/assets/generated/philia-left-dodge-v823.png",
  "/assets/generated/philia-right-dodge-v823.png",
  "/assets/generated/philia-back-dodge-v823.png",
  "/assets/generated/sophia-front-dodge-v823.png",
  "/assets/generated/sophia-left-dodge-v823.png",
  "/assets/generated/sophia-right-dodge-v823.png",
  "/assets/generated/sophia-back-dodge-v823.png",
  "/assets/generated/philia-front-heal-v822.png",
  "/assets/generated/philia-left-heal-v822.png",
  "/assets/generated/philia-right-heal-v822.png",
  "/assets/generated/philia-back-heal-v822.png",
  "/assets/generated/sophia-front-heal-v822.png",
  "/assets/generated/sophia-left-heal-v822.png",
  "/assets/generated/sophia-right-heal-v822.png",
  "/assets/generated/sophia-back-heal-v822.png",
  "/assets/generated/sophia-front-throw-v821.png",
  "/assets/generated/sophia-left-throw-v821.png",
  "/assets/generated/sophia-right-throw-v821.png",
  "/assets/generated/sophia-back-throw-v821.png",
  "/assets/generated/philia-front-throw-v820.png",
  "/assets/generated/philia-left-throw-v820.png",
  "/assets/generated/philia-right-throw-v820.png",
  "/assets/generated/philia-back-throw-v820.png",
  "/assets/generated/benefit-acceleration-stream-v819.png",
  "/assets/generated/benefit-luck-boost-caustic-v819.png",
  "/assets/generated/benefit-status-recovery-cleansing-v819.png",
  "/assets/generated/benefit-cooldown-reduction-release-v819.png",
  "/assets/generated/benefit-credits-transfer-v819.png",
  "/assets/generated/benefit-mana-condensation-v818.png",
  "/assets/generated/benefit-overheal-overflow-v818.png",
  "/assets/generated/sophia-front-ninjutsu-focus-v814.png",
  "/assets/generated/sophia-left-ninjutsu-focus-v814.png",
  "/assets/generated/sophia-right-ninjutsu-focus-v814.png",
  "/assets/generated/sophia-back-ninjutsu-focus-v814.png",
  "/assets/generated/philia-front-ninjutsu-focus-v813.png",
  "/assets/generated/philia-left-ninjutsu-focus-v813.png",
  "/assets/generated/philia-right-ninjutsu-focus-v813.png",
  "/assets/generated/philia-back-ninjutsu-focus-v813.png",
  "/assets/generated/sophia-front-antidote-v810.png",
  "/assets/generated/sophia-left-antidote-v810.png",
  "/assets/generated/sophia-right-antidote-v810.png",
  "/assets/generated/sophia-back-antidote-v810.png",
  "/assets/generated/philia-left-antidote-v809.png",
  "/assets/generated/philia-right-antidote-v809.png",
  "/assets/generated/philia-back-antidote-v809.png",
  "/assets/generated/task-download-digital-v808.png",
  "/assets/generated/task-upload-digital-v808.png",
  "/assets/generated/philia-left-dash-v807.png",
  "/assets/generated/philia-right-dash-v807.png",
  "/assets/generated/sophia-back-water-v803.png",
  "/assets/generated/bot-kill-cutin-frame-0-prepared-v802.png",
  "/assets/generated/bot-kill-cutin-frame-1-prepared-v802.png",
  "/assets/generated/bot-kill-cutin-frame-2-prepared-v802.png",
  "/assets/generated/bot-kill-cutin-frame-3-prepared-v802.png",
  "/assets/generated/sophia-left-water-v800.png",
  "/assets/generated/white-hood-kill-cutin-prepared-v801.png",
  "/assets/generated/blue-dress-kill-cutin-prepared-v801.png",
  "/assets/generated/world-kill-residual-v800.png",
  "/assets/generated/sophia-right-water-v799.png",
  "/assets/generated/philia-back-water-v798.png",
  "/assets/generated/philia-left-water-v796.png",
  "/assets/generated/male-back-dash-v795.png",
  "/assets/generated/male-back-slow-v794.png",
  "/assets/generated/male-back-walk-v793.png",
  "/assets/generated/male-right-dash-v792.png",
  "/assets/generated/male-right-slow-v791.png",
  "/assets/generated/male-right-walk-v790.png",
  "/assets/generated/male-left-dash-v789.png",
  "/assets/generated/male-left-slow-v788.png",
  "/assets/generated/philia-left-dash-v787.png",
  "/assets/generated/sophia-front-dash-v786.png",
  "/assets/generated/male-left-walk-v785.png",
  "/assets/generated/male-front-slow-v784.png",
  "/assets/generated/male-front-dash-v784.png",
  "/assets/generated/male-front-walk-v783.png",
  "/assets/generated/philia-back-dash-v782.png",
  "/assets/generated/philia-right-dash-v781.png",
  "/assets/generated/philia-right-water-v780.png",
  "/assets/generated/philia-back-slow-v777.png",
  "/assets/generated/philia-front-seawater-v777.png",
  "/assets/generated/philia-right-slow-v776.png",
  "/assets/generated/philia-left-slow-v775.png",
  "/assets/generated/sophia-back-dash-v771.png",
  "/assets/generated/sophia-right-dash-v770.png",
  "/assets/generated/sophia-left-dash-v769.png",
  "/assets/generated/sophia-drink-four-v768.png",
  "/assets/generated/sophia-back-slow-v767.png",
  "/assets/generated/sophia-right-slow-v766.png",
  "/assets/generated/sophia-left-slow-v765.png",
  "/assets/generated/philia-front-antidote-v763.png",
  "/assets/generated/sophia-front-slow-v762.png",
  "/assets/generated/philia-front-slow-v761.png",
  "/assets/generated/philia-front-dash-v761.png",
  "/assets/generated/philia-back-nine-v760.png",
  "/assets/generated/philia-right-nine-v759.png",
  "/",
  "/index.html",
  "/styles.css",
  "/economy-catalog-v468.js",
  "/app.js",
  "/dva-full-canvas-ui.js",
  "/webgpu-acquisition.js",
  "/webgpu-field-static.js",
  "/webgpu-frame-core.js",
  "/webgpu-primitives.js",
  "/webgpu-compositing.js",
  "/webgpu-gravity-zones.js",
  "/webgpu-hazard-fields.js",
  "/webgpu-renderer.js",
  "/webgpu-viewport.js",
  "/webgpu-text.js",
  "/webgpu-main-text-resources.js",
  "/webgpu-expanded-map.js",
  "/webgpu-expanded-runtime.js",
  "/webgpu-field-pass.js",
  "/webgpu-room-overlay.js",
  "/webgpu-medical-environment-e.js",
  "/webgpu-medical-object-e.js",
  "/webgpu-medical-cabinet-e.js",
  "/webgpu-medical-footbath-use-e.js",
  "/webgpu-medical-upload-console-e.js",
  "/webgpu-medical-fixture-e.js",
  "/webgpu-reactor-room-objects-e.js",
  "/webgpu-power-room-objects-e.js",
  "/webgpu-effect-shapes.js",
  "/webgpu-stations.js",
  "/webgpu-map-object-labels.js",
  "/webgpu-mystery-boxes.js",
  "/webgpu-mystery-box-reveal-e.js",
  "/webgpu-alchemy-objects.js",
  "/webgpu-ground-items.js",
  "/webgpu-facility-effects.js",
  "/webgpu-bodies.js",
  "/webgpu-world-sound-effects.js",
  "/webgpu-throw-preview.js",
  "/webgpu-preparation-summons.js",
  "/webgpu-player-nameplates.js",
  "/webgpu-player-sprite.js",
  "/webgpu-head-markers.js",
  "/webgpu-head-marker-materials.js",
  "/webgpu-gunner-aim.js",
  "/webgpu-kill-camera-markers.js",
  "/webgpu-hit-effects.js",
  "/webgpu-gravity-impacts.js",
  "/webgpu-grenade-impact.js",
  "/webgpu-body-benefit-pass.js",
  "/webgpu-stamina-benefit-e.js",
  "/webgpu-stamina-benefit-sfx.js",
  "/webgpu-mana-benefit-e.js",
  "/webgpu-mana-benefit-sfx.js",
  "/webgpu-game-input-surface.js",
  "/webgpu-body-benefit-extra.js",
  "/webgpu-status-tempo-e.js",
  "/webgpu-barrier-e.js",
  "/webgpu-bust-e.js",
  "/webgpu-dodge-e.js",
  "/webgpu-renki-e.js",
  "/webgpu-idea-e.js",
  "/webgpu-alchemy-e.js",
  "/webgpu-hacker-root-e.js",
  "/webgpu-hacker-status-recovery-e.js",
  "/webgpu-flora-e.js",
  "/webgpu-heal-astra-prototype.js",
  "/webgpu-heal-astra-sfx.js",
  "/webgpu-sunbeam-e.js",
  "/webgpu-sunbeam-sol-sfx.js",
  "/webgpu-sunbeam-astra-clean-v3.js",
  "/webgpu-sunbeam-astra-v3-game.js",
  "/webgpu-fighter-energy-e.js",
  "/webgpu-sunbeam-live-overlay.js",
  "/webgpu-sunbeam-e-sfx.js",
  "/webgpu-sunbeam-cue-adapter.js",
  "/webgpu-gravity-field-e.js",
  "/webgpu-rigid-item-impact-e.js",
  "/webgpu-bottle-shards-e.js",
  "/webgpu-archive-cabinet-e.js",
  "/webgpu-cable-spool-e.js",
  "/webgpu-fire-activation.js",
  "/webgpu-attack-targets.js",
  "/webgpu-task-indicators.js",
  "/webgpu-hud.js",
  "/webgpu-minimap.js",
  "/webgpu-mode-banner.js",
  "/webgpu-kill-residual-bloom.js",
  "/webgpu-kill-animation.js",
  "/webgpu-sensory-blackout.js",
  "/webgpu-marker-explanation.js",
  "/webgpu-main-scene.js",
  "/webgpu-main-pass-registry.js",
  "/webgpu-corridor-a01-e.js",
  "/webgpu-corridor-object-use-e.js",
  "/webgpu-room-object-use-e.js",
  "/webgpu-hover-sprint-e.js",
  "/webgpu-main-runtime.js",
  "/webgpu-main-frame-scheduler.js",
  "/webgpu-emp-effect.js",
  "/webgpu-special-ammo-effect.js",
  "/webgpu-common-action-body-e.js",
  "/webgpu-e-event-sfx.js",
  "/webgpu-combat-e-sfx.js",
  "/webgpu-defense-movement-e-sfx.js",
  "/webgpu-e-cue-player.js",
  "/object-space-collision.js",
  "/grenade-impact-sfx.js",
  "/game-runtime.js",
  "/game-engine.js",
  "/offline-runtime.js",
  "/offline-server-worker.js",
  "/offline-server-worker-fire-e-causal-v920-box-grenades-r1.js",
  "/offline-server-main.js",
  "/offline-server-main-fire-e-causal-v920-box-grenades-r1.js",
  "/config.js",
  "/manifest.webmanifest",
  "/icon.png",
  "/assets/title-hero-v466.png",
  "/assets/site-thumbnail-v497.png",
  "/assets/generated/tactics-novel-briefing-room-v466.png",
  "/assets/generated/tactics-novel-digest-poster-v654.png",
  "/assets/generated/mystery-box-open-v655.png",
  "/assets/generated/tactics-manga-sparkle-v466.png",
  "/assets/generated/tactics-manga-idea-v466.png",
  "/assets/generated/tactics-manga-cheer-v466.png",
  "/assets/generated/tactics-manga-note-v466.png",
  "/assets/generated/throw-landing-preview-v384.png",
  "/assets/generated/clairvoyance-throw-ate-v412.png",
  "/assets/generated/gunner-weapon-icons-v422.png",
  "/assets/generated/gunner-weapon-icons-v422.webp",
  "/assets/generated/gunner-special-ammo-weak-v455.png",
  "/assets/generated/gunner-special-ammo-penetrate-v455.png",
  "/assets/generated/gunner-special-ammo-shock-v455.png",
  "/assets/generated/ui-panel-surface.webp",
  "/assets/generated/ui-control-surface.webp",
  "/assets/generated/ui-lobby-signal-surface.webp",
  "/assets/generated/ui-ability-command-surface.webp",
  "/assets/generated/ui-status-effect-surface.webp",
  "/assets/generated/ui-context-alert-surface.webp",
  "/assets/generated/operator-fighter-ate-v391.png",
  "/assets/generated/operator-gravity-ate-v391.png",
  "/assets/generated/operator-flora-ate-v391.png",
  "/assets/generated/operator-quantum-control-ate-v391.png",
  "/assets/generated/operator-gunner-ate-v391.png",
  "/assets/generated/operator-hacker-ate-v391.png",
  "/assets/generated/operator-assassin-ate-v510.png",
  "/assets/generated/natural-recovery-ate-v510.png",
  "/assets/generated/gbo-overdrive-ate-v513.png",
  "/assets/generated/shop-activation-ate-v581.png",
  "/assets/generated/status-preparation-barrier-ate-v392.png",
  "/assets/generated/fighter-energy-charge-ate-v404.png",
  "/assets/generated/item-orichalcum-sword-v453.png",
  "/assets/generated/instant-iai-abstract-v451.png",
  "/assets/generated/item-iai-v449.png",
  "/assets/generated/fighter-energy-release-ate-v404.png",
  "/assets/generated/fighter-energy-impact-ate-v404.png",
  "/assets/generated/fighter-shockwave-ate-v393.png",
  "/assets/generated/white-hood-kill-cutin-v404.png",
  "/assets/generated/luminous-meeting-effect-v311.png",
  "/assets/generated/fighter-slash-effect.webp",
  "/assets/generated/effect-transfer-out.webp",
  "/assets/generated/effect-transfer-in.webp",
  "/assets/generated/effect-bottle-shards.webp",
  "/assets/generated/field-aurelia-corridor-objects-v318.webp",
  "/assets/generated/station-a04-r1-world-rectangle-9f06852dab67.webp",
  "/station-optional-map-patch-r1.mjs",
  "/assets/generated/station-a12-r2-world-rectangle-7d5d66b20853.webp",
  "/assets/generated/station-a16-r2-world-rectangle-30f9dbcff77f.webp",
  "/station-optional-map-patch-r2.mjs",
  "/assets/generated/station-a08-r3-world-rectangle-f75adfe562df.webp",
  "/assets/generated/station-archive-r4-world-rectangle-4a2899b3e5f5.webp",
  "/station-optional-map-patch-r3.mjs",
  "/station-optional-map-patch-r4.mjs",
  "/assets/generated/station-storage-inlay-r2-world-rectangle-b8564e252fc4.webp",
  "/assets/generated/station-fabrication-weave-world-rectangle-0c19b4688de4.webp",
  "/assets/generated/station-power-oak-tight-world-rectangle-e4f9f6275d3c.webp",
  "/assets/generated/station-greenhouse-fossil-leaf-world-rectangle-4020d7d553c1.webp",
  "/assets/generated/station-atrium-woven-stone-world-rectangle-2a97165c47c6.webp",
  "/assets/generated/station-observatory-brass-world-rectangle-820ac9fac34d.webp",
  "/assets/generated/station-cafeteria-cork-world-rectangle-191190b0e906.webp",
  "/assets/generated/station-security-cork-world-rectangle-c343330aab34.webp",
  "/assets/generated/station-comms-fiber-world-rectangle-894608b22838.webp",
  "/assets/generated/station-reactor-silver-oak-world-rectangle-b34c8a43678a.webp",
  "/assets/generated/station-a07-oak-world-rectangle-68402c47fd0b.webp",
  "/assets/generated/station-a11-ash-world-rectangle-0231868810a9.webp",
  "/assets/generated/station-a17-oak-north-world-rectangle-53f8c5cb0b32.webp",
  "/assets/generated/station-a17-oak-south-world-rectangle-873d8668bc2e.webp",
  "/assets/generated/station-a02-r3-world-rectangle-bab13d142445.webp",
  "/assets/generated/station-a01-r2-world-rectangle-00344ad0b457.webp",
  "/assets/generated/effect-footbath-hidden-spring-godray-v359.png",
  "/assets/generated/object-effect-stamina-v327.png",
  "/assets/generated/object-effect-credits-v438.png",
  "/assets/generated/skin-blue-dress-walk-front-v483.png",
  "/assets/generated/skin-blue-dress-walk-left-v483.png",
  "/assets/generated/skin-blue-dress-walk-right-v483.png",
  "/assets/generated/skin-blue-dress-walk-back-v483.png",
  "/assets/generated/skin-white-hood-walk-front-v483.png",
  "/assets/generated/skin-white-hood-walk-left-v483.png",
  "/assets/generated/skin-white-hood-walk-right-v483.png",
  "/assets/generated/skin-white-hood-walk-back-v483.png",
  "/assets/generated/object-effect-mana-v327.png",
  "/assets/generated/object-effect-cooldown-reduction-v327.png",
  "/assets/generated/object-effect-status-recovery-v327.png",
  "/assets/generated/object-effect-acceleration-v327.png",
  "/assets/generated/object-effect-luck-boost-v327.png",
  "/assets/generated/object-effect-overheal-v327.png",
  "/assets/generated/object-effect-relaxation-v327.png",
  "/assets/generated/object-effect-herbal-recovery-v327.png",
  "/assets/generated/object-effect-healthy-meal-v327.png",
  "/assets/generated/object-effect-mineral-water-v327.png",
  "/assets/generated/object-effect-heal-v327.png",
  "/assets/generated/object-effect-full-recovery-v327.png",
  "/assets/generated/object-effect-decoy-v327.png",
  "/assets/generated/gravity-storm-safe-eye-v320.png",
  "/assets/generated/status-marker-acceleration-v376.png",
  "/assets/generated/status-levitation-v375.png",
  "/assets/generated/philia-left-nine-v756.png",
  "/assets/generated/sophia-back-five-v755.png",
  "/assets/generated/sophia-left-five-v754.png",
  "/assets/generated/sophia-right-five-v754.png",
  "/assets/generated/sophia-front-five-v753.png",
  "/assets/generated/philia-front-nine-v752.png",
  "/assets/generated/philia-drink-four-v752.png",
  "/assets/generated/enhance-hold-marker-v737.png",
  "/assets/generated/renki-coalescence-v736.png",
  "/assets/generated/renki-tenfold-release-v736.png",
  "/assets/generated/status-hp-reduction-v375.png",
  "/assets/generated/status-mana-gpu-ate-v402.png",
  "/assets/generated/hacker-root-matrix-v497.png",
  "/assets/generated/gravity-time-keeper-v497.png",
  "/assets/generated/fire-jutsu-field.webp",
  "/assets/generated/substitution-field.webp",
  "/assets/generated/limit-break-field-v307.png",
  "/assets/generated/limit-break-release-v309.png",
  "/assets/generated/flora-self-heal-v336.png",
  "/assets/generated/flora-invisible-ate-v527.png",
  "/assets/generated/action-vibe-coding-v311.png",
  "/assets/generated/item-hsg-v486.png",
  "/assets/generated/gunner-rpg-v311.png",
  "/assets/generated/gunner-missile-v311.png",
  "/assets/generated/gunner-rpg.webp",
  "/assets/generated/gunner-missile.webp",
  "/assets/generated/effect-quantum-nuclear-v311.png",
  "/assets/generated/quantum-nuclear-fusion-ate-v522.png",
  "/assets/generated/quantum-electric-discharge-v554.png",
  "/assets/generated/emp-resonance-v398.png",
  "/assets/generated/emp-cancel-v311.png",

  "/assets/generated/heart-transfer-fist-glow-ate-v468.png",
  "/assets/generated/action-effect-task-v311.png",
  "/assets/generated/action-effect-stand-v311.png",
  "/assets/generated/action-effect-dodge-v311.png",
  "/assets/generated/action-effect-rest-v311.png",
  "/assets/generated/action-effect-teleport-v311.png",
  "/assets/generated/action-effect-warp-v311.png",
  "/assets/generated/action-effect-drone-v311.png",
  "/assets/generated/action-effect-aim-v311.png",
  "/assets/generated/action-effect-sabotage-v311.png",
  "/assets/generated/action-effect-vent-v311.png",
  "/assets/generated/action-effect-vending-v311.png",
  "/assets/generated/philosophy-effect-renki-v311.png",
  "/assets/generated/philosophy-effect-desire-v311.png",
  "/assets/generated/philosophy-effect-grit-v311.png",
  "/assets/generated/philosophy-effect-reason-v311.png",
  "/assets/generated/philosophy-effect-stand-v311.png",
  "/assets/generated/philosophy-effect-push-v311.png",
  "/assets/generated/philosophy-effect-truth-v311.png",
  "/assets/generated/philosophy-effect-beauty-v311.png",
  "/assets/generated/philosophy-effect-good-v311.png",
  "/assets/generated/philosophy-effect-ascension-v311.png",
  "/assets/generated/philosophy-effect-mystery-v311.png",
  "/assets/generated/philosophy-effect-emp-v311.png",
  "/assets/generated/alchemy-effect-renki-v311.png",
  "/assets/generated/alchemy-effect-desire-v311.png",
  "/assets/generated/alchemy-effect-rational-free-v311.png",
  "/assets/generated/alchemy-effect-generate-v311.png",
  "/assets/generated/alchemy-effect-credits-v311.png",
  "/assets/generated/alchemy-effect-stamina-v311.png",
  "/assets/generated/alchemy-effect-heal-v311.png",
  "/assets/generated/alchemy-effect-fire-v311.png",
  "/assets/generated/alchemy-effect-substitution-v311.png",
  "/assets/generated/item-teleport-map-scroll-v495.png",
  "/assets/generated/teleport-map-scroll-acquisition-ate-v495.png",
  "/assets/generated/alchemy-effect-grit-v311.png",
  "/assets/generated/alchemy-effect-reason-v311.png",
  "/assets/generated/gunner-break-handgun-v311.png",
  "/assets/generated/gunner-break-smg-v311.png",
  "/assets/generated/gunner-break-assault-v311.png",
  "/assets/generated/gunner-break-sniper-v311.png",
  "/assets/generated/gunner-break-taser-v311.png",
  "/assets/generated/gunner-fire-handgun-v311.png",
  "/assets/generated/gunner-fire-smg-v311.png",
  "/assets/generated/gunner-fire-assault-v311.png",
  "/assets/generated/gunner-fire-sniper-v311.png",
  "/assets/generated/gunner-fire-taser-v311.png",
  "/assets/generated/drone-altitude-low-v311.png",
  "/assets/generated/drone-altitude-middle-v311.png",
  "/assets/generated/drone-altitude-high-v311.png",
  "/assets/generated/physical-motion-blue-dress-attack-v483.png",
  "/assets/generated/physical-motion-blue-dress-cast-v483.png",
  "/assets/generated/physical-motion-blue-dress-evade-v483.png",
  "/assets/generated/physical-motion-blue-dress-focus-v483.png",
  "/assets/generated/physical-motion-blue-dress-focus-v483-webgpu-alpha-v1.png",
  "/assets/generated/physical-motion-blue-dress-heal-v483.png",
  "/assets/generated/physical-motion-blue-dress-heart-transfer-v483.png",
  "/assets/generated/physical-motion-blue-dress-interact-v483.png",
  "/assets/generated/physical-motion-blue-dress-power-v483.png",
  "/assets/generated/physical-motion-blue-dress-reload-v483.png",
  "/assets/generated/physical-motion-blue-dress-rest-v483.png",
  "/assets/generated/physical-motion-blue-dress-shoot-v483.png",
  "/assets/generated/physical-motion-blue-dress-slash-v483.png",
  "/assets/generated/physical-motion-blue-dress-throw-v483.png",
  "/assets/generated/physical-motion-white-hood-attack-v483.png",
  "/assets/generated/physical-motion-white-hood-cast-v483.png",
  "/assets/generated/physical-motion-white-hood-evade-v483.png",
  "/assets/generated/physical-motion-white-hood-focus-v483.png",
  "/assets/generated/physical-motion-white-hood-focus-v483-webgpu-alpha-v1.png",
  "/assets/generated/physical-motion-white-hood-heal-v483.png",
  "/assets/generated/physical-motion-white-hood-heart-transfer-v483.png",
  "/assets/generated/physical-motion-white-hood-interact-v483.png",
  "/assets/generated/physical-motion-white-hood-power-v483.png",
  "/assets/generated/physical-motion-white-hood-reload-v483.png",
  "/assets/generated/physical-motion-white-hood-rest-v483.png",
  "/assets/generated/physical-motion-white-hood-shoot-v483.png",
  "/assets/generated/physical-motion-white-hood-slash-v483.png",
  "/assets/generated/physical-motion-white-hood-throw-v483.png",
  "/assets/generated/physical-motion-male-bot-attack-v465.png",
  "/assets/generated/physical-motion-male-bot-cast-v465.png",
  "/assets/generated/physical-motion-male-bot-evade-v465.png",
  "/assets/generated/physical-motion-male-bot-focus-v465.png",
  "/assets/generated/physical-motion-male-bot-focus-v465-webgpu-alpha-v1.png",
  "/assets/generated/physical-motion-male-bot-heal-v465.png",
  "/assets/generated/physical-motion-male-bot-interact-v465.png",
  "/assets/generated/physical-motion-male-bot-power-v465.png",
  "/assets/generated/physical-motion-male-bot-heart-transfer-v468.png",
  "/assets/generated/physical-motion-male-bot-reload-v465.png",
  "/assets/generated/physical-motion-male-bot-rest-v465.png",
  "/assets/generated/physical-motion-male-bot-shoot-v465.png",
  "/assets/generated/physical-motion-male-bot-slash-v465.png",
  "/assets/generated/physical-motion-male-bot-throw-v465.png",
  "/assets/generated/physical-motion-male-bot-throw-v465-webgpu-alpha-v1.png",
  "/assets/generated/weapon-motion-white-hood-handgun-fire-v483.png",
  "/assets/generated/weapon-motion-white-hood-handgun-switch-v483.png",
  "/assets/generated/weapon-motion-white-hood-handgun-reload-v483.png",
  "/assets/generated/weapon-motion-white-hood-smg-fire-v483.png",
  "/assets/generated/weapon-motion-white-hood-smg-switch-v483.png",
  "/assets/generated/weapon-motion-white-hood-smg-reload-v483.png",
  "/assets/generated/weapon-motion-white-hood-assault-fire-v483.png",
  "/assets/generated/weapon-motion-white-hood-assault-switch-v483.png",
  "/assets/generated/weapon-motion-white-hood-assault-reload-v483.png",
  "/assets/generated/weapon-motion-white-hood-sniper-fire-v483.png",
  "/assets/generated/weapon-motion-white-hood-sniper-switch-v483.png",
  "/assets/generated/weapon-motion-white-hood-sniper-reload-v483.png",
  "/assets/generated/weapon-motion-white-hood-taser-fire-v483.png",
  "/assets/generated/weapon-motion-white-hood-taser-switch-v483.png",
  "/assets/generated/weapon-motion-white-hood-taser-reload-v483.png",
  "/assets/generated/weapon-motion-blue-dress-handgun-fire-v483.png",
  "/assets/generated/weapon-motion-blue-dress-handgun-switch-v483.png",
  "/assets/generated/weapon-motion-blue-dress-handgun-reload-v483.png",
  "/assets/generated/weapon-motion-blue-dress-smg-fire-v483.png",
  "/assets/generated/weapon-motion-blue-dress-smg-switch-v483.png",
  "/assets/generated/weapon-motion-blue-dress-smg-reload-v483.png",
  "/assets/generated/weapon-motion-blue-dress-assault-fire-v483.png",
  "/assets/generated/weapon-motion-blue-dress-assault-switch-v483.png",
  "/assets/generated/weapon-motion-blue-dress-assault-reload-v483.png",
  "/assets/generated/weapon-motion-blue-dress-sniper-fire-v483.png",
  "/assets/generated/weapon-motion-blue-dress-sniper-switch-v483.png",
  "/assets/generated/weapon-motion-blue-dress-sniper-reload-v483.png",
  "/assets/generated/weapon-motion-blue-dress-taser-fire-v483.png",
  "/assets/generated/weapon-motion-blue-dress-taser-switch-v483.png",
  "/assets/generated/weapon-motion-blue-dress-taser-reload-v483.png",
  "/assets/generated/weapon-motion-male-bot-handgun-v313.webp",
  "/assets/generated/weapon-motion-male-bot-smg-v313.webp",
  "/assets/generated/weapon-motion-male-bot-assault-v313.webp",
  "/assets/generated/weapon-motion-male-bot-sniper-v313.webp",
  "/assets/generated/weapon-motion-male-bot-taser-v313.webp",
  "/assets/generated/item-gold-ingot-v436.png",
  "/assets/generated/effect-gold-transmutation-v436.png",
  "/assets/generated/fighter-push-double-milestone-v435.png",
  "/assets/generated/fighter-destruction-slash-milestone-v435.png",
  "/assets/generated/item-mercury.webp",
  "/assets/generated/item-lead.webp",
  "/assets/generated/item-uranium.webp",
  "/assets/generated/item-plutonium.webp",
  "/assets/generated/item-mineral-water.webp",
  "/assets/generated/item-seawater-v522.png",
  "/assets/generated/item-antidote.webp",
  "/assets/generated/item-heal.webp",
  "/assets/generated/item-stamina-cell.webp",
  "/assets/generated/mana-potion.webp",
  "/assets/generated/credit-crates.png",
  "/assets/generated/item-molotov.webp",
  "/assets/generated/item-ice.webp",
  "/assets/generated/item-heated-water.webp",
  "/assets/generated/push-stand-firm-break-v311.png",
  "/assets/generated/resolve-point.webp",
  "/assets/generated/mystery-box-christmas-v650.png",
  "/assets/generated/alchemy-excalibur.webp",
  "/assets/generated/hack-credits-delete.webp",
  "/assets/generated/hack-credits-duplicate.webp",
  "/assets/generated/hack-items-delete.webp",
  "/assets/generated/hack-items-duplicate.webp",
  "/assets/generated/hack-hp-delete.webp",
  "/assets/generated/hack-hp-duplicate.webp",
  "/assets/generated/hack-mana-delete.webp",
  "/assets/generated/hack-mana-duplicate.webp",
  "/assets/generated/alchemy-railgun-field-effect.webp",
  "/assets/generated/alchemy-particle-cannon-field-effect.webp",
  "/assets/generated/human-transmutation-sd-silhouette-v407.png",
  "/assets/generated/gunner-weapons-atlas.webp",
  "/assets/generated/gunner-taser.webp",
  "/assets/generated/ui-result-surface.webp",
  "/assets/facility-props.webp",
  "/assets/generated/alchemy-particle-cannon.webp",
  "/assets/generated/alchemy-railgun.webp",
  "/assets/generated/attacker-ally-marker.webp",
  "/assets/generated/effect-hazard-poison.webp",
  "/assets/generated/effect-hazard-water.webp",
  "/assets/generated/effect-quantum-cold.webp",
  "/assets/generated/effect-quantum-hot.webp",
  "/assets/generated/exile-clone.webp",
  "/assets/generated/gravity-storm.webp",
  "/assets/generated/fire-ability-v575.png",
  "/assets/generated/skin-blue-dress-back.webp",
  "/assets/generated/skin-blue-dress-front.webp",
  "/assets/generated/skin-blue-dress-kill-cutin.webp",
  "/assets/generated/skin-blue-dress-left.webp",
  "/assets/generated/skin-blue-dress-master-chibi-v3.webp",
  "/assets/generated/skin-blue-dress-right.webp",
  "/assets/generated/status-push.webp",
  "/assets/generated/status-stand-firm.webp",
  "/assets/generated/status-substitution.webp",
  "/assets/generated/tactical-systems-atlas.webp",
  "/assets/generated/ui-action-surface.webp",
  "/assets/generated/ui-battle-hud-surface.webp",
  "/assets/generated/ui-hacker-surface.webp",
  "/assets/generated/ui-lobby-surface.webp",
  "/assets/generated/ui-map-surface.webp",
  "/assets/generated/ui-meeting-surface.webp",
  "/assets/generated/ui-operator-surface.webp",
  "/assets/generated/ui-tablet-surface.webp",
  "/assets/generated/ui-tactics-surface.webp",
  "/assets/generated/ui-vending-surface.webp",
  "/assets/kill-cutin-60.webp",
  "/assets/operators-walk.webp",
  "/assets/operators.webp",
  "/assets/player-master-b.webp",
  "/assets/player-walk-60.webp",
  "/assets/room-props.webp",
  "/assets/tutorials/poster-basics.webp",
  "/assets/tutorials/poster-combat.webp",
  "/assets/tutorials/poster-intel.webp",
  "/assets/tutorials/poster-movement.webp",
  "/assets/sfx/alert.wav",
  "/assets/sfx/dash-step-1.wav",
  "/assets/sfx/dash-step-2.wav",
  "/assets/sfx/death.wav",
  "/assets/sfx/dodge.wav",
  "/assets/sfx/drone.wav",
  "/assets/sfx/emp.wav",
  "/assets/sfx/fighter-counter.wav",
  "/assets/sfx/fire-jutsu.wav",
  "/assets/sfx/footstep-1.wav",
  "/assets/sfx/footstep-2.wav",
  "/assets/sfx/gun-assault.wav",
  "/assets/sfx/gun-handgun.wav",
  "/assets/sfx/gun-smg.wav",
  "/assets/sfx/gun-sniper.wav",
  "/assets/sfx/impact.wav",
  "/assets/sfx/kill.wav",
  "/assets/sfx/lose.wav",
  "/assets/sfx/meeting.wav",
  "/assets/sfx/object.wav",
  "/assets/sfx/ranking.wav",
  "/assets/sfx/round.wav",
  "/assets/sfx/start.wav",
  "/assets/sfx/substitution.wav",
  "/assets/sfx/task.wav",
  "/assets/sfx/teleport.wav",
  "/assets/sfx/ui-click.wav",
  "/assets/sfx/ui-confirm.wav",
  "/assets/sfx/win.wav",
  ...REQUIRED_RENDER_BOOT_ADDITIONS
];

// Installation must make the shell and generated-offline authority usable,
// not download the complete visual/audio catalogue twice. All other listed
// assets remain network-first and are cached once under their release-scoped
// canonical key when gameplay first needs them.
const BOOT_CRITICAL_ASSETS = new Set([
  "/assets/generated/webgpu-text/atlas.json",
  "/assets/generated/webgpu-text/atlas-00.png",
  "/assets/generated/webgpu-text/atlas-01.png",
  "/assets/generated/webgpu-text/atlas-02.png",
  "/assets/generated/webgpu-text/atlas-03.png",
  "/assets/generated/webgpu-text/atlas-04.png",
  "/",
  "/index.html",
  "/styles.css",
  "/economy-catalog-v468.js",
  "/app.js",
  "/dva-full-canvas-ui.js",
  "/webgpu-acquisition.js",
  "/webgpu-field-static.js",
  "/webgpu-frame-core.js",
  "/webgpu-primitives.js",
  "/webgpu-compositing.js",
  "/webgpu-gravity-zones.js",
  "/webgpu-hazard-fields.js",
  "/webgpu-renderer.js",
  "/webgpu-viewport.js",
  "/webgpu-text.js",
  "/webgpu-main-text-resources.js",
  "/webgpu-expanded-map.js",
  "/webgpu-expanded-runtime.js",
  "/webgpu-field-pass.js",
  "/webgpu-room-overlay.js",
  "/webgpu-medical-environment-e.js",
  "/webgpu-medical-object-e.js",
  "/webgpu-medical-cabinet-e.js",
  "/webgpu-medical-footbath-use-e.js",
  "/webgpu-medical-upload-console-e.js",
  "/webgpu-medical-fixture-e.js",
  "/webgpu-reactor-room-objects-e.js",
  "/webgpu-power-room-objects-e.js",
  "/webgpu-effect-shapes.js",
  "/webgpu-stations.js",
  "/webgpu-map-object-labels.js",
  "/webgpu-mystery-boxes.js",
  "/webgpu-mystery-box-reveal-e.js",
  "/webgpu-alchemy-objects.js",
  "/webgpu-ground-items.js",
  "/webgpu-facility-effects.js",
  "/webgpu-bodies.js",
  "/webgpu-world-sound-effects.js",
  "/webgpu-throw-preview.js",
  "/webgpu-preparation-summons.js",
  "/webgpu-player-nameplates.js",
  "/webgpu-player-sprite.js",
  "/webgpu-head-markers.js",
  "/webgpu-head-marker-materials.js",
  "/webgpu-gunner-aim.js",
  "/webgpu-kill-camera-markers.js",
  "/webgpu-hit-effects.js",
  "/webgpu-gravity-impacts.js",
  "/webgpu-grenade-impact.js",
  "/webgpu-body-benefit-pass.js",
  "/webgpu-stamina-benefit-e.js",
  "/webgpu-stamina-benefit-sfx.js",
  "/webgpu-mana-benefit-e.js",
  "/webgpu-mana-benefit-sfx.js",
  "/webgpu-game-input-surface.js",
  "/webgpu-body-benefit-extra.js",
  "/webgpu-status-tempo-e.js",
  "/webgpu-barrier-e.js",
  "/webgpu-bust-e.js",
  "/webgpu-dodge-e.js",
  "/webgpu-renki-e.js",
  "/webgpu-idea-e.js",
  "/webgpu-alchemy-e.js",
  "/webgpu-hacker-root-e.js",
  "/webgpu-hacker-status-recovery-e.js",
  "/webgpu-flora-e.js",
  "/webgpu-heal-astra-prototype.js",
  "/webgpu-heal-astra-sfx.js",
  "/webgpu-sunbeam-e.js",
  "/webgpu-sunbeam-sol-sfx.js",
  "/webgpu-sunbeam-astra-clean-v3.js",
  "/webgpu-sunbeam-astra-v3-game.js",
  "/webgpu-fighter-energy-e.js",
  "/webgpu-sunbeam-live-overlay.js",
  "/webgpu-sunbeam-e-sfx.js",
  "/webgpu-sunbeam-cue-adapter.js",
  "/webgpu-gravity-field-e.js",
  "/webgpu-rigid-item-impact-e.js",
  "/webgpu-bottle-shards-e.js",
  "/webgpu-archive-cabinet-e.js",
  "/webgpu-cable-spool-e.js",
  "/webgpu-fire-activation.js",
  "/webgpu-attack-targets.js",
  "/webgpu-task-indicators.js",
  "/webgpu-hud.js",
  "/webgpu-minimap.js",
  "/webgpu-mode-banner.js",
  "/webgpu-kill-residual-bloom.js",
  "/webgpu-kill-animation.js",
  "/webgpu-sensory-blackout.js",
  "/webgpu-marker-explanation.js",
  "/webgpu-main-scene.js",
  "/webgpu-main-pass-registry.js",
  "/webgpu-corridor-a01-e.js",
  "/webgpu-corridor-object-use-e.js",
  "/webgpu-room-object-use-e.js",
  "/webgpu-hover-sprint-e.js",
  "/webgpu-main-runtime.js",
  "/webgpu-main-frame-scheduler.js",
  "/webgpu-emp-effect.js",
  "/webgpu-special-ammo-effect.js",
  "/webgpu-common-action-body-e.js",
  "/webgpu-e-event-sfx.js",
  "/webgpu-combat-e-sfx.js",
  "/webgpu-defense-movement-e-sfx.js",
  "/webgpu-e-cue-player.js",
  "/object-space-collision.js",
  "/grenade-impact-sfx.js",
  "/game-runtime.js",
  "/game-engine.js",
  "/offline-runtime.js",
  "/config.js",
  "/manifest.webmanifest",
  "/icon.png",
  "/assets/title-hero-v466.png",
  ...REQUIRED_RENDER_BOOT_ADDITIONS,
  "/offline-server-worker-limit-break-auto-ec-r922-common-dodge-idea-r1-wipe-r1-stopforecast-r1.js",
  "/offline-server-main-limit-break-auto-ec-r922-common-dodge-idea-r1-wipe-r1-stopforecast-r1.js",
]);
const PRECACHE_CONCURRENCY = 4;
// Reserve the same three noncritical cache positions after the new boot entries.
const RUNTIME_CACHE_MAX_ENTRIES = 128 + REQUIRED_RENDER_BOOT_ADDITIONS.length;
// Non-blocking runtime reservations; never make optional art install-critical.
// Keep the offline execution sources once fetched, without adding cold
// installation downloads. These keys are immutable per current bundle.
const SOLO_ENGINE_RETENTION = Object.freeze([
  {
    "path": "/offline-server-worker-limit-break-auto-ec-r922-common-dodge-idea-r1-wipe-r1-stopforecast-r1.js",
    "bytes": 1024110,
    "sha256": "f8b5a6cbdc8453600adf21f0c2f0f7535e65710bd3fd62df9ac7fc10e000a1f5",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-worker-limit-break-auto-ec-r922-common-dodge-idea-r1-wipe-r1.js",
    "bytes": 1023840,
    "sha256": "76ba06a5ba71a08c9742eb3ab07d07d61cea598483e72275b2b79f9cff6628d4",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-worker-limit-break-auto-ec-r922-common-dodge-idea-r1.js",
    "bytes": 1023095,
    "sha256": "ba4c63c5e51f1837e82ce2cdfd243efb55782626e0ee67f1217ff354914252f9",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-worker-limit-break-auto-ec-r922-common-dodge-r1.js",
    "bytes": 1021701,
    "sha256": "d91a2ca6ed4fae4a5cd7455ed7f38dc592158dfe75def1ceabbd3759810b920b",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-worker-limit-break-auto-ec-r922.js",
    "bytes": 1021587,
    "sha256": "9402c7bc47057104928753dec895b6ee5b94a059c1dd30e87359ef464c44d452",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-main-limit-break-auto-ec-r922-common-dodge-idea-r1-wipe-r1-stopforecast-r1.js",
    "bytes": 1023927,
    "sha256": "f2edb96dc0137a29c08067e231f077a7f993e821b3e74325e3f49df90366b4cb",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-main-limit-break-auto-ec-r922-common-dodge-idea-r1-wipe-r1.js",
    "bytes": 1023657,
    "sha256": "a228ff07b3cc2bda02db8eafcf6cd98b20b90d3c950d506339eef946f8c0acf0",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-main-limit-break-auto-ec-r922-common-dodge-idea-r1.js",
    "bytes": 1022912,
    "sha256": "1337c1eeb214a3d2626692219274908ae52124768adb2cd4e548bbe24653932f",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-main-limit-break-auto-ec-r922-common-dodge-r1.js",
    "bytes": 1021518,
    "sha256": "3f0c78401d4c3a33d4523d870f3ad44ddd62a57b486cb1277c021526740624ec",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-main-limit-break-auto-ec-r922.js",
    "bytes": 1021404,
    "sha256": "4d5220777679d652ccd908b1c3f4839aae77c4e92573e0fd125019df533b937c",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-worker.js",
    "bytes": 1020849,
    "sha256": "d2dbb12bf045c49c892f1858ca71c3aa465500226ac73ad1426cbdd99015229c",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-worker-fire-e-causal-v920-box-grenades-r1.js",
    "bytes": 1020957,
    "sha256": "721f499bac1a4c734b8fb5b8ea5df0459aaf33d6b6405703dfd289f81d593e79",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-main.js",
    "bytes": 1020666,
    "sha256": "5f28850f9c066f79399b5c9f91d94dac5b52409ecadc8ed1f7cccd2a3a14fbbd",
    "mime": "text/javascript"
  },
  {
    "path": "/offline-server-main-fire-e-causal-v920-box-grenades-r1.js",
    "bytes": 1020774,
    "sha256": "f43fa152d23aa5dc5f70659dee49abd984782b83b07cc9ea9355e1239ed5b8b4",
    "mime": "text/javascript"
  }
]);
const SOLO_ENGINE_RETENTION_BY_PATH = new Map(SOLO_ENGINE_RETENTION.map(entry => [entry.path, entry]));
// Narrow warm-only offline startup dependencies: authored walking/idle
// sheets for the existing identities and the map's two required task images.
// Keep these existing action layers only after a verified warm network fetch.
const WARM_ACTION_ART = Object.freeze([
  {
    "path": "/assets/generated/action-effect-teleport-v311.png",
    "bytes": 824482,
    "sha256": "80396a29690b88ed4286edc523828a291a2e47efb4f5ef66882f0d281926e99f",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/object-effect-stamina-v327.png",
    "bytes": 888316,
    "sha256": "fe1edee70fadc94d16ce67923edcb20542f80507db318b687a54d71b12bd377a",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/heal-body-original-v902.png",
    "bytes": 1009986,
    "sha256": "d5e044dbcec3f410bf0119368419ea234ee1eeb8f96dde7edee1cbd29645d1f6",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/physical-motion-male-bot-cast-v465-historical-alpha.png",
    "bytes": 1222339,
    "sha256": "6aabef6611b98b67dda03642e5ba6cd618599fcd2a855a4387980a12165c44de",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/physical-motion-white-hood-cast-v483-historical-alpha.png",
    "bytes": 1208874,
    "sha256": "0e843cca40dacef36af53f9ddd1e0207a24f490277e86d54a244c96f4e556150",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/physical-motion-blue-dress-cast-v483-historical-alpha.png",
    "bytes": 1330771,
    "sha256": "536b8e2fd0770d361d5cd31d903e9606e4c8f3938d52a38b7372c50c210dfe4c",
    "mime": "image/png"
  }
]);
// Preserve two already cached exact focus sheets, never add them to precache.
const WARM_FOCUS_ART = Object.freeze([
  {
    "path": "/assets/generated/physical-motion-male-bot-focus-v465-webgpu-alpha-v1.png",
    "bytes": 1220306,
    "sha256": "e3c96c1b719d56ca8c210e11f2cef5f359ad9075b2b50f8c3e63eef3c04a85d0",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/physical-motion-white-hood-focus-v483-webgpu-alpha-v1.png",
    "bytes": 935358,
    "sha256": "c9e59418823a1fc963935cdd7de7d7260fc136fe74f89656b97c0025a9c2b07a",
    "mime": "image/png"
  }
]);
const WARM_SCENE_RETENTION = Object.freeze([
  ...WARM_FOCUS_ART,
  ...WARM_ACTION_ART,
  {
    "path": "/assets/generated/male-back-walk-v793.png",
    "bytes": 359428,
    "sha256": "ed1716db3e2db5e3388d949edc2c1536eb059ac8cb63884201a4454ae66bf4d2",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/male-front-walk-v783.png",
    "bytes": 370045,
    "sha256": "e486d28962941d14cf9c126a6ed0ad5c1f044293fe265a8510f28134d086281c",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/male-left-walk-v785.png",
    "bytes": 307700,
    "sha256": "2554aa3992feeb49ed78c5831f456347fb9df1a390e89974aea5ff4afaf0eb48",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/male-right-walk-v790.png",
    "bytes": 327713,
    "sha256": "d707879e5ef7172dc92c4e2b31f24718cfc01ce68552b7f08ba3bc086ec030a6",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/philia-back-nine-v760.png",
    "bytes": 246748,
    "sha256": "4b8eed669de6914972449b093837bacc886e00aa4a5517367d80385e91ea1bd9",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/philia-front-nine-v752.png",
    "bytes": 399216,
    "sha256": "4f1901dfd275bfec01b6f4fd7da66f190e0b2396320de2fb36cc20a5e36490a3",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/philia-left-nine-v756.png",
    "bytes": 292801,
    "sha256": "de5505558694820399c4d1f38a02038d9af0c2f6548f631bb58495d0caf27855",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/philia-right-nine-v759.png",
    "bytes": 299170,
    "sha256": "e04a39a8a4b16d13c9c7bb1b2505725ef36feaeb249cb58f521975f36bc3f61b",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/sophia-back-five-v755.png",
    "bytes": 230633,
    "sha256": "2f99944991a301bce48e811848209c4f8f2fbed86af56afe9571e205be6cf3c4",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/sophia-front-five-v753.png",
    "bytes": 243081,
    "sha256": "cf3df51d88129ad51e175dd894ef2c269626a2d60fec912289789e099d8fcb8f",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/sophia-left-five-v754.png",
    "bytes": 228405,
    "sha256": "1b20923a479285cca385e2f409f76a63c490a56459f7e40d9f53e58bfdfde52a",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/sophia-right-five-v754.png",
    "bytes": 241273,
    "sha256": "27d17d06e71d48be1e5c3d39a3c0eec2606c744dffebc94dfabf6ca126896690",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/task-download-digital-v808.png",
    "bytes": 89579,
    "sha256": "e854cc0124b7c9cb41d747908db3847351cfd95303da09e6c17eedae806609e2",
    "mime": "image/png"
  },
  {
    "path": "/assets/generated/task-upload-digital-v808.png",
    "bytes": 117485,
    "sha256": "aad563b731d3856267a7cc65c0ad2132de8623104a01f85495b42205dc4f6f16",
    "mime": "image/png"
  }
]);
const WARM_SCENE_RETENTION_BY_PATH = new Map(WARM_SCENE_RETENTION.map(entry => [entry.path, entry]));
const RETAINED_STATION_PATHS = new Set([
  ...WARM_SCENE_RETENTION_BY_PATH.keys(),
  ...SOLO_ENGINE_RETENTION_BY_PATH.keys(),
  "/assets/generated/alchemy-effect-rational-free-v311.png",
  "/assets/generated/field-aurelia-corridor-objects-v318.webp",
  "/assets/generated/station-a04-r1-world-rectangle-9f06852dab67.webp",
  "/station-optional-map-patch-r1.mjs",
  "/assets/generated/station-a12-r2-world-rectangle-7d5d66b20853.webp",
  "/assets/generated/station-a16-r2-world-rectangle-30f9dbcff77f.webp",
  "/station-optional-map-patch-r2.mjs",
  "/assets/generated/station-a08-r3-world-rectangle-f75adfe562df.webp",
  "/assets/generated/station-archive-r4-world-rectangle-4a2899b3e5f5.webp",
  "/station-optional-map-patch-r3.mjs",
  "/station-optional-map-patch-r4.mjs",
  "/assets/generated/station-storage-inlay-r2-world-rectangle-b8564e252fc4.webp",
  "/assets/generated/station-fabrication-weave-world-rectangle-0c19b4688de4.webp",
  "/assets/generated/station-power-oak-tight-world-rectangle-e4f9f6275d3c.webp",
  "/assets/generated/station-greenhouse-fossil-leaf-world-rectangle-4020d7d553c1.webp",
  "/assets/generated/station-atrium-woven-stone-world-rectangle-2a97165c47c6.webp",
  "/assets/generated/station-observatory-brass-world-rectangle-820ac9fac34d.webp",
  "/assets/generated/station-cafeteria-cork-world-rectangle-191190b0e906.webp",
  "/assets/generated/station-security-cork-world-rectangle-c343330aab34.webp",
  "/assets/generated/station-comms-fiber-world-rectangle-894608b22838.webp",
  "/assets/generated/station-reactor-silver-oak-world-rectangle-b34c8a43678a.webp",
  "/assets/generated/station-a07-oak-world-rectangle-68402c47fd0b.webp",
  "/assets/generated/station-a11-ash-world-rectangle-0231868810a9.webp",
  "/assets/generated/station-a17-oak-north-world-rectangle-53f8c5cb0b32.webp",
  "/assets/generated/station-a17-oak-south-world-rectangle-873d8668bc2e.webp",
  "/assets/generated/station-a02-r3-world-rectangle-bab13d142445.webp",
  "/assets/generated/station-a01-r2-world-rectangle-00344ad0b457.webp",
]);
let runtimeCacheMutation = Promise.resolve();

function installCacheKey(asset) {
  if (asset === "/" || asset === "/index.html") return asset;
  const versioned = new URL(asset, self.location.origin);
  versioned.searchParams.set("v", RUNTIME_RELEASE);
  return `${versioned.pathname}${versioned.search}`;
}

async function validBarrierBootShader(response) {
  if (response?.status !== 200) return false;
  const reader = response.clone().body?.getReader();
  if (!reader) return false;
  const bytes = new Uint8Array(BARRIER_BOOT_SHADER_SIZE);
  let offset = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (offset + value.byteLength > bytes.byteLength) {
      void reader.cancel().catch(() => {});
      return false;
    }
    bytes.set(value, offset);
    offset += value.byteLength;
  }
  if (offset !== bytes.byteLength) return false;
  const digest = await self.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("") === BARRIER_BOOT_SHADER_SHA256;
}

async function cacheBootCriticalAssets(cache) {
  const assets = [...BOOT_CRITICAL_ASSETS].map(installCacheKey);
  const unavailable = [];
  let cursor = 0;
  const worker = async () => {
    while (cursor < assets.length) {
      const asset = assets[cursor++];
      const pathname = new URL(asset, self.location.origin).pathname;
      const glyphEntry = self.crypto?.subtle ? RETAINED_GLYPH_ENTRIES.get(pathname) : null;
      if (glyphEntry) {
        try {
          const cached = await cache.match(asset);
          const checked = await verifiedSoloEngineResponse(cached, glyphEntry, true);
          if (checked) {
            void checked.body?.cancel().catch(() => {});
            continue;
          }
        } catch {}
      }
      try {
        const response = await fetch(asset, { cache: "reload" });
        if (response.status === 200 && (!asset.startsWith(BARRIER_BOOT_SHADER + "?") || await validBarrierBootShader(response))) {
          if ((asset === "/" || asset === "/index.html") &&
              (!validGameShellCacheResponse(response) || !await stageNavigationShell(response))) {
            void response.body?.cancel().catch(() => {});
            throw new Error("DVA offline boot shell incomplete");
          }
          const engineEntry = glyphEntry || SOLO_ENGINE_RETENTION_BY_PATH.get(pathname);
          if (engineEntry) {
            const checked = await verifiedSoloEngineResponse(response, engineEntry);
            if (!checked) throw new Error("offline boot asset digest mismatch");
            await cache.put(asset, checked);
          } else await cache.put(asset, response);
          continue;
        }
      } catch {
        // A retry of this exact release can reuse its own completed entry.
      }
      try {
        const cached = await cache.match(asset);
        const engineEntry = glyphEntry || SOLO_ENGINE_RETENTION_BY_PATH.get(pathname);
        const isTitle = asset === "/" || asset === "/index.html";
        if (cached?.status === 200 && (!isTitle || (validGameShellCacheResponse(cached) && await stageNavigationShell(cached))) && (!asset.startsWith(BARRIER_BOOT_SHADER + "?") || await validBarrierBootShader(cached)) &&
            (!engineEntry || await verifiedSoloEngineResponse(cached, engineEntry, true))) continue;
      } catch {}
      unavailable.push(asset);
    }
  };
  await Promise.all(Array.from({ length: Math.min(PRECACHE_CONCURRENCY, assets.length) }, worker));
  if (unavailable.length) {
    throw new Error(`DVA offline boot cache incomplete: ${unavailable.length} required asset(s)`);
  }
}

function runtimeCacheKey(request) {
  const url = new URL(typeof request === "string" ? request : request.url, self.location.origin);
  if (url.origin !== self.location.origin) return null;
  if (url.pathname === "/" || url.pathname === "/index.html") return url.pathname;
  return installCacheKey(url.pathname);
}

function isBootCriticalCacheRequest(request) {
  try {
    return BOOT_CRITICAL_ASSETS.has(new URL(request.url, self.location.origin).pathname);
  } catch {
    return false;
  }
}

async function trimRuntimeCache(cache) {
  const keys = await cache.keys();
  const stationKeys = new Set(Array.from(RETAINED_STATION_PATHS, (path) => new URL(installCacheKey(path), self.location.origin).href));
  const reserved = keys.filter((request) => stationKeys.has(request.url)).length;
  let overflow = keys.length - RUNTIME_CACHE_MAX_ENTRIES - reserved;
  if (overflow <= 0) return;
  for (const request of keys) {
    if (overflow <= 0) break;
    if (stationKeys.has(request.url) || isBootCriticalCacheRequest(request)) continue;
    if (await cache.delete(request)) overflow -= 1;
  }
}

function commitRuntimeResponse(request, response) {
  const key = runtimeCacheKey(request);
  if (!key || response.status !== 200) return Promise.resolve();
  const operation = runtimeCacheMutation.catch(() => {}).then(async () => {
    const cache = await caches.open(CACHE_NAME);
    const retainedPath = new URL(key, self.location.origin).pathname;
    const retainedEntry = SOLO_ENGINE_RETENTION_BY_PATH.get(retainedPath) || WARM_SCENE_RETENTION_BY_PATH.get(retainedPath);
    if (retainedEntry) {
      // Keep only complete, exact bytes under the retained cache keys.
      // Existing live network responses still follow their original path.
      const checked = await verifiedSoloEngineResponse(response, retainedEntry);
      if (!checked) return;
      await cache.put(key, checked);
    } else {
      await cache.put(key, response);
    }
    await trimRuntimeCache(cache);
  });
  runtimeCacheMutation = operation;
  return operation;
}

let shellCacheMutation = Promise.resolve();
function commitNavigationShell(response, requestOrder) {
  // The protected canonical shell must not wait on unrelated asset bodies.
  const operation = shellCacheMutation.catch(() => {}).then(async () => {
    const cache = await caches.open(CACHE_NAME);
    if (latestNavigationSuccess >= requestOrder) {
      void response.body?.cancel().catch(() => {});
      return;
    }
    await cache.put("/index.html", response);
    latestNavigationSuccess = requestOrder;
  });
  shellCacheMutation = operation;
  return operation;
}

async function matchRuntimeResponse(request) {
  const key = runtimeCacheKey(request);
  if (!key) return null;
  try {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(key)) || null;
  } catch {
    return null;
  }
}

const GAME_SHELL_CACHE_READ_GRACE_MS = 150;
async function hasRetainedShellBody(response) {
  if (!response?.body || !validGameShellCacheResponse(response)) return false;
  let reader, timer, stopped = false;
  const cancel = () => {
    stopped = true;
    if (reader) void reader.cancel().catch(() => {});
  };
  try {
    reader = response.clone().body.getReader();
    const inspect = (async () => {
      while (!stopped) {
        const { done, value } = await reader.read();
        if (stopped || done) return false;
        if (value?.byteLength) return true;
      }
      return false;
    })().catch(() => false);
    const deadline = new Promise(resolve => {
      timer = setTimeout(() => { resolve(false); cancel(); }, GAME_SHELL_CACHE_READ_GRACE_MS);
    });
    return await Promise.race([inspect, deadline]);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    if (!stopped) cancel();
  }
}
async function matchNavigationShell() {
  try {
    const cache = await caches.open(CACHE_NAME);
    for (const path of ["/index.html", "/"]) {
      const response = await cache.match(path).catch(() => null);
      if (await hasRetainedShellBody(response)) return response;
    }
  } catch {}
  return null;
}

// Only exact, immutable Station resources may pass between these generations.
const WARM_FOCUS_PREDECESSOR = "dva-warm-focus-retention-v1";
const BOUNDED_SHELL_PREDECESSOR = "dva-bounded-shell-navigation-v1";
const WARM_ACTION_PREDECESSOR = "dva-warm-action-retention-v1";
const WARM_SCENE_PREDECESSOR = "dva-warm-scene-retention-v1";
const STATION_CURRENT_PREDECESSOR = "dva-current-solo-boot-v1";
const SOLO_PREVIOUS_FULL_RETAINED = "dva-solo-engine-retention-v1";
const BARRIER_PREVIOUS_FULL_RETAINED = "dva-barrier-shader-offline-v1";
const RATIONAL_PREVIOUS_FULL_RETAINED = "dva-rational-offline-deps-v1";
const STATION_PREVIOUS_FULL_RETAINED = "dva-station-wood-02318688-53f8c5cb-873d8668";
const STATION_RETENTION_PREDECESSORS = [
  ["dva-static-warm-focus-retention-v1", WARM_FOCUS_PREDECESSOR, true],
  ["dva-static-bounded-shell-navigation-v1", BOUNDED_SHELL_PREDECESSOR, true],
  ["dva-static-warm-action-retention-v1", WARM_ACTION_PREDECESSOR, true],
  ["dva-static-warm-scene-retention-v1", WARM_SCENE_PREDECESSOR, true],
  ["dva-static-current-solo-boot-v1", STATION_CURRENT_PREDECESSOR, true],
  ["dva-static-solo-engine-retention-v1", SOLO_PREVIOUS_FULL_RETAINED, true],
  ["dva-static-barrier-shader-offline-v1", BARRIER_PREVIOUS_FULL_RETAINED, true],
  ["dva-static-rational-offline-deps-v1", RATIONAL_PREVIOUS_FULL_RETAINED, true],
  ["dva-static-station-wood-02318688-53f8c5cb-873d8668", STATION_PREVIOUS_FULL_RETAINED, true],
  ["dva-static-station-a07-oak-68402c47fd0b", "dva-station-a07-oak-68402c47fd0b", true],
  ["dva-static-station-reactor-silver-oak-b34c8a43678a", "dva-station-reactor-silver-oak-b34c8a43678a", true],
  ["dva-static-station-comms-fiber-894608b22838", "dva-station-comms-fiber-894608b22838", true],
  ["dva-static-station-security-cork-c343330aab34", "dva-station-security-cork-c343330aab34", true],
  ["dva-static-station-cafeteria-cork-191190b0e906", "dva-station-cafeteria-cork-191190b0e906", true],
  ["dva-static-station-observatory-brass-820ac9fac34d", "dva-station-observatory-brass-820ac9fac34d", true],
  ["dva-static-station-atrium-woven-stone-2a97165c47c6", "dva-station-atrium-woven-stone-2a97165c47c6", true],
  ["dva-static-station-greenhouse-fossil-leaf-4020d7d553c1", "dva-station-greenhouse-fossil-leaf-4020d7d553c1", true],
  ["dva-static-station-power-oak-tight-e4f9f6275d3c", "dva-station-power-oak-tight-e4f9f6275d3c", true],
  ["dva-static-station-fabrication-weave-0c19b4688de4", "dva-station-fabrication-weave-0c19b4688de4", true],
  ["dva-static-station-immutable-retention-r1", "dva-station-immutable-retention-r1", true],
  ["dva-static-station-storage-inlay-r2-b8564e252fc4", "dva-station-storage-inlay-r2-b8564e252fc4"],
  ["dva-static-station-optional-a02-r3-bab13d142445", "dva-station-optional-a02-r3-bab13d142445"],
  ["dva-static-station-corridors-optional-r3-f75adfe562df-4a2899b3e5f5", "dva-station-corridors-optional-r3-f75adfe562df-4a2899b3e5f5"],
];
const STATION_ARCHIVE4_MIGRATION_PATHS = new Set([
  "/assets/generated/field-aurelia-corridor-objects-v318.webp",
  "/assets/generated/station-a04-r1-world-rectangle-9f06852dab67.webp",
  "/assets/generated/station-a12-r2-world-rectangle-7d5d66b20853.webp",
  "/assets/generated/station-a16-r2-world-rectangle-30f9dbcff77f.webp",
  "/assets/generated/station-a08-r3-world-rectangle-f75adfe562df.webp",
  "/assets/generated/station-archive-r4-world-rectangle-4a2899b3e5f5.webp"
]);
const STATION_IMMUTABLE_RETENTION = [
  {
    "path": "/assets/generated/field-aurelia-corridor-objects-v318.webp",
    "bytes": 4082206,
    "sha256": "1d1618121e269801abe037f32ab873eb18394c7b6f4fbcffdb169dec55fec34f",
    "mime": "image/webp"
  },
  {
    "path": "/assets/generated/station-a04-r1-world-rectangle-9f06852dab67.webp",
    "bytes": 65644,
    "sha256": "9f06852dab67fb6b21929978398e5b8730c4f6db079d3cdbddda04fb62f1331c",
    "mime": "image/webp"
  },
  {
    "path": "/assets/generated/station-a08-r3-world-rectangle-f75adfe562df.webp",
    "bytes": 34448,
    "sha256": "f75adfe562df022276b734a0c1f9d2209224d1f207a72b3241100144b21b28df",
    "mime": "image/webp"
  },
  {
    "path": "/assets/generated/station-a12-r2-world-rectangle-7d5d66b20853.webp",
    "bytes": 56848,
    "sha256": "7d5d66b208532cd90faa1380a00ac7249f1c22f23680ed79c65f662783fdd7f4",
    "mime": "image/webp"
  },
  {
    "path": "/assets/generated/station-a16-r2-world-rectangle-30f9dbcff77f.webp",
    "bytes": 28582,
    "sha256": "30f9dbcff77fd81fc537ccf245b2574c065c6ee2bfca6f1adb80bd08615c7b1e",
    "mime": "image/webp"
  },
  {
    "path": "/assets/generated/station-archive-r4-world-rectangle-4a2899b3e5f5.webp",
    "bytes": 701446,
    "sha256": "4a2899b3e5f525a810dfd2db76a58ed0a07b4117164e6074e95b7c57e12a5f4c",
    "mime": "image/webp"
  },
  {
    "path": "/assets/generated/station-a01-r2-world-rectangle-00344ad0b457.webp",
    "bytes": 32442,
    "sha256": "00344ad0b457a84dc7ffd48ad8f75b75c15428da556313301848e0aaa541e3f6",
    "mime": "image/webp"
  },
  {
    "path": "/assets/generated/station-a02-r3-world-rectangle-bab13d142445.webp",
    "bytes": 69466,
    "sha256": "bab13d142445b667e7d580855e9bd3def610ac7a4d2b365f62d7b4a5980393ae",
    "mime": "image/webp"
  },
  {
    "path": "/assets/generated/station-storage-inlay-r2-world-rectangle-b8564e252fc4.webp",
    "bytes": 72626,
    "sha256": "b8564e252fc4cc2b3b5b40b18851077f11fe7623e775f3df82138be171b853de",
    "mime": "image/webp",
    "storageInlay": true
  },
  {
    "path": "/assets/generated/station-fabrication-weave-world-rectangle-0c19b4688de4.webp",
    "bytes": 26974,
    "sha256": "0c19b4688de460caf76cf049f9cbff96353f2e8fa7584d0529efe8cb2c908552",
    "mime": "image/webp",
    "fabricationWeave": true
  },
  {
    "path": "/assets/generated/station-power-oak-tight-world-rectangle-e4f9f6275d3c.webp",
    "bytes": 25040,
    "sha256": "e4f9f6275d3c5477225527b1fec04862be5287bdd7a99c8d731d1b0f6d0ec9d1",
    "mime": "image/webp",
    "powerOak": true
  },
  {
    "path": "/assets/generated/station-greenhouse-fossil-leaf-world-rectangle-4020d7d553c1.webp",
    "bytes": 356616,
    "sha256": "4020d7d553c1df03eb30a8a344e6b9d598c77b1135be09a0169c1c5daae13ae5",
    "mime": "image/webp",
    "greenhouseFossil": true
  },
  {
    "path": "/assets/generated/station-atrium-woven-stone-world-rectangle-2a97165c47c6.webp",
    "bytes": 32712,
    "sha256": "2a97165c47c6a3f63481dd8b01668ef51a25eb09e32ec2ad24bf00f6035a2a59",
    "mime": "image/webp",
    "atriumWoven": true
  },
  {
    "path": "/assets/generated/station-observatory-brass-world-rectangle-820ac9fac34d.webp",
    "bytes": 15006,
    "sha256": "820ac9fac34ddd3776bbb7c0626e177cdcb21e989c1c8deecc90f63ff8ae2de9",
    "mime": "image/webp",
    "observatoryBrass": true
  },
  {
    "path": "/assets/generated/station-cafeteria-cork-world-rectangle-191190b0e906.webp",
    "bytes": 26718,
    "sha256": "191190b0e906bb2a07bcda0acef44d92c14cebbc74c1839a5bc84214ff7ce0cd",
    "mime": "image/webp",
    "cafeteriaCork": true
  },
  {
    "path": "/assets/generated/station-security-cork-world-rectangle-c343330aab34.webp",
    "bytes": 17976,
    "sha256": "c343330aab34bf0528020cf36f5635989f7f7e508f155c549bae4e7e742d89d2",
    "mime": "image/webp",
    "securityCork": true
  },
  {
    "path": "/assets/generated/station-comms-fiber-world-rectangle-894608b22838.webp",
    "bytes": 17544,
    "sha256": "894608b228388f5bcbe325618a9b289383d8b0ab81afedeb613463612f98411e",
    "mime": "image/webp",
    "commsFiber": true
  },
  {
    "path": "/assets/generated/station-reactor-silver-oak-world-rectangle-b34c8a43678a.webp",
    "bytes": 14410,
    "sha256": "b34c8a43678a1e870936dabcddc11be5dd1ed9ff6dd40e7c7e206fc24577c3bf",
    "mime": "image/webp",
    "reactorSilverOak": true
  },
  {
    "path": "/assets/generated/station-a07-oak-world-rectangle-68402c47fd0b.webp",
    "bytes": 7892,
    "sha256": "68402c47fd0bfcb28c509fe1d0c8ca1d4162741dde371ec210a8d4bf1a9f7bd9",
    "mime": "image/webp",
    "a07Oak": true
  },
  {
    "path": "/station-optional-map-patch-r4.mjs",
    "bytes": 5136,
    "sha256": "7d67ee9a5bdd22ffb3f843a6ebe4ad94865ff146e99fbafadde8723c7a172b86",
    "mime": "text/javascript"
  },
  {"path": "/assets/generated/alchemy-effect-rational-free-v311.png", "bytes": 1003694, "sha256": "1491f5e87cb0baf498012b333f88b164a9d2588e60c354e7c396ea24888bec83", "mime": "image/png"},
  ...SOLO_ENGINE_RETENTION,
  ...WARM_SCENE_RETENTION
];

async function stationRetainedBody(response, entry, signal, allowNormalized = false) {
  if (!response || response.status !== 200 || response.redirected ||
      !response.body || response.headers.has("content-range")) return null;
  if (response.type === "basic" && response.url) {
    const url = new URL(response.url);
    if (url.origin !== self.location.origin || url.pathname !== entry.path ||
        url.username || url.password || url.hash) return null;
  } else if (!(allowNormalized && response.type === "default" && response.url === "" &&
      Array.from(response.headers.keys()).every(key => key === "content-type"))) return null;
  const mime = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (mime !== entry.mime && !(entry.mime === "text/javascript" && mime === "application/javascript"))
    return null;
  const vary = (response.headers.get("vary") || "").trim().toLowerCase();
  if (vary && vary !== "accept-encoding") return null;
  const reader = response.body.getReader();
  const bytes = new Uint8Array(entry.bytes);
  let offset = 0, complete = false;
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read();
      if (signal.aborted) return null;
      if (done) { complete = true; break; }
      if (offset + value.byteLength > entry.bytes) return null;
      bytes.set(value, offset);
      offset += value.byteLength;
    }
    if (!complete || offset !== entry.bytes) return null;
    const digest = await self.crypto.subtle.digest("SHA-256", bytes);
    const hex = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
    return !signal.aborted && hex === entry.sha256 ? bytes : null;
  } finally {
    signal.removeEventListener("abort", cancel);
    if (!complete) cancel();
    try { reader.releaseLock(); } catch {}
  }
}

async function verifiedSoloEngineResponse(response, entry, allowNormalized = false) {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 3000);
  try {
    const bytes = await stationRetainedBody(response, entry, abort.signal, allowNormalized);
    return bytes && new Response(bytes, { headers: { "Content-Type": entry.mime } });
  } finally {
    clearTimeout(timer);
    abort.abort();
  }
}

async function retainStationImmutable(cache, signal) {
  if (!self.crypto?.subtle || signal.aborted) return;
  const oldCaches = [];
  for (const [name, release, allowNormalized] of STATION_RETENTION_PREDECESSORS) {
    if (signal.aborted) return;
    try {
      if (await caches.has(name) && !signal.aborted)
        oldCaches.push({ release, cache: await caches.open(name), allowNormalized });
    } catch {}
  }
  for (const entry of STATION_IMMUTABLE_RETENTION) {
    if (signal.aborted) return;
    const target = installCacheKey(entry.path);
    try {
      if (await cache.match(target) || signal.aborted) continue;
      for (const source of oldCaches) {
        if (signal.aborted) return;
        if (source.release !== WARM_FOCUS_PREDECESSOR && source.release !== BOUNDED_SHELL_PREDECESSOR && source.release !== WARM_ACTION_PREDECESSOR && source.release !== WARM_SCENE_PREDECESSOR &&
            source.release !== STATION_CURRENT_PREDECESSOR && source.release !== SOLO_PREVIOUS_FULL_RETAINED &&
            source.release !== BARRIER_PREVIOUS_FULL_RETAINED &&
            source.release !== RATIONAL_PREVIOUS_FULL_RETAINED && source.release !== STATION_PREVIOUS_FULL_RETAINED) {
          if (source.release === "dva-station-corridors-optional-r3-f75adfe562df-4a2899b3e5f5" && !STATION_ARCHIVE4_MIGRATION_PATHS.has(entry.path)) continue;
          if (entry.cafeteriaCork && source.release !== "dva-station-a07-oak-68402c47fd0b" && source.release !== "dva-station-reactor-silver-oak-b34c8a43678a" && source.release !== "dva-station-comms-fiber-894608b22838" && source.release !== "dva-station-security-cork-c343330aab34" && source.release !== "dva-station-cafeteria-cork-191190b0e906") continue;
          if (entry.securityCork && source.release !== "dva-station-a07-oak-68402c47fd0b" && source.release !== "dva-station-reactor-silver-oak-b34c8a43678a" && source.release !== "dva-station-comms-fiber-894608b22838" && source.release !== "dva-station-security-cork-c343330aab34") continue;
          if (entry.commsFiber && source.release !== "dva-station-a07-oak-68402c47fd0b" && source.release !== "dva-station-reactor-silver-oak-b34c8a43678a" && source.release !== "dva-station-comms-fiber-894608b22838") continue;
          if (entry.reactorSilverOak && source.release !== "dva-station-a07-oak-68402c47fd0b" && source.release !== "dva-station-reactor-silver-oak-b34c8a43678a") continue;
          if (entry.a07Oak && source.release !== "dva-station-a07-oak-68402c47fd0b") continue;
          if (entry.observatoryBrass && source.release !== "dva-station-a07-oak-68402c47fd0b" && source.release !== "dva-station-reactor-silver-oak-b34c8a43678a" && source.release !== "dva-station-comms-fiber-894608b22838" && source.release !== "dva-station-security-cork-c343330aab34" && source.release !== "dva-station-cafeteria-cork-191190b0e906" && source.release !== "dva-station-observatory-brass-820ac9fac34d") continue;
          if (entry.atriumWoven && source.release !== "dva-station-a07-oak-68402c47fd0b" && source.release !== "dva-station-reactor-silver-oak-b34c8a43678a" && source.release !== "dva-station-comms-fiber-894608b22838" && source.release !== "dva-station-security-cork-c343330aab34" && source.release !== "dva-station-cafeteria-cork-191190b0e906" && source.release !== "dva-station-atrium-woven-stone-2a97165c47c6" && source.release !== "dva-station-observatory-brass-820ac9fac34d") continue;
          if (entry.greenhouseFossil && source.release !== "dva-station-a07-oak-68402c47fd0b" && source.release !== "dva-station-reactor-silver-oak-b34c8a43678a" && source.release !== "dva-station-comms-fiber-894608b22838" && source.release !== "dva-station-security-cork-c343330aab34" && source.release !== "dva-station-cafeteria-cork-191190b0e906" && source.release !== "dva-station-greenhouse-fossil-leaf-4020d7d553c1" && source.release !== "dva-station-atrium-woven-stone-2a97165c47c6" && source.release !== "dva-station-observatory-brass-820ac9fac34d") continue;
          if (entry.powerOak && source.release !== "dva-station-a07-oak-68402c47fd0b" && source.release !== "dva-station-reactor-silver-oak-b34c8a43678a" && source.release !== "dva-station-comms-fiber-894608b22838" && source.release !== "dva-station-security-cork-c343330aab34" && source.release !== "dva-station-cafeteria-cork-191190b0e906" && source.release !== "dva-station-power-oak-tight-e4f9f6275d3c" && source.release !== "dva-station-greenhouse-fossil-leaf-4020d7d553c1" && source.release !== "dva-station-atrium-woven-stone-2a97165c47c6" && source.release !== "dva-station-observatory-brass-820ac9fac34d") continue;
          if (entry.fabricationWeave && source.release !== "dva-station-a07-oak-68402c47fd0b" && source.release !== "dva-station-reactor-silver-oak-b34c8a43678a" && source.release !== "dva-station-comms-fiber-894608b22838" && source.release !== "dva-station-security-cork-c343330aab34" && source.release !== "dva-station-cafeteria-cork-191190b0e906" && source.release !== "dva-station-fabrication-weave-0c19b4688de4" && source.release !== "dva-station-power-oak-tight-e4f9f6275d3c" && source.release !== "dva-station-greenhouse-fossil-leaf-4020d7d553c1" && source.release !== "dva-station-atrium-woven-stone-2a97165c47c6" && source.release !== "dva-station-observatory-brass-820ac9fac34d") continue;
          if (entry.storageInlay && source.release === "dva-station-optional-a02-r3-bab13d142445") continue;
        }
        try {
          const response = await source.cache.match(entry.path + "?v=" + source.release);
          if (signal.aborted) return;
          const bytes = await stationRetainedBody(response, entry, signal, source.allowNormalized);
          if (signal.aborted) return;
          if (!bytes) continue;
          if (await cache.match(target) || signal.aborted) break;
          // Decoded bytes: do not replay old URL/transport/Vary metadata.
          await cache.put(target, new Response(bytes, {
            status: 200, headers: { "Content-Type": entry.mime }
          }));
          break;
        } catch {}
      }
    } catch {}
  }
}

async function retainStationImmutableBestEffort(cache) {
  const controller = new AbortController();
  let timer;
  try {
    await Promise.race([
      retainStationImmutable(cache, controller.signal).catch(() => {}),
      new Promise(resolve => {
        timer = setTimeout(() => { controller.abort(); resolve(); }, 2000);
      })
    ]);
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cacheBootCriticalAssets(cache);
      try { await retainStationImmutableBestEffort(cache); } catch {}
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    // Do not pull the predecessor cache out from under old document clients
    // between activation and the handoff to this worker.
    await self.clients.claim();
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
  })());
});

function mayUseGameShellFallback(request, url) {
  return request.mode === "navigate" &&
    (url.pathname === "/" || url.pathname === "/index.html");
}

const GAME_SHELL_NETWORK_GRACE_MS = 2500;
let navigationSequence = 0;
// The two URL spellings serve the same DVA document. Use one ordered
// record for fallback so a late older navigation cannot pin the other alias.
let latestNavigationSuccess = 0;
function validGameShellCacheResponse(response) {
  if (response.status !== 200 || response.redirected ||
      !/^text\/html(?:\s*;|$)/i.test(response.headers.get("content-type") || "")) return false;
  try {
    const url = new URL(response.url);
    return url.origin === self.location.origin &&
      (url.pathname === "/" || url.pathname === "/index.html");
  } catch { return false; }
}
const GAME_SHELL_CACHE_MAX_BYTES = 512 * 1024;
const GAME_SHELL_CACHE_STAGE_MS = 10000;
async function stageNavigationShell(response) {
  let reader, timer, expired = false;
  try {
    if (!response.body) return false;
    reader = response.clone().body.getReader();
    timer = setTimeout(() => {
      expired = true;
      void reader.cancel().catch(() => {});
    }, GAME_SHELL_CACHE_STAGE_MS);
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (expired) return false;
      if (done) return size > 0;
      size += value?.byteLength || 0;
      if (size > GAME_SHELL_CACHE_MAX_BYTES) return false;
    }
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    if (reader && !expired) void reader.cancel().catch(() => {});
  }
}
async function respondToGameNavigation(networkResult) {
  let timer, reader, stopped = false;
  const stopProbe = () => {
    stopped = true;
    if (reader) void reader.cancel().catch(() => {});
  };
  const firstBodyByte = networkResult.then(async response => {
    if (stopped) return null;
    if (!validGameShellCacheResponse(response) || !response.body) return response;
    try {
      reader = response.clone().body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (stopped || done) return null;
        if (value?.byteLength) return response;
      }
    } catch {
      return null;
    } finally {
      if (!stopped) stopProbe();
      reader = null;
    }
  });
  try {
    const deadline = new Promise(resolve => {
      timer = setTimeout(() => resolve(null), GAME_SHELL_NETWORK_GRACE_MS);
    });
    const first = await Promise.race([firstBodyByte, deadline]);
    if (first) return first;
    if (!stopped) stopProbe();
    const retained = await matchNavigationShell();
    return retained || await networkResult;
  } finally {
    clearTimeout(timer);
  }
}

const STATION_BASE_FALLBACK_GRACE_MS = 2500;
const STATION_BASE_FALLBACK_PATH = "/assets/generated/field-aurelia-corridor-objects-v318.webp";
const STATION_BASE_FALLBACK_ENTRY = STATION_IMMUTABLE_RETENTION.find(
  entry => entry.path === STATION_BASE_FALLBACK_PATH
);

// Fetch resolves at the headers. Keep the existing fallback window open
// until this immutable image actually starts arriving; stream the remainder.
async function stationResponseAfterFirstBytes(response) {
  if (response.status !== 200 || response.redirected || !response.body) return response;
  const reader = response.body.getReader();
  let first;
  try {
    do { first = await reader.read(); } while (!first.done && !first.value?.byteLength);
  } catch (error) {
    reader.releaseLock();
    throw error;
  }
  if (first.done) {
    reader.releaseLock();
    throw new Error("Station response has no image body");
  }
  const stream = new ReadableStream({
    async pull(controller) {
      if (first) {
        controller.enqueue(first.value);
        first = null;
        return;
      }
      try {
        const next = await reader.read();
        if (next.done) { reader.releaseLock(); controller.close(); }
        else controller.enqueue(next.value);
      } catch (error) {
        reader.releaseLock();
        controller.error(error);
      }
    },
    cancel(reason) {
      return reader.cancel(reason).finally(() => reader.releaseLock());
    }
  }, { highWaterMark: 0 });
  const headers = new Headers(response.headers);
  if (headers.has("content-encoding")) {
    headers.delete("content-encoding");
    headers.delete("content-length");
  }
  return new Response(stream, { status: response.status, statusText: response.statusText, headers });
}

function commitVerifiedStationBaseMap(request, response) {
  const key = runtimeCacheKey(request);
  if (!key || !response || new URL(key, self.location.origin).pathname !== STATION_BASE_FALLBACK_PATH)
    return Promise.resolve();
  const operation = runtimeCacheMutation.catch(() => {}).then(async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(key, response);
    await trimRuntimeCache(cache);
  });
  runtimeCacheMutation = operation;
  return operation;
}

async function respondToStationMap(request, network, verifiedNetwork, abortNetwork) {
  let timer;
  let verified;
  const warm = () => verified ??= matchRuntimeResponse(request).then(cached =>
    cached ? verifiedSoloEngineResponse(cached, STATION_BASE_FALLBACK_ENTRY, true) : null
  ).catch(() => null);
  const tryWarm = async fallback => {
    const response = await warm();
    return response ? { response, warm: true } : fallback;
  };
  const normal = network.then(async response => {
    if (!response.ok || response.status !== 200 || response.redirected || !response.body)
      return tryWarm({ response, warm: false });
    const full = await verifiedNetwork;
    if (full) {
      void response.body.cancel().catch(() => {});
      return { response: full, warm: false };
    }
    return tryWarm({ response: await stationResponseAfterFirstBytes(response), warm: false });
  }).catch(() => tryWarm({ response: Response.error(), warm: false }));
  const slow = new Promise(resolve => {
    timer = setTimeout(resolve, STATION_BASE_FALLBACK_GRACE_MS);
  }).then(() => tryWarm(normal));
  try {
    const choice = await Promise.race([normal, slow]);
    if (choice.warm) abortNetwork();
    return choice.response;
  } finally {
    clearTimeout(timer);
  }
}

const RETAINED_GLYPH_SET = "glyph-atlas-d8604324-r1";
const RETAINED_GLYPH_ENTRIES = new Map([
  ["/assets/generated/webgpu-text/atlas.json", {"path":"/assets/generated/webgpu-text/atlas.json","bytes":597833,"sha256":"d86043241b31560d818656af2a2753267d546d033d999ebd8874f3f00c8453ed","mime":"application/json"}],
  ["/assets/generated/webgpu-text/atlas-00.png", {"path":"/assets/generated/webgpu-text/atlas-00.png","bytes":604614,"sha256":"2975afe9c0de6f52a227a82cd2ffa38c6333d52212778fdc6acdf1673f2141ea","mime":"image/png"}],
  ["/assets/generated/webgpu-text/atlas-01.png", {"path":"/assets/generated/webgpu-text/atlas-01.png","bytes":801154,"sha256":"7b32b7fb44e20f168af47a2b2dbbc62856fb972e86a4478e30879eb6f20dd790","mime":"image/png"}],
  ["/assets/generated/webgpu-text/atlas-02.png", {"path":"/assets/generated/webgpu-text/atlas-02.png","bytes":915521,"sha256":"b6b7227bf251ece1e3179cb863a514a9c973ef3c1f3e8db7c78d7c01ee637272","mime":"image/png"}],
  ["/assets/generated/webgpu-text/atlas-03.png", {"path":"/assets/generated/webgpu-text/atlas-03.png","bytes":810453,"sha256":"f3dc0ed6a2101b14cfe8f7a73e7ed06e242ff762dca0cff88b7e8877043a2539","mime":"image/png"}],
  ["/assets/generated/webgpu-text/atlas-04.png", {"path":"/assets/generated/webgpu-text/atlas-04.png","bytes":428801,"sha256":"cf662e2b5733d871572f727ba14f4127efa9929b49e820c2d9cd6b9c639ab21e","mime":"image/png"}]
]);
function retainedGlyphRequest(url, request) {
  return request.destination === "" && url.search === "?glyphSet=" + RETAINED_GLYPH_SET
    ? RETAINED_GLYPH_ENTRIES.get(url.pathname) : null;
}
function handleRetainedGlyph(event, entry) {
  if (!self.crypto?.subtle) return false;
  const abort = new AbortController();
  const unavailable = () => new Response("DVA text atlas unavailable", { status: 503 });
  const warm = matchRuntimeResponse(event.request)
    .then(cached => verifiedSoloEngineResponse(cached, entry, true)).catch(() => null);
  const network = fetch(event.request, { signal: abort.signal }).then(async response => {
    if (!response.ok) return { response, verified: null };
    const bytes = await stationRetainedBody(response, entry, abort.signal);
    if (!bytes) return { response: unavailable(), verified: null };
    const verified = new Response(bytes, { headers: { "Content-Type": entry.mime } });
    return { response: verified, verified };
  }).catch(() => ({ response: unavailable(), verified: null }));
  event.waitUntil(network.then(({ verified }) => verified &&
    commitRuntimeResponse(event.request, verified.clone())).catch(() => {}));
  event.respondWith(Promise.race([
    warm.then(response => {
      if (!response) return network.then(value => value.response);
      abort.abort();
      return response;
    }),
    network.then(value => value.verified || warm.then(response => response || value.response))
  ]));
  return true;
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (event.request.method !== "GET") return;
  // Range responses are partial representations: bypass the full-resource cache key.
  if (event.request.headers.has("range")) { event.respondWith(fetch(event.request)); return; }

  if (url.pathname === BARRIER_BOOT_SHADER) {
    // This renderer and shader are deployed together. Never replace the
    // compiled source of a retained release with a partial deployment body.
    event.respondWith((async () => {
      const cached = await matchRuntimeResponse(event.request);
      if (cached) return cached;
      const response = await fetch(event.request);
      if (await validBarrierBootShader(response)) return response;
      return new Response("DVA barrier shader unavailable", { status: 503 });
    })());
    return;
  }

  // Restrict delayed cache fallback to the exact immutable Station image.
  // Keep navigation, partial resources, and all other map URLs unchanged.
  if (STATION_BASE_FALLBACK_ENTRY && url.pathname === STATION_BASE_FALLBACK_PATH &&
      event.request.destination === "image") {
    const controller = new AbortController();
    const network = fetch(event.request, { signal: controller.signal });
    const verifiedNetwork = network.then(response => response.status === 200 &&
      !response.redirected && response.body
      ? verifiedSoloEngineResponse(response.clone(), STATION_BASE_FALLBACK_ENTRY) : null
    ).catch(() => null);
    event.waitUntil(verifiedNetwork.then(response =>
      response && commitVerifiedStationBaseMap(event.request, response.clone())
    ).catch(() => {}));
    event.respondWith(respondToStationMap(event.request, network, verifiedNetwork,
      () => controller.abort()));
    return;
  }

  const glyphEntry = retainedGlyphRequest(url, event.request);
  if (glyphEntry && handleRetainedGlyph(event, glyphEntry)) return;

  const gameplayNavigation = mayUseGameShellFallback(event.request, url);
  const requestOrder = gameplayNavigation ? ++navigationSequence : 0;
  const networkResponse = fetch(event.request);
  event.waitUntil(networkResponse.then((response) => {
    if (!response.ok) return;
    if (gameplayNavigation) {
      if (!validGameShellCacheResponse(response)) return;
      const cacheResponse = response.clone();
      return stageNavigationShell(cacheResponse).then(ready => {
        if (ready) return commitNavigationShell(cacheResponse, requestOrder);
        void cacheResponse.body?.cancel().catch(() => {});
      });
    }
    // Non-navigation requests to the shell aliases cannot replace this slot.
    if (url.pathname === "/" || url.pathname === "/index.html") return;
    return commitRuntimeResponse(event.request, response.clone());
  }).catch(() => {}));
  const responseResult = networkResponse.then(async (response) => {
    if (response.ok) return response;
    if (gameplayNavigation) return (await matchNavigationShell()) || response;
    return (await matchRuntimeResponse(event.request)) || response;
  }).catch(async () => {
    if (gameplayNavigation) return (await matchNavigationShell()) || Response.error();
    return (await matchRuntimeResponse(event.request)) || Response.error();
  });
  event.respondWith(gameplayNavigation
    ? respondToGameNavigation(responseResult) : responseResult);
});

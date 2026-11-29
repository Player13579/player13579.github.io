(() => {
  'use strict';
  const original = window.mergeEGalleryHistory;
  if (typeof original !== 'function') throw new Error('Greenhouse R1 requires gallery history');
  const group = {"id":"dot-station-greenhouse-light","title":"実りの温室 · 木漏れ日（環境E）","category":"effect","firstPublishedAt":"2026-11-29T21:11:00Z","integration":"not-integrated","defaultVersionId":"dot-station-greenhouse-light-r1","latestVersionId":"dot-station-greenhouse-light-r1","versions":[{"id":"dot-station-greenhouse-light-r1","title":"dot R1","page":"/public/dot-station-greenhouse-light/r1/index.html?embed=1&galleryVersionId=dot-station-greenhouse-light-r1","source":"/public/dot-station-greenhouse-light/r1/manifest.json","creatorDisplayName":"dot","designAuthorDisplayName":"dot","runtimeAuthorDisplayName":"dot","anchor":"effect-H64","zoom":1,"previewKind":"webgpu","replayable":true,"previewOnly":true,"galleryListingEligible":true,"publicationEligible":false,"qualityReviewStatus":"pending-review","qualityStatus":"pending","technicalReplayStatus":"pass-software-webgpu-local-parent","adoption":"not-adopted","userAdopted":false,"gameIntegrationStatus":"not_connected","firstPublishedAt":"2026-11-29T21:11:00Z","publicationKind":"creative","creativeIdentity":"dot-station-greenhouse-light-r1","creativeFirstPublishedAt":"2026-11-29T21:11:00Z","parentGalleryReplayStatus":"pass-software-webgpu-local","sfxListeningStatus":"not_run","status":"ギャラリー用試作・未採用・ゲーム未接続","detail":"西のガラス越しに差す光を、木漏れ日の揺れ・通路に落ちる光・照らされた空中の微粒子として描画。既存の床絵には焼き込んでいません。環境音はプレビュー内でオンにできます。","creativeEdition":1,"creativeEditionLimit":5}]};
  Object.freeze(group.versions[0]); Object.freeze(group.versions); Object.freeze(group);
  window.mergeEGalleryHistory = function(base, additions) {
    const merged = original.call(this, base, additions);
    return merged.some(item => item.id === group.id) ? merged : Object.freeze([group, ...merged]);
  };
})();

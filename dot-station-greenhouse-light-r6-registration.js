(() => {
  'use strict';
  const merge = window.mergeEGalleryHistory;
  if (typeof merge !== 'function') throw new Error('Greenhouse R6 requires gallery history');
  const version = Object.freeze({"id":"dot-station-greenhouse-light-r6","title":"dot R6「露を渡す窓」","page":"/public/dot-station-greenhouse-light/r6/index.html?embed=1&galleryVersionId=dot-station-greenhouse-light-r6","source":"/public/dot-station-greenhouse-light/r6/manifest.json","qualityEvidence":"/public/dot-station-greenhouse-light/r6/EVIDENCE.json","creatorDisplayName":"dot","designAuthorDisplayName":"dot","runtimeAuthorDisplayName":"dot","anchor":"effect-H64","zoom":1,"previewKind":"webgpu","replayable":true,"previewOnly":true,"galleryListingEligible":true,"publicationEligible":false,"qualityReviewStatus":"pending-review","qualityStatus":"pending","technicalReplayStatus":"pass-software-webgpu-local-parent","parentGalleryReplayStatus":"pass-software-webgpu-local","adoption":"not-adopted","userAdopted":false,"gameIntegrationStatus":"not_connected","firstPublishedAt":"2026-12-02T05:18:08Z","publicationKind":"creative","creativeIdentity":"dot-station-greenhouse-light-r6","creativeFirstPublishedAt":"2026-12-02T05:18:08Z","creativeEdition":6,"status":"比較用・未採用・ゲーム未接続","detail":"西窓に結露が広がり、滴がガラスを伝って桟を濡らす。元のマップテクスチャと位置はそのまま。"});
  window.mergeEGalleryHistory = function (base, additions) {
    const current = merge.call(this, base, additions);
    return Object.freeze(current.map(group => {
      if (group.id !== 'dot-station-greenhouse-light' || group.versions.some(item => item.id === version.id)) return group;
      return Object.freeze({ ...group, defaultVersionId: version.id, latestVersionId: version.id,
        versions: Object.freeze([version, ...group.versions]) });
    }));
  };
})();

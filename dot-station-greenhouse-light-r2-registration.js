(() => {
  'use strict';
  const merge = window.mergeEGalleryHistory;
  if (typeof merge !== 'function') throw new Error('Greenhouse R2 requires gallery history');
  const version = Object.freeze({"id":"dot-station-greenhouse-light-r2","title":"dot R2「葉影の渡り床」","page":"/public/dot-station-greenhouse-light/r2/index.html?embed=1&galleryVersionId=dot-station-greenhouse-light-r2","source":"/public/dot-station-greenhouse-light/r2/manifest.json","qualityEvidence":"/public/dot-station-greenhouse-light/r2/EVIDENCE.json","creatorDisplayName":"dot","designAuthorDisplayName":"dot","runtimeAuthorDisplayName":"dot","anchor":"effect-H64","zoom":1,"previewKind":"webgpu","replayable":true,"previewOnly":true,"galleryListingEligible":true,"publicationEligible":false,"qualityReviewStatus":"pending-review","qualityStatus":"pending","technicalReplayStatus":"pass-software-webgpu-local-parent","parentGalleryReplayStatus":"pass-software-webgpu-local","adoption":"not-adopted","userAdopted":false,"gameIntegrationStatus":"not_connected","firstPublishedAt":"2026-12-02T01:52:51Z","publicationKind":"creative","creativeIdentity":"dot-station-greenhouse-light-r2","creativeFirstPublishedAt":"2026-12-02T01:52:51Z","creativeEdition":2,"creativeEditionLimit":5,"status":"比較用・未採用・ゲーム未接続","detail":"西窓の三つの光が石床に落ち、葉影が場所を変える。R1の空中の光と粒子とは別の見せ方。静的なマップ素材は変更していません。"});
  window.mergeEGalleryHistory = function (base, additions) {
    const current = merge.call(this, base, additions);
    return Object.freeze(current.map(group => {
      if (group.id !== 'dot-station-greenhouse-light' || group.versions.some(item => item.id === version.id)) return group;
      return Object.freeze({ ...group, defaultVersionId: version.id, latestVersionId: version.id,
        versions: Object.freeze([version, ...group.versions]) });
    }));
  };
})();

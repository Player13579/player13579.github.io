(() => {
  'use strict';
  const merge = window.mergeEGalleryHistory;
  if (typeof merge !== 'function') throw new Error('Greenhouse R7 requires gallery history');
  const version = Object.freeze({"id":"dot-station-greenhouse-light-r7","title":"dot R7「風映る窓辺」","page":"/public/dot-station-greenhouse-light/r7/index.html?embed=1&galleryVersionId=dot-station-greenhouse-light-r7","source":"/public/dot-station-greenhouse-light/r7/manifest.json","qualityEvidence":"/public/dot-station-greenhouse-light/r7/EVIDENCE.json","creatorDisplayName":"dot","designAuthorDisplayName":"dot","runtimeAuthorDisplayName":"dot","anchor":"effect-H64","zoom":1,"previewKind":"webgpu","replayable":true,"previewOnly":true,"galleryListingEligible":true,"publicationEligible":false,"qualityReviewStatus":"pending-review","qualityStatus":"pending","technicalReplayStatus":"pass-software-webgpu-local-parent","parentGalleryReplayStatus":"pass-software-webgpu-local","adoption":"not-adopted","userAdopted":false,"gameIntegrationStatus":"not_connected","firstPublishedAt":"2026-12-02T05:19:10Z","publicationKind":"creative","creativeIdentity":"dot-station-greenhouse-light-r7","creativeFirstPublishedAt":"2026-12-02T05:19:10Z","creativeEdition":7,"status":"比較用・未採用・ゲーム未接続","detail":"西窓に映る枝葉が風でしなり、窓ぎわの石にも柔らかな葉影が返る。結露のR6とは別の表現。"});
  window.mergeEGalleryHistory = function (base, additions) {
    const current = merge.call(this, base, additions);
    return Object.freeze(current.map(group => {
      if (group.id !== 'dot-station-greenhouse-light' || group.versions.some(item => item.id === version.id)) return group;
      return Object.freeze({ ...group, defaultVersionId: version.id, latestVersionId: version.id,
        versions: Object.freeze([version, ...group.versions]) });
    }));
  };
})();

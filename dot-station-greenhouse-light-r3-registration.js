(() => {
  'use strict';
  const merge = window.mergeEGalleryHistory;
  if (typeof merge !== 'function') throw Error('Greenhouse R3 requires gallery history');
  const version = Object.freeze({"id":"dot-station-greenhouse-light-r3","title":"dot R3「枝影の小径」","page":"/public/dot-station-greenhouse-light/r3/index.html?embed=1&galleryVersionId=dot-station-greenhouse-light-r3","source":"/public/dot-station-greenhouse-light/r3/manifest.json","qualityEvidence":"/public/dot-station-greenhouse-light/r3/EVIDENCE.json","creatorDisplayName":"dot","designAuthorDisplayName":"dot","runtimeAuthorDisplayName":"dot","anchor":"effect-H64","zoom":1,"previewKind":"webgpu","replayable":true,"previewOnly":true,"galleryListingEligible":true,"publicationEligible":false,"qualityReviewStatus":"pending-review","qualityStatus":"pending","technicalReplayStatus":"pass-software-webgpu-local-parent","adoption":"not-adopted","userAdopted":false,"gameIntegrationStatus":"not_connected","firstPublishedAt":"2026-12-02T02:01:53Z","publicationKind":"creative","creativeIdentity":"dot-station-greenhouse-light-r3","creativeFirstPublishedAt":"2026-12-02T02:01:53Z","creativeEdition":3,"creativeEditionLimit":5,"status":"比較用・未採用・ゲーム未接続","detail":"枝と葉の影がつながった形で通路を揺れる。温室の設備とマップ素材はそのまま。"});
  window.mergeEGalleryHistory = function (base, additions) {
    const groups = merge.call(this, base, additions);
    return Object.freeze(groups.map(group => {
      if (group.id !== 'dot-station-greenhouse-light' || group.versions.some(v => v.id === version.id)) return group;
      return Object.freeze({ ...group, defaultVersionId: version.id, latestVersionId: version.id,
        versions: Object.freeze([version, ...group.versions]) });
    }));
  };
})();

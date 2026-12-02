(() => {
  'use strict';
  const merge = window.mergeEGalleryHistory;
  if (typeof merge !== 'function') throw Error('Greenhouse R5 requires gallery history');
  const version = Object.freeze({"id":"dot-station-greenhouse-light-r5","title":"dot R5「葉透けの光紋」","page":"/public/dot-station-greenhouse-light/r5/index.html?embed=1&galleryVersionId=dot-station-greenhouse-light-r5","source":"/public/dot-station-greenhouse-light/r5/manifest.json","qualityEvidence":"/public/dot-station-greenhouse-light/r5/EVIDENCE.json","creatorDisplayName":"dot","designAuthorDisplayName":"dot","runtimeAuthorDisplayName":"dot","anchor":"effect-H64","zoom":1,"previewKind":"webgpu","replayable":true,"previewOnly":true,"galleryListingEligible":true,"publicationEligible":false,"qualityReviewStatus":"pending-review","qualityStatus":"pending","technicalReplayStatus":"pass-software-webgpu-local-parent","adoption":"not-adopted","userAdopted":false,"gameIntegrationStatus":"not_connected","firstPublishedAt":"2026-12-02T02:07:07Z","publicationKind":"creative","creativeIdentity":"dot-station-greenhouse-light-r5","creativeFirstPublishedAt":"2026-12-02T02:07:07Z","creativeEdition":5,"creativeEditionLimit":5,"status":"比較用・未採用・ゲーム未接続","detail":"西窓の三つの透過紋が既存石床に細い光の枝を結ぶ。葉越しの陰影がほどけ、光が落ちる範囲だけがゆっくり変わる。静的マップ素材は変更していません。"});
  window.mergeEGalleryHistory = function (base, additions) {
    const groups = merge.call(this, base, additions);
    return Object.freeze(groups.map(group => {
      if (group.id !== 'dot-station-greenhouse-light' || group.versions.some(v => v.id === version.id)) return group;
      return Object.freeze({ ...group, defaultVersionId: version.id, latestVersionId: version.id,
        versions: Object.freeze([version, ...group.versions]) });
    }));
  };
})();

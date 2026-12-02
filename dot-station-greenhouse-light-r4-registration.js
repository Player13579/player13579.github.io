(() => {
  'use strict';
  const merge = window.mergeEGalleryHistory;
  if (typeof merge !== 'function') throw Error('Greenhouse R4 requires gallery history');
  const version = Object.freeze({"id":"dot-station-greenhouse-light-r4","title":"dot R4「窓光を渡る薄靄」","page":"/public/dot-station-greenhouse-light/r4/index.html?embed=1&galleryVersionId=dot-station-greenhouse-light-r4","source":"/public/dot-station-greenhouse-light/r4/manifest.json","qualityEvidence":"/public/dot-station-greenhouse-light/r4/EVIDENCE.json","creatorDisplayName":"dot","designAuthorDisplayName":"dot","runtimeAuthorDisplayName":"dot","anchor":"effect-H64","zoom":1,"previewKind":"webgpu","replayable":true,"previewOnly":true,"galleryListingEligible":true,"publicationEligible":false,"qualityReviewStatus":"pending-review","qualityStatus":"pending","technicalReplayStatus":"pass-software-webgpu-local-parent","adoption":"not-adopted","userAdopted":false,"gameIntegrationStatus":"not_connected","firstPublishedAt":"2026-12-02T02:05:30Z","publicationKind":"creative","creativeIdentity":"dot-station-greenhouse-light-r4","creativeFirstPublishedAt":"2026-12-02T02:05:30Z","creativeEdition":4,"creativeEditionLimit":5,"status":"比較用・未採用・ゲーム未接続","detail":"中窓から通路へ伸びる光を薄い靄が横切り、白金の散乱光と石床の暖色が入れ替わります。原画は変更していません。"});
  window.mergeEGalleryHistory = function (base, additions) {
    const groups = merge.call(this, base, additions);
    return Object.freeze(groups.map(group => {
      if (group.id !== 'dot-station-greenhouse-light' || group.versions.some(v => v.id === version.id)) return group;
      return Object.freeze({ ...group, defaultVersionId: version.id, latestVersionId: version.id,
        versions: Object.freeze([version, ...group.versions]) });
    }));
  };
})();

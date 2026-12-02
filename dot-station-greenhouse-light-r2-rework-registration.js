(() => {
  'use strict';
  const merge = window.mergeEGalleryHistory;
  if (typeof merge !== 'function') throw new Error('Greenhouse R2 requires gallery history');
  const version = Object.freeze({"id":"dot-station-greenhouse-light-r2-rework","title":"dot R2（作り直し）「木漏れ日」","page":"/public/dot-station-greenhouse-light/r2-rework/index.html?embed=1&galleryVersionId=dot-station-greenhouse-light-r2-rework","source":"/public/dot-station-greenhouse-light/r2-rework/manifest.json","qualityEvidence":"/public/dot-station-greenhouse-light/r2-rework/EVIDENCE.json","creatorDisplayName":"dot","designAuthorDisplayName":"dot","runtimeAuthorDisplayName":"dot","anchor":"effect-H64","zoom":1,"previewKind":"webgpu","replayable":true,"previewOnly":true,"galleryListingEligible":true,"publicationEligible":false,"qualityReviewStatus":"pending-review","qualityStatus":"pending","technicalReplayStatus":"pass-software-webgpu-local-parent","parentGalleryReplayStatus":"pass-software-webgpu-local","adoption":"not-adopted","userAdopted":false,"gameIntegrationStatus":"not_connected","firstPublishedAt":"2026-12-02T05:36:42Z","publicationKind":"creative","creativeIdentity":"dot-station-greenhouse-light-r2-rework","creativeFirstPublishedAt":"2026-12-02T05:36:42Z","creativeEdition":2,"status":"比較用・未採用・ゲーム未接続","detail":"R1と同じ西窓の光束と空中の浮遊粒子を残し、窓桟で分かれる斜光と粒の奥行き・気流を磨き直した。元の温室テクスチャは変更していません。"});
  window.mergeEGalleryHistory = function (base, additions) {
    const current = merge.call(this, base, additions);
    return Object.freeze(current.map(group => {
      if (group.id !== 'dot-station-greenhouse-light' || group.versions.some(item => item.id === version.id)) return group;
      return Object.freeze({ ...group, defaultVersionId: version.id, latestVersionId: version.id,
        versions: Object.freeze([version, ...group.versions]) });
    }));
  };
})();

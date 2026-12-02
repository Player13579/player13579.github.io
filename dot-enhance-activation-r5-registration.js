(() => {
  'use strict';
  const merge = window.mergeEGalleryHistory;
  if (typeof merge !== 'function') throw new Error('Missing gallery history');
  const version = Object.freeze({"id":"dot-enhance-activation-r5","title":"エンハンス成立 · dot R5「琥珀の返し印」","page":"/public/dot-enhance-activation/r5/index.html?embed=1&galleryAutoLoop=1&galleryVersionId=dot-enhance-activation-r5&zoom=1","source":"/public/dot-enhance-activation/r5/MANIFEST.json","qualityEvidence":"/public/dot-enhance-activation/r5/EVIDENCE.json","anchor":"effect-H64","zoom":1,"previewKind":"webgpu","replayable":true,"previewOnly":true,"galleryListingEligible":true,"publicationEligible":true,"creatorDisplayName":"dot","originalCreatorDisplayName":"dot","designAuthorDisplayName":"dot","runtimeAuthorDisplayName":"dot","adoption":"unknown","userAdopted":false,"qualityReviewStatus":"pending-review","qualityAccepted":false,"technicalReplayStatus":"pass-limited-local-webgpu","parentGalleryReplayStatus":"pass-software-webgpu-local","sfxListeningStatus":"not_run","normalAudioListening":"not_run","safariReplayStatus":"unverified","gameIntegrationStatus":"not_connected","status":"独立試作・未採用・本編未接続。","detail":"長押し成立時、術者の頭上で一枚の琥珀印が細い側面から広い発光面へ一度だけ返る。身体発光・対象表示は追加しない。","creativeEdition":5,"creativeEditionLimit":5,"publicationKind":"creative","creativeIdentity":"dot-enhance-activation-r5","firstPublishedAt":"2026-12-02T01:56:58Z","creativeFirstPublishedAt":"2026-12-02T01:56:58Z"});
  window.mergeEGalleryHistory = function (base, additions) {
    const current = merge.call(this, base, additions);
    return Object.freeze(current.map(group => {
      if (group.id !== 'dot-enhance-activation' || group.versions.some(item => item.id === version.id)) return group;
      return Object.freeze({ ...group, defaultVersionId: version.id, latestVersionId: version.id,
        versions: Object.freeze([version, ...group.versions]) });
    }));
  };
})();

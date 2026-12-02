(() => {
  'use strict';
  const merge = window.mergeEGalleryHistory;
  if (typeof merge !== 'function') throw new Error('Missing gallery history');
  const version = Object.freeze({"id":"dot-emp-resonance-r3","title":"同位相EMP共振 · dot R3「光弦の結び目」","page":"/public/dot-emp-resonance/r3/index.html?embed=1&galleryAutoLoop=1&galleryVersionId=dot-emp-resonance-r3&zoom=1","source":"/public/dot-emp-resonance/r3/MANIFEST.json","qualityEvidence":"/public/dot-emp-resonance/r3/EVIDENCE.json","anchor":"effect-H64","zoom":1,"previewKind":"webgpu","replayable":true,"previewOnly":true,"galleryListingEligible":true,"publicationEligible":true,"creatorDisplayName":"dot","originalCreatorDisplayName":"dot","designAuthorDisplayName":"dot","runtimeAuthorDisplayName":"dot","adoption":"unknown","userAdopted":false,"qualityReviewStatus":"pending-review","qualityAccepted":false,"technicalReplayStatus":"pass-limited-local-webgpu","parentGalleryReplayStatus":"pass-software-webgpu-local","sfxListeningStatus":"not_run","normalAudioListening":"not_run","safariReplayStatus":"unverified","gameIntegrationStatus":"not_connected","status":"独立試作・未採用・本編未接続。","detail":"二筋の青緑の光が同調し、三つの中空の紡錘が金色の節でつながってほどける。出典が確定した同位相の成立だけを描く。聴感・Safari・本編接続と採用は未確認。","creativeEdition":3,"creativeEditionLimit":5,"publicationKind":"creative","creativeIdentity":"dot-emp-resonance-r3","firstPublishedAt":"2026-12-02T01:56:58Z","creativeFirstPublishedAt":"2026-12-02T01:56:58Z"});
  window.mergeEGalleryHistory = function (base, additions) {
    const current = merge.call(this, base, additions);
    return Object.freeze(current.map(group => {
      if (group.id !== 'dot-emp-resonance' || group.versions.some(item => item.id === version.id)) return group;
      return Object.freeze({ ...group, defaultVersionId: version.id, latestVersionId: version.id,
        versions: Object.freeze([version, ...group.versions]) });
    }));
  };
})();

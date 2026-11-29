import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const repoUrl = new URL('../', import.meta.url);
const repoPath = fileURLToPath(repoUrl);
const source = await readFile(new URL('asset-gallery.js', repoUrl), 'utf8');
const html = await readFile(new URL('webgpu-e-gallery.html', repoUrl), 'utf8');
const evidencePath = 'public/sol61-substitution-r1-review-evidence-20261129/public-parent-verify.json';
const evidenceBytes = await readFile(new URL(evidencePath, repoUrl));
const evidence = JSON.parse(evidenceBytes.toString('utf8'));
const evidenceHash = createHash('sha256').update(evidenceBytes).digest('hex');
const expectedSourceEventsSha256 = 'f6271f20c478085f0ac5759d8c4499cf272775142d314d79b4ebffefb4b9f1ac';
const sourceEventsPath = process.env.DVA_SUBSTITUTION_R1_EVENTS_FILE;
const rowLine = source.split(/\r?\n/).find(line => line.includes('"id":"assassin-substitution-sol61"'));
assert.ok(rowLine, 'substitution group row exists');
const group = JSON.parse(rowLine.endsWith(',') ? rowLine.slice(0, -1) : rowLine);
const item = group.versions.find(version => version.id === 'substitution-sol61-r1');
assert.ok(item, 'Sol R1 is present in the current catalog');
const adapterUrl = 'https://player13579.github.io/public/sol61-substitution/r1-gallery-adapter-a1/index.html?embed=1&galleryAutoLoop=1&galleryVersionId=substitution-sol61-r1&packageSchema=dva-gallery-package%2Fv1&packageManifestSha256=a887b642d2d465129b92d80f40d06bbd47e8c9bcf6bda9d7b3fc48b62c95c385&packageSealSha256=b18aaf7717231c4c99d9005397f98ba525ca1b36cda8dd140840a3e461530894&sourceManifestSha256=ad191851cbc46f2b07cdf1cf2234da5c99951f4d6a5dcd649eaf66f8d48c3fc0';

function extractFunction(name, nextName) {
  const prefix = `  function ${name}(`;
  const start = source.indexOf(prefix);
  assert.ok(start >= 0, `${name} production helper exists`);
  let end = source.indexOf(`\n  function ${nextName}`, start + prefix.length);
  if (end < 0) end = source.indexOf(`\nfunction ${nextName}`, start + prefix.length);
  if (end < 0) end = source.indexOf(`\n  const ${nextName}`, start + prefix.length);
  assert.ok(end > start, `${nextName} follows ${name}`);
  return source.slice(start, end);
}
function substitutionHelpers(extraExpression, additions = {}) {
  const pinStart = source.indexOf('const SUBSTITUTION_R1_TEMP_PIN = Object.freeze({');
  const pinEnd = source.indexOf('\nfunction substitutionR1TempKnown', pinStart);
  assert.ok(pinStart >= 0 && pinEnd > pinStart, 'production pin exists');
  const pin = source.slice(pinStart, pinEnd);
  const code = [
    pin,
    source.slice(source.indexOf('function substitutionR1TempBaseUrl('), source.indexOf('\nfunction substitutionR1TempStrictTarget(')),
    extractFunction('isSubstitutionR1AdapterItem', 'isManualReviewItem'),
    extractFunction('isManualReviewItem', 'galleryManualReviewInfo'),
    extraExpression
  ].join('\n');
  return vm.runInNewContext(code, {
    URL, Object, Set, location: { origin: 'https://player13579.github.io', href: 'https://player13579.github.io/webgpu-e-gallery.html?verify=1' },
    GALLERY_MANUAL_REVIEW_ROUTES: { 'substitution-sol61-r1': '/public/sol61-substitution/r1/index.html' },
    ...additions
  });
}

test('R1 remains selectable while publication, adoption, quality, audio, and game gates stay separate', () => {
  const match = source.match(/function galleryVersionEligible\(item\)\s*\{([\s\S]*?)\n\s{2}\}/);
  assert.ok(match, 'production listing predicate exists');
  const eligible = new Function('item', match[1]);
  assert.equal(item.publicationEligible, false);
  assert.equal(item.galleryListingEligible, true);
  assert.equal(eligible(item), true, 'galleryListingEligible keeps the version visible');
  assert.equal(item.adoption, 'unknown');
  assert.equal(item.qualityReviewStatus, 'not-reviewed');
  assert.equal(item.qualityAccepted, false);
  assert.equal(item.normalAudioListening, 'not_run');
  assert.equal(item.gameIntegrationStatus, 'not_connected');
  assert.equal(item.nativeSourceStatus, 'not_run');
  assert.equal(item.technicalReplayStatus, 'pass-limited-public-parent-verify-first-frame-retirement-ack');
  assert.equal(item.parentGalleryReplayStatus, item.technicalReplayStatus);
  assert.match(item.status, /限定範囲.*品質未評価.*通常音声未確認.*本編未接続/);
  assert.equal(item.manualReview, true, 'original standalone provenance remains intact');
  assert.match(source, /catalogItem\.id === SUBSTITUTION_R1_TEMP_PIN\.versionId[\s\S]{0,150}substitutionR1TempBaseUrl\(params\.has\('verify'\)\)/);
});

test('A1 route validator accepts only the exact pinned URL and leaves the original route under manual review', () => {
  const helpers = substitutionHelpers('({ valid: substitutionR1TempUrlIsValid, manual: isManualReviewItem })');
  assert.equal(helpers.valid(adapterUrl), true);
  const original = { ...item, page: 'https://player13579.github.io/public/sol61-substitution/r1/index.html' };
  const adapter = { ...item, page: adapterUrl };
  assert.equal(helpers.manual(original), true);
  assert.equal(helpers.manual(adapter), false);

  for (const [name, mutate] of [
    ['missing manifest pin', url => url.searchParams.delete('packageManifestSha256')],
    ['mismatched seal pin', url => url.searchParams.set('packageSealSha256', '0'.repeat(64))],
    ['unexpected query parameter', url => url.searchParams.set('extra', '1')],
    ['wrong path', url => { url.pathname = '/public/sol61-substitution/r1/index.html'; }],
    ['wrong origin', url => { url.host = 'example.invalid'; }]
  ]) {
    const negative = new URL(adapterUrl);
    mutate(negative);
    assert.equal(helpers.valid(negative.href), false, name);
  }
});

test('card, selector, and selected detail use the same A1 status projection without mutating catalog history', () => {
  assert.match(source, /presentationLabel:\s*versionStatusSummary\(item,\s*group\)/, 'card status uses shared summary');
  assert.match(source, /option\.textContent = `\$\{effectVersionDisplayTitle\(v\)\} — \$\{versionStatusSummary\(v, group\)\}`/, 'version selector uses shared summary');
  assert.match(source, /selected-status'\)\.textContent = versionStatusSummary\(item, group\)/, 'selected detail uses shared summary');
  assert.match(source, /function substitutionR1DisplayItem\(item, group\)[\s\S]*?function versionStatusSummary\(item, group\)/);

  const display = extractFunction('substitutionR1DisplayItem', 'versionStatusSummary');
  const summary = extractFunction('versionStatusSummary', 'OBJECT_SPECIFIC_EFFECT_GROUP_IDS');
  const projected = vm.runInNewContext([
    `const SUBSTITUTION_R1_TEMP_PIN = ${JSON.stringify({ groupId: group.id, versionId: item.id })};`,
    `const params = new URLSearchParams('verify=1');`,
    `function substitutionR1TempBaseUrl(verify) { return 'https://player13579.github.io' + ${JSON.stringify('/public/sol61-substitution/r1-gallery-adapter-a1/index.html?embed=1&verify=1')}; }`,
    `function presentationLabel(candidate) { return candidate.page.includes('r1-gallery-adapter-a1') ? '公開親verify再生確認済み' : '手動Play・実GPU/品質/聴感未評価'; }`,
    display,
    summary,
    `({ projected: substitutionR1DisplayItem(item, group), summary: versionStatusSummary(item, group) })`
  ].join('\n'), { URL, URLSearchParams, item, group }).projected;
  const evaluated = vm.runInNewContext([
    `const SUBSTITUTION_R1_TEMP_PIN = ${JSON.stringify({ groupId: group.id, versionId: item.id })};`,
    `const params = new URLSearchParams('verify=1');`,
    `function substitutionR1TempBaseUrl(verify) { return 'https://player13579.github.io/public/sol61-substitution/r1-gallery-adapter-a1/index.html?embed=1&verify=1'; }`,
    `function presentationLabel(candidate) { return candidate.page.includes('r1-gallery-adapter-a1') ? '公開親verify再生確認済み' : '手動Play・実GPU/品質/聴感未評価'; }`,
    display, summary,
    `versionStatusSummary(item, group)`
  ].join('\n'), { URL, URLSearchParams, item, group });
  assert.match(projected.page, /r1-gallery-adapter-a1/);
  assert.equal(projected.manualReview, true);
  assert.equal(item.page, group.versions.find(version => version.id === item.id).page, 'stored catalog route remains unchanged');
  assert.match(evaluated, /公開親verify再生確認済み/);
  assert.match(source, /catalogItem\.id === SUBSTITUTION_R1_TEMP_PIN\.versionId[\s\S]*?substitutionR1TempBaseUrl\(params\.has\('verify'\)\)/);
});

test('HTML cache-busting gitBlob points to the current JavaScript blob', () => {
  const blob = execFileSync('git', ['hash-object', '--path=asset-gallery.js', 'asset-gallery.js'], { cwd: repoPath, encoding: 'utf8' }).trim();
  const matches = [...html.matchAll(/asset-gallery\.js\?gitBlob=([0-9a-f]{40})/g)];
  assert.equal(matches.length, 1, 'exactly one pinned gallery script URL');
  assert.equal(matches[0][1], blob);
});

test('public evidence is bound to this version and preserves unverified scopes', async () => {
  assert.equal(evidence.schema, 'dva-gallery-parent-replay-evidence/v1');
  assert.equal(evidence.versionId, item.id);
  assert.equal(evidence.groupId, group.id);
  assert.equal(evidence.package.route, '/public/sol61-substitution/r1-gallery-adapter-a1/index.html');
  assert.equal(evidence.package.manifestSha256, 'a887b642d2d465129b92d80f40d06bbd47e8c9bcf6bda9d7b3fc48b62c95c385');
  assert.equal(evidence.package.sealSha256, 'b18aaf7717231c4c99d9005397f98ba525ca1b36cda8dd140840a3e461530894');
  assert.equal(evidence.package.parentAdapterSha256, '26aedf1aacb277f62d7e87cb0fcf5ff6bd556b0912449e4aa4f0affca67a4d6c');
  assert.equal(evidence.run.selectedAssetAndVersion, true);
  assert.equal(evidence.run.sourceEventsSha256, expectedSourceEventsSha256);
  assert.equal(evidence.run.sourceEventsSha256.length, 64);
  if (sourceEventsPath) {
    const sourceEventsHash = createHash('sha256').update(await readFile(sourceEventsPath)).digest('hex');
    assert.equal(sourceEventsHash, expectedSourceEventsSha256, 'optional source events file matches the recorded hash');
  }
  assert.equal(evidence.run.firstFrame.completed, true);
  assert.equal(evidence.run.retirementAck.received, true);
  assert.equal(evidence.run.retirementAck.action, 'retired');
  assert.deepEqual(evidence.run.browserErrors, { console: [], page: [], runtime: [], blocked: [] });
  assert.equal(evidence.limits.visualQuality, 'not-reviewed');
  assert.equal(evidence.limits.normalAudioListening, 'not_run');
  assert.equal(evidence.limits.adoption, 'unknown');
  assert.equal(evidence.limits.gameIntegration, 'not_connected');
  assert.equal(item.parentGalleryReplayEvidencePath, evidencePath);
  assert.equal(item.parentGalleryReplayEvidenceSha256, evidenceHash);
  assert.equal(item.technicalEvidenceSha256, evidenceHash);
});


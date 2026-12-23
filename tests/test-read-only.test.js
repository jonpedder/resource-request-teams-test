import test from 'node:test';
import assert from 'node:assert/strict';
import { assertReadOnlyRequest, installReadOnlyGuard } from '../src/test-read-only.js';

const service = 'https://services6.arcgis.com/org/arcgis/rest/services/Requests/FeatureServer/0';
const workflow = 'https://workflow.arcgis.com/org/item';

test('read-only guard allows queries and blocks feature and workflow changes', () => {
  assert.doesNotThrow(() => assertReadOnlyRequest(`${service}/query`, 'POST'));
  assert.doesNotThrow(() => assertReadOnlyRequest('https://publicsafety.maps.arcgis.com/sharing/rest/oauth2/token', 'POST'));
  assert.doesNotThrow(() => assertReadOnlyRequest(`${workflow}/jobs/search`, 'POST'));
  assert.doesNotThrow(() => assertReadOnlyRequest(`${workflow}/jobs/abc?extProps=true`, 'GET'));
  for (const operation of ['addFeatures', 'updateFeatures', 'deleteFeatures', 'applyEdits']) {
    assert.throws(() => assertReadOnlyRequest(`${service}/${operation}`, 'POST'), /disabled/);
  }
  assert.throws(() => assertReadOnlyRequest(`${workflow}/jobTemplates/t/job`, 'POST'), /disabled/);
  assert.throws(() => assertReadOnlyRequest(`${workflow}/jobs/abc/comments`, 'POST'), /disabled/);
  assert.throws(() => assertReadOnlyRequest(`${workflow}/jobs/abc/action`, 'POST'), /disabled/);
});

test('installed guard rejects blocked fetch and workflow notification sockets before they are sent', async () => {
  const sent = [];
  class FakeSocket { constructor(url) { this.url = url; } }
  const target = {
    location: new URL('https://jonpedder.github.io/resource-request-teams-test/index.html'),
    fetch: async (url, init) => { sent.push([String(url), init?.method]); return { ok: true }; },
    WebSocket: FakeSocket
  };
  installReadOnlyGuard(target);
  await target.fetch(`${service}/query`, { method: 'POST' });
  await assert.rejects(target.fetch(`${service}/updateFeatures`, { method: 'POST' }), /disabled/);
  await assert.rejects(target.fetch(`${workflow}/jobs/abc/action`, { method: 'POST' }), /disabled/);
  assert.deepEqual(sent, [[`${service}/query`, 'POST']]);
  assert.throws(() => new target.WebSocket('wss://workflow.arcgis.com/org/item/notificationWs'), /disabled/);
  assert.equal(new target.WebSocket('wss://example.test/socket').url, 'wss://example.test/socket');
});

test('every application page loads the read-only guard before its app scripts', async () => {
  const { readFile } = await import('node:fs/promises');
  for (const [page, script] of [['index.html', 'src/app.js'], ['approval.html', 'src/approval.js'], ['settings.html', 'src/settings-auth.js']]) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    const guard = html.indexOf('src="./src/test-read-only.js');
    assert.ok(guard > 0, page);
    assert.ok(guard < html.indexOf(`src="./${script}`), page);
  }
});

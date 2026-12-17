import test from 'node:test';
import assert from 'node:assert/strict';
import presets from './studio-presets.js';

test('atmosphere presets cover nocturne, daylight, and sunset with lighting configs', () => {
  for (const key of ['nocturne', 'daylight', 'sunset']) {
    const a = presets.getAtmospherePreset(key);
    assert.equal(a.id, key);
    assert.equal(typeof a.clearColor, 'number');
    assert.equal(typeof a.keyIntensity, 'number');
    assert.equal(Array.isArray(a.keyPos), true);
    assert.equal(a.keyPos.length, 3);
  }
  assert.equal(presets.getAtmospherePreset('unknown').id, 'nocturne');
});

test('camera presets provide overview, walkthrough, and topdown viewpoints', () => {
  const overview = presets.getCameraPreset('overview');
  const walk = presets.getCameraPreset('walkthrough');
  const top = presets.getCameraPreset('topdown');

  assert.ok(walk.posDesktop[1] < overview.posDesktop[1], 'walkthrough should sit lower than overview');
  assert.ok(top.posDesktop[1] > overview.posDesktop[1], 'topdown should sit higher than overview');
  assert.equal(presets.getCameraPreset('invalid').id, 'overview');
});

test('room signatures map distinct props and theme cycling wraps around engine palettes', () => {
  assert.equal(presets.getRoomSignature('coral').propType, 'studio_easel');
  assert.equal(presets.getRoomSignature('indigo').propType, 'neural_crystal');
  assert.equal(presets.getRoomSignature('emerald').propType, 'server_rack');
  assert.equal(presets.getRoomSignature('sky').propType, 'holo_chart');

  let cur = presets.THEME_ORDER[0];
  const visited = new Set([cur]);
  for (let i = 0; i < presets.THEME_ORDER.length; i++) {
    cur = presets.getNextThemeKey(cur);
    visited.add(cur);
  }
  assert.equal(visited.size, presets.THEME_ORDER.length);
  assert.equal(cur, presets.THEME_ORDER[0]);
});

test('quick chat prompts return tailored bilingual prompts per room theme', () => {
  const faPrompts = presets.getQuickChatPrompts({ title: 'اتاق طراحی', theme: 'coral' }, 'fa');
  const enPrompts = presets.getQuickChatPrompts({ title: 'Design Studio', theme: 'coral' }, 'en');
  assert.equal(faPrompts.length, 3);
  assert.equal(enPrompts.length, 3);
  assert.notEqual(faPrompts[0], enPrompts[0]);
});

test('computeWorkspaceMetrics computes accurate ratios from real workspace state', () => {
  const wf = {
    id: 'wf-1',
    rooms: [
      { id: 'r1', tools: [{ enabled: true }, { enabled: true }, { enabled: false }] },
      { id: 'r2', tools: [{ enabled: true }] },
    ],
  };
  const runs = [
    { status: 'approved' },
    { status: 'pending_review' },
  ];
  const metrics = presets.computeWorkspaceMetrics({
    workflows: [wf],
    activeWorkflow: wf,
    runs,
    docs: [{ id: 'd1' }, { id: 'd2' }],
  });

  assert.equal(metrics.activeRoomCount, 2);
  assert.equal(metrics.totalTools, 4);
  assert.equal(metrics.enabledTools, 3);
  assert.equal(metrics.enabledRatioPct, 75);
  assert.equal(metrics.capacityRatioPct, 50);
  assert.equal(metrics.approvalRatioPct, 50);
  assert.equal(metrics.docCount, 2);
});

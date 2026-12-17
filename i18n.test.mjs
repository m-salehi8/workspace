import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const i18n = require('./i18n.js');
const wfEngine = require('./workflow-engine.js');
const platformStore = require('./platform-store.js');

function createMemStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

test('loadLang and setLang persist language and return correct direction', () => {
  const storage = createMemStorage();
  assert.equal(i18n.loadLang(storage, ''), 'fa');
  assert.equal(i18n.getDir('fa'), 'rtl');

  assert.equal(i18n.setLang('en', storage), 'en');
  assert.equal(i18n.getLang(), 'en');
  assert.equal(i18n.getDir(), 'ltr');
  assert.equal(i18n.loadLang(storage, ''), 'en');

  // Query parameter overrides storage
  assert.equal(i18n.loadLang(storage, '?lang=fa'), 'fa');
  assert.equal(i18n.loadLang(storage, '?lang=en'), 'en');
});

test('t() interpolates variables and matches every key across FA and EN', () => {
  const faKeys = Object.keys(i18n.STRINGS.fa);
  const enKeys = Object.keys(i18n.STRINGS.en);
  for (const key of faKeys) {
    assert.ok(key in i18n.STRINGS.en, `Missing EN translation for key: ${key}`);
  }
  for (const key of enKeys) {
    assert.ok(key in i18n.STRINGS.fa, `Missing FA translation for key: ${key}`);
  }

  assert.equal(i18n.t('roomCount', { n: 3 }, 'en'), '3 rooms');
  assert.equal(i18n.t('archBotAppliedToast', { name: 'SQL Bot', room: 'Data' }, 'en'), 'Bot "SQL Bot" added to "Data"');
  assert.equal(i18n.formatNum(42, 'en'), '42');
  assert.notEqual(i18n.formatNum(42, 'fa'), '42');
});

test('localizeToolCatalogItem and localizeRoomTemplate translate items in English', () => {
  const item = platformStore.TOOL_CATALOG[0];
  const enItem = i18n.localizeToolCatalogItem(item, 'en');
  assert.equal(enItem.id, item.id);
  assert.equal(enItem.category, 'Research');
  assert.notEqual(enItem.name, item.name);

  const faItem = i18n.localizeToolCatalogItem(item, 'fa');
  assert.equal(faItem.name, item.name);

  const tpl = wfEngine.ROOM_TEMPLATES[0];
  const enTpl = i18n.localizeRoomTemplate(tpl, 'en');
  assert.equal(enTpl.title, 'Operations & Sprint Team');
  assert.ok(enTpl.tools.length > 0);
});

test('default workflows, platform state, and tool execution support English locale', () => {
  const enWfs = wfEngine.createDefaultWorkflows('en');
  assert.ok(enWfs.length >= 2);
  assert.match(enWfs[0].name, /Product Launch/);

  const enPlatform = platformStore.createDefaultPlatformState('en');
  assert.match(enPlatform.workspaces[0].name, /Nova Product Team/);
  assert.ok(enPlatform.runs.length >= 1);
  assert.ok(enPlatform.knowledgeDocs.length >= 1);

  const out = wfEngine.executeTool(
    { name: 'SQL Runner', kind: 'analysis.stats' },
    'Weekly retention analysis',
    '',
    'en',
  );
  assert.match(out.text, /Weekly retention analysis/);
  assert.match(out.text, /BigQuery|SQL|Average/i);
});

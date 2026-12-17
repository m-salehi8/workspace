import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const NovaData = require('./nova-data.js');
const NovaTemplates = require('./nova-templates.js');
const NovaExecutionEngine = require('./nova-execution-engine.js');
const NovaAIManager = require('./nova-ai-manager.js');

function makeMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    dump: () => Object.fromEntries(map.entries()),
  };
}

test('NovaData boots coherent Nova Product Team demo workspace and persists changes', () => {
  const mem = makeMemoryStorage();
  const store = NovaData.createStore(mem);
  const ws = store.getActiveWorkspace();

  assert.equal(ws.rooms.length, 4);
  assert.equal(ws.agents.length, 12);
  assert.equal(ws.tools.length, 17);
  assert.equal(ws.integrations.length, 11);
  assert.equal(ws.workflows.length, 3);
  assert.equal(ws.tasks.length, 20);
  assert.equal(ws.executions.length, 10);
  assert.equal(ws.approvals.length, 5);
  assert.equal(ws.knowledgeDocs.length, 7);

  // Separate Agent & Tool entities: modify personality & tools and reload
  const ag = ws.agents[0];
  store.updateAgent(ag.id, {
    personality: NovaData.L('دقیق و تیزبین', 'Sharp and pragmatic'),
    toolIds: ['tool-web-intel', 'tool-sql-analytics', 'tool-notion-sync'],
  });

  const reloaded = NovaData.createStore(mem);
  const reloadedAg = reloaded.getActiveWorkspace().agents.find((a) => a.id === ag.id);
  assert.equal(reloadedAg.personality.en, 'Sharp and pragmatic');
  assert.deepEqual(reloadedAg.toolIds, ['tool-web-intel', 'tool-sql-analytics', 'tool-notion-sync']);
});

test('NovaData migrates legacy workspaces and preserves user workspaces on demo reset', () => {
  const legacyPayload = {
    workspaces: [
      {
        id: 'ws-custom-legacy',
        name: 'Legacy Marketing Co',
        workflows: [
          {
            id: 'wf-leg-1',
            name: 'Legacy Flow',
            rooms: [{ id: 'r1', title: 'Research', role: 'Insights', theme: 'sky', tools: [{ id: 't1', name: 'Scout Bot' }] }],
            connections: [],
          },
        ],
      },
    ],
  };
  const mem = makeMemoryStorage({ nova_platform_final_v2: JSON.stringify(legacyPayload) });
  const store = NovaData.createStore(mem);
  assert.equal(store.getState().workspaces.length, 2);
  assert.ok(store.getState().workspaces.some((w) => w.id === 'legacy-ws-custom-legacy'));

  // Export & import validation
  const exported = store.exportWorkspaceJson(store.getActiveWorkspace().id);
  const bad = store.importWorkspaceJson('{"bad":true}');
  assert.equal(bad.ok, false);
  const good = store.importWorkspaceJson(exported);
  assert.equal(good.ok, true);
  assert.equal(store.getState().workspaces.length, 3);

  // Reset demo preserves user workspaces
  store.resetDemoWorkspace();
  assert.equal(store.getState().workspaces.length, 3);
});

test('NovaTemplates provides all 10 complete virtual company templates and installs non-destructively', () => {
  const templates = NovaTemplates.listTemplates();
  assert.equal(templates.length, 10);

  const store = NovaData.createStore(makeMemoryStorage());
  const beforeCount = store.getState().workspaces.length;

  templates.forEach((tpl) => {
    const built = NovaTemplates.buildWorkspaceFromTemplate(tpl.id);
    assert.ok(built, `Template ${tpl.id} should build`);
    assert.ok(built.rooms.length >= 2);
    assert.ok(built.agents.length >= 3);
    assert.ok(built.workflows.length >= 1);
    assert.ok(built.knowledgeDocs.length >= 1);
  });

  const installed = store.installWorkspaceObject(NovaTemplates.buildWorkspaceFromTemplate(templates[0].id));
  assert.equal(store.getState().workspaces.length, beforeCount + 1);
  assert.equal(store.getActiveWorkspace().id, installed.id);
});

test('NovaExecutionEngine validates graphs, pauses for approval, handles revision diff, completes and replays', () => {
  const store = NovaData.createStore(makeMemoryStorage());
  const ws = store.getActiveWorkspace();
  const wf = store.getActiveWorkflow(ws);

  const valOk = NovaExecutionEngine.validateWorkflow(wf, ws);
  assert.equal(valOk.valid, true);

  const valBad = NovaExecutionEngine.validateWorkflow({ nodes: [{ id: 'a', type: 'agent' }], edges: [] }, ws);
  assert.equal(valBad.valid, false);
  assert.ok(valBad.errors.some((e) => e.code === 'MISSING_START'));

  const exec = NovaExecutionEngine.createController(store);
  const run = exec.start(wf.id, { speed: 'instant', scenario: 'human_approval' });
  assert.ok(run);
  assert.equal(exec.getLiveState().status, 'waiting_approval');

  const aprId = exec.getLiveState().pendingApprovalId;
  assert.ok(aprId, 'Should create a pending human approval');

  // Request a revision -> generates diff and re-queues pending
  const revRes = exec.requestRevision(aprId, 'Sharpen pricing guarantee', ws.agents[0].id, { instant: true });
  assert.ok(revRes.revisionTask);
  const updatedApr = ws.approvals.find((a) => a.id === aprId);
  assert.equal(updatedApr.status, 'pending');
  assert.equal(updatedApr.revisionCount, 1);
  assert.ok(updatedApr.previousOutput, 'Revision should store previousOutput for diff');

  // Approve revised output -> completes execution & saves report to KB
  const docsBefore = ws.knowledgeDocs.length;
  exec.approveApproval(aprId, 'Looks great');
  assert.equal(exec.getLiveState().status, 'completed');
  assert.equal(run.status, 'completed');
  assert.ok(run.reportMarkdown && run.reportMarkdown.en.includes('Final Execution Report'));
  assert.ok(ws.knowledgeDocs.length >= docsBefore);

  // Non-destructive replay controller
  const replay = NovaExecutionEngine.createReplayController(run);
  const f0 = replay.getFrame();
  assert.equal(f0.index, 0);
  const f1 = replay.next();
  assert.equal(f1.index, 1);
  assert.equal(replay.prev().index, 0);
  replay.destroy();
});

test('NovaAIManager parses Persian and English commands across delegate/execute/build modes and updates analytics', () => {
  const store = NovaData.createStore(makeMemoryStorage());
  const exec = NovaExecutionEngine.createController(store);
  const ws = store.getActiveWorkspace();

  const planEn = NovaAIManager.createExecutionPlan('Create a complete marketing campaign for our new travel application.', ws, 'delegate', 'en');
  assert.equal(planEn.mode, 'delegate');
  assert.ok(planEn.tasks.length >= 3);
  assert.ok(planEn.estimatedCostUsd > 0);

  const planFa = NovaAIManager.createExecutionPlan('یک تیم پشتیبانی و تیکت جدید بساز', ws, 'build', 'fa');
  assert.equal(planFa.mode, 'build');
  assert.ok(planFa.tasks.length >= 2);

  const tasksBefore = ws.tasks.length;
  const launched = NovaAIManager.confirmAndLaunchPlan(planEn, store, exec);
  assert.ok(launched.tasks.length >= 3);
  assert.equal(ws.tasks.length, tasksBefore + launched.tasks.length);

  // Deterministic agent playground reply & meeting summary
  const reply = NovaAIManager.generateAgentReply(ws.agents[0], 'Summarize travel checkout risks', 'en', ws);
  assert.ok(reply.rawText.length > 20);
  assert.ok(Array.isArray(reply.toolCalls));

  const analytics = store.computeAnalytics();
  assert.ok(analytics.totalExecutions >= 10);
  assert.ok(analytics.totalTokens > 0);
  assert.equal(analytics.costByRoom.length, 4);
});

test('connectUserApp keeps a browser-side link from an app to rooms', () => {
  const mem = makeMemoryStorage();
  const store = NovaData.createStore(mem);
  const ws = store.getActiveWorkspace();
  const roomIds = ws.rooms.slice(0, 2).map((room) => room.id);
  const before = ws.integrations.length;

  const linked = store.connectUserApp({
    id: 'int-slack',
    name: 'Slack',
    category: 'communication',
    accountLabel: 'اسلک تیم محصول',
    roomIds,
    description: NovaData.L('پیام کانال', 'Channel message'),
    trigger: NovaData.L('پیام تازه', 'New message'),
    action: NovaData.L('خلاصه بساز', 'Write a summary'),
  });

  assert.equal(linked.status, 'connected');
  assert.equal(linked.userConnected, true);
  assert.equal(linked.accountLabel, 'اسلک تیم محصول');
  assert.deepEqual(linked.boundRoomIds, roomIds);
  assert.equal(linked.recipe.trigger.fa, 'پیام تازه');
  assert.equal(ws.integrations.length, before);

  const created = store.connectUserApp({
    id: 'int-user-webhook',
    name: 'وب‌هوک خودت',
    accountLabel: 'فرم سایت',
    roomIds: [roomIds[0], 'missing-room'],
    trigger: 'رویداد فرم',
    action: 'اتاق برمی‌دارد',
  });
  assert.equal(created.boundRoomIds.length, 1);
  assert.equal(ws.integrations.length, before + 1);

  const reloaded = NovaData.createStore(mem);
  const slack = reloaded.getActiveWorkspace().integrations.find((item) => item.id === 'int-slack');
  assert.equal(slack.accountLabel, 'اسلک تیم محصول');
  assert.equal(slack.userConnected, true);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const store = require('./platform-store.js');
const engine = require('./workflow-engine.js');

test('createDefaultPlatformState seeds rich final-product runs, docs, and room chats', () => {
  const st = store.createDefaultPlatformState();
  assert.ok(st.runs.length >= 5);
  assert.ok(st.knowledgeDocs.length >= 4);
  assert.ok(Object.keys(st.chats).length >= 4);
  assert.ok(store.TOOL_CATALOG.length >= 12);
});

test('updateRunStatus transitions pending review runs to approved or needs_revision with notes', () => {
  const st = store.createDefaultPlatformState();
  const pending = st.runs.find((r) => r.status === 'pending_review');
  assert.ok(pending);

  const res = store.updateRunStatus(st, pending.id, 'approved', 'تأیید نهایی تیم محصول');
  assert.equal(res.ok, true);
  const updated = res.state.runs.find((r) => r.id === pending.id);
  assert.equal(updated.status, 'approved');
  assert.equal(updated.reviewNote, 'تأیید نهایی تیم محصول');

  const bad = store.updateRunStatus(st, pending.id, 'invalid_status');
  assert.equal(bad.ok, false);
});

test('addKnowledgeDoc, toggleDocRoomAccess, and deleteKnowledgeDoc preserve immutability and invariants', () => {
  const st = store.createDefaultPlatformState();
  const added = store.addKnowledgeDoc(st, {
    title: 'یادداشت جلسه راهبردی.md',
    type: 'یادداشت',
    content: 'جمع‌بندی نکات کلیدی جلسه برنامه‌ریزی سه‌ماهه چهارم.',
    rooms: ['room-research'],
  });
  assert.equal(added.ok, true);
  assert.equal(added.state.knowledgeDocs.length, st.knowledgeDocs.length + 1);

  const toggled = store.toggleDocRoomAccess(added.state, added.doc.id, 'room-design');
  const docAfterToggle = toggled.knowledgeDocs.find((d) => d.id === added.doc.id);
  assert.deepEqual(docAfterToggle.rooms, ['room-research', 'room-design']);

  const afterDelete = store.deleteKnowledgeDoc(toggled, added.doc.id);
  assert.equal(afterDelete.knowledgeDocs.length, st.knowledgeDocs.length);
});

test('recordCompletedRun respects requireApprovalGate and formats clean Markdown export', () => {
  const st = store.createDefaultPlatformState();
  const defaultWorkflows = engine.createDefaultWorkflows();
  const wfState = { workflows: defaultWorkflows, activeWorkflowId: defaultWorkflows[0].id };
  const wf = wfState.workflows[0];
  const next = store.recordCompletedRun(st, {
    workflowId: wf.id,
    workflowName: wf.name,
    brief: 'کمپین تست نهایی',
    wavesCount: 3,
    roomOutputs: [
      {
        roomId: 'room-design',
        roomTitle: 'اتاق استودیو طراحی',
        theme: 'coral',
        status: 'done',
        items: [{ toolId: 'design.palette', toolName: 'پالت‌ساز رنگ', text: 'خروجی نمونه', swatches: ['#0F766E'] }],
      },
    ],
  });
  assert.equal(next.runs[0].status, 'pending_review');
  const md = store.formatRunMarkdown(next.runs[0]);
  assert.ok(md.includes('کمپین تست نهایی'));
  assert.ok(md.includes('#0F766E'));

  const metrics = store.computeDashboardMetrics(wfState, next);
  assert.ok(metrics.workflowsCount >= 2);
  assert.ok(metrics.pendingReviewsCount >= 1);
});

test('loadPlatformState starts empty on clean storage and supports workspace CRUD with isolation', () => {
  const mem = new Map();
  const mockStorage = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => mem.set(k, v),
  };

  const fresh = store.loadPlatformState(mockStorage);
  assert.deepEqual(fresh.workspaces, []);
  assert.equal(fresh.activeWorkspaceId, null);
  assert.deepEqual(fresh.runs, []);
  assert.deepEqual(fresh.knowledgeDocs, []);

  const ws1 = store.createWorkspace(fresh, { name: 'تیم اول', ownerName: 'سارا', ownerRole: 'طراح' });
  assert.equal(ws1.ok, true);
  assert.equal(ws1.state.workspaces.length, 1);
  assert.equal(ws1.state.activeWorkspaceId, ws1.workspace.id);

  let s1 = store.recordCompletedRun(ws1.state, {
    workflowId: 'wf-1',
    workflowName: 'ورک‌فلو ۱',
    brief: 'تست اول',
    wavesCount: 1,
    roomOutputs: [],
  });
  const docRes = store.addKnowledgeDoc(s1, { title: 'سند ۱', type: 'بریف', content: 'متن اول', rooms: [] });
  s1 = docRes.state;
  assert.equal(store.getWorkspaceRuns(s1).length, 1);
  assert.equal(store.getWorkspaceDocs(s1).length, 1);

  const ws2 = store.createWorkspace(s1, { name: 'تیم دوم', ownerName: 'علی' });
  assert.equal(ws2.ok, true);
  assert.equal(ws2.state.workspaces.length, 2);
  assert.equal(store.getWorkspaceRuns(ws2.state).length, 0);
  assert.equal(store.getWorkspaceDocs(ws2.state).length, 0);

  const backToWs1 = store.switchWorkspace(ws2.state, ws1.workspace.id);
  assert.equal(backToWs1.ok, true);
  assert.equal(store.getWorkspaceRuns(backToWs1.state).length, 1);
  assert.equal(store.getWorkspaceDocs(backToWs1.state).length, 1);

  const deleted = store.deleteWorkspace(backToWs1.state, ws1.workspace.id);
  assert.equal(deleted.ok, true);
  assert.equal(deleted.state.workspaces.length, 1);
  assert.equal(deleted.state.activeWorkspaceId, ws2.workspace.id);
  assert.equal(deleted.state.runs.length, 0);
  assert.equal(deleted.state.knowledgeDocs.length, 0);
});


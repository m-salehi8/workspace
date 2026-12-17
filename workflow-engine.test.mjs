import test from 'node:test';
import assert from 'node:assert/strict';
import engine from './workflow-engine.js';

test('validateWorkflowGraph groups parallel agent rooms into topological execution waves', () => {
  const wf = engine.createDefaultWorkflows()[0];
  const res = engine.validateWorkflowGraph(wf);
  assert.equal(res.valid, true);
  assert.equal(res.waves.length, 3);
  assert.deepEqual(res.waves[0], ['room-research']);
  assert.deepEqual(res.waves[1].sort(), ['room-analysis', 'room-design']);
  assert.deepEqual(res.waves[2], ['room-writing']);
});

test('addEdge rejects self-loops and cyclic edges while allowing valid DAG edges', () => {
  const wf = engine.createDefaultWorkflows()[0];

  const selfLoop = engine.addEdge(wf, 'room-research', 'room-research');
  assert.equal(selfLoop.ok, false);

  const cycle = engine.addEdge(wf, 'room-writing', 'room-research');
  assert.equal(cycle.ok, false);

  const valid = engine.addEdge(wf, 'room-analysis', 'room-design');
  assert.equal(valid.ok, true);
  assert.equal(engine.validateWorkflowGraph(valid.workflow).valid, true);
});

test('addRoomToWorkflow and tool-bot mutations maintain room and bot invariants', () => {
  const wf = engine.createDefaultWorkflows()[0];
  const added = engine.addRoomToWorkflow(wf, {
    title: 'اتاق برنامه‌ریزی',
    role: 'ایجنت زمان‌بندی',
    theme: 'emerald',
    connectFromId: 'room-research',
  });
  assert.equal(added.ok, true);
  assert.equal(added.workflow.rooms.length, 5);
  assert.equal(
    added.workflow.edges.some((e) => e.from === 'room-research' && e.to === added.roomId),
    true,
  );

  const withBot = engine.addToolBotToRoom(added.workflow, added.roomId, {
    name: 'بات زمان‌سنج',
    desc: 'محاسبه زمان اسپرینت',
    accessory: 'sprout',
  });
  assert.equal(withBot.ok, true);
  const targetRoom = withBot.workflow.rooms.find((r) => r.id === added.roomId);
  assert.equal(targetRoom.tools.length, 3);

  const toggled = engine.toggleToolBotEnabled(withBot.workflow, added.roomId, withBot.toolId);
  assert.equal(toggled.ok, true);
  assert.equal(toggled.enabled, false);

  const removed = engine.removeToolBotFromRoom(toggled.workflow, added.roomId, withBot.toolId);
  assert.equal(removed.ok, true);
  assert.equal(removed.workflow.rooms.find((r) => r.id === added.roomId).tools.length, 2);
});

test('executeTool produces deterministic Persian results and palette swatches', () => {
  const paletteOut = engine.executeTool(
    { id: 'design.palette', name: 'پالت‌ساز رنگ', kind: 'design.palette' },
    'اپلیکیشن سفر نوا',
  );
  assert.equal(Array.isArray(paletteOut.swatches), true);
  assert.equal(paletteOut.swatches.length, 3);
  assert.match(paletteOut.text, /پالت رنگ/);

  const growthOut = engine.executeTool(
    { id: 'analysis.change', name: 'سنجش رشد', kind: 'analysis.change' },
    'رشد از ۸۰ به ۱۲۰',
  );
  assert.match(growthOut.text, /۵۰٪/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const wfEngine = require('./workflow-engine.js');
const platformStore = require('./platform-store.js');
const archEngine = require('./architect-engine.js');

test('normalizeArchitectResponse sanitizes invalid fields and clamps proposals cleanly', () => {
  const normalized = archEngine.normalizeArchitectResponse({
    reply: 'Here is a room proposal.',
    analysis: {
      detectedIntent: 'room',
      summary: 'Adding a QA room with two bots',
      suggestedFollowUps: ['Add a security bot', 'Connect to Launch room', 'Extra 3', 'Extra 4'],
    },
    proposals: [
      {
        id: 'p1',
        kind: 'room',
        title: 'QA & Release Room',
        rationale: 'Ensures every release passes automated checks.',
        room: {
          title: 'QA & Release',
          role: 'Automated testing & PR review',
          theme: 'invalid-theme',
          tools: [
            { name: 'PR Reviewer', desc: 'Checks diffs', kind: 'qa.audit', accessory: 'invalid-acc' },
          ],
        },
      },
      { kind: 'unknown-kind', title: 'Should drop' },
    ],
  });

  assert.equal(normalized.proposals.length, 1);
  assert.equal(normalized.analysis.suggestedFollowUps.length, 3);
  assert.equal(normalized.proposals[0].room.theme, 'sky');
  assert.equal(normalized.proposals[0].room.tools[0].accessory, 'glasses');
});

test('applyProposal creates a full workspace from an empty state', () => {
  const wfState = wfEngine.createEmptyState();
  const platformState = platformStore.createEmptyPlatformState();

  const res = archEngine.applyProposal({
    proposal: {
      id: 'ws-1',
      kind: 'workspace',
      title: 'Growth Studio',
      rationale: 'Full startup marketing workspace',
      workspace: {
        name: 'Growth Studio',
        ownerRole: 'Head of Growth',
        workflowName: 'SEO Launch Engine',
        brief: 'Grow organic signups by 40%',
        rooms: [
          {
            key: 'r1',
            title: 'Keyword Research',
            role: 'Topic discovery',
            theme: 'sky',
            tools: [{ name: 'Perplexity Scout', desc: 'Finds topics', kind: 'research.source', accessory: 'glasses' }],
          },
          {
            key: 'r2',
            title: 'Content & Publish',
            role: 'Drafting and publishing',
            theme: 'teal',
            tools: [{ name: 'Ahrefs Editor', desc: 'Optimizes SEO', kind: 'writing.summary', accessory: 'headphones' }],
          },
        ],
        edges: [{ from: 'r1', to: 'r2' }],
      },
    },
    wfState,
    platformState,
    lang: 'en',
  });

  assert.equal(res.ok, true);
  assert.equal(res.platformState.workspaces.length, 1);
  assert.equal(res.platformState.workspaces[0].name, 'Growth Studio');
  assert.equal(res.wfState.workflows.length, 1);
  assert.equal(res.wfState.workflows[0].rooms.length, 2);
  assert.equal(res.wfState.workflows[0].edges.length, 1);

  const ctx = archEngine.buildWorkspaceContext(res.wfState, res.platformState);
  assert.equal(ctx.hasWorkspace, true);
  assert.equal(ctx.workspaceName, 'Growth Studio');
  assert.equal(ctx.activeWorkflow.rooms.length, 2);
});

test('applyProposal adds a room with upstream edge and adds a bot into a chosen room', () => {
  let wfState = wfEngine.createEmptyState();
  let platformState = platformStore.createEmptyPlatformState();

  // First add a room (should auto-bootstrap workspace & workflow cleanly)
  const roomRes1 = archEngine.applyProposal({
    proposal: {
      id: 'room-1',
      kind: 'room',
      title: 'Research Room',
      room: {
        title: 'Research Room',
        role: 'Market intelligence',
        theme: 'sky',
        tools: [{ name: 'Web Scout', desc: 'Collects signals', kind: 'research.source', accessory: 'glasses' }],
      },
    },
    wfState,
    platformState,
    lang: 'en',
  });
  assert.equal(roomRes1.ok, true);
  wfState = roomRes1.wfState;
  platformState = roomRes1.platformState;
  const firstRoomId = roomRes1.createdRoomId;

  // Add second room connected from first room
  const roomRes2 = archEngine.applyProposal({
    proposal: {
      id: 'room-2',
      kind: 'room',
      title: 'Design Room',
      room: {
        title: 'Design Room',
        role: 'UI systems',
        theme: 'coral',
        tools: [],
      },
    },
    wfState,
    platformState,
    connectFromRoomIdOverride: firstRoomId,
    lang: 'en',
  });
  assert.equal(roomRes2.ok, true);
  wfState = roomRes2.wfState;
  platformState = roomRes2.platformState;
  const activeWf = wfState.workflows[0];
  assert.equal(activeWf.rooms.length, 2);
  assert.equal(activeWf.edges.length, 1);
  assert.equal(activeWf.edges[0].from, firstRoomId);
  assert.equal(activeWf.edges[0].to, roomRes2.createdRoomId);

  // Add a bot into the second room
  const botRes = archEngine.applyProposal({
    proposal: {
      id: 'bot-1',
      kind: 'bot',
      title: 'Figma Token Bot',
      rationale: 'Creates accessible color palettes',
      bot: {
        name: 'Figma Token Bot',
        desc: 'Builds accessible color scales',
        kind: 'design.palette',
        accessory: 'beret',
      },
    },
    wfState,
    platformState,
    targetRoomIdOverride: roomRes2.createdRoomId,
    lang: 'en',
  });
  assert.equal(botRes.ok, true);
  assert.equal(botRes.targetRoomTitle, 'Design Room');
  const designRoom = botRes.wfState.workflows[0].rooms.find((r) => r.id === roomRes2.createdRoomId);
  assert.equal(designRoom.tools.length, 1);
  assert.equal(designRoom.tools[0].name, 'Figma Token Bot');
});

test('applyProposal returns clear error when adding a bot without any rooms', () => {
  const wfState = wfEngine.createEmptyState();
  const platformState = platformStore.createEmptyPlatformState();

  const res = archEngine.applyProposal({
    proposal: {
      id: 'bot-no-room',
      kind: 'bot',
      title: 'Orphan Bot',
      bot: { name: 'Orphan Bot', desc: 'Needs a room', kind: 'custom', accessory: 'star' },
    },
    wfState,
    platformState,
    lang: 'en',
  });

  assert.equal(res.ok, false);
  assert.match(res.error, /Create a room first/);
});

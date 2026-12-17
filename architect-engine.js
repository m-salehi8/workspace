// Pure logic engine for "Tell Me to Build" ("بهم بگو تا بسازم") AI Architect.
// Builds workspace context snapshots, validates/normalizes proposals, and applies them deterministically.
// Shared between browser runtime (window.NovaArchitectEngine) and Node unit tests.

(function (root, factory) {
  const api = factory(
    typeof module === 'object' && module.exports ? require('./workflow-engine.js') : root.NovaWorkflowEngine,
    typeof module === 'object' && module.exports ? require('./platform-store.js') : root.NovaPlatformStore,
  );
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.NovaArchitectEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function (wfEngine, platformStore) {
  const VALID_THEMES = ['sky', 'indigo', 'coral', 'teal', 'emerald', 'rose'];
  const VALID_ACCESSORIES = ['glasses', 'hexhud', 'beret', 'headphones', 'sprout', 'radar', 'stylus', 'star'];
  const VALID_KINDS = new Set(['bot', 'room', 'workflow', 'workspace']);

  function clampStr(value, maxLen, fallback = '') {
    const clean = String(value ?? '').trim();
    if (!clean) return fallback;
    return clean.slice(0, maxLen);
  }

  function sanitizeToolSpec(raw, idx = 0) {
    const name = clampStr(raw?.name, 36, `Agent ${idx + 1}`);
    const desc = clampStr(raw?.desc, 96, '');
    const kind = clampStr(raw?.kind, 32, 'custom');
    const accessory = VALID_ACCESSORIES.includes(raw?.accessory)
      ? raw.accessory
      : VALID_ACCESSORIES[idx % VALID_ACCESSORIES.length];
    return {
      name,
      desc,
      kind,
      accessory,
      enabled: true,
    };
  }

  function sanitizeRoomSpec(raw, idx = 0) {
    const theme = VALID_THEMES.includes(raw?.theme) ? raw.theme : VALID_THEMES[idx % VALID_THEMES.length];
    const tools = Array.isArray(raw?.tools)
      ? raw.tools.slice(0, 4).map((t, tIdx) => sanitizeToolSpec(t, tIdx))
      : [];
    return {
      key: clampStr(raw?.key, 24, `r${idx + 1}`),
      title: clampStr(raw?.title, 34, `Room ${idx + 1}`),
      role: clampStr(raw?.role, 64, ''),
      theme,
      tools,
    };
  }

  function normalizeProposal(raw, idx = 0) {
    if (!raw || typeof raw !== 'object') return null;
    const kind = VALID_KINDS.has(raw.kind) ? raw.kind : null;
    if (!kind) return null;

    const base = {
      id: clampStr(raw.id, 32, `prop-${Date.now().toString(36)}-${idx}`),
      kind,
      title: clampStr(raw.title, 48, 'Proposal'),
      rationale: clampStr(raw.rationale, 200, ''),
      targetRoomId: clampStr(raw.targetRoomId, 48, ''),
      connectFromRoomId: clampStr(raw.connectFromRoomId, 48, ''),
    };

    if (kind === 'bot') {
      if (!raw.bot || typeof raw.bot !== 'object') return null;
      return { ...base, bot: sanitizeToolSpec(raw.bot, 0) };
    }
    if (kind === 'room') {
      if (!raw.room || typeof raw.room !== 'object') return null;
      return { ...base, room: sanitizeRoomSpec(raw.room, 0) };
    }
    if (kind === 'workflow') {
      if (!raw.workflow || typeof raw.workflow !== 'object') return null;
      const rooms = Array.isArray(raw.workflow.rooms)
        ? raw.workflow.rooms.slice(0, 6).map((r, rIdx) => sanitizeRoomSpec(r, rIdx))
        : [];
      const edges = Array.isArray(raw.workflow.edges)
        ? raw.workflow.edges
            .filter((e) => e && typeof e.from === 'string' && typeof e.to === 'string' && e.from !== e.to)
            .slice(0, 12)
            .map((e) => ({ from: e.from, to: e.to }))
        : [];
      return {
        ...base,
        workflow: {
          name: clampStr(raw.workflow.name, 44, base.title),
          brief: clampStr(raw.workflow.brief, 140, ''),
          rooms,
          edges,
        },
      };
    }
    if (kind === 'workspace') {
      if (!raw.workspace || typeof raw.workspace !== 'object') return null;
      const rooms = Array.isArray(raw.workspace.rooms)
        ? raw.workspace.rooms.slice(0, 6).map((r, rIdx) => sanitizeRoomSpec(r, rIdx))
        : [];
      const edges = Array.isArray(raw.workspace.edges)
        ? raw.workspace.edges
            .filter((e) => e && typeof e.from === 'string' && typeof e.to === 'string' && e.from !== e.to)
            .slice(0, 12)
            .map((e) => ({ from: e.from, to: e.to }))
        : [];
      return {
        ...base,
        workspace: {
          name: clampStr(raw.workspace.name, 40, base.title),
          ownerRole: clampStr(raw.workspace.ownerRole, 40, ''),
          workflowName: clampStr(raw.workspace.workflowName, 44, base.title),
          brief: clampStr(raw.workspace.brief, 140, ''),
          rooms,
          edges,
        },
      };
    }
    return null;
  }

  function normalizeArchitectResponse(payload) {
    const proposals = Array.isArray(payload?.proposals)
      ? payload.proposals.map((p, i) => normalizeProposal(p, i)).filter(Boolean)
      : [];
    return {
      reply: clampStr(payload?.reply, 2000, ''),
      analysis: {
        detectedIntent: clampStr(payload?.analysis?.detectedIntent, 24, proposals[0]?.kind || 'clarify'),
        summary: clampStr(payload?.analysis?.summary, 240, ''),
        suggestedFollowUps: Array.isArray(payload?.analysis?.suggestedFollowUps)
          ? payload.analysis.suggestedFollowUps
              .map((s) => clampStr(s, 120, ''))
              .filter(Boolean)
              .slice(0, 3)
          : [],
      },
      proposals,
    };
  }

  function buildWorkspaceContext(wfState, platformState) {
    const ws =
      platformState?.workspaces?.find((w) => w.id === platformState.activeWorkspaceId) ||
      platformState?.workspaces?.[0] ||
      null;
    if (!ws) {
      return { hasWorkspace: false, workspaceName: '', activeWorkflow: null };
    }
    const wsWorkflows = (wfState?.workflows || []).filter((w) => w.workspaceId === ws.id);
    const activeWf = wsWorkflows.find((w) => w.id === wfState?.activeWorkflowId) || wsWorkflows[0] || null;
    return {
      hasWorkspace: true,
      workspaceId: ws.id,
      workspaceName: platformState?.settings?.orgName || ws.name,
      workflowsCount: wsWorkflows.length,
      activeWorkflow: activeWf
        ? {
            id: activeWf.id,
            name: activeWf.name,
            brief: activeWf.brief || '',
            rooms: (activeWf.rooms || []).map((r) => ({
              id: r.id,
              title: r.title,
              role: r.role,
              theme: r.theme,
              toolsCount: (r.tools || []).length,
              toolNames: (r.tools || []).map((t) => t.name),
            })),
          }
        : null,
    };
  }

  function populateWorkflowFromSpec(baseWf, roomsSpec, edgesSpec, engine) {
    let wf = baseWf;
    const keyToId = new Map();
    for (let i = 0; i < Math.min(roomsSpec.length, engine.CAMPUS_SLOTS.length); i++) {
      const rSpec = roomsSpec[i];
      const toolsWithIds = (rSpec.tools || []).slice(0, 4).map((t, idx) => ({
        id: `t-${Date.now().toString(36)}-${i}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        name: t.name,
        desc: t.desc || rSpec.role || t.name,
        kind: t.kind || 'custom',
        accessory: t.accessory || engine.BOT_ACCESSORIES[idx % engine.BOT_ACCESSORIES.length],
        enabled: true,
      }));
      const res = engine.addRoomToWorkflow(wf, {
        title: rSpec.title,
        role: rSpec.role || rSpec.title,
        theme: rSpec.theme,
        tools: toolsWithIds,
      });
      if (res.ok) {
        wf = res.workflow;
        keyToId.set(rSpec.key || `r${i + 1}`, res.roomId);
      }
    }
    for (const edge of edgesSpec || []) {
      const fromId = keyToId.get(edge.from);
      const toId = keyToId.get(edge.to);
      if (fromId && toId && fromId !== toId) {
        const eRes = engine.addEdge(wf, fromId, toId);
        if (eRes.ok) wf = eRes.workflow;
      }
    }
    return wf;
  }

  function applyProposal({
    proposal,
    wfState,
    platformState,
    targetRoomIdOverride = '',
    connectFromRoomIdOverride = '',
    lang = 'fa',
    engine = wfEngine,
    store = platformStore,
  }) {
    const norm = normalizeProposal(proposal, 0);
    if (!norm) {
      return {
        ok: false,
        error: lang === 'en' ? 'Invalid proposal structure.' : 'ساختار پیشنهاد معتبر نیست.',
        wfState,
        platformState,
      };
    }

    const activeWs =
      platformState?.workspaces?.find((w) => w.id === platformState.activeWorkspaceId) ||
      platformState?.workspaces?.[0] ||
      null;

    // 1. Full Workspace Proposal
    if (norm.kind === 'workspace') {
      const spec = norm.workspace;
      const wsRes = store.createWorkspace(platformState, {
        name: spec.name,
        ownerName: platformState?.settings?.userName || (lang === 'en' ? 'Workspace Lead' : 'سازنده فضا'),
        ownerRole: spec.ownerRole || platformState?.settings?.userRole || (lang === 'en' ? 'Workflow Architect' : 'طراح ورک‌فلو'),
        plan: lang === 'en' ? 'AI-Architected Workspace' : 'فضای کاری هوشمند',
      });
      if (!wsRes.ok) return { ok: false, error: wsRes.error, wfState, platformState };

      const wfRes = engine.createWorkflow(wfState, {
        name: spec.workflowName || spec.name,
        brief: spec.brief || '',
        workspaceId: wsRes.workspace.id,
      });
      if (!wfRes.ok) return { ok: false, error: wfRes.error, wfState, platformState };

      const builtWf = populateWorkflowFromSpec(wfRes.workflow, spec.rooms, spec.edges, engine);
      const nextWfState = {
        ...wfRes.state,
        workflows: wfRes.state.workflows.map((w) => (w.id === builtWf.id ? builtWf : w)),
        activeWorkflowId: builtWf.id,
      };
      return {
        ok: true,
        wfState: nextWfState,
        platformState: wsRes.state,
        createdWorkspaceId: wsRes.workspace.id,
        createdWorkflowId: builtWf.id,
        createdRoomId: builtWf.rooms[0]?.id || null,
        appliedName: wsRes.workspace.name,
        focusNav: 'canvas',
      };
    }

    // For workflow / room / bot, ensure a workspace exists (create one cleanly if empty)
    let workingPlatform = platformState;
    let workingWfState = wfState;
    let ws = activeWs;
    if (!ws) {
      const wsRes = store.createWorkspace(workingPlatform, {
        name: lang === 'en' ? 'Nova Studio Workspace' : 'فضای کاری استودیو نوا',
        ownerName: lang === 'en' ? 'Workspace Lead' : 'سازنده فضا',
        ownerRole: lang === 'en' ? 'Workflow Architect' : 'طراح ورک‌فلو',
      });
      if (!wsRes.ok) return { ok: false, error: wsRes.error, wfState, platformState };
      workingPlatform = wsRes.state;
      ws = wsRes.workspace;
    }

    // 2. Workflow Proposal
    if (norm.kind === 'workflow') {
      const spec = norm.workflow;
      const wfRes = engine.createWorkflow(workingWfState, {
        name: spec.name,
        brief: spec.brief || '',
        workspaceId: ws.id,
      });
      if (!wfRes.ok) return { ok: false, error: wfRes.error, wfState, platformState };

      const builtWf = populateWorkflowFromSpec(wfRes.workflow, spec.rooms, spec.edges, engine);
      const nextWfState = {
        ...wfRes.state,
        workflows: wfRes.state.workflows.map((w) => (w.id === builtWf.id ? builtWf : w)),
        activeWorkflowId: builtWf.id,
      };
      return {
        ok: true,
        wfState: nextWfState,
        platformState: workingPlatform,
        createdWorkflowId: builtWf.id,
        createdRoomId: builtWf.rooms[0]?.id || null,
        appliedName: builtWf.name,
        focusNav: 'canvas',
      };
    }

    // Ensure an active workflow exists in the active workspace
    const wsWorkflows = (workingWfState.workflows || []).filter((w) => w.workspaceId === ws.id);
    let activeWf = wsWorkflows.find((w) => w.id === workingWfState.activeWorkflowId) || wsWorkflows[0] || null;
    if (!activeWf) {
      const wfRes = engine.createWorkflow(workingWfState, {
        name: lang === 'en' ? 'Main Workflow' : 'ورک‌فلو اصلی',
        workspaceId: ws.id,
      });
      if (!wfRes.ok) return { ok: false, error: wfRes.error, wfState, platformState };
      workingWfState = wfRes.state;
      activeWf = wfRes.workflow;
    }

    // 3. Room Proposal
    if (norm.kind === 'room') {
      const spec = norm.room;
      const connectFromId = connectFromRoomIdOverride || norm.connectFromRoomId || null;
      const validFrom = connectFromId && activeWf.rooms.some((r) => r.id === connectFromId) ? connectFromId : null;
      const toolsWithIds = (spec.tools || []).slice(0, 4).map((t, idx) => ({
        id: `t-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        name: t.name,
        desc: t.desc || spec.role || t.name,
        kind: t.kind || 'custom',
        accessory: t.accessory || engine.BOT_ACCESSORIES[idx % engine.BOT_ACCESSORIES.length],
        enabled: true,
      }));
      const res = engine.addRoomToWorkflow(activeWf, {
        title: spec.title,
        role: spec.role || (lang === 'en' ? 'Specialized Agent Team' : 'تیم تخصصی ورک‌فلو'),
        theme: spec.theme,
        tools: toolsWithIds,
        connectFromId: validFrom,
      });
      if (!res.ok) return { ok: false, error: res.error, wfState, platformState };

      const nextWfState = {
        ...workingWfState,
        workflows: workingWfState.workflows.map((w) => (w.id === activeWf.id ? res.workflow : w)),
        activeWorkflowId: activeWf.id,
      };
      return {
        ok: true,
        wfState: nextWfState,
        platformState: workingPlatform,
        createdRoomId: res.roomId,
        appliedName: spec.title,
        focusNav: 'canvas',
      };
    }

    // 4. Bot Proposal
    if (norm.kind === 'bot') {
      const targetId = targetRoomIdOverride || norm.targetRoomId || activeWf.rooms.find((r) => r.tools.length < 4)?.id;
      const targetRoom = activeWf.rooms.find((r) => r.id === targetId);
      if (!targetRoom) {
        return {
          ok: false,
          error:
            lang === 'en'
              ? 'No available room found in this workflow. Create a room first.'
              : 'اتاقی برای افزودن این بات پیدا نشد. ابتدا یک اتاق بسازید.',
          wfState,
          platformState,
        };
      }
      const res = engine.addToolBotToRoom(activeWf, targetRoom.id, {
        name: norm.bot.name,
        desc: norm.bot.desc || norm.rationale,
        kind: norm.bot.kind,
        accessory: norm.bot.accessory,
      });
      if (!res.ok) return { ok: false, error: res.error, wfState, platformState };

      const nextWfState = {
        ...workingWfState,
        workflows: workingWfState.workflows.map((w) => (w.id === activeWf.id ? res.workflow : w)),
        activeWorkflowId: activeWf.id,
      };
      return {
        ok: true,
        wfState: nextWfState,
        platformState: workingPlatform,
        createdRoomId: targetRoom.id,
        targetRoomTitle: targetRoom.title,
        createdToolId: res.toolId,
        appliedName: norm.bot.name,
        focusNav: 'canvas',
      };
    }

    return { ok: false, error: 'Unsupported proposal type', wfState, platformState };
  }

  return {
    normalizeProposal,
    normalizeArchitectResponse,
    buildWorkspaceContext,
    applyProposal,
  };
});

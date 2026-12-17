(function (root, factory) {
  const seed = typeof module === 'object' && module.exports ? require('./nova-seed.js') : root.NovaSeed;
  const api = factory(seed);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.NovaData = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (S) {
  'use strict';

  const UNIFIED_STORAGE_KEY = 'nova_studio_unified_v3';
  const LEGACY_STORE_KEY = 'nova_platform_final_v2';
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const { L, pick, uid, dayFromNow } = S;

  function createEmptyWorkspace(name, firstWorkflowName) {
    const wfId = uid('wf');
    return {
      id: uid('ws'),
      isDemo: false,
      name: typeof name === 'object' ? name : L(name || 'فضای کاری جدید', name || 'New Workspace'),
      subtitle: L('فضای کاری سفارشی', 'Custom AI Organization'),
      industry: L('عمومی', 'General'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      activeWorkflowId: wfId,
      rooms: [],
      agents: [],
      tools: S.createDefaultTools(),
      integrations: S.createDefaultIntegrations(),
      mcpServers: S.createDefaultMcpServers(),
      knowledgeDocs: [],
      workflows: [
        {
          id: wfId,
          name: typeof firstWorkflowName === 'object' ? firstWorkflowName : L(firstWorkflowName || 'ورک‌فلو اول', firstWorkflowName || 'First Workflow'),
          description: L('ورک‌فلو آماده طراحی', 'Ready-to-design workflow'),
          status: 'draft',
          updatedAt: new Date().toISOString(),
          nodes: [
            { id: 'n-start', type: 'start', x: 90, y: 180, label: L('شروع', 'Start'), config: {} },
            { id: 'n-end', type: 'end', x: 520, y: 180, label: L('پایان', 'End'), config: {} },
          ],
          edges: [{ id: 'e-init', from: 'n-start', to: 'n-end', label: '' }],
          groups: [],
          comments: [],
          versions: [{ id: uid('ver'), name: L('نسخه ۱', 'v1'), createdAt: new Date().toISOString(), note: L('ایجاد اولیه', 'Initial version') }],
        },
      ],
      tasks: [],
      executions: [],
      approvals: [],
      conversations: [
        {
          id: uid('conv'),
          type: 'ai_manager',
          title: L('مدیر مرکزی هوش مصنوعی نوا', 'Nova Central AI Manager'),
          pinned: true,
          participantAgentIds: [],
          roomId: null,
          relatedWorkflowId: wfId,
          updatedAt: new Date().toISOString(),
          messages: [{
            id: uid('msg'),
            senderType: 'manager',
            senderName: L('مدیر هوشمند نوا', 'Nova AI Manager'),
            text: L('فضای کاری جدید آماده است. از قالب‌ها شروع کنید یا هدف خود را بنویسید تا تیم و ورک‌فلو را بسازم.', 'Your workspace is ready. Pick a template or describe your goal to build your AI team and workflow.'),
            at: new Date().toISOString(),
            reactions: [],
          }],
        },
      ],
      meetings: [],
      notifications: [],
      activityEvents: [],
      members: [
        { id: 'mem-owner', name: L('شما', 'You'), email: 'owner@workspace.local', role: 'owner', status: 'active', permissions: ['manage_workspace', 'approve_outputs', 'edit_workflows', 'manage_agents', 'manage_tools'] },
      ],
    };
  }

  function migrateLegacyWorkspaces(storage) {
    const migrated = [];
    if (!storage || typeof storage.getItem !== 'function') return migrated;
    try {
      const raw = storage.getItem(LEGACY_STORE_KEY);
      if (!raw) return migrated;
      const legacy = JSON.parse(raw);
      if (!legacy || !Array.isArray(legacy.workspaces)) return migrated;
      legacy.workspaces.forEach((lws) => {
        if (!lws || !lws.id || lws.id === 'ws-nova-product') return;
        const wfList = Array.isArray(lws.workflows) ? lws.workflows : [];
        const ws = createEmptyWorkspace(lws.name || 'Imported Workspace', wfList[0]?.name || 'Workflow');
        ws.id = `legacy-${lws.id}`;
        ws.subtitle = L('مهاجرت‌یافته از نسخه قبلی نوا', 'Migrated from previous Nova Studio');
        const roomMap = new Map();
        const agentMap = new Map();
        const newWorkflows = wfList.map((lwf, idx) => {
          const lrooms = Array.isArray(lwf.rooms) ? lwf.rooms : [];
          const nodes = [{ id: `n-start-${idx}`, type: 'start', x: 60, y: 180, label: L('شروع', 'Start'), config: {} }];
          const edges = [];
          lrooms.forEach((lr, rIdx) => {
            const rid = lr.id || `room-leg-${rIdx}`;
            if (!roomMap.has(rid)) {
              roomMap.set(rid, {
                id: rid, slot: Number.isFinite(lr.slot) ? lr.slot : roomMap.size,
                title: L(lr.title || `Room ${rIdx + 1}`, lr.title || `Room ${rIdx + 1}`),
                role: L(lr.role || 'Specialized Room', lr.role || 'Specialized Room'),
                theme: lr.theme || 'teal', accentColor: '#0d9488', icon: 'layers',
                furniturePreset: 'studio', lightingPreset: 'crisp', seatingPreset: 'cluster',
              });
            }
            (lr.tools || []).forEach((lt, tIdx) => {
              const aid = `agent-${rid}-${lt.id || tIdx}`;
              if (!agentMap.has(aid)) {
                agentMap.set(aid, S.makeAgent({
                  id: aid, roomId: rid, nameFa: lt.name || `Agent ${tIdx + 1}`, nameEn: lt.name || `Agent ${tIdx + 1}`,
                  titleFa: lr.title || 'متخصص هوش مصنوعی', titleEn: lr.title || 'AI Specialist',
                  deptFa: lr.title || 'عمومی', deptEn: lr.title || 'General',
                  descFa: lt.desc || 'کارمند مهاجرت‌یافته', descEn: lt.desc || 'Migrated AI employee',
                  persFa: 'دقیق و همراه', persEn: 'Focused and helpful', color: '#2dd4bf',
                  acc: lt.accessory || 'visor', botKind: lt.botKind || 'assistant',
                  prompt: `You are ${lt.name || 'an AI specialist'} in ${lr.title || 'Nova Studio'}.`,
                }));
              }
            });
            const nodeId = `n-room-${rid}`;
            nodes.push({ id: nodeId, type: 'room', x: 260 + rIdx * 230, y: 180, label: L(lr.title || rid, lr.title || rid), roomId: rid, config: {} });
            if (rIdx === 0) edges.push({ id: uid('e'), from: `n-start-${idx}`, to: nodeId, label: '' });
          });
          (lwf.connections || []).forEach((c) => {
            edges.push({ id: uid('e'), from: `n-room-${c.from}`, to: `n-room-${c.to}`, label: c.label || '' });
          });
          const endId = `n-end-${idx}`;
          nodes.push({ id: endId, type: 'end', x: 260 + lrooms.length * 230, y: 180, label: L('پایان', 'End'), config: {} });
          if (lrooms.length) edges.push({ id: uid('e'), from: `n-room-${lrooms[lrooms.length - 1].id}`, to: endId, label: '' });
          return {
            id: lwf.id || uid('wf'), name: L(lwf.name || `Workflow ${idx + 1}`, lwf.name || `Workflow ${idx + 1}`),
            description: L(lwf.description || '', lwf.description || ''), status: 'active', updatedAt: new Date().toISOString(),
            nodes, edges, groups: [], comments: [],
            versions: [{ id: uid('ver'), name: L('نسخه مهاجرت‌یافته', 'Migrated v1'), createdAt: new Date().toISOString(), note: L('انتقال خودکار', 'Auto-migrated') }],
          };
        });
        ws.rooms = Array.from(roomMap.values());
        ws.agents = Array.from(agentMap.values());
        if (newWorkflows.length) {
          ws.workflows = newWorkflows;
          ws.activeWorkflowId = newWorkflows[0].id;
        }
        migrated.push(ws);
      });
    } catch (_err) {
      // Ignore malformed legacy storage safely
    }
    return migrated;
  }

  function validateWorkspaceImport(payload) {
    if (!payload || typeof payload !== 'object') return { ok: false, error: 'Invalid JSON payload' };
    const ws = payload.workspace && typeof payload.workspace === 'object' ? payload.workspace : payload;
    if (!ws.name) return { ok: false, error: 'Missing workspace name' };
    if (!Array.isArray(ws.rooms)) return { ok: false, error: 'Missing rooms array' };
    if (!Array.isArray(ws.agents)) return { ok: false, error: 'Missing agents array' };
    if (!Array.isArray(ws.workflows)) return { ok: false, error: 'Missing workflows array' };
    return { ok: true, workspace: ws };
  }

  function computeAnalytics(ws) {
    if (!ws) {
      return {
        totalExecutions: 0, activeExecutions: 0, successRate: 0, failedRate: 0, avgDurationSec: 0,
        totalTokens: 0, estimatedCostUsd: 0, activeAgents: 0, busyAgents: 0, pendingApprovals: 0,
        tasksCompleted: 0, tasksOverdue: 0, toolCallsTotal: 0, roomUtilizationPct: 0, activeWorkflows: 0,
        executionTrend: [], tokenSeries: [], costByRoom: [], agentLeaderboard: [], workflowRates: [],
        taskDistribution: [], roomUtilization: [],
      };
    }
    const execs = ws.executions || [];
    const totalExecutions = execs.length;
    const completedExecs = execs.filter((e) => e.status === 'completed').length;
    const failedExecs = execs.filter((e) => e.status === 'failed' || e.status === 'rejected').length;
    const activeExecutions = execs.filter((e) => e.status === 'running' || e.status === 'waiting_approval').length;
    const successRate = totalExecutions ? Math.round((completedExecs / totalExecutions) * 1000) / 10 : 0;
    const failedRate = totalExecutions ? Math.round((failedExecs / totalExecutions) * 1000) / 10 : 0;
    const avgDurationSec = totalExecutions
      ? Math.round((execs.reduce((s, e) => s + (e.durationMs || 0), 0) / totalExecutions) / 100) / 10
      : 0;
    const totalTokens = (ws.agents || []).reduce((s, a) => s + (a.metrics?.tokensUsed || 0), 0) + execs.reduce((s, e) => s + (e.totalTokens || 0), 0);
    const estimatedCostUsd = Math.round(((ws.agents || []).reduce((s, a) => s + (a.metrics?.estimatedCostUsd || 0), 0) + execs.reduce((s, e) => s + (e.estimatedCostUsd || 0), 0)) * 100) / 100;
    const activeAgents = (ws.agents || []).filter((a) => a.enabled && !a.archived).length;
    const busyAgents = (ws.agents || []).filter((a) => ['working', 'thinking', 'waiting', 'approval_required'].includes(a.status)).length;
    const pendingApprovals = (ws.approvals || []).filter((a) => a.status === 'pending' || a.status === 'revision_requested').length;
    const tasks = ws.tasks || [];
    const tasksCompleted = tasks.filter((t) => t.status === 'completed').length;
    const today = new Date().toISOString().slice(0, 10);
    const tasksOverdue = tasks.filter((t) => t.status !== 'completed' && t.dueDate && t.dueDate < today).length;
    const toolCallsTotal = (ws.tools || []).reduce((s, tl) => s + (tl.callCount || 0), 0);
    const activeWorkflows = (ws.workflows || []).filter((w) => w.status !== 'archived').length;

    const costByRoom = (ws.rooms || []).map((room) => {
      const rAgents = (ws.agents || []).filter((a) => a.roomId === room.id);
      const cost = Math.round(rAgents.reduce((s, a) => s + (a.metrics?.estimatedCostUsd || 0), 0) * 100) / 100;
      const tokens = rAgents.reduce((s, a) => s + (a.metrics?.tokensUsed || 0), 0);
      const tasksDone = rAgents.reduce((s, a) => s + (a.metrics?.tasksCompleted || 0), 0);
      const activeCount = rAgents.filter((a) => a.enabled && !a.archived).length;
      const utilization = activeCount ? Math.min(98, Math.round(46 + tasksDone * 0.45)) : 0;
      return { roomId: room.id, title: room.title, color: room.accentColor || '#0d9488', cost, tokens, tasksDone, utilization };
    });
    const roomUtilizationPct = costByRoom.length ? Math.round(costByRoom.reduce((s, r) => s + r.utilization, 0) / costByRoom.length) : 0;

    const agentLeaderboard = (ws.agents || [])
      .filter((a) => !a.archived)
      .map((a) => ({
        agentId: a.id, name: a.name, roomId: a.roomId, status: a.status,
        tasksCompleted: a.metrics?.tasksCompleted || 0, successRate: a.metrics?.successRate || 0,
        tokensUsed: a.metrics?.tokensUsed || 0, costUsd: a.metrics?.estimatedCostUsd || 0,
      }))
      .sort((a, b) => b.tasksCompleted - a.tasksCompleted);

    const workflowRates = (ws.workflows || []).map((wf) => {
      const wfExecs = execs.filter((e) => e.workflowId === wf.id);
      const ok = wfExecs.filter((e) => e.status === 'completed').length;
      return { workflowId: wf.id, name: wf.name, total: wfExecs.length, successRate: wfExecs.length ? Math.round((ok / wfExecs.length) * 100) : 100 };
    });

    const taskDistribution = S.TASK_COLUMNS.map((col) => ({
      id: col.id, fa: col.fa, en: col.en, color: col.color,
      count: tasks.filter((t) => t.status === col.id).length,
    }));

    const baseRuns = Math.max(2, Math.round(totalExecutions / 3));
    const executionTrend = ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'D-1', 'Today'].map((day, idx) => {
      const total = idx === 6 ? Math.max(1, totalExecutions) : Math.max(1, baseRuns + ((idx * 3) % 5) - 1);
      const completed = Math.max(0, total - (idx % 3 === 1 ? 1 : 0));
      return { label: day, total, completed, failed: Math.max(0, total - completed) };
    });

    const tokenSeries = executionTrend.map((pt, idx) => ({
      label: pt.label,
      tokens: Math.round((totalTokens / 14) * (0.72 + ((idx * 2 + 1) % 5) * 0.22)),
    }));

    return {
      totalExecutions, activeExecutions, successRate, failedRate, avgDurationSec,
      totalTokens, estimatedCostUsd, activeAgents, busyAgents, pendingApprovals,
      tasksCompleted, tasksOverdue, toolCallsTotal, roomUtilizationPct, activeWorkflows,
      executionTrend, tokenSeries, costByRoom, agentLeaderboard, workflowRates,
      taskDistribution, roomUtilization: costByRoom,
    };
  }

  function createStore(storage) {
    const storeApi = storage || (typeof window !== 'undefined' ? window.localStorage : null);
    const listeners = new Set();

    function loadInitialState() {
      if (storeApi && typeof storeApi.getItem === 'function') {
        try {
          const raw = storeApi.getItem(UNIFIED_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.workspaces) && parsed.workspaces.length > 0) {
              parsed.preferences = Object.assign({
                theme: 'dark', compactSidebar: false, performanceMode: 'high', simSpeed: '1x', demoScenario: 'human_approval',
              }, parsed.preferences || {});
              return parsed;
            }
          }
        } catch (_err) {
          // Fall through to clean state
        }
      }
      const demo = S.createNovaProductWorkspace();
      const legacy = migrateLegacyWorkspaces(storeApi);
      return {
        version: 3,
        activeWorkspaceId: demo.id,
        workspaces: [demo, ...legacy],
        preferences: { theme: 'dark', compactSidebar: false, performanceMode: 'high', simSpeed: '1x', demoScenario: 'human_approval' },
      };
    }

    let state = loadInitialState();

    function persist() {
      if (storeApi && typeof storeApi.setItem === 'function') {
        try { storeApi.setItem(UNIFIED_STORAGE_KEY, JSON.stringify(state)); } catch (_err) { /* ignore quota */ }
      }
    }

    function notify(eventType, detail) {
      persist();
      listeners.forEach((fn) => {
        try { fn(state, eventType, detail); } catch (_err) { /* resilient */ }
      });
    }

    const getState = () => state;
    const getActiveWorkspace = () => state.workspaces.find((w) => w.id === state.activeWorkspaceId) || state.workspaces[0] || null;
    const getActiveWorkflow = (ws) => {
      const t = ws || getActiveWorkspace();
      return t ? (t.workflows.find((w) => w.id === t.activeWorkflowId) || t.workflows[0] || null) : null;
    };
    const touch = (ws) => { if (ws) ws.updatedAt = new Date().toISOString(); };

    function addActivity(ws, type, actor, message, roomId) {
      if (!ws) return;
      ws.activityEvents.unshift({
        id: uid('act'), type,
        actor: typeof actor === 'object' ? actor : L(actor, actor),
        message: typeof message === 'object' ? message : L(message, message),
        at: new Date().toISOString(), roomId: roomId || null,
      });
      if (ws.activityEvents.length > 80) ws.activityEvents.length = 80;
    }

    function addNotification(ws, type, title, body, targetView, targetId) {
      if (!ws) return;
      ws.notifications.unshift({
        id: uid('ntf'), type,
        title: typeof title === 'object' ? title : L(title, title),
        body: typeof body === 'object' ? body : L(body, body),
        read: false, at: new Date().toISOString(), targetView: targetView || 'overview', targetId: targetId || null,
      });
      if (ws.notifications.length > 50) ws.notifications.length = 50;
    }

    function switchWorkspace(wsId) {
      if (!state.workspaces.some((w) => w.id === wsId)) return null;
      state.activeWorkspaceId = wsId;
      notify('workspace:switch', { wsId });
      return getActiveWorkspace();
    }

    function createWorkspace(name, firstWorkflowName) {
      const ws = createEmptyWorkspace(name, firstWorkflowName);
      state.workspaces.push(ws);
      state.activeWorkspaceId = ws.id;
      notify('workspace:create', { wsId: ws.id });
      return ws;
    }

    function installWorkspaceObject(wsObj) {
      const copy = clone(wsObj);
      copy.id = uid('ws');
      copy.isDemo = false;
      copy.createdAt = new Date().toISOString();
      copy.updatedAt = copy.createdAt;
      state.workspaces.push(copy);
      state.activeWorkspaceId = copy.id;
      notify('workspace:install', { wsId: copy.id });
      return copy;
    }

    function renameWorkspace(wsId, newName) {
      const ws = state.workspaces.find((w) => w.id === wsId);
      if (!ws) return null;
      ws.name = typeof newName === 'object' ? newName : L(newName, newName);
      touch(ws);
      notify('workspace:rename', { wsId });
      return ws;
    }

    function duplicateWorkspace(wsId) {
      const src = state.workspaces.find((w) => w.id === wsId);
      if (!src) return null;
      const copy = clone(src);
      copy.id = uid('ws');
      copy.isDemo = false;
      copy.name = L(`${pick(src.name, 'fa')} (کپی)`, `${pick(src.name, 'en')} (Copy)`);
      copy.createdAt = new Date().toISOString();
      copy.updatedAt = copy.createdAt;
      state.workspaces.push(copy);
      state.activeWorkspaceId = copy.id;
      notify('workspace:duplicate', { wsId: copy.id });
      return copy;
    }

    function deleteWorkspace(wsId) {
      if (state.workspaces.length <= 1) return false;
      state.workspaces = state.workspaces.filter((w) => w.id !== wsId);
      if (state.activeWorkspaceId === wsId) state.activeWorkspaceId = state.workspaces[0].id;
      notify('workspace:delete', { wsId });
      return true;
    }

    function resetDemoWorkspace() {
      const fresh = S.createNovaProductWorkspace();
      const idx = state.workspaces.findIndex((w) => w.id === 'ws-nova-product' || w.isDemo);
      if (idx >= 0) state.workspaces[idx] = fresh;
      else state.workspaces.unshift(fresh);
      state.activeWorkspaceId = fresh.id;
      notify('workspace:reset_demo', { wsId: fresh.id });
      return fresh;
    }

    function exportWorkspaceJson(wsId) {
      const ws = state.workspaces.find((w) => w.id === (wsId || state.activeWorkspaceId));
      return ws ? JSON.stringify({ schemaVersion: 3, exportedAt: new Date().toISOString(), workspace: ws }, null, 2) : null;
    }

    function importWorkspaceJson(jsonText) {
      let parsed;
      try { parsed = typeof jsonText === 'string' ? JSON.parse(jsonText) : jsonText; }
      catch (_err) { return { ok: false, error: 'Malformed JSON file' }; }
      const check = validateWorkspaceImport(parsed);
      if (!check.ok) return check;
      return { ok: true, workspace: installWorkspaceObject(check.workspace) };
    }

    function createRoom(input) {
      const ws = getActiveWorkspace();
      if (!ws) return null;
      const used = new Set(ws.rooms.map((r) => r.slot));
      let slot = 0;
      while (used.has(slot)) slot += 1;
      const room = {
        id: input.id || uid('room'),
        slot: Number.isFinite(input.slot) ? input.slot : slot,
        title: typeof input.title === 'object' ? input.title : L(input.title || 'اتاق جدید', input.title || 'New Room'),
        role: typeof input.role === 'object' ? input.role : L(input.role || 'دپارتمان تخصصی', input.role || 'Specialized Department'),
        theme: input.theme || 'teal', accentColor: input.accentColor || '#0d9488', icon: input.icon || 'layers',
        furniturePreset: input.furniturePreset || 'studio', lightingPreset: input.lightingPreset || 'crisp', seatingPreset: input.seatingPreset || 'cluster',
      };
      ws.rooms.push(room);
      addActivity(ws, 'room', L('کاربر', 'User'), L(`اتاق «${pick(room.title, 'fa')}» ایجاد شد`, `Created room "${pick(room.title, 'en')}"`), room.id);
      touch(ws);
      notify('room:create', { roomId: room.id });
      return room;
    }

    function updateRoom(roomId, patch) {
      const ws = getActiveWorkspace();
      const room = ws?.rooms.find((r) => r.id === roomId);
      if (!room) return null;
      Object.assign(room, patch);
      touch(ws);
      notify('room:update', { roomId });
      return room;
    }

    function createAgent(input) {
      const ws = getActiveWorkspace();
      if (!ws) return null;
      const targetRoomId = input.roomId || ws.rooms[0]?.id || null;
      const room = ws.rooms.find((r) => r.id === targetRoomId);
      const model = S.AI_MODELS.find((m) => m.id === (input.modelId || input.modelConfig?.modelId)) || S.AI_MODELS[0];
      const agent = {
        id: input.id || uid('agent'),
        roomId: targetRoomId,
        name: typeof input.name === 'object' ? input.name : L(input.name || 'کارمند جدید', input.name || 'New AI Employee'),
        jobTitle: typeof input.jobTitle === 'object' ? input.jobTitle : L(input.jobTitle || 'متخصص هوش مصنوعی', input.jobTitle || 'AI Specialist'),
        department: typeof input.department === 'object' ? input.department : (room ? room.title : L('عمومی', 'General')),
        description: typeof input.description === 'object' ? input.description : L(input.description || 'کارمند هوش مصنوعی آماده اجرای وظایف.', input.description || 'AI employee configured for collaborative workflows.'),
        personality: typeof input.personality === 'object' ? input.personality : L(input.personality || 'دقیق، شفاف و ساختارمند', input.personality || 'Clear, structured and dependable'),
        responsibilities: Array.isArray(input.responsibilities) ? input.responsibilities : [L('اجرای وظایف محول‌شده', 'Execute assigned workflow tasks')],
        systemPrompt: input.systemPrompt || `You are ${pick(input.name, 'en') || 'an AI specialist'} in Nova Studio.`,
        appearance: Object.assign({ accentColor: room?.accentColor || '#2dd4bf', accessory: 'visor', expression: 'focused', styleVariant: 'sleek', botKind: 'assistant' }, input.appearance || {}),
        modelConfig: Object.assign({ provider: model.provider, modelId: model.id, modelName: model.name, temperature: 0.35, maxTokens: 4096, contextWindow: model.contextWindow, outputFormat: 'markdown', retryPolicy: { maxRetries: 2, backoffMs: 1000 }, timeoutMs: 25000 }, input.modelConfig || {}),
        toolIds: Array.isArray(input.toolIds) ? [...input.toolIds] : ['tool-mcp-knowledge'],
        knowledgeDocIds: Array.isArray(input.knowledgeDocIds) ? [...input.knowledgeDocIds] : [],
        memorySettings: Object.assign({ shortTerm: true, longTerm: true, sharedWorkspace: true, entries: [] }, input.memorySettings || {}),
        permissions: Object.assign({ canCallTools: true, canWriteDocs: true, requiresApproval: false, canTriggerWorkflows: false }, input.permissions || {}),
        status: input.status || 'idle',
        currentTaskId: input.currentTaskId || null,
        enabled: input.enabled !== false,
        archived: false,
        metrics: Object.assign({ tasksCompleted: 0, successRate: 100, avgDurationSec: 32, tokensUsed: 0, estimatedCostUsd: 0 }, input.metrics || {}),
        activityLog: [{ at: new Date().toISOString(), action: L('به تیم اضافه شد', 'Joined the team') }],
      };
      ws.agents.push(agent);
      addActivity(ws, 'agent', agent.name, L('به عنوان کارمند جدید اضافه شد', 'Added as a new AI employee'), agent.roomId);
      touch(ws);
      notify('agent:create', { agentId: agent.id });
      return agent;
    }

    function updateAgent(agentId, patch) {
      const ws = getActiveWorkspace();
      const agent = ws?.agents.find((a) => a.id === agentId);
      if (!agent) return null;
      const p = Object.assign({}, patch);
      if (p.appearance) { agent.appearance = Object.assign({}, agent.appearance, p.appearance); delete p.appearance; }
      if (p.modelConfig) { agent.modelConfig = Object.assign({}, agent.modelConfig, p.modelConfig); delete p.modelConfig; }
      if (p.memorySettings) { agent.memorySettings = Object.assign({}, agent.memorySettings, p.memorySettings); delete p.memorySettings; }
      if (p.permissions) { agent.permissions = Object.assign({}, agent.permissions, p.permissions); delete p.permissions; }
      if (p.metrics) { agent.metrics = Object.assign({}, agent.metrics, p.metrics); delete p.metrics; }
      Object.assign(agent, p);
      if (p.roomId) {
        const rm = ws.rooms.find((r) => r.id === p.roomId);
        if (rm) agent.department = rm.title;
      }
      if (p.enabled === false) agent.status = 'disabled';
      if (p.enabled === true && agent.status === 'disabled') agent.status = 'idle';
      touch(ws);
      notify('agent:update', { agentId });
      return agent;
    }

    function duplicateAgent(agentId) {
      const ws = getActiveWorkspace();
      const src = ws?.agents.find((a) => a.id === agentId);
      if (!src) return null;
      const copy = clone(src);
      copy.id = uid('agent');
      copy.name = L(`${pick(src.name, 'fa')} ۲`, `${pick(src.name, 'en')} 2`);
      copy.status = 'idle';
      copy.currentTaskId = null;
      copy.archived = false;
      copy.metrics = { tasksCompleted: 0, successRate: 100, avgDurationSec: src.metrics.avgDurationSec, tokensUsed: 0, estimatedCostUsd: 0 };
      ws.agents.push(copy);
      touch(ws);
      notify('agent:duplicate', { agentId: copy.id });
      return copy;
    }

    function createTask(input) {
      const ws = getActiveWorkspace();
      if (!ws) return null;
      const task = {
        id: input.id || uid('task'),
        title: typeof input.title === 'object' ? input.title : L(input.title || 'تسک جدید', input.title || 'New Task'),
        description: typeof input.description === 'object' ? input.description : L(input.description || '', input.description || ''),
        status: input.status || 'ready',
        priority: input.priority || 'medium',
        assignedAgentId: input.assignedAgentId || null,
        roomId: input.roomId || null,
        dueDate: input.dueDate || dayFromNow(3),
        dependencies: Array.isArray(input.dependencies) ? input.dependencies : [],
        inputDocIds: Array.isArray(input.inputDocIds) ? input.inputDocIds : [],
        output: input.output || '',
        workflowId: input.workflowId || null,
        executionId: input.executionId || null,
        comments: Array.isArray(input.comments) ? input.comments : [],
        activity: [{ at: new Date().toISOString(), text: L('تسک ایجاد شد', 'Task created') }],
      };
      if (!task.roomId && task.assignedAgentId) {
        const ag = ws.agents.find((a) => a.id === task.assignedAgentId);
        if (ag) task.roomId = ag.roomId;
      }
      ws.tasks.unshift(task);
      addActivity(ws, 'task', L('کاربر', 'User'), L(`تسک «${pick(task.title, 'fa')}» ثبت شد`, `Created task "${pick(task.title, 'en')}"`), task.roomId);
      touch(ws);
      notify('task:create', { taskId: task.id });
      return task;
    }

    function updateTask(taskId, patch) {
      const ws = getActiveWorkspace();
      const task = ws?.tasks.find((t) => t.id === taskId);
      if (!task) return null;
      const prev = task.status;
      Object.assign(task, patch);
      if (patch.status && patch.status !== prev) {
        task.activity.unshift({ at: new Date().toISOString(), text: L(`تغییر وضعیت به ${patch.status}`, `Moved to ${patch.status}`) });
        if (task.assignedAgentId) {
          const ag = ws.agents.find((a) => a.id === task.assignedAgentId);
          if (ag && ag.enabled) {
            if (patch.status === 'in_progress') { ag.status = 'working'; ag.currentTaskId = task.id; }
            else if (patch.status === 'needs_approval') { ag.status = 'approval_required'; ag.currentTaskId = task.id; }
            else if (patch.status === 'completed') { ag.status = 'completed'; ag.metrics.tasksCompleted += 1; }
            else if (patch.status === 'failed') { ag.status = 'error'; }
            else if (patch.status === 'waiting') { ag.status = 'waiting'; }
          }
        }
      }
      touch(ws);
      notify('task:update', { taskId });
      return task;
    }

    function setActiveWorkflow(wfId) {
      const ws = getActiveWorkspace();
      if (!ws || !ws.workflows.some((w) => w.id === wfId)) return null;
      ws.activeWorkflowId = wfId;
      notify('workflow:select', { wfId });
      return getActiveWorkflow(ws);
    }

    function createWorkflow(input) {
      const ws = getActiveWorkspace();
      if (!ws) return null;
      const wf = {
        id: input.id || uid('wf'),
        name: typeof input.name === 'object' ? input.name : L(input.name || 'ورک‌فلو جدید', input.name || 'New Workflow'),
        description: typeof input.description === 'object' ? input.description : L(input.description || '', input.description || ''),
        status: 'active',
        updatedAt: new Date().toISOString(),
        nodes: Array.isArray(input.nodes) && input.nodes.length ? input.nodes : [
          { id: 'n-start', type: 'start', x: 80, y: 180, label: L('شروع', 'Start'), config: {} },
          { id: 'n-end', type: 'end', x: 520, y: 180, label: L('پایان', 'End'), config: {} },
        ],
        edges: Array.isArray(input.edges) ? input.edges : [{ id: uid('e'), from: 'n-start', to: 'n-end', label: '' }],
        groups: Array.isArray(input.groups) ? input.groups : [],
        comments: Array.isArray(input.comments) ? input.comments : [],
        versions: [{ id: uid('ver'), name: L('نسخه ۱', 'v1'), createdAt: new Date().toISOString(), note: L('ایجاد ورک‌فلو', 'Initial version') }],
      };
      ws.workflows.push(wf);
      ws.activeWorkflowId = wf.id;
      touch(ws);
      notify('workflow:create', { wfId: wf.id });
      return wf;
    }

    function updateWorkflow(wfId, updater) {
      const ws = getActiveWorkspace();
      const wf = ws?.workflows.find((w) => w.id === wfId);
      if (!wf) return null;
      if (typeof updater === 'function') updater(wf);
      else Object.assign(wf, updater);
      wf.updatedAt = new Date().toISOString();
      touch(ws);
      notify('workflow:update', { wfId });
      return wf;
    }

    function saveWorkflowVersion(wfId, name, note) {
      const ws = getActiveWorkspace();
      const wf = ws?.workflows.find((w) => w.id === wfId);
      if (!wf) return null;
      const ver = {
        id: uid('ver'),
        name: typeof name === 'object' ? name : L(name || `نسخه ${wf.versions.length + 1}`, name || `v${wf.versions.length + 1}`),
        note: typeof note === 'object' ? note : L(note || 'ذخیره دستی نسخه', note || 'Manual snapshot'),
        createdAt: new Date().toISOString(),
        snapshot: { nodes: clone(wf.nodes), edges: clone(wf.edges), groups: clone(wf.groups || []), comments: clone(wf.comments || []) },
      };
      wf.versions.unshift(ver);
      touch(ws);
      notify('workflow:version_save', { wfId, versionId: ver.id });
      return ver;
    }

    function restoreWorkflowVersion(wfId, versionId) {
      const ws = getActiveWorkspace();
      const wf = ws?.workflows.find((w) => w.id === wfId);
      const ver = wf?.versions.find((v) => v.id === versionId);
      if (!ver || !ver.snapshot) return false;
      wf.nodes = clone(ver.snapshot.nodes);
      wf.edges = clone(ver.snapshot.edges);
      wf.groups = clone(ver.snapshot.groups || []);
      wf.comments = clone(ver.snapshot.comments || []);
      wf.updatedAt = new Date().toISOString();
      touch(ws);
      notify('workflow:version_restore', { wfId, versionId });
      return true;
    }

    function createKnowledgeDoc(input) {
      const ws = getActiveWorkspace();
      if (!ws) return null;
      const doc = {
        id: input.id || uid('doc'),
        title: typeof input.title === 'object' ? input.title : L(input.title || 'سند جدید', input.title || 'New Document'),
        folder: input.folder || 'General',
        tags: Array.isArray(input.tags) ? input.tags : ['notes'],
        status: 'indexed',
        updatedAt: new Date().toISOString(),
        author: input.author || L('کاربر', 'User'),
        roomIds: Array.isArray(input.roomIds) ? input.roomIds : [],
        agentIds: Array.isArray(input.agentIds) ? input.agentIds : [],
        linkedWorkflowIds: Array.isArray(input.linkedWorkflowIds) ? input.linkedWorkflowIds : [],
        linkedConversationIds: Array.isArray(input.linkedConversationIds) ? input.linkedConversationIds : [],
        content: typeof input.content === 'object' ? input.content : L(input.content || '', input.content || ''),
        versions: [{ id: 'v1.0', at: new Date().toISOString(), note: L('ایجاد سند', 'Document created') }],
      };
      ws.knowledgeDocs.unshift(doc);
      addActivity(ws, 'doc', doc.author, L(`سند «${pick(doc.title, 'fa')}» ثبت شد`, `Added "${pick(doc.title, 'en')}" to Knowledge Base`), doc.roomIds[0] || null);
      touch(ws);
      notify('doc:create', { docId: doc.id });
      return doc;
    }

    function updateKnowledgeDoc(docId, patch) {
      const ws = getActiveWorkspace();
      const doc = ws?.knowledgeDocs.find((d) => d.id === docId);
      if (!doc) return null;
      Object.assign(doc, patch);
      doc.updatedAt = new Date().toISOString();
      if (patch.content) doc.versions.unshift({ id: `v1.${doc.versions.length}`, at: doc.updatedAt, note: L('ویرایش سند', 'Content edited') });
      touch(ws);
      notify('doc:update', { docId });
      return doc;
    }

    function deleteKnowledgeDoc(docId) {
      const ws = getActiveWorkspace();
      if (!ws) return false;
      ws.knowledgeDocs = ws.knowledgeDocs.filter((d) => d.id !== docId);
      ws.agents.forEach((a) => { a.knowledgeDocIds = a.knowledgeDocIds.filter((id) => id !== docId); });
      touch(ws);
      notify('doc:delete', { docId });
      return true;
    }

    function toggleTool(toolId, enabled) {
      const ws = getActiveWorkspace();
      const tl = ws?.tools.find((t) => t.id === toolId);
      if (!tl) return null;
      tl.enabled = typeof enabled === 'boolean' ? enabled : !tl.enabled;
      tl.status = tl.enabled ? 'connected' : 'disconnected';
      touch(ws);
      notify('tool:toggle', { toolId });
      return tl;
    }

    function createCustomTool(input) {
      const ws = getActiveWorkspace();
      if (!ws) return null;
      const tl = {
        id: uid('tool'),
        name: typeof input.name === 'object' ? input.name : L(input.name, input.name),
        category: input.category || 'custom',
        provider: input.provider || 'Custom API',
        enabled: true, status: 'connected',
        desc: typeof input.desc === 'object' ? input.desc : L(input.desc || 'ابزار سفارشی', input.desc || 'Simulated custom tool'),
        latencyMs: 320, callCount: 0, successRate: 100,
        permissions: input.permissions || ['read:custom'],
        mockSchema: { input: ['payload'], output: ['result'] },
      };
      ws.tools.unshift(tl);
      touch(ws);
      notify('tool:create', { toolId: tl.id });
      return tl;
    }

    function testIntegration(intId) {
      const ws = getActiveWorkspace();
      const item = ws?.integrations.find((i) => i.id === intId);
      if (!item) return null;
      const latencyMs = 190 + ((intId.length * 37) % 240);
      item.status = 'connected';
      item.lastTestedAt = new Date().toISOString();
      item.history.unshift({
        at: item.lastTestedAt, ok: true, latencyMs,
        note: L(`تست اتصال موفق (${latencyMs}ms) — شبیه‌سازی محلی`, `Connection verified (${latencyMs}ms) — local mock`),
      });
      (item.toolIds || []).forEach((tid) => {
        const t = ws.tools.find((x) => x.id === tid);
        if (t) { t.enabled = true; t.status = 'connected'; }
      });
      touch(ws);
      notify('integration:test', { intId });
      return item;
    }

    function connectUserApp(input) {
      const ws = getActiveWorkspace();
      if (!ws || !input || !input.id) return null;
      const roomIds = Array.isArray(input.roomIds) ? input.roomIds.filter((id) => ws.rooms.some((r) => r.id === id)) : [];
      let item = ws.integrations.find((i) => i.id === input.id);
      const trigger = typeof input.trigger === 'object' ? input.trigger : L(input.trigger || 'رویداد تازه', input.trigger || 'New event');
      const action = typeof input.action === 'object' ? input.action : L(input.action || 'اتاق این رویداد را برمی‌دارد', input.action || 'The room picks up this event');
      const accountLabel = String(input.accountLabel || input.name || 'App').trim();
      if (!item) {
        item = {
          id: input.id,
          name: input.name || 'App',
          category: input.category || 'custom',
          status: 'disconnected',
          lastTestedAt: null,
          permissions: input.permissions || ['workflow:use'],
          toolIds: [],
          history: [],
          description: typeof input.description === 'object' ? input.description : L(input.description || '', input.description || ''),
        };
        ws.integrations.unshift(item);
      }
      item.status = 'connected';
      item.userConnected = true;
      item.accountLabel = accountLabel;
      item.boundRoomIds = roomIds;
      item.recipe = { trigger, action };
      if (input.description) {
        item.description = typeof input.description === 'object' ? input.description : L(input.description, input.description);
      }
      item.lastTestedAt = new Date().toISOString();
      if (!Array.isArray(item.history)) item.history = [];
      item.history.unshift({
        at: item.lastTestedAt,
        ok: true,
        latencyMs: 0,
        note: L(
          `«${accountLabel}» به ${roomIds.length} اتاق این دفتر وصل شد`,
          `"${accountLabel}" linked to ${roomIds.length} rooms in this office`
        ),
      });
      addActivity(
        ws,
        'integration',
        L('کاربر', 'User'),
        L(`اپ «${item.name}» به گردش‌کار دفتر وصل شد`, `Connected “${item.name}” into the office workflow`),
        roomIds[0] || null
      );
      touch(ws);
      notify('integration:connect', { intId: item.id });
      return item;
    }

    function toggleIntegration(intId) {
      const ws = getActiveWorkspace();
      const item = ws?.integrations.find((i) => i.id === intId);
      if (!item) return null;
      item.status = item.status === 'connected' ? 'disconnected' : 'connected';
      (item.toolIds || []).forEach((tid) => {
        const t = ws.tools.find((x) => x.id === tid);
        if (t) { t.enabled = item.status === 'connected'; t.status = item.status; }
      });
      touch(ws);
      notify('integration:toggle', { intId });
      return item;
    }

    function addMcpServer(input) {
      const ws = getActiveWorkspace();
      if (!ws) return null;
      const srv = {
        id: uid('mcp'), name: input.name || 'Custom MCP Server',
        endpoint: input.endpoint || 'mock://mcp.nova.local/custom',
        transport: input.transport || 'stdio-sim', status: 'connected',
        tools: [], lastCheck: new Date().toISOString(), latencyMs: 210,
      };
      ws.mcpServers.unshift(srv);
      touch(ws);
      notify('mcp:create', { mcpId: srv.id });
      return srv;
    }

    function updatePreferences(patch) {
      Object.assign(state.preferences, patch);
      notify('preferences:update', patch);
      return state.preferences;
    }

    function markAllNotificationsRead() {
      const ws = getActiveWorkspace();
      if (!ws) return;
      ws.notifications.forEach((n) => { n.read = true; });
      notify('notifications:read_all', {});
    }

    function markNotificationRead(id) {
      const ws = getActiveWorkspace();
      const n = ws?.notifications.find((x) => x.id === id);
      if (n) n.read = true;
      notify('notifications:read', { id });
    }

    function appendMessage(convId, message) {
      const ws = getActiveWorkspace();
      const conv = ws?.conversations.find((c) => c.id === convId);
      if (!conv) return null;
      const msg = Object.assign({ id: uid('msg'), at: new Date().toISOString(), reactions: [] }, message);
      conv.messages.push(msg);
      conv.updatedAt = msg.at;
      touch(ws);
      notify('conversation:message', { convId, msgId: msg.id });
      return msg;
    }

    function createConversation(input) {
      const ws = getActiveWorkspace();
      if (!ws) return null;
      const conv = {
        id: uid('conv'), type: input.type || 'direct',
        title: typeof input.title === 'object' ? input.title : L(input.title || 'گفت‌وگوی جدید', input.title || 'New Conversation'),
        pinned: Boolean(input.pinned), participantAgentIds: Array.isArray(input.participantAgentIds) ? input.participantAgentIds : [],
        roomId: input.roomId || null, relatedWorkflowId: input.relatedWorkflowId || ws.activeWorkflowId,
        updatedAt: new Date().toISOString(), messages: Array.isArray(input.messages) ? input.messages : [],
      };
      ws.conversations.unshift(conv);
      touch(ws);
      notify('conversation:create', { convId: conv.id });
      return conv;
    }

    function createMeeting(input) {
      const ws = getActiveWorkspace();
      if (!ws) return null;
      const mtg = {
        id: uid('mtg'),
        title: typeof input.title === 'object' ? input.title : L(input.title || 'جلسه هماهنگی تیم هوش مصنوعی', input.title || 'AI Team Strategy Meeting'),
        agenda: typeof input.agenda === 'object' ? input.agenda : L(input.agenda || 'بررسی اولویت‌ها و تصمیم‌گیری مشترک', input.agenda || 'Review priorities and align on deliverables'),
        status: 'active',
        moderatorId: input.moderatorId || input.participantIds?.[0] || ws.agents[0]?.id || null,
        participantIds: Array.isArray(input.participantIds) && input.participantIds.length ? input.participantIds : ws.agents.slice(0, 4).map((a) => a.id),
        attachedDocIds: Array.isArray(input.attachedDocIds) ? input.attachedDocIds : [],
        durationMin: Number(input.durationMin) || 25,
        maxRounds: Math.max(2, Math.min(8, Number(input.maxRounds) || 4)),
        currentRound: 0,
        createdAt: new Date().toISOString(),
        transcript: [],
        summary: null,
      };
      ws.meetings.unshift(mtg);
      addActivity(ws, 'meeting', L('کاربر', 'User'), L(`جلسه «${pick(mtg.title, 'fa')}» آغاز شد`, `Started meeting "${pick(mtg.title, 'en')}"`), null);
      touch(ws);
      notify('meeting:create', { meetingId: mtg.id });
      return mtg;
    }

    function updateMeeting(meetingId, updater) {
      const ws = getActiveWorkspace();
      const mtg = ws?.meetings.find((m) => m.id === meetingId);
      if (!mtg) return null;
      if (typeof updater === 'function') updater(mtg);
      else Object.assign(mtg, updater);
      touch(ws);
      notify('meeting:update', { meetingId });
      return mtg;
    }

    function toCampusWorkflowSnapshot(lang) {
      const ws = getActiveWorkspace();
      if (!ws) return { id: 'empty', name: 'Empty', rooms: [], connections: [] };
      const wf = getActiveWorkflow(ws);
      const rooms = ws.rooms.map((rm) => {
        const roomAgents = ws.agents.filter((a) => a.roomId === rm.id && !a.archived);
        return {
          id: rm.id, slot: rm.slot, title: pick(rm.title, lang), role: pick(rm.role, lang),
          theme: rm.theme || 'teal', accentColor: rm.accentColor,
          furniturePreset: rm.furniturePreset || 'studio', lightingPreset: rm.lightingPreset || 'crisp',
          seatingPreset: rm.seatingPreset || 'cluster',
          tools: roomAgents.map((ag) => ({
            id: ag.id, agentId: ag.id, name: pick(ag.name, lang), role: pick(ag.jobTitle, lang),
            desc: pick(ag.description, lang), status: ag.enabled ? ag.status : 'disabled',
            enabled: ag.enabled, botKind: ag.appearance?.botKind || 'assistant',
            accessory: ag.appearance?.accessory || 'visor', expression: ag.appearance?.expression || 'focused',
            accentColor: ag.appearance?.accentColor || rm.accentColor, styleVariant: ag.appearance?.styleVariant || 'sleek',
          })),
        };
      });
      const connKeys = new Set();
      const connections = [];
      if (wf) {
        const nodeRoom = new Map();
        wf.nodes.forEach((n) => {
          if (n.roomId) nodeRoom.set(n.id, n.roomId);
          else if (n.agentId) {
            const ag = ws.agents.find((a) => a.id === n.agentId);
            if (ag && ag.roomId) nodeRoom.set(n.id, ag.roomId);
          }
        });
        const adj = new Map();
        wf.edges.forEach((e) => {
          if (!adj.has(e.from)) adj.set(e.from, []);
          adj.get(e.from).push(e);
        });
        wf.nodes.forEach((n) => {
          const fromRoom = nodeRoom.get(n.id);
          if (!fromRoom) return;
          const queue = [...(adj.get(n.id) || [])];
          const visited = new Set([n.id]);
          while (queue.length) {
            const edge = queue.shift();
            if (visited.has(edge.to)) continue;
            visited.add(edge.to);
            const toRoom = nodeRoom.get(edge.to);
            if (toRoom && toRoom !== fromRoom) {
              const key = `${fromRoom}->${toRoom}`;
              if (!connKeys.has(key)) {
                connKeys.add(key);
                connections.push({ id: edge.id || key, from: fromRoom, to: toRoom, label: pick(edge.label, lang) || (lang === 'en' ? 'Data Flow' : 'انتقال داده') });
              }
            } else {
              (adj.get(edge.to) || []).forEach((ne) => queue.push(ne));
            }
          }
        });
      }
      return { id: wf?.id || 'wf-default', name: wf ? pick(wf.name, lang) : pick(ws.name, lang), rooms, connections };
    }

    return {
      subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
      getState, getActiveWorkspace, getActiveWorkflow,
      commit: (type, detail) => { touch(getActiveWorkspace()); notify(type || 'state:commit', detail || {}); },
      addActivity, addNotification,
      switchWorkspace, createWorkspace, installWorkspaceObject, renameWorkspace, duplicateWorkspace, deleteWorkspace,
      resetDemoWorkspace, exportWorkspaceJson, importWorkspaceJson,
      createRoom, updateRoom, createAgent, updateAgent, duplicateAgent,
      createTask, updateTask, setActiveWorkflow, createWorkflow, updateWorkflow, saveWorkflowVersion, restoreWorkflowVersion,
      createKnowledgeDoc, updateKnowledgeDoc, deleteKnowledgeDoc,
      toggleTool, createCustomTool, testIntegration, toggleIntegration, connectUserApp, addMcpServer,
      updatePreferences, markAllNotificationsRead, markNotificationRead,
      appendMessage, createConversation, createMeeting, updateMeeting,
      toCampusWorkflowSnapshot,
      computeAnalytics: () => computeAnalytics(getActiveWorkspace()),
    };
  }

  return Object.assign({}, S, {
    UNIFIED_STORAGE_KEY,
    clone,
    createEmptyWorkspace,
    validateWorkspaceImport,
    computeAnalytics,
    createStore,
  });
});

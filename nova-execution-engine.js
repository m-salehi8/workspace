(function (root, factory) {
  const data = typeof module === 'object' && module.exports ? require('./nova-data.js') : root.NovaData;
  const api = factory(data);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.NovaExecutionEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (D) {
  'use strict';

  const { L, pick, uid, clone } = D;

  const SPEED_MULTIPLIERS = Object.freeze({
    '0.5x': 2.0,
    '1x': 1.0,
    '2x': 0.5,
    '5x': 0.2,
    instant: 0.0,
  });

  const DEMO_SCENARIOS = Object.freeze([
    { id: 'human_approval', fa: 'تأیید انسانی (پیشنهادی)', en: 'Human Approval (Recommended)' },
    { id: 'success', fa: 'اجرای موفق کامل', en: 'Success (Auto-Approve)' },
    { id: 'tool_failure', fa: 'خطای ابزار', en: 'Tool Failure' },
    { id: 'agent_timeout', fa: 'تایم‌اوت ایجنت', en: 'Agent Timeout' },
    { id: 'rejected_output', fa: 'رد خروجی', en: 'Rejected Output' },
    { id: 'retry_recovery', fa: 'خطا و بازیابی خودکار', en: 'Retry & Recovery' },
  ]);

  function validateWorkflow(wf, ws) {
    const errors = [];
    const warnings = [];
    if (!wf || !Array.isArray(wf.nodes) || wf.nodes.length === 0) {
      errors.push({ code: 'EMPTY_GRAPH', nodeId: null, msg: L('ورک‌فلو هیچ گره‌ای ندارد.', 'Workflow has no nodes.') });
      return { valid: false, errors, warnings };
    }
    const nodes = wf.nodes;
    const edges = wf.edges || [];
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const starts = nodes.filter((n) => n.type === 'start');
    if (starts.length === 0) {
      errors.push({ code: 'MISSING_START', nodeId: null, msg: L('گره «شروع» در ورک‌فلو وجود ندارد.', 'Workflow is missing a Start node.') });
    }
    const ends = nodes.filter((n) => n.type === 'end' || n.type === 'output');
    if (ends.length === 0) {
      warnings.push({ code: 'MISSING_END', nodeId: null, msg: L('گره پایان یا خروجی پیشنهاد می‌شود.', 'Adding an End or Output node is recommended.') });
    }

    // Reachability check from start nodes
    const adj = new Map();
    edges.forEach((e) => {
      if (!nodeMap.has(e.from) || !nodeMap.has(e.to)) {
        errors.push({ code: 'BROKEN_EDGE', nodeId: e.from, msg: L('اتصال به گره ناموجود شناسایی شد.', 'Connection references a missing node.') });
        return;
      }
      if (!adj.has(e.from)) adj.set(e.from, []);
      adj.get(e.from).push(e.to);
    });

    const reachable = new Set();
    const queue = starts.map((s) => s.id);
    while (queue.length) {
      const id = queue.shift();
      if (reachable.has(id)) continue;
      reachable.add(id);
      (adj.get(id) || []).forEach((nxt) => queue.push(nxt));
    }
    nodes.forEach((n) => {
      if (starts.length > 0 && !reachable.has(n.id) && n.type !== 'error_handler') {
        warnings.push({ code: 'UNREACHABLE', nodeId: n.id, msg: L(`گره «${pick(n.label, 'fa')}» به مسیر شروع متصل نیست.`, `Node "${pick(n.label, 'en')}" is not reachable from Start.`) });
      }
      if (n.type === 'agent' && ws) {
        const ag = (ws.agents || []).find((a) => a.id === n.agentId);
        if (!ag) {
          errors.push({ code: 'MISSING_AGENT', nodeId: n.id, msg: L(`برای گره «${pick(n.label, 'fa')}» ایجنت تعیین نشده است.`, `Node "${pick(n.label, 'en')}" has no assigned agent.`) });
        } else if (!ag.enabled || ag.archived) {
          errors.push({ code: 'DISABLED_AGENT', nodeId: n.id, msg: L(`کارمند «${pick(ag.name, 'fa')}» غیرفعال است.`, `Assigned agent "${pick(ag.name, 'en')}" is disabled.`) });
        }
      }
      if (n.type === 'tool' && ws) {
        const tl = (ws.tools || []).find((t) => t.id === n.toolId);
        if (!tl) {
          warnings.push({ code: 'MISSING_TOOL', nodeId: n.id, msg: L(`ابزار گره «${pick(n.label, 'fa')}» انتخاب نشده است.`, `Node "${pick(n.label, 'en')}" has no selected tool.`) });
        } else if (!tl.enabled) {
          warnings.push({ code: 'DISABLED_TOOL', nodeId: n.id, msg: L(`ابزار «${pick(tl.name, 'fa')}» در حالت غیرفعال است.`, `Tool "${pick(tl.name, 'en')}" is currently disabled.`) });
        }
      }
      if (n.type === 'loop' && (!n.config?.maxIterations || n.config.maxIterations > 20)) {
        warnings.push({ code: 'LOOP_CAP', nodeId: n.id, msg: L('سقف تکرار حلقه باید بین ۱ تا ۲۰ تنظیم شود.', 'Loop maxIterations should be set between 1 and 20.') });
      }
    });

    // Cycle detection (ignoring explicit loop nodes)
    const visiting = new Set();
    const visited = new Set();
    let hasUncontrolledCycle = false;
    function dfs(id) {
      if (visiting.has(id)) {
        const nd = nodeMap.get(id);
        if (!nd || nd.type !== 'loop') hasUncontrolledCycle = true;
        return;
      }
      if (visited.has(id)) return;
      visiting.add(id);
      (adj.get(id) || []).forEach((nxt) => dfs(nxt));
      visiting.delete(id);
      visited.add(id);
    }
    nodes.forEach((n) => dfs(n.id));
    if (hasUncontrolledCycle) {
      errors.push({ code: 'INVALID_CYCLE', nodeId: null, msg: L('چرخه کنترل‌نشده بدون گره «حلقه» شناسایی شد.', 'Uncontrolled cycle detected without a Loop node.') });
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  function buildExecutionReport(wf, exec, ws) {
    const stepLinesFa = exec.steps.map((s) => `- **${pick(s.label, 'fa')}** (${s.status}) — ${s.durationMs}ms | ${s.tokens} توکن`).join('\n');
    const stepLinesEn = exec.steps.map((s) => `- **${pick(s.label, 'en')}** (${s.status}) — ${s.durationMs}ms | ${s.tokens} tokens`).join('\n');
    const fa = `# گزارش نهایی اجرا: ${pick(wf.name, 'fa')}\n\n- **شناسه اجرا**: ${exec.id}\n- **وضعیت**: تکمیل شده\n- **مجموع زمان**: ${(exec.durationMs / 1000).toFixed(1)} ثانیه\n- **مجموع توکن (تخمین نمایشی)**: ${exec.totalTokens.toLocaleString()}\n- **هزینه تخمینی**: $${exec.estimatedCostUsd.toFixed(3)}\n\n## خلاصه گام‌ها\n${stepLinesFa}`;
    const en = `# Final Execution Report: ${pick(wf.name, 'en')}\n\n- **Execution ID**: ${exec.id}\n- **Status**: Completed\n- **Total Duration**: ${(exec.durationMs / 1000).toFixed(1)}s\n- **Total Tokens (Demo Estimate)**: ${exec.totalTokens.toLocaleString()}\n- **Estimated Cost**: $${exec.estimatedCostUsd.toFixed(3)}\n\n## Executed Steps\n${stepLinesEn}`;
    return L(fa, en);
  }

  function createController(store) {
    const listeners = new Set();
    let runtime = null; // Active live execution state
    let timers = new Set();

    function emit(type, payload) {
      listeners.forEach((fn) => {
        try { fn(type, payload, getLiveState()); } catch (_err) { /* keep running */ }
      });
    }

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
    }

    function schedule(fn, ms) {
      if (ms <= 0) {
        fn();
        return;
      }
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    }

    function getLiveState() {
      if (!runtime) {
        return {
          active: false, status: 'idle', executionId: null, workflowId: null,
          activeNodeIds: [], completedNodeIds: [], failedNodeIds: [], pausedNodeIds: [],
          activeEdgeIds: [], activeRoomIds: [], activeAgentIds: [], debugMode: false,
          speed: store.getState().preferences.simSpeed || '1x',
          scenario: store.getState().preferences.demoScenario || 'human_approval',
        };
      }
      return {
        active: runtime.status === 'running' || runtime.status === 'paused' || runtime.status === 'waiting_approval',
        status: runtime.status,
        executionId: runtime.execution.id,
        workflowId: runtime.workflow.id,
        activeNodeIds: Array.from(runtime.activeNodes),
        completedNodeIds: Array.from(runtime.completedNodes),
        failedNodeIds: Array.from(runtime.failedNodes),
        pausedNodeIds: Array.from(runtime.pausedNodes),
        activeEdgeIds: Array.from(runtime.activeEdges),
        activeRoomIds: Array.from(runtime.activeRooms),
        activeAgentIds: Array.from(runtime.activeAgents),
        debugMode: runtime.debugMode,
        speed: runtime.speed,
        scenario: runtime.scenario,
        pendingApprovalId: runtime.pendingApprovalId || null,
      };
    }

    function resolveNodeAgentAndRoom(node, ws) {
      let agent = node.agentId ? ws.agents.find((a) => a.id === node.agentId) : null;
      let room = node.roomId ? ws.rooms.find((r) => r.id === node.roomId) : null;
      if (!room && agent) room = ws.rooms.find((r) => r.id === agent.roomId);
      if (!agent && room) agent = ws.agents.find((a) => a.roomId === room.id && a.enabled && !a.archived);
      return { agent, room };
    }

    function setAgentStatus(ws, agentId, status, summaryText) {
      if (!agentId) return;
      const ag = ws.agents.find((a) => a.id === agentId);
      if (!ag || !ag.enabled) return;
      ag.status = status;
      if (summaryText) {
        ag.activityLog.unshift({ at: new Date().toISOString(), action: summaryText });
        if (ag.activityLog.length > 30) ag.activityLog.length = 30;
      }
    }

    function computeStepDelay(nodeType, speed) {
      const mult = SPEED_MULTIPLIERS[speed] ?? 1.0;
      if (mult === 0) return 0;
      const base = nodeType === 'start' || nodeType === 'end' || nodeType === 'parallel' || nodeType === 'merge'
        ? 420
        : nodeType === 'delay'
          ? 900
          : 1150;
      return Math.round(base * mult);
    }

    function buildSimulatedPayload(node, ws, agent, tool, iterCount) {
      const tokens = node.type === 'start' || node.type === 'end' || node.type === 'parallel'
        ? 110
        : node.type === 'human_approval'
          ? 0
          : 1450 + ((node.id.length * 317) % 2400);
      const model = D.AI_MODELS.find((m) => m.id === agent?.modelConfig?.modelId) || D.AI_MODELS[0];
      const costUsd = Math.round((tokens / 1000) * ((model.costPer1kInput + model.costPer1kOutput) / 2) * 1000) / 1000;
      const input = {
        nodeType: node.type,
        nodeLabel: pick(node.label, 'en'),
        agent: agent ? pick(agent.name, 'en') : null,
        tool: tool ? pick(tool.name, 'en') : null,
        iteration: iterCount || 1,
        params: node.config || {},
      };
      const output = {
        ok: true,
        summary: `Completed ${pick(node.label, 'en')}`,
        tokens,
        confidence: 0.94,
        artifacts: node.type === 'knowledge_retrieval'
          ? (node.config?.docIds || ['doc-prd', 'doc-kpi'])
          : node.type === 'output'
            ? ['final-report.md']
            : [],
      };
      return { tokens, costUsd, input, output };
    }

    function executeNode(nodeId, branchTag, fromEdgeId) {
      if (!runtime || runtime.status === 'stopped' || runtime.status === 'completed' || runtime.status === 'failed') return;
      const ws = store.getActiveWorkspace();
      const wf = runtime.workflow;
      const node = wf.nodes.find((n) => n.id === nodeId);
      if (!node) return;

      // Merge / join barrier: wait until all incoming completed edges have arrived
      if (node.type === 'merge') {
        const incoming = (wf.edges || []).filter((e) => e.to === node.id && !e.isErrorEdge);
        if (incoming.length > 1) {
          const arrivals = runtime.mergeArrivals.get(node.id) || new Set();
          if (fromEdgeId) arrivals.add(fromEdgeId);
          runtime.mergeArrivals.set(node.id, arrivals);
          if (arrivals.size < incoming.length && !runtime.singleNodeMode) {
            return; // Wait for sibling parallel branch
          }
        }
      }

      if (runtime.activeNodes.has(nodeId)) return;

      const { agent, room } = resolveNodeAgentAndRoom(node, ws);
      const tool = node.toolId ? ws.tools.find((t) => t.id === node.toolId) : null;

      runtime.activeNodes.add(nodeId);
      if (fromEdgeId) runtime.activeEdges.add(fromEdgeId);
      if (room) runtime.activeRooms.add(room.id);
      if (agent) {
        runtime.activeAgents.add(agent.id);
        const startStatus = node.type === 'knowledge_retrieval' || node.type === 'condition' ? 'thinking' : 'working';
        setAgentStatus(ws, agent.id, startStatus, L(`در حال اجرای «${pick(node.label, 'fa')}»`, `Running "${pick(node.label, 'en')}"`));
      }

      const stepRec = {
        id: uid('step'),
        nodeId: node.id,
        nodeType: node.type,
        label: node.label,
        roomId: room?.id || null,
        agentId: agent?.id || null,
        toolId: tool?.id || null,
        status: 'running',
        durationMs: 0,
        tokens: 0,
        costUsd: 0,
        branch: branchTag || 'main',
        input: { node: pick(node.label, 'en'), config: node.config || {} },
        output: null,
        error: null,
        startedAt: new Date().toISOString(),
        completedAt: null,
      };
      runtime.execution.steps.push(stepRec);
      store.commit('execution:step_start', { executionId: runtime.execution.id, nodeId, stepId: stepRec.id });
      emit('step:start', { step: stepRec, node });

      const finishStep = () => {
        if (!runtime || runtime.status === 'stopped') return;
        if (runtime.status === 'paused') {
          runtime.deferredCallbacks.push(finishStep);
          return;
        }

        const scenario = runtime.scenario;
        const shouldFailTool = scenario === 'tool_failure' && node.type === 'tool' && !runtime.retriedNodes.has(node.id);
        const shouldTimeout = scenario === 'agent_timeout' && node.type === 'agent' && !runtime.retriedNodes.has(node.id) && runtime.execution.steps.filter((s) => s.nodeType === 'agent').length === 1;
        const shouldRetryRecover = scenario === 'retry_recovery' && (node.type === 'tool' || node.type === 'agent') && !runtime.retriedNodes.has(node.id) && runtime.execution.steps.length >= 2;

        // Handle simulated errors or retry recovery
        if (shouldFailTool || shouldTimeout || shouldRetryRecover) {
          runtime.retriedNodes.add(node.id);
          stepRec.status = 'failed';
          stepRec.durationMs = 2400;
          stepRec.completedAt = new Date().toISOString();
          stepRec.error = shouldTimeout
            ? L('تایم‌اوت شبیه‌سازی‌شده در پاسخ ایجنت (قابل تلاش مجدد).', 'Simulated agent timeout (eligible for retry).')
            : L('خطای اتصال ابزار شبیه‌سازی‌شده (ERR_MOCK_GATEWAY).', 'Simulated tool gateway error (ERR_MOCK_GATEWAY).');
          stepRec.output = { error: true, reason: pick(stepRec.error, 'en') };

          runtime.activeNodes.delete(nodeId);
          runtime.failedNodes.add(nodeId);
          if (agent) setAgentStatus(ws, agent.id, 'error', stepRec.error);

          // Check for error_handler outgoing edge OR auto-recovery
          const errEdges = (wf.edges || []).filter((e) => e.from === node.id && e.isErrorEdge);
          if (errEdges.length > 0) {
            store.addActivity(ws, 'execution', L('مدیریت خطا', 'Error Handler'), L(`خطا در «${pick(node.label, 'fa')}» به گره بازیابی هدایت شد`, `Routed error in "${pick(node.label, 'en')}" to error handler`), room?.id);
            store.commit('execution:error_routed', { executionId: runtime.execution.id, nodeId });
            emit('step:error', { step: stepRec, node, recovered: true });
            errEdges.forEach((e) => executeNode(e.to, 'recovery', e.id));
            return;
          }
          if (shouldRetryRecover) {
            store.addActivity(ws, 'execution', L('بازیابی خودکار', 'Auto Retry'), L(`تلاش مجدد خودکار برای «${pick(node.label, 'fa')}» موفق بود`, `Automatic retry recovered "${pick(node.label, 'en')}"`), room?.id);
            runtime.failedNodes.delete(nodeId);
            emit('step:retry', { step: stepRec, node });
            schedule(() => executeNode(nodeId, branchTag, fromEdgeId), computeStepDelay('start', runtime.speed));
            return;
          }

          runtime.status = 'failed';
          runtime.execution.status = 'failed';
          runtime.execution.completedAt = new Date().toISOString();
          runtime.execution.summary = stepRec.error;
          store.addNotification(ws, 'error', L('توقف اجرا به‌دلیل خطا', 'Workflow Execution Failed'), stepRec.error, 'executions', runtime.execution.id);
          store.commit('execution:failed', { executionId: runtime.execution.id, nodeId });
          emit('execution:failed', { execution: runtime.execution, step: stepRec });
          return;
        }

        // Human Approval pause node
        if (node.type === 'human_approval' && scenario !== 'success' && !runtime.approvedNodes.has(node.id)) {
          runtime.activeNodes.delete(nodeId);
          runtime.pausedNodes.add(nodeId);
          runtime.status = 'waiting_approval';
          runtime.execution.status = 'waiting_approval';
          stepRec.status = 'waiting_approval';
          if (agent) setAgentStatus(ws, agent.id, 'approval_required', L('منتظر تأیید انسانی در کارتابل', 'Waiting for human approval in Inbox'));

          const approval = {
            id: uid('apr'),
            status: 'pending',
            priority: node.config?.priority || 'high',
            title: L(`تأیید مرحله: ${pick(node.label, 'fa')} (${pick(wf.name, 'fa')})`, `Approve Stage: ${pick(node.label, 'en')} (${pick(wf.name, 'en')})`),
            workflowId: wf.id,
            executionId: runtime.execution.id,
            nodeId: node.id,
            taskId: null,
            agentId: agent?.id || ws.agents[0]?.id || null,
            roomId: room?.id || ws.rooms[0]?.id || null,
            reviewer: L(node.config?.reviewer || 'مدیر محصول', node.config?.reviewer || 'Product Lead'),
            createdAt: new Date().toISOString(),
            referencedDocIds: ['doc-prd', 'doc-campaign'].filter((id) => ws.knowledgeDocs.some((d) => d.id === id)),
            output: L(
              `### پیش‌نویس خروجی مرحله «${pick(node.label, 'fa')}»\n- **ورک‌فلو**: ${pick(wf.name, 'fa')}\n- **ایجنت مسئول**: ${agent ? pick(agent.name, 'fa') : 'تیم نوا'}\n- **خلاصه**: خروجی‌های شاخه‌های پژوهش، داده، طراحی و محتوا تجمیع شده و آماده تأیید یا درخواست اصلاح است.`,
              `### Stage Draft Output: "${pick(node.label, 'en')}"\n- **Workflow**: ${pick(wf.name, 'en')}\n- **Owner Agent**: ${agent ? pick(agent.name, 'en') : 'Nova Team'}\n- **Summary**: Outputs from discovery, BI, design and copy tracks are merged and ready for approval or revision.`
            ),
            previousOutput: null,
            revisionCount: 0,
            comments: [],
          };
          ws.approvals.unshift(approval);
          runtime.pendingApprovalId = approval.id;

          if (scenario === 'rejected_output') {
            approval.status = 'rejected';
            approval.decidedAt = new Date().toISOString();
            approval.comments.push({ author: L('سناریوی دمو', 'Demo Scenario'), text: L('خروجی در سناریوی تست رد شد.', 'Output rejected by demo scenario.'), at: approval.decidedAt });
            stepRec.status = 'rejected';
            runtime.status = 'rejected';
            runtime.execution.status = 'rejected';
            runtime.execution.completedAt = new Date().toISOString();
            runtime.execution.summary = L('اجرا به‌دلیل رد شدن خروجی در دروازه تأیید متوقف شد.', 'Execution stopped because output was rejected at approval gate.');
            store.commit('execution:rejected', { executionId: runtime.execution.id, approvalId: approval.id });
            emit('execution:rejected', { execution: runtime.execution, approval });
            return;
          }

          store.addNotification(ws, 'approval', L('اجرا منتظر تأیید انسانی است', 'Execution Paused for Human Approval'), approval.title, 'approvals', approval.id);
          store.addActivity(ws, 'approval', agent ? agent.name : L('ورک‌فلو', 'Workflow'), L(`در انتظار تأیید مرحله «${pick(node.label, 'fa')}»`, `Paused for approval on "${pick(node.label, 'en')}"`), room?.id);
          store.commit('execution:waiting_approval', { executionId: runtime.execution.id, approvalId: approval.id, nodeId });
          emit('execution:waiting_approval', { execution: runtime.execution, approval, node });
          return;
        }

        // Complete step normally
        const sim = buildSimulatedPayload(node, ws, agent, tool, node.type === 'loop' ? (node.config?.maxIterations || 3) : 1);
        const stepDur = node.type === 'loop' ? 2100 : (node.type === 'agent' ? 1850 : 940);
        stepRec.status = 'completed';
        stepRec.durationMs = stepDur;
        stepRec.tokens = sim.tokens;
        stepRec.costUsd = sim.costUsd;
        stepRec.input = sim.input;
        stepRec.output = sim.output;
        stepRec.completedAt = new Date().toISOString();

        runtime.execution.durationMs += stepDur;
        runtime.execution.totalTokens += sim.tokens;
        runtime.execution.estimatedCostUsd = Math.round((runtime.execution.estimatedCostUsd + sim.costUsd) * 1000) / 1000;

        if (tool) tool.callCount = (tool.callCount || 0) + 1;
        if (agent) {
          agent.metrics.tokensUsed = (agent.metrics.tokensUsed || 0) + sim.tokens;
          agent.metrics.estimatedCostUsd = Math.round(((agent.metrics.estimatedCostUsd || 0) + sim.costUsd) * 100) / 100;
          if (node.type === 'agent' || node.type === 'output') agent.metrics.tasksCompleted = (agent.metrics.tasksCompleted || 0) + 1;
          setAgentStatus(ws, agent.id, 'completed', L(`تکمیل گام «${pick(node.label, 'fa')}»`, `Completed "${pick(node.label, 'en')}"`));
        }

        runtime.activeNodes.delete(nodeId);
        runtime.completedNodes.add(nodeId);
        if (room) runtime.activeRooms.delete(room.id);
        if (agent) runtime.activeAgents.delete(agent.id);

        if (node.type === 'output') {
          const rep = buildExecutionReport(wf, runtime.execution, ws);
          runtime.execution.reportMarkdown = rep;
          if (node.config?.saveToKnowledgeBase !== false) {
            store.createKnowledgeDoc({
              title: L(`گزارش اجرا — ${pick(wf.name, 'fa')}`, `Execution Report — ${pick(wf.name, 'en')}`),
              folder: 'Reports',
              tags: ['report', 'execution', wf.id],
              author: agent ? agent.name : L('مدیر هوشمند نوا', 'Nova AI Manager'),
              roomIds: room ? [room.id] : [],
              agentIds: agent ? [agent.id] : [],
              linkedWorkflowIds: [wf.id],
              content: rep,
            });
          }
        }

        store.commit('execution:step_complete', { executionId: runtime.execution.id, nodeId, stepId: stepRec.id });
        emit('step:complete', { step: stepRec, node });

        if (runtime.singleNodeMode) {
          finalizeRun(ws);
          return;
        }

        // Determine outgoing edges
        let outgoing = (wf.edges || []).filter((e) => e.from === node.id && !e.isErrorEdge);
        if (node.type === 'condition' && outgoing.length > 1) {
          const trueEdge = outgoing.find((e) => e.condition === 'true') || outgoing[0];
          outgoing = [trueEdge];
        } else if (node.type === 'switch' && outgoing.length > 1) {
          outgoing = [outgoing[0]];
        }

        if (outgoing.length === 0) {
          if (runtime.activeNodes.size === 0 && runtime.pausedNodes.size === 0) {
            finalizeRun(ws);
          }
          return;
        }

        const dispatchNext = () => {
          outgoing.forEach((edge, idx) => {
            const nextBranch = outgoing.length > 1 ? `branch-${idx + 1}` : branchTag;
            executeNode(edge.to, nextBranch, edge.id);
          });
        };

        if (runtime.stepMode) {
          runtime.status = 'paused';
          runtime.deferredCallbacks.push(dispatchNext);
          emit('execution:paused', { execution: runtime.execution, reason: 'step' });
        } else {
          schedule(dispatchNext, Math.min(260, computeStepDelay('start', runtime.speed)));
        }
      };

      schedule(finishStep, computeStepDelay(node.type, runtime.speed));
    }

    function finalizeRun(ws) {
      if (!runtime || runtime.status === 'completed') return;
      runtime.status = 'completed';
      runtime.execution.status = 'completed';
      runtime.execution.completedAt = new Date().toISOString();
      if (!runtime.execution.reportMarkdown) {
        runtime.execution.reportMarkdown = buildExecutionReport(runtime.workflow, runtime.execution, ws);
      }
      runtime.execution.summary = L(
        `اجرای «${pick(runtime.workflow.name, 'fa')}» با ${runtime.execution.steps.length} گام با موفقیت تکمیل شد.`,
        `"${pick(runtime.workflow.name, 'en')}" completed cleanly across ${runtime.execution.steps.length} steps.`
      );
      store.addNotification(ws, 'execution', L('اجرای ورک‌فلو تکمیل شد', 'Workflow Execution Completed'), runtime.execution.summary, 'executions', runtime.execution.id);
      store.addActivity(ws, 'execution', L('موتور اجرا', 'Execution Engine'), runtime.execution.summary, null);
      // Return completed agents back to idle after short beat in UI or keep completed badge
      store.commit('execution:complete', { executionId: runtime.execution.id });
      emit('execution:complete', { execution: runtime.execution });
    }

    function start(workflowId, options) {
      const opts = options || {};
      const ws = store.getActiveWorkspace();
      if (!ws) return null;
      const wf = workflowId ? ws.workflows.find((w) => w.id === workflowId) : store.getActiveWorkflow(ws);
      if (!wf) return null;

      clearTimers();
      const prefs = store.getState().preferences;
      const speed = opts.speed || prefs.simSpeed || '1x';
      const scenario = opts.scenario || prefs.demoScenario || 'human_approval';
      const exec = {
        id: uid('exec'),
        workflowId: wf.id,
        workflowName: wf.name,
        status: 'running',
        scenario,
        startedAt: new Date().toISOString(),
        completedAt: null,
        durationMs: 0,
        totalTokens: 0,
        estimatedCostUsd: 0,
        triggeredBy: opts.triggeredBy || L('کاربر', 'User'),
        summary: L('در حال اجرای شبیه‌سازی ورک‌فلو...', 'Running simulated workflow...'),
        reportMarkdown: '',
        workflowSnapshot: clone(wf),
        steps: [],
      };
      ws.executions.unshift(exec);

      runtime = {
        workflow: wf,
        execution: exec,
        status: 'running',
        speed,
        scenario,
        debugMode: Boolean(opts.debugMode),
        stepMode: Boolean(opts.stepMode),
        singleNodeMode: Boolean(opts.singleNodeId),
        activeNodes: new Set(),
        completedNodes: new Set(),
        failedNodes: new Set(),
        pausedNodes: new Set(),
        activeEdges: new Set(),
        activeRooms: new Set(),
        activeAgents: new Set(),
        mergeArrivals: new Map(),
        retriedNodes: new Set(),
        approvedNodes: new Set(),
        deferredCallbacks: [],
        pendingApprovalId: null,
      };

      store.addActivity(ws, 'execution', exec.triggeredBy, L(`شروع اجرای «${pick(wf.name, 'fa')}»`, `Started "${pick(wf.name, 'en')}"`), null);
      store.commit('execution:start', { executionId: exec.id, workflowId: wf.id });
      emit('execution:start', { execution: exec, workflow: wf });

      const entryNodeId = opts.singleNodeId || opts.fromNodeId || wf.nodes.find((n) => n.type === 'start')?.id || wf.nodes[0]?.id;
      if (entryNodeId) {
        executeNode(entryNodeId, 'main', null);
      }
      return exec;
    }

    function pause() {
      if (!runtime || runtime.status !== 'running') return;
      runtime.status = 'paused';
      runtime.execution.status = 'paused';
      emit('execution:paused', { execution: runtime.execution });
      store.commit('execution:paused', { executionId: runtime.execution.id });
    }

    function resume() {
      if (!runtime || runtime.status !== 'paused') return;
      runtime.status = 'running';
      runtime.execution.status = 'running';
      const cbs = runtime.deferredCallbacks.splice(0);
      emit('execution:resumed', { execution: runtime.execution });
      cbs.forEach((cb) => cb());
    }

    function step() {
      if (!runtime) return start(null, { stepMode: true });
      if (runtime.status === 'paused') {
        runtime.stepMode = true;
        runtime.status = 'running';
        const cb = runtime.deferredCallbacks.shift();
        if (cb) cb();
      }
    }

    function stop() {
      if (!runtime) return;
      clearTimers();
      runtime.status = 'stopped';
      runtime.execution.status = 'stopped';
      runtime.execution.completedAt = new Date().toISOString();
      runtime.activeNodes.clear();
      runtime.activeRooms.clear();
      runtime.activeAgents.clear();
      store.commit('execution:stopped', { executionId: runtime.execution.id });
      emit('execution:stopped', { execution: runtime.execution });
    }

    function retryFailedNode() {
      if (!runtime) return null;
      const failedId = Array.from(runtime.failedNodes)[0];
      if (!failedId) return null;
      runtime.failedNodes.delete(failedId);
      runtime.retriedNodes.add(failedId);
      runtime.status = 'running';
      runtime.execution.status = 'running';
      executeNode(failedId, 'retry', null);
      return runtime.execution;
    }

    function approveApproval(approvalId, note, editedOutput) {
      const ws = store.getActiveWorkspace();
      if (!ws) return null;
      const apr = ws.approvals.find((a) => a.id === approvalId);
      if (!apr) return null;
      apr.status = 'approved';
      apr.decidedAt = new Date().toISOString();
      if (editedOutput) apr.output = typeof editedOutput === 'object' ? editedOutput : L(editedOutput, editedOutput);
      if (note) apr.comments.push({ author: L('مدیر محصول', 'Product Lead'), text: typeof note === 'object' ? note : L(note, note), at: apr.decidedAt });
      if (apr.taskId) store.updateTask(apr.taskId, { status: 'completed', output: apr.output });
      if (apr.agentId) setAgentStatus(ws, apr.agentId, 'completed', L(`تأیید دریافت شد: ${pick(apr.title, 'fa')}`, `Approved: ${pick(apr.title, 'en')}`));

      store.addActivity(ws, 'approval', L('مدیر محصول', 'Product Lead'), L(`تأیید شد: «${pick(apr.title, 'fa')}»`, `Approved: "${pick(apr.title, 'en')}"`), apr.roomId);

      // Resume paused live execution if matching
      if (runtime && runtime.status === 'waiting_approval' && runtime.execution.id === apr.executionId && apr.nodeId) {
        runtime.pausedNodes.delete(apr.nodeId);
        runtime.approvedNodes.add(apr.nodeId);
        runtime.pendingApprovalId = null;
        runtime.status = 'running';
        runtime.execution.status = 'running';
        store.commit('approval:approved', { approvalId, resumedExecutionId: runtime.execution.id });
        emit('approval:approved', { approval: apr, resumed: true });
        executeNode(apr.nodeId, 'main', null);
        return apr;
      }

      // Also update historical waiting_approval execution if applicable
      const histExec = ws.executions.find((e) => e.id === apr.executionId && e.status === 'waiting_approval');
      if (histExec) {
        histExec.status = 'completed';
        histExec.completedAt = new Date().toISOString();
        const wf = ws.workflows.find((w) => w.id === histExec.workflowId);
        histExec.steps.forEach((s) => { if (s.status === 'waiting_approval') s.status = 'completed'; });
        if (wf && !histExec.reportMarkdown) histExec.reportMarkdown = buildExecutionReport(wf, histExec, ws);
        histExec.summary = L('پس از تأیید انسانی با موفقیت تکمیل شد.', 'Completed cleanly following human approval.');
      }
      store.commit('approval:approved', { approvalId });
      emit('approval:approved', { approval: apr, resumed: false });
      return apr;
    }

    function requestRevision(approvalId, feedback, targetAgentId, options) {
      const ws = store.getActiveWorkspace();
      if (!ws) return null;
      const apr = ws.approvals.find((a) => a.id === approvalId);
      if (!apr) return null;
      const agentId = targetAgentId || apr.agentId || ws.agents[0]?.id;
      const agent = ws.agents.find((a) => a.id === agentId);
      const fbText = feedback || 'Please sharpen value proposition, add clear pricing guarantee and tighten CTA.';
      const now = new Date().toISOString();

      apr.status = 'revision_requested';
      apr.previousOutput = clone(apr.output);
      apr.comments.push({ author: L('مدیر محصول', 'Product Lead'), text: L(`درخواست اصلاح: ${fbText}`, `Revision requested: ${fbText}`), at: now });
      if (agent) setAgentStatus(ws, agent.id, 'working', L(`در حال اعمال اصلاحیه روی «${pick(apr.title, 'fa')}»`, `Revising "${pick(apr.title, 'en')}"`));

      const revTask = store.createTask({
        title: L(`اصلاحیه: ${pick(apr.title, 'fa')}`, `Revision: ${pick(apr.title, 'en')}`),
        description: L(fbText, fbText),
        status: 'in_progress',
        priority: 'urgent',
        assignedAgentId: agentId,
        roomId: agent?.roomId || apr.roomId,
        workflowId: apr.workflowId,
        executionId: apr.executionId,
      });

      store.addActivity(ws, 'approval', L('مدیر محصول', 'Product Lead'), L(`درخواست اصلاح به «${agent ? pick(agent.name, 'fa') : 'ایجنت'}» ارسال شد`, `Requested revision from ${agent ? pick(agent.name, 'en') : 'agent'}`), agent?.roomId || apr.roomId);
      store.commit('approval:revision_requested', { approvalId, taskId: revTask?.id, agentId });
      emit('approval:revision_requested', { approval: apr, task: revTask, agent });

      const finishRevision = () => {
        apr.revisionCount = (apr.revisionCount || 0) + 1;
        const origFa = pick(apr.previousOutput, 'fa');
        const origEn = pick(apr.previousOutput, 'en');
        apr.output = L(
          `${origFa}\n\n---\n### اصلاحیه نسخه ${apr.revisionCount + 1} (اعمال‌شده توسط ${agent ? pick(agent.name, 'fa') : 'ایجنت'})\n- بازخورد اعمال‌شده: «${fbText}»\n- تضمین شفافیت قیمت و نبود هزینه پنهان بار برجسته شد.\n- دکمه اقدام (CTA) کوتاه‌تر و با کنتراست بالاتر بازنویسی شد.`,
          `${origEn}\n\n---\n### Revision v${apr.revisionCount + 1} (Updated by ${agent ? pick(agent.name, 'en') : 'Agent'})\n- Addressed feedback: "${fbText}"\n- Highlighted transparent pricing & zero hidden baggage fees upfront.\n- Tightened call-to-action copy and launch-week urgency.`
        );
        apr.status = 'pending';
        apr.comments.push({
          author: agent ? agent.name : L('ایجنت نوا', 'Nova Agent'),
          text: L(`نسخه اصلاح‌شده v${apr.revisionCount + 1} آماده بازبینی و تأیید نهایی است.`, `Revised draft v${apr.revisionCount + 1} is ready for final approval.`),
          at: new Date().toISOString(),
        });
        if (revTask) store.updateTask(revTask.id, { status: 'needs_approval', output: apr.output });
        if (agent) {
          agent.metrics.tokensUsed = (agent.metrics.tokensUsed || 0) + 1840;
          agent.metrics.estimatedCostUsd = Math.round(((agent.metrics.estimatedCostUsd || 0) + 0.015) * 100) / 100;
          setAgentStatus(ws, agent.id, 'approval_required', L(`نسخه اصلاح‌شده v${apr.revisionCount + 1} ارسال شد`, `Submitted revision v${apr.revisionCount + 1}`));
        }
        store.addNotification(ws, 'approval', L('نسخه اصلاح‌شده آماده تأیید است', 'Revised Output Ready for Approval'), apr.title, 'approvals', apr.id);
        store.commit('approval:revision_ready', { approvalId, revisionCount: apr.revisionCount });
        emit('approval:revision_ready', { approval: apr, agent });
      };

      const delayMs = options?.instant ? 0 : Math.round(1350 * (SPEED_MULTIPLIERS[store.getState().preferences.simSpeed || '1x'] ?? 1));
      schedule(finishRevision, delayMs);
      return { approval: apr, revisionTask: revTask };
    }

    function rejectApproval(approvalId, reason) {
      const ws = store.getActiveWorkspace();
      const apr = ws?.approvals.find((a) => a.id === approvalId);
      if (!apr) return null;
      apr.status = 'rejected';
      apr.decidedAt = new Date().toISOString();
      if (reason) apr.comments.push({ author: L('مدیر محصول', 'Product Lead'), text: typeof reason === 'object' ? reason : L(reason, reason), at: apr.decidedAt });
      if (apr.taskId) store.updateTask(apr.taskId, { status: 'failed' });
      if (runtime && runtime.execution.id === apr.executionId) {
        runtime.status = 'rejected';
        runtime.execution.status = 'rejected';
        runtime.execution.completedAt = new Date().toISOString();
      }
      store.commit('approval:rejected', { approvalId });
      emit('approval:rejected', { approval: apr });
      return apr;
    }

    return {
      subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
      getLiveState,
      start,
      runNode: (wfId, nodeId) => start(wfId, { singleNodeId: nodeId }),
      continueFromNode: (wfId, nodeId) => start(wfId, { fromNodeId: nodeId }),
      pause,
      resume,
      step,
      stop,
      restart: () => start(runtime?.workflow?.id || null, { speed: runtime?.speed, scenario: runtime?.scenario }),
      retryFailedNode,
      setDebugMode: (enabled) => { if (runtime) runtime.debugMode = Boolean(enabled); emit('debug:toggle', { enabled: Boolean(enabled) }); },
      approveApproval,
      requestRevision,
      rejectApproval,
    };
  }

  function createReplayController(execution) {
    const steps = Array.isArray(execution?.steps) ? execution.steps : [];
    let index = steps.length > 0 ? 0 : -1;
    let playing = false;
    let speed = '1x';
    let timer = null;
    const listeners = new Set();

    function getFrame() {
      const completed = [];
      const failed = [];
      const active = [];
      const activeRooms = new Set();
      const activeAgents = new Set();
      steps.forEach((s, i) => {
        if (i < index) {
          if (s.status === 'failed' || s.status === 'rejected') failed.push(s.nodeId);
          else completed.push(s.nodeId);
        } else if (i === index) {
          active.push(s.nodeId);
          if (s.roomId) activeRooms.add(s.roomId);
          if (s.agentId) activeAgents.add(s.agentId);
        }
      });
      return {
        executionId: execution?.id || null,
        index,
        total: steps.length,
        playing,
        speed,
        currentStep: index >= 0 ? steps[index] : null,
        completedNodeIds: completed,
        failedNodeIds: failed,
        activeNodeIds: active,
        activeRoomIds: Array.from(activeRooms),
        activeAgentIds: Array.from(activeAgents),
      };
    }

    function notify() {
      const frame = getFrame();
      listeners.forEach((fn) => { try { fn(frame); } catch (_e) { /* safe */ } });
    }

    function stopTimer() {
      if (timer) { clearTimeout(timer); timer = null; }
    }

    function tick() {
      if (!playing) return;
      if (index < steps.length - 1) {
        index += 1;
        notify();
        const mult = SPEED_MULTIPLIERS[speed] ?? 1;
        timer = setTimeout(tick, Math.max(180, Math.round(950 * mult)));
      } else {
        playing = false;
        notify();
      }
    }

    return {
      subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
      getFrame,
      play: () => {
        if (steps.length === 0) return;
        if (index >= steps.length - 1) index = 0;
        playing = true;
        notify();
        stopTimer();
        const mult = SPEED_MULTIPLIERS[speed] ?? 1;
        timer = setTimeout(tick, Math.max(180, Math.round(950 * mult)));
      },
      pause: () => { playing = false; stopTimer(); notify(); },
      next: () => { if (index < steps.length - 1) { index += 1; notify(); } return getFrame(); },
      prev: () => { if (index > 0) { index -= 1; notify(); } return getFrame(); },
      seek: (i) => { index = Math.max(0, Math.min(steps.length - 1, Number(i) || 0)); notify(); return getFrame(); },
      setSpeed: (s) => { speed = s; notify(); },
      jumpToError: () => {
        const errIdx = steps.findIndex((s) => s.status === 'failed' || s.status === 'rejected');
        if (errIdx >= 0) { index = errIdx; playing = false; stopTimer(); notify(); }
        return errIdx;
      },
      destroy: () => { playing = false; stopTimer(); listeners.clear(); },
    };
  }

  return {
    SPEED_MULTIPLIERS,
    DEMO_SCENARIOS,
    validateWorkflow,
    createController,
    createReplayController,
  };
});

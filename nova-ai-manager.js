(function (root, factory) {
  const data = typeof module === 'object' && module.exports ? require('./nova-data.js') : root.NovaData;
  const api = factory(data);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.NovaAIManager = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (D) {
  'use strict';

  const { L, pick, uid } = D;

  const MODES = Object.freeze([
    { id: 'delegate', fa: 'واگذاری تسک و کمپین', en: 'Delegate New Task' },
    { id: 'execute', fa: 'اجرای ورک‌فلو موجود', en: 'Execute Existing Workflow' },
    { id: 'build', fa: 'ساخت تیم، اتاق یا ورک‌فلو جدید', en: 'Build Workflow or Team' },
  ]);

  function detectCommandMode(promptText, explicitMode) {
    if (explicitMode && ['delegate', 'execute', 'build'].includes(explicitMode)) return explicitMode;
    const text = String(promptText || '').toLowerCase();
    if (/بساز|اتاق جدید|تیم جدید|کارمند جدید|ورک‌فلو جدید|build a |create a team|new room|new department|add agent|hire/.test(text)) {
      return 'build';
    }
    if (/اجرا کن|ران کن|شروع کن|run workflow|execute workflow|launch workflow|trigger/.test(text)) {
      return 'execute';
    }
    return 'delegate';
  }

  function matchScenario(promptText, ws) {
    const text = String(promptText || '').toLowerCase();
    const isMarketing = /مارکتینگ|بازاریابی|کمپین|لانچ|سفر|محتوا|تبلیغ|campaign|marketing|launch|travel|copy|social|brand/.test(text);
    const isData = /داده|تحلیل|قیف|گزارش|رشد|بودجه|تبدیل|analytics|data|funnel|kpi|audit|growth|retention|budget|conversion/.test(text);
    const isSprint = /اسپرینت|باگ|بازخورد|محصول|جیرا|طراحی|sprint|product|backlog|feature|jira|review|ux|ui/.test(text);
    const isSupport = /پشتیبانی|مشتری|تیکت|support|ticket|customer|helpdesk/.test(text);

    if (isMarketing) return 'marketing_campaign';
    if (isData) return 'growth_audit';
    if (isSprint) return 'sprint_planning';
    if (isSupport) return 'support_ops';
    return (ws?.workflows || []).some((w) => w.id === 'wf-launch') ? 'marketing_campaign' : 'general_ops';
  }

  function pickAgentsForDepartments(ws, deptKeywords) {
    const active = (ws?.agents || []).filter((a) => a.enabled && !a.archived);
    if (!active.length) return [];
    const chosen = [];
    deptKeywords.forEach((kw) => {
      const found = active.find((a) => !chosen.includes(a) && (
        pick(a.department, 'en').toLowerCase().includes(kw) ||
        pick(a.jobTitle, 'en').toLowerCase().includes(kw) ||
        pick(a.department, 'fa').includes(kw)
      ));
      if (found) chosen.push(found);
    });
    active.forEach((a) => {
      if (chosen.length < Math.min(4, active.length) && !chosen.includes(a)) chosen.push(a);
    });
    return chosen;
  }

  function createExecutionPlan(promptText, ws, options) {
    const text = String(promptText || '').trim() || 'Create a complete marketing campaign for our new travel application.';
    const mode = detectCommandMode(text, options?.mode);
    const scenario = matchScenario(text, ws);
    const rooms = ws?.rooms || [];
    const workflows = ws?.workflows || [];

    if (mode === 'execute') {
      const matchedWf = (scenario === 'growth_audit' && workflows.find((w) => w.id === 'wf-growth'))
        || (scenario === 'sprint_planning' && workflows.find((w) => w.id === 'wf-sprint'))
        || workflows.find((w) => w.id === 'wf-launch')
        || workflows[0];
      return {
        id: uid('plan'),
        mode: 'execute',
        scenario,
        prompt: text,
        title: L(`اجرای ورک‌فلو: ${matchedWf ? pick(matchedWf.name, 'fa') : 'ورک‌فلو فعال'}`, `Execute Workflow: ${matchedWf ? pick(matchedWf.name, 'en') : 'Active Workflow'}`),
        analysis: L(
          `درخواست شما با ورک‌فلو «${matchedWf ? pick(matchedWf.name, 'fa') : ''}» منطبق شد. اجرای شبیه‌سازی با دروازه تأیید انسانی و پایش زنده آماده است.`,
          `Matched your command to "${matchedWf ? pick(matchedWf.name, 'en') : ''}". Ready to launch simulated execution with live telemetry and human approval.`
        ),
        targetWorkflowId: matchedWf?.id || null,
        departments: rooms.map((r) => r.title),
        estimatedDurationSec: 15,
        estimatedCostUsd: 0.14,
        tasks: (matchedWf?.nodes || []).filter((n) => ['agent', 'tool', 'human_approval', 'output'].includes(n.type)).slice(0, 6).map((n, idx) => ({
          id: uid('ptask'),
          title: n.label,
          agentId: n.agentId || ws.agents[idx % Math.max(1, ws.agents.length)]?.id || null,
          roomId: n.roomId || rooms[0]?.id || null,
          dependsOnIndex: idx > 0 ? idx - 1 : null,
          estimatedSec: 3,
          included: true,
        })),
      };
    }

    if (mode === 'build') {
      const newRoomTitle = scenario === 'support_ops'
        ? L('اتاق عملیات پشتیبانی مشتریان', 'Customer Support Operations')
        : scenario === 'growth_audit'
          ? L('آزمایشگاه اتوماسیون رشد', 'Growth Automation Lab')
          : L('اتاق استودیو کمپین و برند', 'Campaign & Brand Studio');
      const newRoomRole = scenario === 'support_ops'
        ? L('تریاژ تیکت، پاسخ هوشمند و پایش رضایت مشتری', 'Ticket triage, smart replies & CSAT tracking')
        : L('طراحی کمپین، تست پیام و بهینه‌سازی نرخ تبدیل', 'Campaign design, message testing & conversion lift');
      return {
        id: uid('plan'),
        mode: 'build',
        scenario,
        prompt: text,
        title: L(`ساخت ساختار جدید: ${pick(newRoomTitle, 'fa')}`, `Build New Team Structure: ${pick(newRoomTitle, 'en')}`),
        analysis: L(
          'مدیر هوشمند یک اتاق جدید، ۲ کارمند هوش مصنوعی متخصص و یک ورک‌فلو آماده اجرا پیشنهاد می‌دهد. پیش از تأیید می‌توانید عنوان‌ها را ویرایش کنید.',
          'AI Manager proposes 1 new room, 2 specialized AI employees and a ready-to-run workflow. Edit any item below before confirming.'
        ),
        buildBlueprint: {
          roomTitle: newRoomTitle,
          roomRole: newRoomRole,
          theme: scenario === 'support_ops' ? 'emerald' : 'amber',
          accentColor: scenario === 'support_ops' ? '#10b981' : '#f59e0b',
          agents: [
            { name: L('مهراد راد', 'Mehrad Rad'), jobTitle: L('استراتژیست ارشد واحد جدید', 'Lead Department Strategist'), modelId: 'nova-pro-2.5', tools: ['tool-web-intel', 'tool-notion-sync'] },
            { name: L('نیلوفر پارسایی', 'Niloofar Parsaei'), jobTitle: L('متخصص اجرا و پایش کیفیت', 'Execution & QA Specialist'), modelId: 'nova-fast-2', tools: ['tool-slack-notify', 'tool-mcp-knowledge'] },
          ],
          workflowName: L(`ورک‌فلو خودکار ${pick(newRoomTitle, 'fa')}`, `${pick(newRoomTitle, 'en')} Pipeline`),
        },
        departments: [newRoomTitle],
        estimatedDurationSec: 12,
        estimatedCostUsd: 0.09,
        tasks: [
          { id: uid('ptask'), title: L(`ایجاد اتاق «${pick(newRoomTitle, 'fa')}» در استودیو سه‌بعدی`, `Create "${pick(newRoomTitle, 'en')}" in 3D Office`), agentId: null, roomId: null, dependsOnIndex: null, estimatedSec: 2, included: true },
          { id: uid('ptask'), title: L('استخدام ۲ کارمند هوش مصنوعی با ابزارهای متصل', 'Configure 2 AI employees with assigned tools'), agentId: null, roomId: null, dependsOnIndex: 0, estimatedSec: 3, included: true },
          { id: uid('ptask'), title: L('ساخت ورک‌فلو چندمرحله‌ای با دروازه تأیید انسانی', 'Generate multi-step workflow with Human Approval'), agentId: null, roomId: null, dependsOnIndex: 1, estimatedSec: 4, included: true },
        ],
      };
    }

    // Mode: delegate (10-step campaign / task delegation plan)
    const selectedAgents = scenario === 'marketing_campaign'
      ? pickAgentsForDepartments(ws, ['research', 'data', 'design', 'content'])
      : scenario === 'growth_audit'
        ? pickAgentsForDepartments(ws, ['data', 'research', 'content'])
        : pickAgentsForDepartments(ws, ['research', 'design', 'data', 'content']);

    const agentAt = (i) => selectedAgents[i % Math.max(1, selectedAgents.length)] || null;
    const deptSet = [];
    selectedAgents.forEach((a) => {
      if (!deptSet.some((d) => d.en === a.department.en)) deptSet.push(a.department);
    });

    const planTasks = scenario === 'marketing_campaign'
      ? [
          { id: uid('ptask'), title: L('تحلیل پرسوناهای مسافر و مزیت رقابتی نسخه جدید', 'Analyze traveler personas & competitive positioning'), agentId: agentAt(0)?.id, roomId: agentAt(0)?.roomId, dependsOnIndex: null, estimatedSec: 4, included: true },
          { id: uid('ptask'), title: L('پیش‌بینی قیف تبدیل، بودجه و ROAS کمپین', 'Model booking funnel, campaign budget & projected ROAS'), agentId: agentAt(1)?.id, roomId: agentAt(1)?.roomId, dependsOnIndex: null, estimatedSec: 4, included: true },
          { id: uid('ptask'), title: L('طراحی صفحه فرود و کیت بنرهای کمپین سفر', 'Design launch landing page & bilingual banner kit'), agentId: agentAt(2)?.id, roomId: agentAt(2)?.roomId, dependsOnIndex: 0, estimatedSec: 5, included: true },
          { id: uid('ptask'), title: L('نگارش کپی تبلیغاتی، ایمیل معرفی و پست‌های تلگرام', 'Write campaign copy, onboarding emails & Telegram posts'), agentId: agentAt(3)?.id, roomId: agentAt(3)?.roomId, dependsOnIndex: 0, estimatedSec: 4, included: true },
          { id: uid('ptask'), title: L('بازبینی و تأیید نهایی توسط مدیر پیش از انتشار', 'Human approval review before multi-channel launch'), agentId: agentAt(3)?.id, roomId: agentAt(3)?.roomId, dependsOnIndex: 3, estimatedSec: 2, included: true },
        ]
      : [
          { id: uid('ptask'), title: L(`پژوهش و جمع‌آوری زمینه: ${text.slice(0, 46)}`, `Research & context synthesis: ${text.slice(0, 46)}`), agentId: agentAt(0)?.id, roomId: agentAt(0)?.roomId, dependsOnIndex: null, estimatedSec: 4, included: true },
          { id: uid('ptask'), title: L('تحلیل شاخص‌ها و اولویت‌بندی سناریوهای اجرا', 'Analyze KPIs and prioritize execution scenarios'), agentId: agentAt(1)?.id, roomId: agentAt(1)?.roomId, dependsOnIndex: 0, estimatedSec: 4, included: true },
          { id: uid('ptask'), title: L('تولید تحویلی‌های طراحی و محتوای نهایی', 'Produce final design and content deliverables'), agentId: agentAt(2)?.id, roomId: agentAt(2)?.roomId, dependsOnIndex: 1, estimatedSec: 5, included: true },
          { id: uid('ptask'), title: L('ارسال برای تأیید انسانی و ثبت گزارش در پایگاه دانش', 'Queue for human approval and archive final report'), agentId: agentAt(3)?.id, roomId: agentAt(3)?.roomId, dependsOnIndex: 2, estimatedSec: 3, included: true },
        ];

    const matchedWf = (scenario === 'growth_audit' && workflows.find((w) => w.id === 'wf-growth'))
      || (scenario === 'sprint_planning' && workflows.find((w) => w.id === 'wf-sprint'))
      || workflows.find((w) => w.id === 'wf-launch')
      || workflows[0];

    return {
      id: uid('plan'),
      mode: 'delegate',
      scenario,
      prompt: text,
      title: scenario === 'marketing_campaign'
        ? L('برنامه اجرایی کمپین بازاریابی اپلیکیشن سفر نوا', 'Nova Travel App Marketing Campaign Plan')
        : L(`برنامه واگذاری مأموریت: ${text.slice(0, 48)}`, `Delegated Execution Plan: ${text.slice(0, 48)}`),
      analysis: L(
        `درخواست تحلیل شد: ${deptSet.length} دپارتمان و ${selectedAgents.length} کارمند هوش مصنوعی برای اجرای موازی پژوهش، داده، طراحی و انتشار انتخاب شدند. پیش از شروع می‌توانید تسک‌ها یا مسئولان را تغییر دهید.`,
        `Request analyzed: matched ${deptSet.length} departments and ${selectedAgents.length} AI employees for parallel discovery, BI, design and publishing. Customize any task or assignee before confirming.`
      ),
      targetWorkflowId: matchedWf?.id || null,
      departments: deptSet,
      estimatedDurationSec: planTasks.reduce((s, t) => s + t.estimatedSec, 0),
      estimatedCostUsd: Number((0.032 * planTasks.length).toFixed(3)),
      tasks: planTasks,
    };
  }

  function confirmAndLaunchPlan(plan, store, execController) {
    const ws = store.getActiveWorkspace();
    if (!ws || !plan) return null;

    if (plan.mode === 'build' && plan.buildBlueprint) {
      const bp = plan.buildBlueprint;
      const room = store.createRoom({ title: bp.roomTitle, role: bp.roomRole, theme: bp.theme, accentColor: bp.accentColor });
      const createdAgents = bp.agents.map((agSpec, i) => store.createAgent({
        roomId: room.id,
        name: agSpec.name,
        jobTitle: agSpec.jobTitle,
        modelId: agSpec.modelId,
        toolIds: agSpec.tools,
        appearance: { accentColor: bp.accentColor, accessory: i === 0 ? 'visor' : 'headset', expression: 'focused' },
      }));
      const wf = store.createWorkflow({
        name: bp.workflowName,
        description: L(`ساخته‌شده توسط مدیر هوشمند از درخواست: ${plan.prompt}`, `Generated by AI Manager from: ${plan.prompt}`),
        nodes: [
          { id: 'nb-start', type: 'start', x: 60, y: 180, label: L('شروع', 'Start'), config: {} },
          { id: 'nb-a1', type: 'agent', x: 280, y: 180, label: createdAgents[0].name, roomId: room.id, agentId: createdAgents[0].id, toolId: createdAgents[0].toolIds[0], config: {} },
          { id: 'nb-a2', type: 'agent', x: 520, y: 180, label: createdAgents[1].name, roomId: room.id, agentId: createdAgents[1].id, toolId: createdAgents[1].toolIds[0], config: {} },
          { id: 'nb-appr', type: 'human_approval', x: 760, y: 180, label: L('تأیید انسانی', 'Human Approval'), roomId: room.id, agentId: createdAgents[1].id, config: { reviewer: 'Product Lead' } },
          { id: 'nb-out', type: 'output', x: 1000, y: 180, label: L('گزارش نهایی', 'Final Report'), roomId: room.id, agentId: createdAgents[1].id, config: { saveToKnowledgeBase: true } },
          { id: 'nb-end', type: 'end', x: 1220, y: 180, label: L('پایان', 'End'), config: {} },
        ],
        edges: [
          { id: uid('e'), from: 'nb-start', to: 'nb-a1', label: '' },
          { id: uid('e'), from: 'nb-a1', to: 'nb-a2', label: L('پیش‌نویس', 'draft') },
          { id: uid('e'), from: 'nb-a2', to: 'nb-appr', label: L('بازبینی', 'review') },
          { id: uid('e'), from: 'nb-appr', to: 'nb-out', label: L('تأیید', 'approved') },
          { id: uid('e'), from: 'nb-out', to: 'nb-end', label: '' },
        ],
      });
      store.addActivity(ws, 'manager', L('مدیر هوشمند نوا', 'Nova AI Manager'), L(`ساختار جدید «${pick(room.title, 'fa')}» ساخته و آماده اجرا شد`, `Built new team "${pick(room.title, 'en')}" and workflow`), room.id);
      const exec = execController ? execController.start(wf.id, { triggeredBy: L('مدیر هوشمند نوا', 'Nova AI Manager') }) : null;
      return { room, agents: createdAgents, workflow: wf, execution: exec, tasks: [] };
    }

    const activeTasks = (plan.tasks || []).filter((t) => t.included !== false);
    const createdTasks = [];
    if (plan.mode === 'delegate') {
      activeTasks.forEach((pt, idx) => {
        const depId = pt.dependsOnIndex != null && createdTasks[pt.dependsOnIndex] ? [createdTasks[pt.dependsOnIndex].id] : [];
        const created = store.createTask({
          title: pt.title,
          description: L(`واگذارشده توسط مدیر هوشمند نوا برای: ${plan.prompt}`, `Delegated by Nova AI Manager for: ${plan.prompt}`),
          status: idx === 0 ? 'in_progress' : 'ready',
          priority: idx < 2 ? 'high' : 'medium',
          assignedAgentId: pt.agentId,
          roomId: pt.roomId,
          dependencies: depId,
          workflowId: plan.targetWorkflowId,
        });
        createdTasks.push(created);
      });
    }

    const targetWfId = plan.targetWorkflowId || ws.activeWorkflowId;
    if (targetWfId) store.setActiveWorkflow(targetWfId);
    store.addActivity(ws, 'manager', L('مدیر هوشمند نوا', 'Nova AI Manager'), L(`برنامه «${pick(plan.title, 'fa')}» تأیید و اجرا آغاز شد`, `Confirmed "${pick(plan.title, 'en')}" and launched execution`), null);
    const exec = execController ? execController.start(targetWfId, { triggeredBy: L('مدیر هوشمند نوا', 'Nova AI Manager') }) : null;
    return { workflowId: targetWfId, tasks: createdTasks, execution: exec };
  }

  function generateAgentReply(agent, userMessage, lang, ws) {
    const isEn = lang === 'en';
    const tools = (agent?.toolIds || []).map((id) => ws?.tools?.find((t) => t.id === id)).filter(Boolean);
    const docs = (agent?.knowledgeDocIds || []).map((id) => ws?.knowledgeDocs?.find((d) => d.id === id)).filter(Boolean);
    const chosenTool = tools[0] || null;
    const chosenDoc = docs[0] || null;
    const toolCalls = chosenTool ? [{
      toolName: chosenTool.name,
      input: { query: String(userMessage || '').slice(0, 64), agent: pick(agent.name, 'en') },
      output: { ok: true, latencyMs: chosenTool.latencyMs || 280, matchedRecords: 3 },
      durationMs: chosenTool.latencyMs || 280,
      status: 'completed',
    }] : [];

    const name = agent ? pick(agent.name, lang) : (isEn ? 'Nova Agent' : 'ایجنت نوا');
    const role = agent ? pick(agent.jobTitle, lang) : '';
    const modelName = agent?.modelConfig?.modelName || 'Nova Pro 2.5';
    const docHint = chosenDoc ? pick(chosenDoc.title, lang) : (isEn ? 'Workspace Memory' : 'حافظه فضای کاری');
    const text = isEn
      ? `[${name} · ${role} via ${modelName}] Analyzed "${userMessage}". Based on ${docHint}, here is my structured recommendation:\n1. Align immediately on the core Nova Travel v2.4 goal (3.8% -> 5.2% conversion lift).\n2. Prioritize the highest-leverage action with measurable KPI checkpoints.\n3. Ready to convert this into a tracked Kanban task or queue for approval.`
      : `[${name} · ${role} با مدل ${modelName}] پیام «${userMessage}» را بررسی کردم. بر اساس سند «${docHint}» پیشنهاد ساختاریافته من این است:\n۱. هم‌راستایی مستقیم با هدف نسخه ۲.۴ سفر نوا (رشد تبدیل از ۳.۸٪ به ۵.۲٪).\n۲. اجرای گام پُراثر با شاخص سنجش مشخص در همین اسپرینت.\n۳. در صورت تأیید، می‌توانید همین پاسخ را مستقیم به تسک کانبان یا سند پایگاه دانش تبدیل کنید.`;

    return {
      text: L(isEn ? text : text, text),
      rawText: text,
      toolCalls,
      referencedDocIds: chosenDoc ? [chosenDoc.id] : [],
      tokensUsed: 420 + (String(userMessage || '').length * 4),
    };
  }

  function generateMeetingTurn(meeting, ws, lang, options) {
    const participants = (meeting.participantIds || []).map((id) => ws.agents.find((a) => a.id === id)).filter(Boolean);
    if (!participants.length) return null;
    const nextRound = Math.min(meeting.maxRounds, Math.floor(meeting.transcript.length / participants.length) + 1);
    const speaker = options?.speakerId
      ? (participants.find((p) => p.id === options.speakerId) || participants[0])
      : participants[meeting.transcript.length % participants.length];
    const isMod = speaker.id === meeting.moderatorId;
    const agendaFa = pick(meeting.agenda, 'fa');
    const agendaEn = pick(meeting.agenda, 'en');
    const phase = meeting.transcript.length === 0 ? 'opening' : nextRound >= meeting.maxRounds ? 'conclusion' : (isMod ? 'synthesis' : 'contribution');

    const promptNote = options?.userPrompt ? ` (${options.userPrompt})` : '';
    const text = phase === 'opening'
      ? L(`جلسه را با محوریت «${agendaFa}» آغاز می‌کنیم${promptNote}. هر دپارتمان لطفاً مهم‌ترین ریسک و پیشنهاد خود را اعلام کند.`, `Opening our session on "${agendaEn}"${promptNote}. Let each department share top insights and blockers.`)
      : phase === 'conclusion'
        ? L(`بر اساس بحث‌های انجام‌شده درباره «${agendaFa}»، پیشنهاد می‌کنم تصمیم نهایی را قفل کرده و اقدامات اجرایی را مستقیماً به تسک کانبان تبدیل کنیم.`, `Synthesizing our discussion on "${agendaEn}", I recommend locking our decisions and converting action items into Kanban tasks.`)
        : L(`از دیدگاه ${pick(speaker.department, 'fa')} (${pick(speaker.jobTitle, 'fa')}): برای پیشبرد «${agendaFa}»${promptNote}، تمرکز روی شفافیت پیام و پایش شاخص تبدیل کلیدی است.`, `From ${pick(speaker.department, 'en')} (${pick(speaker.jobTitle, 'en')}): for "${agendaEn}"${promptNote}, prioritizing clear execution checkpoints and conversion tracking gives the highest leverage.`);

    const entry = {
      id: uid('mt'),
      round: nextRound,
      speakerId: speaker.id,
      speakerRole: isMod ? 'moderator' : 'participant',
      phase,
      text,
      at: new Date().toISOString(),
    };
    return { entry, nextRound };
  }

  function generateMeetingSummary(meeting, ws) {
    const participants = (meeting.participantIds || []).map((id) => ws.agents.find((a) => a.id === id)).filter(Boolean);
    const agendaFa = pick(meeting.agenda, 'fa');
    const agendaEn = pick(meeting.agenda, 'en');
    return {
      decisions: [
        L(`توافق تیمی بر مسیر اجرایی «${agendaFa}» با پایش شاخص‌های کلیدی`, `Team alignment locked on "${agendaEn}" with measurable KPIs`),
        L('الزام تأیید انسانی پیش از انتشار خروجی‌های نهایی', 'Human approval gate enforced prior to external release'),
      ],
      actionItems: participants.slice(0, 3).map((ag) => ({
        id: uid('ai'),
        title: L(`پیگیری و تحویل خروجی ${pick(ag.department, 'fa')} برای ${pick(meeting.title, 'fa')}`, `Deliver ${pick(ag.department, 'en')} milestone for ${pick(meeting.title, 'en')}`),
        agentId: ag.id,
        roomId: ag.roomId,
        convertedTaskId: null,
      })),
      risks: [
        L('نیاز به همگام‌سازی سریع بین دپارتمان‌ها برای جلوگیری از تأخیر انتشار', 'Tight cross-department handoff required to protect launch schedule'),
      ],
      savedDocId: null,
    };
  }

  return {
    MODES,
    detectCommandMode,
    matchScenario,
    createExecutionPlan,
    confirmAndLaunchPlan,
    generateAgentReply,
    generateMeetingTurn,
    generateMeetingSummary,
  };
});

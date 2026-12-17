(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.NovaSeed = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const L = (fa, en) => ({ fa: String(fa || ''), en: String(en || fa || '') });
  const pick = (v, lang) => {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'object' && ('fa' in v || 'en' in v)) return lang === 'en' ? (v.en || v.fa || '') : (v.fa || v.en || '');
    return String(v);
  };
  const uid = (p) => `${p}-${Math.random().toString(36).slice(2, 7)}-${Date.now().toString(36).slice(-4)}`;
  const ago = (m) => new Date(Date.now() - m * 60000).toISOString();
  const dayFromNow = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

  const AGENT_STATUSES = Object.freeze({
    idle: { color: '#94a3b8', bg: 'rgba(148,163,184,0.16)', fa: 'آماده', en: 'Idle' },
    working: { color: '#3b82f6', bg: 'rgba(59,130,246,0.16)', fa: 'در حال کار', en: 'Working' },
    thinking: { color: '#a855f7', bg: 'rgba(168,85,247,0.16)', fa: 'در حال تحلیل', en: 'Thinking' },
    waiting: { color: '#f59e0b', bg: 'rgba(245,158,11,0.16)', fa: 'در انتظار', en: 'Waiting' },
    approval_required: { color: '#f97316', bg: 'rgba(249,115,22,0.18)', fa: 'نیازمند تأیید', en: 'Approval Required' },
    completed: { color: '#10b981', bg: 'rgba(16,185,129,0.16)', fa: 'تکمیل شده', en: 'Completed' },
    error: { color: '#ef4444', bg: 'rgba(239,68,68,0.16)', fa: 'خطا', en: 'Error' },
    disabled: { color: '#64748b', bg: 'rgba(100,116,139,0.14)', fa: 'غیرفعال', en: 'Disabled' },
  });

  const TASK_COLUMNS = Object.freeze([
    { id: 'backlog', fa: 'صف ایده‌ها', en: 'Backlog', color: '#64748b' },
    { id: 'ready', fa: 'آماده شروع', en: 'Ready', color: '#38bdf8' },
    { id: 'in_progress', fa: 'در حال انجام', en: 'In Progress', color: '#3b82f6' },
    { id: 'waiting', fa: 'در انتظار', en: 'Waiting', color: '#f59e0b' },
    { id: 'needs_approval', fa: 'نیازمند تأیید', en: 'Needs Approval', color: '#f97316' },
    { id: 'completed', fa: 'تکمیل شده', en: 'Completed', color: '#10b981' },
    { id: 'failed', fa: 'ناموفق', en: 'Failed', color: '#ef4444' },
  ]);

  const NODE_TYPE_CATALOG = Object.freeze([
    { type: 'start', category: 'flow', color: '#10b981', fa: 'شروع', en: 'Start', descFa: 'نقطه آغاز ورک‌فلو', descEn: 'Workflow trigger & initial payload' },
    { type: 'end', category: 'flow', color: '#64748b', fa: 'پایان', en: 'End', descFa: 'خاتمه مسیر اجرا', descEn: 'Terminates run and finalizes state' },
    { type: 'room', category: 'workforce', color: '#0d9488', fa: 'اتاق تیمی', en: 'Room', descFa: 'واگذاری به اتاق تخصصی', descEn: 'Delegates stage to a specialized room' },
    { type: 'agent', category: 'workforce', color: '#3b82f6', fa: 'کارمند هوشمند', en: 'Agent', descFa: 'اجرا توسط ایجنت مشخص', descEn: 'Runs a task with a specific AI employee' },
    { type: 'tool', category: 'workforce', color: '#0ea5e9', fa: 'ابزار', en: 'Tool', descFa: 'فراخوانی شبیه‌سازی‌شده ابزار', descEn: 'Invokes a mock tool or integration' },
    { type: 'condition', category: 'logic', color: '#f59e0b', fa: 'شرط (If/Else)', en: 'Condition / If Else', descFa: 'انشعاب بر اساس شرط', descEn: 'Branches execution on a boolean rule' },
    { type: 'switch', category: 'logic', color: '#eab308', fa: 'سوییچ چندحالته', en: 'Switch', descFa: 'مسیریابی چندشاخه', descEn: 'Multi-branch routing by expression' },
    { type: 'parallel', category: 'logic', color: '#8b5cf6', fa: 'شاخه موازی', en: 'Parallel Branch', descFa: 'اجرای هم‌زمان شاخه‌ها', descEn: 'Fans out into concurrent branches' },
    { type: 'merge', category: 'logic', color: '#6366f1', fa: 'ادغام (Join)', en: 'Merge / Join', descFa: 'تجمیع شاخه‌های موازی', descEn: 'Waits for parallel tracks and merges' },
    { type: 'loop', category: 'logic', color: '#ec4899', fa: 'حلقه تکرار', en: 'Loop', descFa: 'تکرار کنترل‌شده با سقف', descEn: 'Controlled loop with max iteration cap' },
    { type: 'delay', category: 'logic', color: '#94a3b8', fa: 'تأخیر زمانی', en: 'Delay', descFa: 'مکث شبیه‌سازی‌شده', descEn: 'Simulated wait before next node' },
    { type: 'human_approval', category: 'governance', color: '#f97316', fa: 'تأیید انسانی', en: 'Human Approval', descFa: 'توقف برای بازبینی یا اصلاح', descEn: 'Pauses for human review or revision' },
    { type: 'knowledge_retrieval', category: 'data', color: '#14b8a6', fa: 'بازیابی دانش', en: 'Knowledge Retrieval', descFa: 'جست‌وجو در پایگاه دانش', descEn: 'Retrieves context from Knowledge Base' },
    { type: 'transform', category: 'data', color: '#06b6d4', fa: 'تبدیل داده', en: 'Data Transformation', descFa: 'ساختاردهی و نگاشت داده', descEn: 'Reshapes or maps JSON payloads' },
    { type: 'sub_workflow', category: 'flow', color: '#7c3aed', fa: 'زیرورک‌فلو', en: 'Sub-workflow', descFa: 'فراخوانی ورک‌فلو دیگر', descEn: 'Invokes another workspace workflow' },
    { type: 'error_handler', category: 'governance', color: '#ef4444', fa: 'مدیریت خطا', en: 'Error Handler', descFa: 'بازیابی خطا یا مسیر جایگزین', descEn: 'Handles retries and fallback recovery' },
    { type: 'output', category: 'data', color: '#22c55e', fa: 'خروجی و گزارش', en: 'Output', descFa: 'تولید گزارش نهایی', descEn: 'Produces final deliverable report' },
  ]);

  const AI_MODELS = Object.freeze([
    { id: 'nova-pro-2.5', provider: 'Nova Core', name: 'Nova Pro 2.5', contextWindow: 256000, costPer1kInput: 0.0022, costPer1kOutput: 0.0068, tier: 'flagship' },
    { id: 'nova-fast-2', provider: 'Nova Core', name: 'Nova Fast 2.0', contextWindow: 128000, costPer1kInput: 0.0005, costPer1kOutput: 0.0016, tier: 'fast' },
    { id: 'nova-reasoner', provider: 'Nova Labs', name: 'Nova Reasoner R1', contextWindow: 200000, costPer1kInput: 0.0034, costPer1kOutput: 0.0095, tier: 'reasoning' },
    { id: 'atlas-vision', provider: 'Atlas AI', name: 'Atlas Vision Studio', contextWindow: 128000, costPer1kInput: 0.0028, costPer1kOutput: 0.0072, tier: 'multimodal' },
    { id: 'pulse-coder', provider: 'Pulse Systems', name: 'Pulse Coder 32B', contextWindow: 160000, costPer1kInput: 0.0014, costPer1kOutput: 0.0042, tier: 'code' },
  ]);

  const TOOL_CATEGORIES = Object.freeze([
    { id: 'web_search', fa: 'جست‌وجوی وب', en: 'Web Search' },
    { id: 'productivity', fa: 'بهره‌وری', en: 'Productivity' },
    { id: 'development', fa: 'توسعه نرم‌افزار', en: 'Development' },
    { id: 'data_analysis', fa: 'تحلیل داده', en: 'Data Analysis' },
    { id: 'communication', fa: 'ارتباطات', en: 'Communication' },
    { id: 'design', fa: 'طراحی', en: 'Design' },
    { id: 'crm', fa: 'مدیریت مشتریان (CRM)', en: 'CRM' },
    { id: 'internal', fa: 'سامانه‌های داخلی', en: 'Internal Systems' },
    { id: 'custom', fa: 'ابزارهای سفارشی', en: 'Custom Tools' },
    { id: 'mcp', fa: 'ابزارهای MCP', en: 'MCP Tools' },
  ]);

  const ROOM_FURNITURE_PRESETS = Object.freeze([
    { id: 'studio', fa: 'استودیو استاندارد', en: 'Standard Studio' },
    { id: 'lab', fa: 'آزمایشگاه تحلیلی', en: 'Analytics Lab' },
    { id: 'atelier', fa: 'آتلیه طراحی', en: 'Design Atelier' },
    { id: 'warroom', fa: 'اتاق عملیات', en: 'Operations War Room' },
  ]);

  const ROOM_LIGHTING_PRESETS = Object.freeze([
    { id: 'crisp', fa: 'نور خنک دقیق', en: 'Crisp Daylight' },
    { id: 'warm', fa: 'نور گرم استودیویی', en: 'Warm Studio' },
    { id: 'cyber', fa: 'نور تاکیدی مدرن', en: 'Modern Accent' },
    { id: 'calm', fa: 'نور ملایم تمرکز', en: 'Calm Focus' },
  ]);

  const ROOM_SEATING_PRESETS = Object.freeze([
    { id: 'cluster', fa: 'چیدمان خوشه‌ای', en: 'Clustered Desks' },
    { id: 'row', fa: 'ردیف خطی', en: 'Linear Row' },
    { id: 'pod', fa: 'جزیره همکاری', en: 'Collaboration Pod' },
  ]);

  const ROBOT_ACCESSORIES = Object.freeze([
    { id: 'visor', fa: 'عینک هوشمند', en: 'Smart Visor' },
    { id: 'antenna', fa: 'آنتن سیگنال', en: 'Signal Antenna' },
    { id: 'headset', fa: 'هدست ارتباطی', en: 'Comms Headset' },
    { id: 'halo', fa: 'حلقه تحلیل', en: 'Analyst Halo' },
    { id: 'badge', fa: 'نشان تخصصی', en: 'Role Crest' },
  ]);

  const ROBOT_EXPRESSIONS = Object.freeze([
    { id: 'focused', fa: 'متمرکز', en: 'Focused' },
    { id: 'friendly', fa: 'صمیمی', en: 'Friendly' },
    { id: 'analytical', fa: 'تحلیلی', en: 'Analytical' },
    { id: 'creative', fa: 'خلاق', en: 'Creative' },
  ]);

  function createDefaultTools() {
    const t = (id, fa, en, category, provider, enabled, dFa, dEn, latencyMs, callCount, successRate, perms) => ({
      id, name: L(fa, en), category, provider, enabled, status: enabled ? 'connected' : 'disconnected',
      desc: L(dFa, dEn), latencyMs, callCount, successRate, permissions: perms,
      mockSchema: { input: ['query', 'params'], output: ['status', 'data'] },
    });
    return [
      t('tool-web-intel', 'جست‌وجوی بازار وب', 'Web Market Search', 'web_search', 'Web Scout', true, 'رصد رقبا و روندهای سفر در وب', 'Monitors travel competitors & trends', 420, 184, 98.4, ['read:web']),
      t('tool-review-scraper', 'تحلیلگر دیدگاه کاربران', 'App Review Miner', 'web_search', 'Store Pulse', true, 'دسته‌بندی دیدگاه‌های اپ‌استور و گوگل‌پلی', 'Clusters App Store & Play reviews', 610, 92, 97.1, ['read:reviews']),
      t('tool-notion-sync', 'همگام‌ساز نوشن', 'Notion Docs Sync', 'productivity', 'Notion', true, 'به‌روزرسانی اسناد محصول و چک‌لیست لانچ', 'Reads & updates specs and checklists', 310, 215, 99.5, ['read:docs', 'write:docs']),
      t('tool-jira-tracker', 'مدیریت اسپرینت جیرا', 'Jira Sprint Bridge', 'productivity', 'Jira', true, 'ثبت استوری و همگام‌سازی اسپرینت', 'Creates user stories & syncs sprints', 380, 146, 98.0, ['read:issues', 'write:issues']),
      t('tool-github-repo', 'گیت‌هاب و پول‌ریکوئست', 'GitHub Repo & PR', 'development', 'GitHub', true, 'بررسی تغییرات کد و وضعیت انتشار', 'Inspects release diffs & PR checks', 490, 163, 99.1, ['read:repo', 'write:pr']),
      t('tool-gitlab-ci', 'پایپ‌لاین گیت‌لب', 'GitLab CI Inspector', 'development', 'GitLab', false, 'پایش پایپ‌لاین‌های تست خودکار', 'Monitors automated CI pipelines', 520, 28, 95.0, ['read:ci']),
      t('tool-sql-analytics', 'کوئری تحلیلی پستگرس', 'PostgreSQL BI Query', 'data_analysis', 'PostgreSQL', true, 'کوئری خواندنی روی قیف رزرو و نگهداشت', 'Read-only funnel & retention SQL', 680, 248, 97.6, ['read:warehouse']),
      t('tool-sheets-model', 'مدل‌سازی گوگل‌شیتس', 'Google Sheets Modeler', 'data_analysis', 'Google Sheets', true, 'به‌روزرسانی جداول KPI و بودجه', 'Updates KPI sheets & forecasts', 360, 112, 99.2, ['read:sheets', 'write:sheets']),
      t('tool-slack-notify', 'اعلان اسلک', 'Slack Team Dispatch', 'communication', 'Slack', true, 'ارسال گزارش پیشرفت و درخواست تأیید', 'Posts updates & approval alerts', 220, 304, 99.8, ['write:messages']),
      t('tool-telegram-bot', 'کانال تلگرام', 'Telegram Broadcast', 'communication', 'Telegram', true, 'زمان‌بندی و انتشار پست‌های کمپین', 'Schedules & delivers channel posts', 270, 84, 98.8, ['write:channel']),
      t('tool-figma-kit', 'دیزاین سیستم فیگما', 'Figma Design System', 'design', 'Figma', true, 'بازخوانی فریم‌ها و توکن‌های طراحی', 'Reads Figma tokens & campaign frames', 540, 175, 98.9, ['read:frames', 'write:comments']),
      t('tool-brand-linter', 'ممیز هویت بصری', 'Brand Consistency Linter', 'design', 'Nova Design', true, 'بررسی کنتراست و انطباق لحن برند', 'Validates contrast & brand voice', 290, 119, 99.4, ['read:assets']),
      t('tool-crm-segments', 'بخش‌بندی مشتریان CRM', 'CRM Audience Segments', 'crm', 'Nova CRM', true, 'استخراج سگمنت مسافران پرتکرار', 'Fetches frequent-traveler cohorts', 410, 131, 97.9, ['read:segments']),
      t('tool-trello-board', 'تخته ترلو', 'Trello Content Board', 'internal', 'Trello', true, 'همگام‌سازی تقویم محتوا و انتشار', 'Syncs editorial calendar cards', 340, 77, 98.7, ['read:cards', 'write:cards']),
      t('tool-custom-pricing', 'API سفارشی نرخ سفر', 'Custom Travel Pricing API', 'custom', 'Custom API', true, 'شبیه‌سازی تخفیف لانچ و بسته‌های سفر', 'Simulates launch bundle pricing', 460, 64, 96.8, ['read:pricing']),
      t('tool-mcp-knowledge', 'سرور MCP پایگاه دانش', 'MCP Knowledge Graph', 'mcp', 'MCP Local Bridge', true, 'جست‌وجوی معنایی در اسناد و حافظه', 'Semantic retrieval across KB & memory', 195, 392, 99.6, ['read:kb', 'read:memory']),
      t('tool-mcp-telemetry', 'سرور MCP رویدادهای اپ', 'MCP App Telemetry', 'mcp', 'MCP Analytics Hub', true, 'دریافت متریک‌های شبیه‌سازی‌شده اپ سفر', 'Streams simulated Travel App metrics', 250, 158, 98.5, ['read:events']),
    ];
  }

  function createDefaultIntegrations() {
    const mk = (id, name, cat, ok, mins, perms, toolIds, noteFa, noteEn) => ({
      id, name, category: cat, status: ok ? 'connected' : 'disconnected',
      lastTestedAt: ok ? ago(mins) : null, permissions: perms, toolIds,
      history: ok ? [{ at: ago(mins), ok: true, latencyMs: 220 + (mins * 7) % 300, note: L(noteFa, noteEn) }] : [],
    });
    return [
      mk('int-github', 'GitHub', 'development', true, 24, ['repo:read', 'pr:comment'], ['tool-github-repo'], 'اتصال به مخزن nova-travel-app تأیید شد', 'Connected to nova-travel-app repo'),
      mk('int-gitlab', 'GitLab', 'development', false, 0, ['ci:read'], ['tool-gitlab-ci'], '', ''),
      mk('int-slack', 'Slack', 'communication', true, 12, ['channels:post'], ['tool-slack-notify'], 'کانال #travel-launch در دسترس است', 'Channel #travel-launch reachable'),
      mk('int-telegram', 'Telegram', 'communication', true, 55, ['channel:publish'], ['tool-telegram-bot'], 'ربات انتشار آماده است', 'Broadcast bot verified'),
      mk('int-notion', 'Notion', 'productivity', true, 18, ['pages:read', 'pages:write'], ['tool-notion-sync'], 'ویکی محصول همگام شد', 'Product wiki synced'),
      mk('int-figma', 'Figma', 'design', true, 31, ['files:read'], ['tool-figma-kit'], 'فایل Nova Travel UI v2.4 متصل است', 'Nova Travel UI v2.4 synced'),
      mk('int-sheets', 'Google Sheets', 'data_analysis', true, 40, ['sheets:read', 'sheets:write'], ['tool-sheets-model'], 'کاربرگ KPI سه‌ماهه خوانده شد', 'Quarterly KPI sheet ready'),
      mk('int-trello', 'Trello', 'internal', true, 90, ['boards:read', 'cards:write'], ['tool-trello-board'], 'تقویم محتوا متصل شد', 'Editorial board connected'),
      mk('int-jira', 'Jira', 'productivity', true, 36, ['issues:read', 'issues:write'], ['tool-jira-tracker'], 'پروژه NTV همگام‌سازی شد', 'Jira project NTV synced'),
      mk('int-postgres', 'PostgreSQL', 'data_analysis', true, 9, ['analytics:readonly'], ['tool-sql-analytics'], 'نسخه خواندنی انبار داده سالم است', 'Read-only BI replica healthy'),
      mk('int-custom-api', 'Custom API', 'custom', true, 64, ['pricing:read'], ['tool-custom-pricing'], 'اندپوینت نرخ پاسخ 200 داد', 'Mock pricing API returned 200'),
    ];
  }

  function createDefaultMcpServers() {
    return [
      { id: 'mcp-kb', name: 'Nova Knowledge MCP', endpoint: 'mock://mcp.nova.local/knowledge', transport: 'stdio-sim', status: 'connected', tools: ['tool-mcp-knowledge'], lastCheck: ago(7), latencyMs: 185 },
      { id: 'mcp-telemetry', name: 'Travel Telemetry MCP', endpoint: 'mock://mcp.nova.local/telemetry', transport: 'sse-sim', status: 'connected', tools: ['tool-mcp-telemetry'], lastCheck: ago(15), latencyMs: 242 },
    ];
  }

  function makeAgent(cfg) {
    const model = AI_MODELS.find((m) => m.id === cfg.modelId) || AI_MODELS[0];
    return {
      id: cfg.id,
      roomId: cfg.roomId,
      name: L(cfg.nameFa, cfg.nameEn),
      jobTitle: L(cfg.titleFa, cfg.titleEn),
      department: L(cfg.deptFa, cfg.deptEn),
      description: L(cfg.descFa, cfg.descEn),
      personality: L(cfg.persFa, cfg.persEn),
      responsibilities: cfg.resp || [L('اجرای وظایف تخصصی اتاق', 'Execute specialized department tasks')],
      systemPrompt: cfg.prompt,
      appearance: {
        accentColor: cfg.color,
        accessory: cfg.acc || 'visor',
        expression: cfg.expr || 'focused',
        styleVariant: cfg.variant || 'sleek',
        botKind: cfg.botKind || 'assistant',
      },
      modelConfig: {
        provider: model.provider,
        modelId: model.id,
        modelName: model.name,
        temperature: cfg.temp ?? 0.3,
        maxTokens: cfg.maxTokens || 4096,
        contextWindow: model.contextWindow,
        outputFormat: cfg.outFmt || 'markdown',
        retryPolicy: { maxRetries: 2, backoffMs: 1000 },
        timeoutMs: 25000,
      },
      toolIds: cfg.tools || ['tool-mcp-knowledge'],
      knowledgeDocIds: cfg.docs || [],
      memorySettings: { shortTerm: true, longTerm: true, sharedWorkspace: true, entries: cfg.memories || [] },
      permissions: { canCallTools: true, canWriteDocs: true, requiresApproval: Boolean(cfg.reqAppr), canTriggerWorkflows: Boolean(cfg.canRun) },
      status: cfg.status || 'idle',
      currentTaskId: cfg.taskId || null,
      enabled: true,
      archived: false,
      metrics: { tasksCompleted: cfg.done || 25, successRate: cfg.rate || 97.5, avgDurationSec: cfg.dur || 38, tokensUsed: cfg.tok || 145000, estimatedCostUsd: cfg.cost || 1.15 },
      activityLog: cfg.log || [{ at: ago(45), action: L('آماده اجرای ورک‌فلوهای تیم', 'Ready for workspace workflows') }],
    };
  }

  function createNovaProductWorkspace() {
    const rooms = [
      { id: 'room-research', slot: 0, title: L('تحقیق محصول', 'Product Research'), role: L('پژوهش کاربر، رصد بازار و اولویت‌بندی نیازها', 'User discovery, competitor intelligence & feature framing'), theme: 'sky', accentColor: '#0ea5e9', icon: 'compass', furniturePreset: 'studio', lightingPreset: 'crisp', seatingPreset: 'cluster' },
      { id: 'room-data', slot: 1, title: L('داده و هوش تجاری', 'Data & Business Intelligence'), role: L('قیف تبدیل، شاخص‌های رشد و پیش‌بینی بودجه', 'Conversion funnels, retention cohorts & KPI forecasting'), theme: 'indigo', accentColor: '#6366f1', icon: 'chart', furniturePreset: 'lab', lightingPreset: 'cyber', seatingPreset: 'pod' },
      { id: 'room-design', slot: 2, title: L('طراحی UI/UX', 'UI/UX Design'), role: L('تجربه کاربری، دیزاین سیستم و بنرهای لانچ', 'User flows, Figma design system & launch visuals'), theme: 'emerald', accentColor: '#10b981', icon: 'palette', furniturePreset: 'atelier', lightingPreset: 'warm', seatingPreset: 'cluster' },
      { id: 'room-content', slot: 3, title: L('محتوا و انتشار', 'Content & Publishing'), role: L('پیام‌رسانی کمپین، کپی‌رایتینگ و هماهنگی کانال‌ها', 'Campaign messaging, copywriting & multi-channel release'), theme: 'amber', accentColor: '#f59e0b', icon: 'megaphone', furniturePreset: 'warroom', lightingPreset: 'calm', seatingPreset: 'row' },
    ];

    const agents = [
      makeAgent({ id: 'agent-tara', roomId: 'room-research', nameFa: 'تارا راد', nameEn: 'Tara Rad', titleFa: 'پژوهشگر ارشد کاربر', titleEn: 'Lead UX Researcher', deptFa: 'تحقیق محصول', deptEn: 'Product Research', descFa: 'مصاحبه‌های کاربری و نقاط اصطکاک رزرو سفر را به بینش عملیاتی تبدیل می‌کند.', descEn: 'Synthesizes traveler interviews and booking friction into actionable briefs.', persFa: 'دقیق، همدل و مبتنی بر شواهد', persEn: 'Empathetic, evidence-driven and structured', color: '#38bdf8', acc: 'visor', expr: 'focused', botKind: 'assistant', modelId: 'nova-pro-2.5', tools: ['tool-web-intel', 'tool-review-scraper', 'tool-mcp-knowledge', 'tool-notion-sync'], docs: ['doc-prd', 'doc-interviews', 'doc-competitors'], taskId: 'task-01', done: 34, rate: 97.1, dur: 42, tok: 184200, cost: 1.48, prompt: 'You are Tara Rad, Lead UX Researcher for Nova Travel App v2.4. Always cite user evidence and quantify pain points.', memories: [{ id: 'mem-1', scope: 'long_term', text: L('مسافران موبایل در مرحله انتخاب پرواز برگشت بیشترین افت را دارند.', 'Mobile travelers drop off most on return-flight selection.'), updatedAt: ago(180) }], log: [{ at: ago(48), action: L('گزارش نقاط اصطکاک رزرو موبایل را منتشر کرد', 'Published mobile booking friction brief') }] }),
      makeAgent({ id: 'agent-sina', roomId: 'room-research', nameFa: 'سینا کاظمی', nameEn: 'Sina Kazemi', titleFa: 'تحلیلگر رقابت و بازار', titleEn: 'Market Intelligence Analyst', deptFa: 'تحقیق محصول', deptEn: 'Product Research', descFa: 'قیمت‌گذاری رقبا و فرصت‌های تمایز کمپین سفر را رصد می‌کند.', descEn: 'Tracks rival travel apps, pricing benchmarks and launch positioning.', persFa: 'تیزبین، سریع و استراتژیک', persEn: 'Sharp, benchmark-oriented and strategic', color: '#0284c7', acc: 'antenna', expr: 'analytical', variant: 'angular', botKind: 'crawler', modelId: 'nova-fast-2', outFmt: 'json', tools: ['tool-web-intel', 'tool-custom-pricing', 'tool-mcp-knowledge'], docs: ['doc-competitors', 'doc-prd'], taskId: 'task-05', done: 29, rate: 95.8, dur: 36, tok: 142600, cost: 0.89, prompt: 'You are Sina Kazemi, Market Intelligence Analyst comparing Nova Travel v2.4 against competitors.', memories: [{ id: 'mem-2', scope: 'long_term', text: L('بسته پرواز+هتل نوا ۱۲٪ ارزان‌تر از میانگین رقباست.', 'Nova Flight+Hotel bundles average 12% lower fare than rivals.'), updatedAt: ago(310) }] }),
      makeAgent({ id: 'agent-leila', roomId: 'room-research', nameFa: 'لیلا شریفی', nameEn: 'Leila Sharifi', titleFa: 'استراتژیست کشف محصول', titleEn: 'Product Discovery Strategist', deptFa: 'تحقیق محصول', deptEn: 'Product Research', descFa: 'بینش‌ها را به سند PRD، امتیازدهی RICE و معیار پذیرش تبدیل می‌کند.', descEn: 'Turns discovery insights into PRDs, RICE priorities and sprint scopes.', persFa: 'نظام‌مند، شفاف و هماهنگ‌کننده', persEn: 'Methodical, concise and alignment-focused', color: '#06b6d4', acc: 'badge', expr: 'friendly', variant: 'balanced', modelId: 'nova-reasoner', tools: ['tool-notion-sync', 'tool-jira-tracker', 'tool-mcp-knowledge'], docs: ['doc-prd', 'doc-interviews'], status: 'waiting', reqAppr: true, canRun: true, taskId: 'task-09', done: 26, rate: 98.2, dur: 49, tok: 165400, cost: 1.72, prompt: 'You are Leila Sharifi, Product Discovery Strategist turning research into prioritized PRDs.' }),
      makeAgent({ id: 'agent-arash', roomId: 'room-data', nameFa: 'آرش بهرامی', nameEn: 'Arash Bahrami', titleFa: 'دانشمند ارشد داده رشد', titleEn: 'Principal Growth Data Scientist', deptFa: 'داده و هوش تجاری', deptEn: 'Data & BI', descFa: 'قیف تبدیل، نگهداشت و ROAS کمپین لانچ را مدل‌سازی می‌کند.', descEn: 'Models conversion funnels, retention cohorts and launch ROI.', persFa: 'تحلیلی، دقیق و داده‌محور', persEn: 'Quantitative, analytical and rigorous', color: '#818cf8', acc: 'halo', expr: 'analytical', variant: 'angular', botKind: 'analytics', modelId: 'nova-reasoner', temp: 0.15, outFmt: 'json', tools: ['tool-sql-analytics', 'tool-sheets-model', 'tool-mcp-telemetry', 'tool-crm-segments'], docs: ['doc-kpi', 'doc-prd'], canRun: true, taskId: 'task-02', done: 41, rate: 98.8, dur: 39, tok: 224500, cost: 2.34, prompt: 'You are Arash Bahrami, Principal Growth Data Scientist. Provide exact metrics and cohort breakdowns.', memories: [{ id: 'mem-3', scope: 'long_term', text: L('نرخ تبدیل پایه ۳.۸٪ و هدف نسخه ۲.۴ معادل ۵.۲٪ است.', 'Baseline conversion is 3.8%; v2.4 target is 5.2%.'), updatedAt: ago(240) }] }),
      makeAgent({ id: 'agent-nima', roomId: 'room-data', nameFa: 'نیما فلاح', nameEn: 'Nima Fallah', titleFa: 'مهندس هوش تجاری و KPI', titleEn: 'BI & Metrics Engineer', deptFa: 'داده و هوش تجاری', deptEn: 'Data & BI', descFa: 'پایپ‌لاین رویدادها، جداول SQL و سلامت تله‌متری اپ را پایش می‌کند.', descEn: 'Maintains telemetry pipelines, SQL views and executive dashboards.', persFa: 'منظم، فنی و حساس به کیفیت داده', persEn: 'Systematic, technical and quality-focused', color: '#6366f1', acc: 'visor', expr: 'focused', botKind: 'analytics', modelId: 'pulse-coder', temp: 0.1, outFmt: 'json', tools: ['tool-sql-analytics', 'tool-sheets-model', 'tool-mcp-telemetry', 'tool-github-repo'], docs: ['doc-kpi'], taskId: 'task-06', done: 37, rate: 96.4, dur: 31, tok: 178900, cost: 1.16, prompt: 'You are Nima Fallah, BI & Metrics Engineer ensuring telemetry integrity.' }),
      makeAgent({ id: 'agent-shirin', roomId: 'room-data', nameFa: 'شیرین نادری', nameEn: 'Shirin Naderi', titleFa: 'تحلیلگر بودجه و قیمت‌گذاری', titleEn: 'Pricing & Forecast Analyst', deptFa: 'داده و هوش تجاری', deptEn: 'Data & BI', descFa: 'سناریوهای تخفیف، بودجه تبلیغات و حاشیه سود بسته‌های سفر را می‌سنجد.', descEn: 'Simulates promo tiers, ad spend allocation and unit economics.', persFa: 'دقیق، آینده‌نگر و محافظه‌کار در هزینه', persEn: 'Pragmatic, forecast-driven and margin-disciplined', color: '#a855f7', acc: 'badge', expr: 'analytical', variant: 'balanced', botKind: 'analytics', modelId: 'nova-pro-2.5', tools: ['tool-custom-pricing', 'tool-sheets-model', 'tool-crm-segments'], docs: ['doc-kpi', 'doc-campaign'], reqAppr: true, taskId: 'task-10', done: 22, rate: 97.5, dur: 44, tok: 118400, cost: 0.96, prompt: 'You are Shirin Naderi, Pricing & Forecast Analyst balancing growth with healthy margins.' }),
      makeAgent({ id: 'agent-mina', roomId: 'room-design', nameFa: 'مینا امیری', nameEn: 'Mina Amiri', titleFa: 'طراح ارشد محصول UI/UX', titleEn: 'Principal Product Designer', deptFa: 'طراحی UI/UX', deptEn: 'UI/UX Design', descFa: 'صفحات فرود، جریان رزرو موبایل و استانداردهای بصری نوا را طراحی می‌کند.', descEn: 'Crafts high-converting landing pages, booking UX and visual systems.', persFa: 'خلاق، مینیمال و دقیق در جزئیات', persEn: 'Minimalist, craft-obsessed and user-first', color: '#10b981', acc: 'visor', expr: 'creative', botKind: 'creative', modelId: 'atlas-vision', temp: 0.55, tools: ['tool-figma-kit', 'tool-brand-linter', 'tool-mcp-knowledge'], docs: ['doc-brand', 'doc-prd', 'doc-interviews'], status: 'approval_required', reqAppr: true, taskId: 'task-03', done: 31, rate: 96.9, dur: 47, tok: 196800, cost: 1.84, prompt: 'You are Mina Amiri, Principal Product Designer creating crisp bilingual UI specs.' }),
      makeAgent({ id: 'agent-kian', roomId: 'room-design', nameFa: 'کیان مهرپور', nameEn: 'Kian Mehrpour', titleFa: 'معمار دیزاین سیستم', titleEn: 'Design Systems Architect', deptFa: 'طراحی UI/UX', deptEn: 'UI/UX Design', descFa: 'توکن‌های طراحی، کامپوننت‌های RTL/LTR و همسویی فیگما با کد را مدیریت می‌کند.', descEn: 'Maintains theme tokens, RTL/LTR components and Figma-code parity.', persFa: 'ساختارمند و مهندسی‌نگر', persEn: 'Structured, engineering-minded and consistent', color: '#14b8a6', acc: 'antenna', expr: 'focused', variant: 'angular', botKind: 'creative', modelId: 'pulse-coder', outFmt: 'json', tools: ['tool-figma-kit', 'tool-brand-linter', 'tool-github-repo'], docs: ['doc-brand'], taskId: 'task-07', done: 28, rate: 99.0, dur: 33, tok: 138200, cost: 0.91, prompt: 'You are Kian Mehrpour, Design Systems Architect enforcing RTL/LTR symmetry.' }),
      makeAgent({ id: 'agent-roya', roomId: 'room-design', nameFa: 'رویا صادقی', nameEn: 'Roya Sadeghi', titleFa: 'طراح بصری کمپین و موشن', titleEn: 'Campaign Visual Designer', deptFa: 'طراحی UI/UX', deptEn: 'UI/UX Design', descFa: 'اسکرین‌شات‌های اپ‌استور و کیت بصری تبلیغات شبکه‌ها را تولید می‌کند.', descEn: 'Produces App Store previews, launch slides and social visual kits.', persFa: 'بصری، پرانرژی و داستان‌گو', persEn: 'Expressive, visual-first and brand-narrative focused', color: '#2dd4bf', acc: 'halo', expr: 'creative', variant: 'balanced', botKind: 'creative', modelId: 'atlas-vision', temp: 0.65, tools: ['tool-figma-kit', 'tool-brand-linter', 'tool-trello-board'], docs: ['doc-brand', 'doc-campaign'], taskId: 'task-11', done: 25, rate: 96.0, dur: 41, tok: 151700, cost: 1.42, prompt: 'You are Roya Sadeghi, Campaign Visual Designer producing launch art direction.' }),
      makeAgent({ id: 'agent-parsa', roomId: 'room-content', nameFa: 'پارسا رضایی', nameEn: 'Parsa Rezaei', titleFa: 'استراتژیست ارشد محتوا و کپی', titleEn: 'Lead Campaign Copywriter', deptFa: 'محتوا و انتشار', deptEn: 'Content & Publishing', descFa: 'پیام کلیدی کمپین، متن صفحه فرود و سناریوهای ایمیل لانچ را می‌نویسد.', descEn: 'Writes launch positioning, landing page copy and lifecycle email series.', persFa: 'خوش‌بیان، متقاعدکننده و دقیق در لحن برند', persEn: 'Articulate, persuasive and sharp on brand voice', color: '#f59e0b', acc: 'headset', expr: 'friendly', botKind: 'publisher', modelId: 'nova-pro-2.5', temp: 0.6, tools: ['tool-notion-sync', 'tool-brand-linter', 'tool-mcp-knowledge', 'tool-slack-notify'], docs: ['doc-campaign', 'doc-brand', 'doc-prd'], status: 'approval_required', reqAppr: true, taskId: 'task-04', done: 39, rate: 97.4, dur: 38, tok: 212400, cost: 1.78, prompt: 'You are Parsa Rezaei, Lead Campaign Copywriter for Nova Travel App v2.4.' }),
      makeAgent({ id: 'agent-sara', roomId: 'room-content', nameFa: 'سارا حیدری', nameEn: 'Sara Heidari', titleFa: 'مدیر انتشار و کانال‌های اجتماعی', titleEn: 'Channel & Release Manager', deptFa: 'محتوا و انتشار', deptEn: 'Content & Publishing', descFa: 'زمان‌بندی انتشار در تلگرام، اسلک و تقویم ترلو را هماهنگ و اجرا می‌کند.', descEn: 'Orchestrates launch rollout across Telegram, Slack and Trello.', persFa: 'منظم، زمان‌سنج و دقیق', persEn: 'Organized, deadline-driven and checklist-rigorous', color: '#fb923c', acc: 'headset', expr: 'focused', variant: 'balanced', botKind: 'publisher', modelId: 'nova-fast-2', tools: ['tool-telegram-bot', 'tool-slack-notify', 'tool-trello-board', 'tool-crm-segments'], docs: ['doc-campaign', 'doc-release-checklist'], reqAppr: true, canRun: true, taskId: 'task-08', done: 33, rate: 99.1, dur: 29, tok: 126900, cost: 0.74, prompt: 'You are Sara Heidari, Channel & Release Manager verifying approvals prior to dispatch.' }),
      makeAgent({ id: 'agent-omid', roomId: 'room-content', nameFa: 'امید فرهادی', nameEn: 'Omid Farhadi', titleFa: 'متخصص سئو و محتوای بومی', titleEn: 'SEO & Localization Specialist', deptFa: 'محتوا و انتشار', deptEn: 'Content & Publishing', descFa: 'متادیتای اپ‌استور، کلمات کلیدی سفر و بومی‌سازی فارسی/انگلیسی را بهینه می‌کند.', descEn: 'Optimizes App Store ASO metadata, SEO keywords and FA/EN localization.', persFa: 'نکته‌سنج، دوزبانه و جست‌وجومحور', persEn: 'Detail-oriented, bilingual perfectionist and SEO-savvy', color: '#eab308', acc: 'badge', expr: 'analytical', variant: 'angular', botKind: 'publisher', modelId: 'nova-fast-2', tools: ['tool-web-intel', 'tool-notion-sync', 'tool-brand-linter'], docs: ['doc-campaign', 'doc-brand'], taskId: 'task-12', done: 27, rate: 98.0, dur: 34, tok: 114300, cost: 0.68, prompt: 'You are Omid Farhadi, SEO & Localization Specialist ensuring natural FA/EN metadata.' }),
    ];

    const knowledgeDocs = [
      { id: 'doc-prd', title: L('سند محصول اپلیکیشن سفر نوا v2.4', 'Nova Travel App v2.4 Product PRD'), folder: 'Product', tags: ['v2.4', 'PRD', 'launch'], status: 'indexed', updatedAt: ago(42), author: L('لیلا شریفی', 'Leila Sharifi'), roomIds: ['room-research', 'room-data', 'room-design', 'room-content'], agentIds: ['agent-tara', 'agent-sina', 'agent-leila', 'agent-arash', 'agent-mina', 'agent-parsa'], linkedWorkflowIds: ['wf-launch', 'wf-sprint'], linkedConversationIds: ['conv-launch-warroom'], content: L('هدف نسخه ۲.۴ اپلیکیشن سفر نوا، کاهش زمان رزرو پرواز و هتل از ۴ دقیقه به کمتر از ۵۵ ثانیه با رزرو هوشمند یک‌کلیکی است.\n- هدف تبدیل موبایل: رشد از ۳.۸٪ به ۵.۲٪\n- کاهش ۲۸٪ افت انتخاب پرواز برگشت\n- ۲۵٬۰۰۰ نصب فعال در ۱۴ روز اول', 'Nova Travel App v2.4 cuts flight + hotel booking from 4 min to under 55s via One-Tap Smart Booking.\n- Mobile conversion goal: 3.8% -> 5.2%\n- Reduce return-flight drop-off by 28%\n- 25,000 active installs in first 14 days'), versions: [{ id: 'v2.4', at: ago(42), note: L('تثبیت اهداف تبدیل و بسته‌ها', 'Locked conversion targets') }, { id: 'v2.3', at: ago(1440), note: L('پیش‌نویس اولیه', 'Initial draft') }] },
      { id: 'doc-interviews', title: L('خلاصه مصاحبه با ۴۸ مسافر پرتکرار', 'Synthesis of 48 Frequent Traveler Interviews'), folder: 'Research', tags: ['UX', 'interviews', 'mobile'], status: 'indexed', updatedAt: ago(95), author: L('تارا راد', 'Tara Rad'), roomIds: ['room-research', 'room-design'], agentIds: ['agent-tara', 'agent-leila', 'agent-mina'], linkedWorkflowIds: ['wf-launch'], linkedConversationIds: ['conv-tara-direct'], content: L('۱. ۷۴٪ کاربران نگران هزینه‌های پنهان بار و تغییر تاریخ هستند.\n۲. ۶۲٪ بسته ترکیبی پرواز+هتل را ترجیح می‌دهند.\n۳. سرعت تقویم قیمتی مهم‌ترین عامل اعتماد خرید اول است.', '1. 74% worry about hidden baggage & date-change fees.\n2. 62% prefer curated flight+hotel bundles.\n3. Fast fare-calendar speed drives first-purchase trust.'), versions: [{ id: 'v1.2', at: ago(95), note: L('افزودن درصدهای کمی', 'Added quantitative synthesis') }] },
      { id: 'doc-competitors', title: L('ماتریس مقایسه رقبا و قیمت‌گذاری سفر', 'Travel Competitor & Pricing Benchmark'), folder: 'Research', tags: ['competitors', 'pricing'], status: 'indexed', updatedAt: ago(125), author: L('سینا کاظمی', 'Sina Kazemi'), roomIds: ['room-research', 'room-data'], agentIds: ['agent-sina', 'agent-tara', 'agent-shirin'], linkedWorkflowIds: ['wf-launch', 'wf-growth'], linkedConversationIds: ['conv-launch-warroom'], content: L('بسته ترکیبی پرواز+هتل نوا ۱۲٪ اقتصادی‌تر از ۳ رقیب اصلی است و پشتیبانی ۲۴ ساعته درون‌برنامه‌ای مزیت ممتاز ماست.', 'Nova Flight+Hotel bundles average 12% lower total fare than 3 key rivals, backed by 24/7 in-app support.'), versions: [{ id: 'v1.1', at: ago(125), note: L('به‌روزرسانی نرخ‌های فصلی', 'Updated seasonal rates') }] },
      { id: 'doc-kpi', title: L('مدل KPI و قیف تبدیل سه‌ماهه سوم', 'Q3 Conversion Funnel & KPI Model'), folder: 'Analytics', tags: ['KPI', 'funnel', 'ROAS'], status: 'indexed', updatedAt: ago(38), author: L('آرش بهرامی', 'Arash Bahrami'), roomIds: ['room-data'], agentIds: ['agent-arash', 'agent-nima', 'agent-shirin'], linkedWorkflowIds: ['wf-launch', 'wf-growth'], linkedConversationIds: ['conv-room-data'], content: L('نرخ تبدیل کل: ۳.۸٪ -> هدف ۵.۲٪.\nبودجه پیشنهادی کمپین: ۱۸٬۵۰۰ دلار با پیش‌بینی ROAS برابر ۳.۴ برابر.', 'Current conversion: 3.8% -> target 5.2%.\nRecommended campaign spend: $18,500 targeting 3.4x ROAS.'), versions: [{ id: 'v3.0', at: ago(38), note: L('همگام‌سازی کوهورت ۳۰ روزه', 'Synced 30-day cohort') }] },
      { id: 'doc-brand', title: L('راهنمای هویت بصری و لحن برند نوا', 'Nova Travel Brand & Visual Guidelines'), folder: 'Design', tags: ['brand', 'design-system'], status: 'indexed', updatedAt: ago(210), author: L('مینا امیری', 'Mina Amiri'), roomIds: ['room-design', 'room-content'], agentIds: ['agent-mina', 'agent-kian', 'agent-roya', 'agent-parsa', 'agent-omid'], linkedWorkflowIds: ['wf-launch'], linkedConversationIds: [], content: L('لحن برند: شفاف، مطمئن، مدرن و بدون اغراق.\nرنگ اصلی: فیروزه‌ای نوا (#0D9488) با کنتراست بالای ۴.۵:۱ و چیدمان کامل RTL/LTR.', 'Voice: clear, confident, modern, zero hype.\nPrimary palette: Nova Teal (#0D9488), >= 4.5:1 contrast, full RTL/LTR parity.'), versions: [{ id: 'v2.0', at: ago(210), note: L('توکن‌های تم تاریک و روشن', 'Dark & light theme tokens') }] },
      { id: 'doc-campaign', title: L('بریف کمپین لانچ اپلیکیشن سفر نوا', 'Nova Travel Launch Campaign Brief'), folder: 'Campaign', tags: ['campaign', 'marketing'], status: 'indexed', updatedAt: ago(25), author: L('پارسا رضایی', 'Parsa Rezaei'), roomIds: ['room-content', 'room-design', 'room-data'], agentIds: ['agent-parsa', 'agent-sara', 'agent-omid', 'agent-roya', 'agent-shirin'], linkedWorkflowIds: ['wf-launch'], linkedConversationIds: ['conv-launch-warroom'], content: L('شعار محوری: «سفر هوشمند، بدون پیچیدگی — رزرو در کمتر از ۵۵ ثانیه».\nپیشنهاد هفته اول: ۱۵٪ تخفیف بسته ترکیبی برای ۵٬۰۰۰ رزرو اول.', 'Tagline: "Smarter Trips, Zero Friction — Book in under 55s."\nWeek-1 promo: 15% bundle discount for first 5,000 bookings.'), versions: [{ id: 'v1.4', at: ago(25), note: L('تکمیل سناریوی ایمیل', 'Finalized email sequence') }] },
      { id: 'doc-release-checklist', title: L('چک‌لیست آماده به انتشار نسخه ۲.۴', 'Release Readiness Checklist v2.4'), folder: 'Product', tags: ['release', 'QA'], status: 'processing', updatedAt: ago(15), author: L('سارا حیدری', 'Sara Heidari'), roomIds: ['room-content', 'room-research'], agentIds: ['agent-sara', 'agent-leila'], linkedWorkflowIds: ['wf-launch', 'wf-sprint'], linkedConversationIds: [], content: L('۱. تأیید صفحه فرود و بنرها\n۲. تأیید متن ایمیل و پوش\n۳. پایش رویداد checkout_completed\n۴. آماده‌باش پشتیبانی ۷۲ ساعته', '1. Approve landing page & banners\n2. Approve email & push pack\n3. Verify checkout_completed telemetry\n4. 72h support readiness'), versions: [{ id: 'v1.0', at: ago(15), note: L('ایجاد چک‌لیست', 'Initial checklist') }] },
    ];

    const workflows = [
      {
        id: 'wf-launch',
        name: L('کمپین لانچ اپلیکیشن سفر نوا', 'Nova Travel Launch Campaign'),
        description: L('پژوهش و تحلیل موازی، طراحی بصری و کپی، دروازه تأیید انسانی و گزارش نهایی انتشار.', 'Parallel research & BI tracks, visual & copy production, human approval gate and final launch report.'),
        status: 'active',
        updatedAt: ago(18),
        nodes: [
          { id: 'n-start', type: 'start', x: 50, y: 190, label: L('شروع کمپین لانچ', 'Launch Trigger'), config: { inputMapping: { product: 'Nova Travel v2.4', budgetUsd: 18500 } } },
          { id: 'n-kb', type: 'knowledge_retrieval', x: 250, y: 190, label: L('بازیابی اسناد محصول', 'Retrieve Launch Docs'), roomId: 'room-research', agentId: 'agent-tara', toolId: 'tool-mcp-knowledge', config: { docIds: ['doc-prd', 'doc-interviews', 'doc-kpi'], topK: 5, timeoutMs: 12000 } },
          { id: 'n-par', type: 'parallel', x: 460, y: 190, label: L('شاخه‌های موازی پژوهش و داده', 'Parallel Discovery & BI'), config: { branches: ['research', 'analytics'] } },
          { id: 'n-res', type: 'agent', x: 680, y: 70, label: L('تارا راد — تحلیل نیاز و رقبا', 'Tara Rad — User & Market Brief'), roomId: 'room-research', agentId: 'agent-tara', toolId: 'tool-web-intel', config: { outputFormat: 'markdown', timeoutMs: 25000, retryCount: 2 } },
          { id: 'n-bi', type: 'agent', x: 680, y: 300, label: L('آرش بهرامی — مدل قیف و KPI', 'Arash Bahrami — Funnel & ROAS'), roomId: 'room-data', agentId: 'agent-arash', toolId: 'tool-sql-analytics', config: { outputFormat: 'json', timeoutMs: 25000, retryCount: 2 } },
          { id: 'n-merge', type: 'merge', x: 920, y: 190, label: L('ادغام بینش پژوهش و داده', 'Merge Research & BI'), config: { strategy: 'combine_all' } },
          { id: 'n-design', type: 'agent', x: 1130, y: 80, label: L('مینا امیری — صفحه فرود و بنر', 'Mina Amiri — Landing & Visual Kit'), roomId: 'room-design', agentId: 'agent-mina', toolId: 'tool-figma-kit', config: { outputFormat: 'markdown', timeoutMs: 28000, retryCount: 2 } },
          { id: 'n-copy', type: 'agent', x: 1130, y: 290, label: L('پارسا رضایی — کپی و ایمیل لانچ', 'Parsa Rezaei — Campaign Copy'), roomId: 'room-content', agentId: 'agent-parsa', toolId: 'tool-notion-sync', config: { outputFormat: 'markdown', timeoutMs: 25000, retryCount: 2 } },
          { id: 'n-approve', type: 'human_approval', x: 1370, y: 190, label: L('دروازه تأیید مدیر محصول', 'Product Lead Approval'), roomId: 'room-content', agentId: 'agent-parsa', config: { reviewer: 'Product Lead', priority: 'high', allowRevision: true, targetRevisionAgentId: 'agent-parsa' } },
          { id: 'n-pub', type: 'tool', x: 1600, y: 190, label: L('انتشار در اسلک و تلگرام', 'Dispatch Slack & Telegram'), roomId: 'room-content', agentId: 'agent-sara', toolId: 'tool-telegram-bot', config: { channel: '#travel-launch', timeoutMs: 15000, retryCount: 2 } },
          { id: 'n-out', type: 'output', x: 1820, y: 190, label: L('گزارش نهایی کمپین لانچ', 'Launch Campaign Report'), roomId: 'room-content', agentId: 'agent-sara', config: { saveToKnowledgeBase: true, format: 'markdown' } },
          { id: 'n-end', type: 'end', x: 2030, y: 190, label: L('پایان اجرا', 'Complete'), config: {} },
        ],
        edges: [
          { id: 'e-1', from: 'n-start', to: 'n-kb', label: L('بریف', 'brief') },
          { id: 'e-2', from: 'n-kb', to: 'n-par', label: L('اسناد', 'context') },
          { id: 'e-3', from: 'n-par', to: 'n-res', label: L('مسیر ۱', 'track A') },
          { id: 'e-4', from: 'n-par', to: 'n-bi', label: L('مسیر ۲', 'track B') },
          { id: 'e-5', from: 'n-res', to: 'n-merge', label: L('بینش', 'insights') },
          { id: 'e-6', from: 'n-bi', to: 'n-merge', label: L('متریک', 'metrics') },
          { id: 'e-7', from: 'n-merge', to: 'n-design', label: L('بصری', 'visuals') },
          { id: 'e-8', from: 'n-merge', to: 'n-copy', label: L('محتوا', 'copy') },
          { id: 'e-9', from: 'n-design', to: 'n-approve', label: L('کیت UI', 'UI kit') },
          { id: 'e-10', from: 'n-copy', to: 'n-approve', label: L('پک متن', 'copy pack') },
          { id: 'e-11', from: 'n-approve', to: 'n-pub', label: L('تأیید شد', 'approved') },
          { id: 'e-12', from: 'n-pub', to: 'n-out', label: L('گزارش', 'report') },
          { id: 'e-13', from: 'n-out', to: 'n-end', label: '' },
        ],
        groups: [
          { id: 'grp-discovery', label: L('فاز کشف موازی', 'Parallel Discovery Phase'), x: 440, y: 32, width: 650, height: 375, color: 'rgba(14,165,233,0.10)' },
          { id: 'grp-prod', label: L('فاز تولید و تأیید', 'Production & Approval'), x: 1108, y: 44, width: 472, height: 356, color: 'rgba(249,115,22,0.09)' },
        ],
        comments: [{ id: 'cmt-1', x: 1360, y: 60, text: L('پیش از انتشار در کانال تلگرام، تأیید مدیر محصول الزامی است.', 'Product Lead sign-off required prior to broadcast.') }],
        versions: [
          { id: 'ver-launch-3', name: L('نسخه ۳ — شاخه‌های موازی + تأیید', 'v3 — Parallel + Approval Gate'), createdAt: ago(18), note: L('پژوهش و داده هم‌زمان', 'Concurrent discovery tracks') },
          { id: 'ver-launch-2', name: L('نسخه ۲ — جریان خطی', 'v2 — Linear Flow'), createdAt: ago(1440), note: L('نسخه پیشین پیش از موازی‌سازی', 'Prior sequential pipeline') },
        ],
      },
      {
        id: 'wf-sprint',
        name: L('برنامه‌ریزی اسپرینت و اولویت‌بندی', 'Sprint Planning & Spec Triage'),
        description: L('جمع‌آوری بازخورد، امتیازدهی RICE، شرط اثرگذاری بالا و ثبت استوری در جیرا.', 'Mines reviews, scores RICE priority, routes high-impact items to design spec and files Jira stories.'),
        status: 'active',
        updatedAt: ago(110),
        nodes: [
          { id: 'sp-start', type: 'start', x: 60, y: 180, label: L('شروع اسپرینت ۱۴', 'Sprint 14 Intake'), config: {} },
          { id: 'sp-mine', type: 'tool', x: 270, y: 180, label: L('استخراج دیدگاه کاربران', 'Mine App Reviews'), roomId: 'room-research', agentId: 'agent-tara', toolId: 'tool-review-scraper', config: { limit: 150 } },
          { id: 'sp-triage', type: 'agent', x: 490, y: 180, label: L('لیلا شریفی — اولویت‌بندی RICE', 'Leila Sharifi — RICE Triage'), roomId: 'room-research', agentId: 'agent-leila', toolId: 'tool-notion-sync', config: {} },
          { id: 'sp-cond', type: 'condition', x: 720, y: 180, label: L('اثر بالا > ۸۰؟', 'High Impact > 80?'), config: { expression: 'impactScore >= 80' } },
          { id: 'sp-spec', type: 'agent', x: 960, y: 80, label: L('کیان مهرپور — مشخصات UI', 'Kian Mehrpour — UI Spec'), roomId: 'room-design', agentId: 'agent-kian', toolId: 'tool-figma-kit', config: {} },
          { id: 'sp-jira', type: 'tool', x: 1190, y: 180, label: L('ثبت استوری در جیرا', 'Create Jira Stories'), roomId: 'room-research', agentId: 'agent-leila', toolId: 'tool-jira-tracker', config: { project: 'NTV' } },
          { id: 'sp-end', type: 'end', x: 1410, y: 180, label: L('پایان اسپرینت', 'Done'), config: {} },
        ],
        edges: [
          { id: 'se-1', from: 'sp-start', to: 'sp-mine', label: '' },
          { id: 'se-2', from: 'sp-mine', to: 'sp-triage', label: L('بازخوردها', 'reviews') },
          { id: 'se-3', from: 'sp-triage', to: 'sp-cond', label: L('RICE', 'RICE') },
          { id: 'se-4', from: 'sp-cond', to: 'sp-spec', label: L('بله', 'true'), condition: 'true' },
          { id: 'se-5', from: 'sp-cond', to: 'sp-jira', label: L('خیر', 'false'), condition: 'false' },
          { id: 'se-6', from: 'sp-spec', to: 'sp-jira', label: L('طرح', 'spec') },
          { id: 'se-7', from: 'sp-jira', to: 'sp-end', label: '' },
        ],
        groups: [],
        comments: [],
        versions: [{ id: 'ver-sprint-1', name: L('نسخه ۱ — جریان پایه', 'v1 — Core Triage'), createdAt: ago(110), note: L('پیکربندی اولیه', 'Initial config') }],
      },
      {
        id: 'wf-growth',
        name: L('ممیزی رشد و بهینه‌سازی تبدیل', 'Growth & Conversion Audit'),
        description: L('کوئری قیف رزرو، حلقه ۳ کوهورت، مدیریت خطا با بازیابی و گزارش اجرایی.', 'Queries funnel SQL, loops 3 cohorts, includes fallback error handler and executive output.'),
        status: 'active',
        updatedAt: ago(260),
        nodes: [
          { id: 'gr-start', type: 'start', x: 60, y: 180, label: L('شروع ممیزی رشد', 'Audit Trigger'), config: {} },
          { id: 'gr-sql', type: 'tool', x: 270, y: 180, label: L('کوئری قیف رزرو', 'Query Funnel SQL'), roomId: 'room-data', agentId: 'agent-nima', toolId: 'tool-sql-analytics', config: { range: '30d' } },
          { id: 'gr-loop', type: 'loop', x: 490, y: 180, label: L('حلقه بررسی ۳ سگمنت', 'Loop 3 Cohorts'), config: { maxIterations: 3, collection: 'cohorts' } },
          { id: 'gr-trans', type: 'transform', x: 710, y: 180, label: L('نرمال‌سازی شاخص‌ها', 'Transform KPI Payload'), roomId: 'room-data', agentId: 'agent-arash', config: {} },
          { id: 'gr-err', type: 'error_handler', x: 710, y: 330, label: L('بازیابی خطای کوئری', 'Query Fallback'), roomId: 'room-data', agentId: 'agent-nima', config: { retryCount: 2 } },
          { id: 'gr-out', type: 'output', x: 950, y: 180, label: L('گزارش ممیزی رشد', 'Growth Audit Memo'), roomId: 'room-data', agentId: 'agent-shirin', config: { saveToKnowledgeBase: true } },
          { id: 'gr-end', type: 'end', x: 1170, y: 180, label: L('پایان', 'End'), config: {} },
        ],
        edges: [
          { id: 'ge-1', from: 'gr-start', to: 'gr-sql', label: '' },
          { id: 'ge-2', from: 'gr-sql', to: 'gr-loop', label: L('داده‌ها', 'rows') },
          { id: 'ge-3', from: 'gr-sql', to: 'gr-err', label: L('خطا', 'on error'), isErrorEdge: true },
          { id: 'ge-4', from: 'gr-err', to: 'gr-trans', label: L('بازیابی', 'recovered') },
          { id: 'ge-5', from: 'gr-loop', to: 'gr-trans', label: L('کوهورت‌ها', 'cohorts') },
          { id: 'ge-6', from: 'gr-trans', to: 'gr-out', label: '' },
          { id: 'ge-7', from: 'gr-out', to: 'gr-end', label: '' },
        ],
        groups: [],
        comments: [],
        versions: [{ id: 'ver-growth-1', name: L('نسخه ۱ — ممیزی حلقه‌ای', 'v1 — Cohort Loop'), createdAt: ago(260), note: L('حلقه + بازیابی خطا', 'Loop & fallback') }],
      },
    ];

    const mkTask = (id, fa, en, dFa, dEn, status, priority, agentId, roomId, dueOffset, deps, docs, outFa, outEn, wfId, execId) => ({
      id, title: L(fa, en), description: L(dFa, dEn), status, priority,
      assignedAgentId: agentId, roomId, dueDate: dayFromNow(dueOffset),
      dependencies: deps || [], inputDocIds: docs || [],
      output: outFa ? L(outFa, outEn) : '', workflowId: wfId || null, executionId: execId || null,
      comments: [], activity: [{ at: ago(40), text: L('همگام‌سازی‌شده با فضای کاری نوا', 'Synced with Nova workspace') }],
    });

    const tasks = [
      mkTask('task-01', 'جمع‌بندی مصاحبه مسافران موبایل', 'Synthesize mobile traveler interviews', 'استخراج ۵ مانع اصلی خرید در اپلیکیشن سفر.', 'Extract top 5 mobile booking blockers.', 'completed', 'high', 'agent-tara', 'room-research', -1, [], ['doc-interviews'], 'گزارش ۵ مانع کلیدی در پایگاه دانش منتشر شد.', '5 key friction points published to Knowledge Base.', 'wf-launch', 'exec-01'),
      mkTask('task-02', 'مدل‌سازی قیف تبدیل نسخه ۲.۴', 'Model v2.4 conversion funnel', 'پیش‌بینی اثر رزرو یک‌کلیکی روی نرخ تبدیل.', 'Forecast One-Tap checkout conversion lift.', 'completed', 'high', 'agent-arash', 'room-data', 0, ['task-01'], ['doc-kpi'], 'رشد تبدیل از ۳.۸٪ به ۵.۲٪ با اطمینان ۹۲٪.', 'Projected lift 3.8% -> 5.2% at 92% confidence.', 'wf-launch', 'exec-01'),
      mkTask('task-03', 'طراحی صفحه فرود و بنرهای لانچ', 'Design v2.4 launch landing & banners', 'هیرو، کارت مقایسه نرخ و ۶ بنر دوزبانه.', 'Launch hero, fare comparison and 6 bilingual banners.', 'needs_approval', 'urgent', 'agent-mina', 'room-design', 1, ['task-01', 'task-02'], ['doc-brand', 'doc-prd'], 'کیت فیگما و ۶ بنر آماده تأیید نهایی.', 'Figma kit + 6 banners awaiting final approval.', 'wf-launch', 'exec-02'),
      mkTask('task-04', 'نگارش بسته کپی کمپین و ایمیل‌ها', 'Write launch copy pack & email series', 'تیتر، زیرتیتر، ۳ ایمیل معرفی و پوش‌نوتیفیکیشن.', 'Hero copy, 3 onboarding emails and push templates.', 'needs_approval', 'urgent', 'agent-parsa', 'room-content', 1, ['task-01'], ['doc-campaign', 'doc-brand'], 'نسخه ۱ بسته کپی در کارتابل تأیید است.', 'Draft v1 queued in Approval Inbox.', 'wf-launch', 'exec-02'),
      mkTask('task-05', 'پایش قیمت بسته‌های رقبا در فصل سفر', 'Benchmark rival holiday travel bundles', 'مقایسه ۲۰ مسیر پرتردد با ۳ رقیب.', 'Compare 20 top routes against 3 main rivals.', 'in_progress', 'medium', 'agent-sina', 'room-research', 2, [], ['doc-competitors'], '', '', 'wf-launch', null),
      mkTask('task-06', 'اعتبارسنجی رویدادهای تله‌متری پرداخت', 'Validate checkout telemetry events', 'پایش رویداد checkout_completed در iOS و Android.', 'Verify checkout_completed on iOS & Android.', 'in_progress', 'high', 'agent-nima', 'room-data', 1, [], ['doc-kpi'], '', '', 'wf-growth', 'exec-03'),
      mkTask('task-07', 'ممیزی توکن‌های تم روشن و RTL', 'Audit light-theme and RTL tokens', 'بررسی کنتراست و چیدمان در کارت‌های رزرو.', 'Audit contrast and RTL alignment on booking cards.', 'in_progress', 'medium', 'agent-kian', 'room-design', 2, [], ['doc-brand'], '', '', 'wf-sprint', null),
      mkTask('task-08', 'زمان‌بندی تقویم ۷ روزه تلگرام و اسلک', 'Schedule 7-day Telegram & Slack rollout', 'تنظیم صف ارسال روزانه پس از تأیید متن.', 'Configure daily rollout after copy sign-off.', 'waiting', 'high', 'agent-sara', 'room-content', 2, ['task-04'], ['doc-campaign'], '', '', 'wf-launch', null),
      mkTask('task-09', 'تدوین معیارهای پذیرش اسپرینت ۱۵', 'Draft Sprint 15 acceptance criteria', 'داستان‌های کاربری کیف پول سفر.', 'User stories for upcoming Travel Wallet.', 'waiting', 'medium', 'agent-leila', 'room-research', 3, ['task-05'], ['doc-prd'], '', '', 'wf-sprint', null),
      mkTask('task-10', 'تأیید سقف بودجه و تخفیف ۱۵٪ هفته اول', 'Approve week-1 15% promo budget cap', 'تضمین حاشیه سود برای ۵٬۰۰۰ رزرو اول.', 'Confirm margin guardrail for first 5,000 bookings.', 'needs_approval', 'high', 'agent-shirin', 'room-data', 1, ['task-02'], ['doc-kpi', 'doc-campaign'], 'سناریوی ۱۸٬۵۰۰ دلاری با ROAS برابر ۳.۴x آماده تأیید.', '$18,500 plan at 3.4x ROAS ready for sign-off.', 'wf-growth', 'exec-04'),
      mkTask('task-11', 'تولید اسکرین‌شات‌های اپ‌استور ۲.۴', 'Produce App Store v2.4 screenshots', '۵ اسلاید معرفی با تمرکز بر رزرو هوشمند.', '5 store highlight frames for Smart Booking.', 'ready', 'medium', 'agent-roya', 'room-design', 3, ['task-03'], ['doc-brand'], '', '', 'wf-launch', null),
      mkTask('task-12', 'بهینه‌سازی کلمات کلیدی ASO دوزبانه', 'Optimize bilingual ASO metadata', 'عنوان و کلمات کلیدی فارسی و انگلیسی اپ‌استور.', 'Craft FA & EN App Store keywords and subtitle.', 'completed', 'medium', 'agent-omid', 'room-content', -1, [], ['doc-campaign'], 'بسته ASO دوزبانه در نوشن ذخیره شد.', 'Bilingual ASO pack saved to Notion.', 'wf-launch', 'exec-05'),
      mkTask('task-13', 'تست همگام‌سازی خودکار گیت‌لب CI', 'Test GitLab CI pipeline webhook', 'بررسی اتصال شبیه‌سازی‌شده بیلد ۲.۴.', 'Verify mock CI webhook for v2.4 branch.', 'failed', 'low', 'agent-nima', 'room-data', -2, [], [], 'خطا: اتصال GitLab غیرفعال است.', 'Error: GitLab integration is disconnected.', 'wf-growth', 'exec-06'),
      mkTask('task-14', 'بخش‌بندی مسافران پرتکرار برای ایمیل VIP', 'Segment VIP travelers for early access', 'استخراج ۳٬۲۰۰ کاربر با بیش از ۴ سفر.', 'Extract 3,200 travelers with 4+ annual trips.', 'ready', 'high', 'agent-arash', 'room-data', 2, [], ['doc-kpi'], '', '', 'wf-launch', null),
      mkTask('task-15', 'طراحی کارت‌های دعوت از دوستان', 'Design referral invite cards', 'بنر اشتراک‌گذاری با اعتبار سفر بعدی.', 'Shareable invite card with next-trip credit.', 'backlog', 'low', 'agent-roya', 'room-design', 7, [], ['doc-brand'], '', '', null, null),
      mkTask('task-16', 'تحلیل بازخوردهای بتای اندروید', 'Analyze Android beta UX notes', 'مرور ۶۴ گزارش نسخه آزمایشی اندروید.', 'Review 64 beta logs from Android pilot.', 'ready', 'high', 'agent-tara', 'room-research', 1, [], ['doc-interviews'], '', '', 'wf-sprint', null),
      mkTask('task-17', 'نگارش راهنمای سؤالات متداول رزرو', 'Write Smart Booking FAQ guide', 'پاسخ به ۱۲ پرسش پرتکرار استرداد و تغییر تاریخ.', 'Answer top 12 refund and date-change FAQs.', 'backlog', 'medium', 'agent-omid', 'room-content', 5, [], ['doc-prd'], '', '', null, null),
      mkTask('task-18', 'گزارش نرخ نگهداشت روز ۷ و ۳۰', 'Generate D7 & D30 retention memo', 'مقایسه مسافران تفریحی و کاری.', 'Compare leisure vs business retention curves.', 'completed', 'medium', 'agent-arash', 'room-data', -3, [], ['doc-kpi'], 'نگهداشت روز ۳۰ مسافران کاری ۴۶٪ است.', 'Business traveler D30 retention leads at 46%.', 'wf-growth', 'exec-07'),
      mkTask('task-19', 'آماده‌سازی اسلاید جلسه هم‌راستایی لانچ', 'Prepare launch alignment slide deck', 'خلاصه ۸ اسلایدی برای مرور مدیران.', '8-slide executive readiness summary.', 'completed', 'high', 'agent-leila', 'room-research', -1, [], ['doc-prd', 'doc-campaign'], 'اسلایدها در جلسه هم‌راستایی ثبت شد.', 'Slides attached to launch alignment meeting.', 'wf-launch', 'exec-08'),
      mkTask('task-20', 'تدوین پلن بازاریابی فاز ۲ فصلی', 'Draft Phase-2 seasonal growth backlog', 'ایده‌پردازی بسته‌های سفر فصل آینده.', 'Ideate seasonal travel bundles for next quarter.', 'backlog', 'low', 'agent-sina', 'room-research', 14, [], ['doc-competitors'], '', '', null, null),
    ];

    const approvals = [
      { id: 'apr-01', status: 'pending', priority: 'urgent', title: L('تأیید بسته متن کمپین لانچ اپلیکیشن سفر نوا', 'Approve Nova Travel Launch Copy Pack'), workflowId: 'wf-launch', executionId: 'exec-02', nodeId: 'n-approve', taskId: 'task-04', agentId: 'agent-parsa', roomId: 'room-content', reviewer: L('مدیر محصول', 'Product Lead'), createdAt: ago(19), referencedDocIds: ['doc-campaign', 'doc-brand', 'doc-prd'], output: L('### تیتر اصلی صفحه فرود\nسفر هوشمند، بدون پیچیدگی — رزرو پرواز و هتل در کمتر از ۵۵ ثانیه.\n\n### ایمیل معرفی روز لانچ\nبا نسخه ۲.۴ اپلیکیشن سفر نوا، بسته هوشمند پرواز+هتل ۱۲٪ اقتصادی‌تر است و در هفته اول ۱۵٪ تخفیف ویژه (کد NOVA24) دارد.', '### Landing Page Hero\nSmarter Trips, Zero Friction — Book Flight + Hotel in under 55 seconds.\n\n### Day-1 Launch Email\nNova Travel v2.4 pairs flights and hotels for 12% average savings, plus 15% launch-week bonus with code NOVA24.'), previousOutput: null, revisionCount: 0, comments: [{ author: L('پارسا رضایی', 'Parsa Rezaei'), text: L('هم‌تراز با راهنمای برند و گزارش پژوهش تارا.', 'Aligned with Brand Guide and Tara’s UX brief.'), at: ago(19) }] },
      { id: 'apr-02', status: 'pending', priority: 'high', title: L('تأیید طراحی صفحه فرود و کیت بنرهای ۲.۴', 'Approve v2.4 Landing Page & Banner Kit'), workflowId: 'wf-launch', executionId: 'exec-02', nodeId: 'n-design', taskId: 'task-03', agentId: 'agent-mina', roomId: 'room-design', reviewer: L('مدیر محصول', 'Product Lead'), createdAt: ago(14), referencedDocIds: ['doc-brand', 'doc-prd'], output: L('- صفحه فرود واکنش‌گرا با کارت مقایسه شفاف قیمت\n- ۶ بنر تبلیغاتی دوزبانه با کنتراست ۶.۴:۱\n- پشتیبانی کامل RTL فارسی و LTR انگلیسی', '- Responsive launch landing page with transparent fare cards\n- 6 bilingual promo banners at 6.4:1 contrast\n- Full Persian RTL & English LTR parity'), previousOutput: null, revisionCount: 0, comments: [] },
      { id: 'apr-03', status: 'pending', priority: 'high', title: L('تأیید بودجه ۱۸٬۵۰۰ دلاری و تخفیف ۱۵٪ لانچ', 'Approve $18,500 Budget & 15% Launch Promo'), workflowId: 'wf-growth', executionId: 'exec-04', nodeId: 'gr-out', taskId: 'task-10', agentId: 'agent-shirin', roomId: 'room-data', reviewer: L('مدیر مالی و محصول', 'Finance & Product Lead'), createdAt: ago(30), referencedDocIds: ['doc-kpi', 'doc-campaign'], output: L('- تبلیغات اپ‌استور و جست‌وجو: ۹٬۵۰۰ دلار\n- تخفیف ۱۵٪ (سقف ۵٬۰۰۰ رزرو): ۶٬۰۰۰ دلار\n- شبکه‌های اجتماعی: ۳٬۰۰۰ دلار\n- پیش‌بینی ROAS: ۳.۴x', '- App Store & Search Ads: $9,500\n- 15% Promo Pool (5,000 cap): $6,000\n- Social & Creators: $3,000\n- Projected ROAS: 3.4x'), previousOutput: null, revisionCount: 0, comments: [] },
      { id: 'apr-04', status: 'approved', priority: 'medium', title: L('تأیید بسته متادیتای ASO دوزبانه', 'Approve Bilingual ASO Metadata Pack'), workflowId: 'wf-launch', executionId: 'exec-05', nodeId: 'n-out', taskId: 'task-12', agentId: 'agent-omid', roomId: 'room-content', reviewer: L('مدیر محصول', 'Product Lead'), createdAt: ago(290), decidedAt: ago(240), referencedDocIds: ['doc-campaign'], output: L('کلمات کلیدی ASO فارسی و انگلیسی تأیید شد.', 'Bilingual ASO keywords approved.'), previousOutput: null, revisionCount: 0, comments: [] },
      { id: 'apr-05', status: 'rejected', priority: 'low', title: L('پیشنهاد تخفیف ۳۰٪ بدون سقف رزرو', 'Uncapped 30% Launch Discount Proposal'), workflowId: 'wf-growth', executionId: 'exec-09', nodeId: 'gr-out', taskId: null, agentId: 'agent-sina', roomId: 'room-research', reviewer: L('مدیر محصول', 'Product Lead'), createdAt: ago(620), decidedAt: ago(590), referencedDocIds: ['doc-competitors'], output: L('تخفیف ۳۰٪ بدون سقف.', 'Uncapped 30% launch discount.'), previousOutput: null, revisionCount: 0, comments: [{ author: L('مدیر محصول', 'Product Lead'), text: L('با سقف ۱۵٪ جایگزین شود.', 'Replace with capped 15% tier.'), at: ago(590) }] },
    ];

    const step = (id, nodeId, nodeType, fa, en, roomId, agentId, toolId, status, dur, tok, cost, branch, inp, out, err) => ({
      id, nodeId, nodeType, label: L(fa, en), roomId: roomId || null, agentId: agentId || null, toolId: toolId || null,
      status, durationMs: dur, tokens: tok, costUsd: cost, branch: branch || 'main',
      input: inp || { product: 'Nova Travel v2.4' }, output: out || { ok: true }, error: err || null,
      startedAt: ago(30), completedAt: ago(29),
    });

    const snap = (w) => JSON.parse(JSON.stringify(w));
    const executions = [
      { id: 'exec-01', workflowId: 'wf-launch', workflowName: workflows[0].name, status: 'completed', scenario: 'success', startedAt: ago(155), completedAt: ago(150), durationMs: 14800, totalTokens: 19420, estimatedCostUsd: 0.142, triggeredBy: L('مدیر هوشمند نوا', 'Nova AI Manager'), summary: L('اجرای کامل با دو شاخه موازی، تأیید انسانی و گزارش نهایی.', 'Completed across parallel research/BI branches, human sign-off and final report.'), reportMarkdown: L('# گزارش نهایی کمپین لانچ اپلیکیشن سفر نوا v2.4\n- هدف تبدیل: ۳.۸٪ -> ۵.۲٪ (ROAS 3.4x)\n- تحویلی‌ها: صفحه فرود، ۶ بنر دوزبانه، ۳ ایمیل، تقویم ۷ روزه تلگرام', '# Nova Travel v2.4 Launch Campaign Report\n- Conversion target: 3.8% -> 5.2% (3.4x ROAS)\n- Deliverables: Landing page, 6 bilingual banners, 3 launch emails, 7-day Telegram schedule'), workflowSnapshot: snap(workflows[0]), steps: [
        step('s1', 'n-start', 'start', 'شروع کمپین لانچ', 'Launch Trigger', null, null, null, 'completed', 420, 120, 0.001, 'main'),
        step('s2', 'n-kb', 'knowledge_retrieval', 'بازیابی اسناد محصول', 'Retrieve Launch Docs', 'room-research', 'agent-tara', 'tool-mcp-knowledge', 'completed', 1120, 1640, 0.008, 'main', { query: 'Nova Travel v2.4' }, { docsMatched: 3 }),
        step('s3', 'n-par', 'parallel', 'شاخه‌های موازی پژوهش و داده', 'Parallel Discovery & BI', null, null, null, 'completed', 310, 80, 0.001, 'main'),
        step('s4', 'n-res', 'agent', 'تارا راد — تحلیل نیاز و رقبا', 'Tara Rad — User & Market Brief', 'room-research', 'agent-tara', 'tool-web-intel', 'completed', 2840, 4120, 0.031, 'branch-a', { interviews: 48 }, { topFriction: 'return-flight step' }),
        step('s5', 'n-bi', 'agent', 'آرش بهرامی — مدل قیف و KPI', 'Arash Bahrami — Funnel & ROAS', 'room-data', 'agent-arash', 'tool-sql-analytics', 'completed', 2690, 3890, 0.036, 'branch-b', { window: '30d' }, { convTarget: 0.052, roas: 3.4 }),
        step('s6', 'n-merge', 'merge', 'ادغام بینش پژوهش و داده', 'Merge Research & BI', null, null, null, 'completed', 490, 450, 0.003, 'main'),
        step('s7', 'n-design', 'agent', 'مینا امیری — صفحه فرود و بنر', 'Mina Amiri — Landing & Visual Kit', 'room-design', 'agent-mina', 'tool-figma-kit', 'completed', 2450, 3420, 0.028, 'branch-c', null, { banners: 6, contrast: 6.4 }),
        step('s8', 'n-copy', 'agent', 'پارسا رضایی — کپی و ایمیل لانچ', 'Parsa Rezaei — Campaign Copy', 'room-content', 'agent-parsa', 'tool-notion-sync', 'completed', 2210, 3380, 0.024, 'branch-d', null, { emails: 3, push: 2 }),
        step('s9', 'n-approve', 'human_approval', 'دروازه تأیید مدیر محصول', 'Product Lead Approval', 'room-content', 'agent-parsa', null, 'completed', 850, 0, 0, 'main', null, { decision: 'approved' }),
        step('s10', 'n-pub', 'tool', 'انتشار در اسلک و تلگرام', 'Dispatch Slack & Telegram', 'room-content', 'agent-sara', 'tool-telegram-bot', 'completed', 740, 920, 0.004, 'main', { channel: '#travel-launch' }, { delivered: true }),
        step('s11', 'n-out', 'output', 'گزارش نهایی کمپین لانچ', 'Launch Campaign Report', 'room-content', 'agent-sara', null, 'completed', 680, 1400, 0.006, 'main', null, { savedDocId: 'doc-campaign' }),
      ] },
      { id: 'exec-02', workflowId: 'wf-launch', workflowName: workflows[0].name, status: 'waiting_approval', scenario: 'human_approval', startedAt: ago(24), completedAt: null, durationMs: 11200, totalTokens: 15840, estimatedCostUsd: 0.118, triggeredBy: L('کاربر', 'User'), summary: L('متوقف در دروازه تأیید مدیر محصول برای بازبینی بسته کپی.', 'Paused at Product Lead approval gate for copy pack review.'), reportMarkdown: '', workflowSnapshot: snap(workflows[0]), steps: [
        step('s2-1', 'n-start', 'start', 'شروع کمپین لانچ', 'Launch Trigger', null, null, null, 'completed', 380, 110, 0.001, 'main'),
        step('s2-2', 'n-kb', 'knowledge_retrieval', 'بازیابی اسناد محصول', 'Retrieve Launch Docs', 'room-research', 'agent-tara', 'tool-mcp-knowledge', 'completed', 1050, 1520, 0.007, 'main'),
        step('s2-3', 'n-res', 'agent', 'تارا راد — تحلیل نیاز و رقبا', 'Tara Rad — User & Market Brief', 'room-research', 'agent-tara', 'tool-web-intel', 'completed', 2600, 3980, 0.029, 'branch-a'),
        step('s2-4', 'n-bi', 'agent', 'آرش بهرامی — مدل قیف و KPI', 'Arash Bahrami — Funnel & ROAS', 'room-data', 'agent-arash', 'tool-sql-analytics', 'completed', 2520, 3710, 0.034, 'branch-b'),
        step('s2-5', 'n-design', 'agent', 'مینا امیری — صفحه فرود و بنر', 'Mina Amiri — Landing & Visual Kit', 'room-design', 'agent-mina', 'tool-figma-kit', 'completed', 2390, 3290, 0.025, 'branch-c'),
        step('s2-6', 'n-copy', 'agent', 'پارسا رضایی — کپی و ایمیل لانچ', 'Parsa Rezaei — Campaign Copy', 'room-content', 'agent-parsa', 'tool-notion-sync', 'completed', 2260, 3230, 0.022, 'branch-d'),
        step('s2-7', 'n-approve', 'human_approval', 'دروازه تأیید مدیر محصول', 'Product Lead Approval', 'room-content', 'agent-parsa', null, 'waiting_approval', 0, 0, 0, 'main', { approvalId: 'apr-01' }, { status: 'pending_review' }),
      ] },
      { id: 'exec-03', workflowId: 'wf-growth', workflowName: workflows[2].name, status: 'completed', scenario: 'success', startedAt: ago(85), completedAt: ago(82), durationMs: 9120, totalTokens: 11240, estimatedCostUsd: 0.089, triggeredBy: L('زمان‌بندی خودکار', 'Scheduled Run'), summary: L('بررسی ۳ کوهورت تکمیل و گزارش ممیزی تولید شد.', 'Audited 3 cohorts and produced growth memo.'), reportMarkdown: L('# ممیزی رشد\nنگهداشت روز ۳۰ مسافران کاری ۴۶٪ است.', '# Growth Audit\nBusiness traveler D30 retention leads at 46%.'), workflowSnapshot: snap(workflows[2]), steps: [
        step('s3-1', 'gr-start', 'start', 'شروع ممیزی', 'Audit Trigger', null, null, null, 'completed', 320, 90, 0.001, 'main'),
        step('s3-2', 'gr-sql', 'tool', 'کوئری قیف رزرو', 'Query Funnel SQL', 'room-data', 'agent-nima', 'tool-sql-analytics', 'completed', 1940, 1850, 0.011, 'main'),
        step('s3-3', 'gr-loop', 'loop', 'حلقه ۳ سگمنت', 'Loop 3 Cohorts', 'room-data', 'agent-arash', null, 'completed', 3480, 4820, 0.044, 'main'),
        step('s3-4', 'gr-out', 'output', 'گزارش ممیزی رشد', 'Growth Audit Memo', 'room-data', 'agent-shirin', null, 'completed', 3380, 4480, 0.033, 'main'),
      ] },
      { id: 'exec-04', workflowId: 'wf-growth', workflowName: workflows[2].name, status: 'waiting_approval', scenario: 'human_approval', startedAt: ago(120), completedAt: null, durationMs: 7400, totalTokens: 9120, estimatedCostUsd: 0.071, triggeredBy: L('شیرین نادری', 'Shirin Naderi'), summary: L('مدل بودجه لانچ در کارتابل تأیید است.', 'Budget forecast awaiting approval.'), reportMarkdown: '', workflowSnapshot: snap(workflows[2]), steps: [
        step('s4-1', 'gr-start', 'start', 'شروع ممیزی', 'Audit Trigger', null, null, null, 'completed', 300, 80, 0.001, 'main'),
        step('s4-2', 'gr-sql', 'tool', 'کوئری قیف رزرو', 'Query Funnel SQL', 'room-data', 'agent-nima', 'tool-sql-analytics', 'completed', 2100, 2140, 0.014, 'main'),
        step('s4-3', 'gr-out', 'output', 'گزارش ممیزی رشد', 'Growth Audit Memo', 'room-data', 'agent-shirin', null, 'waiting_approval', 5000, 6900, 0.056, 'main'),
      ] },
      { id: 'exec-05', workflowId: 'wf-sprint', workflowName: workflows[1].name, status: 'completed', scenario: 'success', startedAt: ago(295), completedAt: ago(290), durationMs: 8450, totalTokens: 10340, estimatedCostUsd: 0.076, triggeredBy: L('لیلا شریفی', 'Leila Sharifi'), summary: L('۶ استوری با امتیاز RICE بالا در جیرا ثبت شد.', '6 high-RICE stories created in Jira.'), reportMarkdown: L('# خلاصه اسپرینت ۱۴\n۶ استوری در NTV ثبت شد.', '# Sprint 14\n6 stories registered in Jira NTV.'), workflowSnapshot: snap(workflows[1]), steps: [
        step('s5-1', 'sp-start', 'start', 'شروع اسپرینت ۱۴', 'Sprint 14 Intake', null, null, null, 'completed', 290, 90, 0.001, 'main'),
        step('s5-2', 'sp-mine', 'tool', 'استخراج دیدگاه‌ها', 'Mine App Reviews', 'room-research', 'agent-tara', 'tool-review-scraper', 'completed', 1840, 2150, 0.014, 'main'),
        step('s5-3', 'sp-triage', 'agent', 'اولویت‌بندی RICE', 'RICE Triage', 'room-research', 'agent-leila', 'tool-notion-sync', 'completed', 2420, 3480, 0.031, 'main'),
        step('s5-4', 'sp-cond', 'condition', 'اثر بالا > ۸۰؟', 'High Impact > 80?', null, null, null, 'completed', 260, 120, 0.001, 'main'),
        step('s5-5', 'sp-spec', 'agent', 'مشخصات UI', 'UI Spec', 'room-design', 'agent-kian', 'tool-figma-kit', 'completed', 2190, 2940, 0.019, 'main'),
        step('s5-6', 'sp-jira', 'tool', 'ثبت در جیرا', 'Create Jira Stories', 'room-research', 'agent-leila', 'tool-jira-tracker', 'completed', 1450, 1560, 0.010, 'main'),
      ] },
      { id: 'exec-06', workflowId: 'wf-growth', workflowName: workflows[2].name, status: 'failed', scenario: 'tool_failure', startedAt: ago(380), completedAt: ago(379), durationMs: 4210, totalTokens: 3420, estimatedCostUsd: 0.024, triggeredBy: L('کاربر', 'User'), summary: L('خطای اتصال ابزار در کوئری داده (آماده تلاش مجدد).', 'Simulated tool timeout during SQL query (retryable).'), reportMarkdown: '', workflowSnapshot: snap(workflows[2]), steps: [
        step('s6-1', 'gr-start', 'start', 'شروع ممیزی', 'Audit Trigger', null, null, null, 'completed', 310, 90, 0.001, 'main'),
        step('s6-2', 'gr-sql', 'tool', 'کوئری قیف رزرو', 'Query Funnel SQL', 'room-data', 'agent-nima', 'tool-sql-analytics', 'failed', 3900, 3330, 0.023, 'main', { range: '30d' }, { error: 'ERR_TIMEOUT' }, L('انبار داده پاسخ نداد — قابل تلاش مجدد.', 'Warehouse replica timed out — retryable.')),
      ] },
      { id: 'exec-07', workflowId: 'wf-growth', workflowName: workflows[2].name, status: 'completed', scenario: 'retry_recovery', startedAt: ago(510), completedAt: ago(506), durationMs: 11850, totalTokens: 12910, estimatedCostUsd: 0.095, triggeredBy: L('نیما فلاح', 'Nima Fallah'), summary: L('بازیابی موفق از خطای کوئری از طریق گره مدیریت خطا.', 'Recovered from transient SQL error via error handler fallback.'), reportMarkdown: L('# گزارش بازیابی‌شده\nتکمیل با کش KPI.', '# Recovered Audit\nCompleted via KPI fallback cache.'), workflowSnapshot: snap(workflows[2]), steps: [
        step('s7-1', 'gr-start', 'start', 'شروع', 'Audit Trigger', null, null, null, 'completed', 300, 90, 0.001, 'main'),
        step('s7-2', 'gr-sql', 'tool', 'کوئری قیف', 'Query Funnel SQL', 'room-data', 'agent-nima', 'tool-sql-analytics', 'failed', 2800, 1400, 0.009, 'main', null, null, L('تایم‌اوت موقت', 'Transient timeout')),
        step('s7-3', 'gr-err', 'error_handler', 'بازیابی خطا', 'Query Fallback', 'room-data', 'agent-nima', null, 'completed', 1950, 2120, 0.015, 'recovery'),
        step('s7-4', 'gr-out', 'output', 'گزارش ممیزی', 'Growth Audit Memo', 'room-data', 'agent-shirin', null, 'completed', 6800, 9300, 0.070, 'main'),
      ] },
      { id: 'exec-08', workflowId: 'wf-launch', workflowName: workflows[0].name, status: 'completed', scenario: 'success', startedAt: ago(740), completedAt: ago(734), durationMs: 13920, totalTokens: 17890, estimatedCostUsd: 0.131, triggeredBy: L('مدیر هوشمند نوا', 'Nova AI Manager'), summary: L('پیش‌تست کامل کمپین لانچ در ۴ اتاق.', 'Full 4-room launch dry run.'), reportMarkdown: L('# پیش‌تست کمپین لانچ\nتمامی ۴ اتاق هماهنگ شدند.', '# Launch Dry Run\nAll 4 rooms synchronized.'), workflowSnapshot: snap(workflows[0]), steps: [
        step('s8-1', 'n-start', 'start', 'شروع', 'Launch Trigger', null, null, null, 'completed', 400, 100, 0.001, 'main'),
        step('s8-2', 'n-res', 'agent', 'تارا راد', 'Tara Rad', 'room-research', 'agent-tara', 'tool-web-intel', 'completed', 4100, 5800, 0.043, 'branch-a'),
        step('s8-3', 'n-bi', 'agent', 'آرش بهرامی', 'Arash Bahrami', 'room-data', 'agent-arash', 'tool-sql-analytics', 'completed', 3920, 5490, 0.047, 'branch-b'),
        step('s8-4', 'n-out', 'output', 'گزارش نهایی', 'Launch Report', 'room-content', 'agent-sara', null, 'completed', 5500, 6500, 0.040, 'main'),
      ] },
      { id: 'exec-09', workflowId: 'wf-growth', workflowName: workflows[2].name, status: 'rejected', scenario: 'rejected_output', startedAt: ago(920), completedAt: ago(915), durationMs: 6840, totalTokens: 8140, estimatedCostUsd: 0.062, triggeredBy: L('سینا کاظمی', 'Sina Kazemi'), summary: L('پیشنهاد تخفیف ۳۰٪ توسط مدیر محصول رد شد.', 'Uncapped 30% discount rejected by Product Lead.'), reportMarkdown: '', workflowSnapshot: snap(workflows[2]), steps: [
        step('s9-1', 'gr-start', 'start', 'شروع', 'Audit Trigger', null, null, null, 'completed', 340, 100, 0.001, 'main'),
        step('s9-2', 'gr-out', 'output', 'گزارش بودجه', 'Budget Output', 'room-data', 'agent-shirin', null, 'rejected', 6500, 8040, 0.061, 'main'),
      ] },
      { id: 'exec-10', workflowId: 'wf-sprint', workflowName: workflows[1].name, status: 'completed', scenario: 'success', startedAt: ago(1440), completedAt: ago(1435), durationMs: 7920, totalTokens: 9650, estimatedCostUsd: 0.069, triggeredBy: L('کاربر', 'User'), summary: L('اولویت‌بندی اسپرینت ۱۳ با ۵ استوری طراحی.', 'Sprint 13 triage completed with 5 UI stories.'), reportMarkdown: L('# اسپرینت ۱۳\n۵ استوری طراحی ثبت شد.', '# Sprint 13\n5 UI stories filed.'), workflowSnapshot: snap(workflows[1]), steps: [
        step('s10-1', 'sp-start', 'start', 'شروع', 'Sprint Intake', null, null, null, 'completed', 320, 100, 0.001, 'main'),
        step('s10-2', 'sp-triage', 'agent', 'لیلا شریفی', 'Leila Sharifi', 'room-research', 'agent-leila', 'tool-notion-sync', 'completed', 3900, 4950, 0.038, 'main'),
        step('s10-3', 'sp-jira', 'tool', 'ثبت در جیرا', 'Jira Sync', 'room-research', 'agent-leila', 'tool-jira-tracker', 'completed', 3700, 4600, 0.030, 'main'),
      ] },
    ];

    const conversations = [
      { id: 'conv-launch-warroom', type: 'multi_agent', title: L('اتاق عملیات لانچ سفر نوا v2.4', 'Nova Travel v2.4 Launch War Room'), pinned: true, participantAgentIds: ['agent-tara', 'agent-arash', 'agent-mina', 'agent-parsa'], roomId: null, relatedWorkflowId: 'wf-launch', updatedAt: ago(12), messages: [
        { id: 'msg-1', senderType: 'user', senderName: L('مدیر محصول', 'Product Lead'), text: L('وضعیت آمادگی کمپین لانچ اپلیکیشن سفر نوا چطور است؟ @تارا راد و @آرش بهرامی گزارش دهید.', 'How ready is the Nova Travel launch campaign? @Tara Rad and @Arash Bahrami share latest metrics.'), at: ago(28), attachments: ['doc-prd'], reactions: ['👍'] },
        { id: 'msg-2', senderType: 'agent', agentId: 'agent-tara', senderName: L('تارا راد', 'Tara Rad'), text: L('از ۴۸ مصاحبه، ۷۴٪ نگران هزینه‌های پنهان بار بودند. نمایش شفاف نرخ در بالای صفحه فرود اولویت اول است.', 'Across 48 interviews, 74% cited hidden baggage fees. Transparent fare breakdown above the fold is priority #1.'), at: ago(24), toolCalls: [{ toolName: L('سرور MCP پایگاه دانش', 'MCP Knowledge Graph'), input: { query: 'baggage friction' }, output: { hits: 4, topDoc: 'doc-interviews' }, durationMs: 192, status: 'completed' }], referencedDocIds: ['doc-interviews'], reactions: ['✅'] },
        { id: 'msg-3', senderType: 'agent', agentId: 'agent-arash', senderName: L('آرش بهرامی', 'Arash Bahrami'), text: L('با رفع این اصطکاک و تخفیف ۱۵٪ هفته اول، تبدیل موبایل از ۳.۸٪ به ۵.۲٪ و ROAS به ۳.۴x می‌رسد.', 'With that fix plus the 15% promo, mobile conversion lifts 3.8% -> 5.2% at 3.4x ROAS.'), at: ago(18), toolCalls: [{ toolName: L('کوئری تحلیلی پستگرس', 'PostgreSQL BI Query'), input: { metric: 'mobile_conv_30d' }, output: { baseline: 0.038, target: 0.052 }, durationMs: 615, status: 'completed' }], referencedDocIds: ['doc-kpi'], reactions: ['📊'] },
        { id: 'msg-4', senderType: 'agent', agentId: 'agent-parsa', senderName: L('پارسا رضایی', 'Parsa Rezaei'), text: L('بسته متن کمپین و ایمیل‌ها دقیقاً بر همین اساس در کارتابل تأیید ثبت شد.', 'Launch copy pack and emails are queued in Approval Inbox based on those findings.'), at: ago(12), referencedDocIds: ['doc-campaign'], reactions: [] },
      ] },
      { id: 'conv-tara-direct', type: 'direct', title: L('گفت‌وگوی مستقیم با تارا راد', 'Direct Chat — Tara Rad'), pinned: true, participantAgentIds: ['agent-tara'], roomId: 'room-research', relatedWorkflowId: 'wf-launch', updatedAt: ago(45), messages: [
        { id: 'msg-t1', senderType: 'agent', agentId: 'agent-tara', senderName: L('تارا راد', 'Tara Rad'), text: L('سلام! گزارش مصاحبه مسافران آماده است. هر سگمنتی بخواهید می‌توانم عمیق‌تر بررسی کنم.', 'Hi! The traveler interview brief is ready. Let me know which cohort you want analyzed next.'), at: ago(45), referencedDocIds: ['doc-interviews'], reactions: [] },
      ] },
      { id: 'conv-room-data', type: 'room', title: L('اتاق داده و هوش تجاری', 'Data & BI Room'), pinned: false, participantAgentIds: ['agent-arash', 'agent-nima', 'agent-shirin'], roomId: 'room-data', relatedWorkflowId: 'wf-growth', updatedAt: ago(70), messages: [
        { id: 'msg-d1', senderType: 'agent', agentId: 'agent-nima', senderName: L('نیما فلاح', 'Nima Fallah'), text: L('رویداد checkout_completed بدون افت داده ثبت می‌شود.', 'checkout_completed telemetry is flowing cleanly in beta.'), at: ago(70), referencedDocIds: ['doc-kpi'], reactions: [] },
      ] },
      { id: 'conv-ai-manager', type: 'ai_manager', title: L('مدیر مرکزی هوش مصنوعی نوا', 'Nova Central AI Manager'), pinned: true, participantAgentIds: [], roomId: null, relatedWorkflowId: 'wf-launch', updatedAt: ago(8), messages: [
        { id: 'msg-m1', senderType: 'manager', senderName: L('مدیر هوشمند نوا', 'Nova AI Manager'), text: L('۴ اتاق و ۱۲ کارمند هوشمند فعال‌اند و ۳ مورد منتظر تأیید شماست. هدف بعدی را بگویید تا برنامه اجرایی آن را بسازم.', '4 rooms and 12 AI employees are active with 3 approvals waiting. Share a goal and I will draft an editable execution plan.'), at: ago(8), reactions: [] },
      ] },
    ];

    const meetings = [
      { id: 'mtg-01', title: L('جلسه هم‌راستایی لانچ اپلیکیشن سفر نوا v2.4', 'Nova Travel v2.4 Launch Alignment'), agenda: L('قفل کردن پیام محوری، سقف تخفیف ۱۵٪ و تقویم انتشار', 'Lock core campaign hook, 15% promo cap & 7-day release schedule'), status: 'completed', moderatorId: 'agent-leila', participantIds: ['agent-leila', 'agent-tara', 'agent-arash', 'agent-mina', 'agent-parsa'], attachedDocIds: ['doc-prd', 'doc-campaign', 'doc-kpi'], durationMin: 30, maxRounds: 4, currentRound: 4, createdAt: ago(210), transcript: [
        { id: 'mt-1', round: 1, speakerId: 'agent-leila', speakerRole: 'moderator', phase: 'opening', text: L('به جلسه هم‌راستایی نسخه ۲.۴ خوش آمدید. امروز پیام محوری، بودجه و تحویلی‌های هفته انتشار را نهایی می‌کنیم.', 'Welcome to v2.4 launch alignment. Today we lock messaging, budget cap and launch deliverables.'), at: ago(209) },
        { id: 'mt-2', round: 1, speakerId: 'agent-tara', speakerRole: 'participant', phase: 'insight', text: L('سرعت رزرو زیر ۵۵ ثانیه و شفافیت هزینه بار بیشترین اثر را بر اعتماد مسافران دارد.', 'Sub-55s booking and transparent baggage pricing drive the strongest traveler trust.'), at: ago(206) },
        { id: 'mt-3', round: 2, speakerId: 'agent-arash', speakerRole: 'participant', phase: 'analysis', text: L('تخفیف ۱۵٪ تا سقف ۵٬۰۰۰ رزرو اول حاشیه سود را حفظ کرده و ROAS را روی ۳.۴x نگه می‌دارد.', 'Capping 15% promo at 5,000 bookings protects margin and sustains 3.4x ROAS.'), at: ago(202) },
        { id: 'mt-4', round: 3, speakerId: 'agent-mina', speakerRole: 'participant', phase: 'design', text: L('کارت مقایسه شفاف نرخ و نشان ۵٬۰۰۰ رزرو اول در بالای صفحه فرود قرار گرفت.', 'Transparent fare card and 5,000-booking badge are placed above the fold.'), at: ago(198) },
        { id: 'mt-5', round: 4, speakerId: 'agent-leila', speakerRole: 'moderator', phase: 'summary', text: L('جمع‌بندی: پیام محوری و سقف تخفیف تأیید شد. مینا و پارسا خروجی‌ها را در کارتابل تأیید ثبت می‌کنند.', 'Summary: Hook & 15% cap locked. Mina & Parsa will submit final kits to Approval Inbox.'), at: ago(190) },
      ], summary: {
        decisions: [L('پیام محوری: «سفر هوشمند، بدون پیچیدگی — رزرو در کمتر از ۵۵ ثانیه»', 'Core hook: "Smarter Trips, Zero Friction — Book in under 55s"'), L('سقف بودجه ۱۸٬۵۰۰ دلار با تخفیف ۱۵٪ برای ۵٬۰۰۰ رزرو اول', '$18,500 budget with 15% promo capped at 5,000 bookings')],
        actionItems: [{ id: 'ai-1', title: L('ارسال نهایی بنرها به کارتابل تأیید', 'Submit final banners to Approval Inbox'), agentId: 'agent-mina', roomId: 'room-design', convertedTaskId: 'task-03' }, { id: 'ai-2', title: L('زمان‌بندی صف ۷ روزه تلگرام', 'Schedule 7-day Telegram rollout'), agentId: 'agent-sara', roomId: 'room-content', convertedTaskId: 'task-08' }],
        risks: [L('تأخیر در تأیید کپی می‌تواند تاریخ انتشار را عقب بیندازد.', 'Delayed copy sign-off could slip launch date.')],
        savedDocId: 'doc-campaign',
      } },
      { id: 'mtg-02', title: L('بازبینی قیف تبدیل و تله‌متری سه‌ماهه سوم', 'Q3 Conversion Funnel & Telemetry Review'), agenda: L('بررسی افت ۱۹٪ شروع پرداخت و رویدادهای نسخه ۲.۴', 'Diagnose 19% checkout start drop-off & verify v2.4 telemetry'), status: 'completed', moderatorId: 'agent-arash', participantIds: ['agent-arash', 'agent-nima', 'agent-shirin', 'agent-kian'], attachedDocIds: ['doc-kpi'], durationMin: 25, maxRounds: 3, currentRound: 3, createdAt: ago(640), transcript: [
        { id: 'mt2-1', round: 1, speakerId: 'agent-arash', speakerRole: 'moderator', phase: 'opening', text: L('بیشترین فرصت رشد تبدیل بین انتخاب پرواز برگشت و شروع پرداخت است.', 'Our biggest conversion lever sits between return-flight selection and checkout.'), at: ago(638) },
        { id: 'mt2-2', round: 2, speakerId: 'agent-nima', speakerRole: 'participant', phase: 'analysis', text: L('رویداد checkout_step_latency برای ردیابی تأخیر تقویم قیمت اضافه شد.', 'Added checkout_step_latency to track fare-calendar delays.'), at: ago(632) },
        { id: 'mt2-3', round: 3, speakerId: 'agent-kian', speakerRole: 'participant', phase: 'design', text: L('کارت خلاصه قیمت چسبان به دیزاین سیستم موبایل افزوده شد.', 'Sticky fare summary component added to mobile design system.'), at: ago(626) },
      ], summary: {
        decisions: [L('فعال‌سازی کارت خلاصه قیمت چسبان در موبایل', 'Ship sticky fare summary in mobile checkout')],
        actionItems: [{ id: 'ai-3', title: L('اعتبارسنجی نهایی تله‌متری پرداخت', 'Validate checkout telemetry on iOS & Android'), agentId: 'agent-nima', roomId: 'room-data', convertedTaskId: 'task-06' }],
        risks: [L('عدم اتصال GitLab مانع هشدار خودکار بیلد است.', 'Disconnected GitLab blocks automated build alerts.')],
        savedDocId: 'doc-kpi',
      } },
    ];

    const notifications = [
      { id: 'ntf-1', type: 'approval', title: L('درخواست تأیید فوری: بسته متن کمپین لانچ', 'Urgent Approval: Launch Copy Pack'), body: L('پارسا رضایی بسته متن نسخه ۲.۴ را برای تأیید ارسال کرد.', 'Parsa Rezaei submitted v2.4 launch copy for approval.'), read: false, at: ago(19), targetView: 'approvals', targetId: 'apr-01' },
      { id: 'ntf-2', type: 'approval', title: L('درخواست تأیید: کیت بنرهای صفحه فرود', 'Approval Needed: Landing Banner Kit'), body: L('مینا امیری ۶ بنر دوزبانه را ثبت کرد.', 'Mina Amiri submitted 6 bilingual banners.'), read: false, at: ago(14), targetView: 'approvals', targetId: 'apr-02' },
      { id: 'ntf-3', type: 'error', title: L('خطا در اتصال GitLab CI', 'GitLab CI Integration Error'), body: L('اتصال GitLab غیرفعال است.', 'GitLab integration is disconnected.'), read: false, at: ago(180), targetView: 'tools', targetId: 'int-gitlab' },
      { id: 'ntf-4', type: 'execution', title: L('اجرای موفق کمپین لانچ', 'Launch Campaign Completed'), body: L('۱۱ گام در ۱۴.۸ ثانیه تکمیل شد.', '11 steps finished in 14.8s.'), read: true, at: ago(150), targetView: 'executions', targetId: 'exec-01' },
    ];

    const activityEvents = [
      { id: 'act-1', type: 'approval', actor: L('مینا امیری', 'Mina Amiri'), message: L('طراحی صفحه فرود ۲.۴ را برای تأیید ارسال کرد', 'Submitted v2.4 landing page for approval'), at: ago(14), roomId: 'room-design' },
      { id: 'act-2', type: 'approval', actor: L('پارسا رضایی', 'Parsa Rezaei'), message: L('بسته متن کمپین لانچ را در کارتابل تأیید ثبت کرد', 'Queued launch copy pack in Approval Inbox'), at: ago(19), roomId: 'room-content' },
      { id: 'act-3', type: 'execution', actor: L('مدیر هوشمند نوا', 'Nova AI Manager'), message: L('اجرای کمپین لانچ در گام تأیید انسانی متوقف شد', 'Launch campaign paused at Human Approval gate'), at: ago(24), roomId: 'room-content' },
      { id: 'act-4', type: 'data', actor: L('آرش بهرامی', 'Arash Bahrami'), message: L('مدل KPI سه‌ماهه سوم را به‌روزرسانی کرد', 'Updated Q3 KPI model with fresh cohort'), at: ago(38), roomId: 'room-data' },
      { id: 'act-5', type: 'doc', actor: L('تارا راد', 'Tara Rad'), message: L('جمع‌بندی ۴۸ مصاحبه مسافران را منتشر کرد', 'Published 48-traveler interview synthesis'), at: ago(95), roomId: 'room-research' },
    ];

    const members = [
      { id: 'mem-owner', name: L('سارا محمدی', 'Sara Mohammadi'), email: 'sara@novatravel.demo', role: 'owner', status: 'active', permissions: ['manage_workspace', 'approve_outputs', 'edit_workflows', 'manage_agents', 'manage_tools'] },
      { id: 'mem-pm', name: L('امیر حسینی', 'Amir Hosseini'), email: 'amir@novatravel.demo', role: 'admin', status: 'active', permissions: ['approve_outputs', 'edit_workflows', 'manage_agents'] },
      { id: 'mem-analyst', name: L('نگار کریمی', 'Negar Karimi'), email: 'negar@novatravel.demo', role: 'operator', status: 'active', permissions: ['edit_workflows', 'run_workflows'] },
      { id: 'mem-viewer', name: L('مهدی رضوی', 'Mahdi Razavi'), email: 'mahdi@novatravel.demo', role: 'viewer', status: 'active', permissions: ['view_analytics', 'view_executions'] },
    ];

    return {
      id: 'ws-nova-product', isDemo: true,
      name: L('تیم محصول نوا', 'Nova Product Team'),
      subtitle: L('پروژه لانچ اپلیکیشن سفر نوا v2.4', 'Nova Travel App v2.4 Launch'),
      industry: L('محصول دیجیتال و گردشگری', 'Digital Product & Travel'),
      createdAt: ago(4320), updatedAt: ago(8), activeWorkflowId: 'wf-launch',
      rooms, agents, tools: createDefaultTools(), integrations: createDefaultIntegrations(),
      mcpServers: createDefaultMcpServers(), knowledgeDocs, workflows, tasks,
      executions, approvals, conversations, meetings, notifications, activityEvents, members,
    };
  }

  return {
    L, pick, uid, ago, dayFromNow,
    AGENT_STATUSES, TASK_COLUMNS, NODE_TYPE_CATALOG, AI_MODELS, TOOL_CATEGORIES,
    ROOM_FURNITURE_PRESETS, ROOM_LIGHTING_PRESETS, ROOM_SEATING_PRESETS,
    ROBOT_ACCESSORIES, ROBOT_EXPRESSIONS,
    createDefaultTools, createDefaultIntegrations, createDefaultMcpServers,
    makeAgent, createNovaProductWorkspace,
  };
});

(function (root, factory) {
  const seed = typeof module === 'object' && module.exports ? require('./nova-seed.js') : root.NovaSeed;
  const api = factory(seed);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.NovaTemplates = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (S) {
  'use strict';

  const { L, uid, ago, dayFromNow, makeAgent } = S;

  const TEMPLATE_SPECS = [
    {
      id: 'tpl-software-company',
      category: 'engineering',
      color: '#3b82f6',
      name: L('شرکت توسعه نرم‌افزار', 'Software Development Company'),
      tagline: L('معماری، کدنویسی، بازبینی کد و تست خودکار با چرخه اسپرینت کامل', 'Architecture, coding, PR review and QA automation with full sprint pipelines'),
      rooms: [
        { id: 'r-arch', fa: 'معماری و محصول', en: 'Architecture & Spec', theme: 'sky', color: '#0ea5e9', roleFa: 'طراحی سیستم و اسناد فنی', roleEn: 'System architecture & technical specs' },
        { id: 'r-eng', fa: 'مهندسی نرم‌افزار', en: 'Core Engineering', theme: 'indigo', color: '#6366f1', roleFa: 'توسعه فرانت‌اند، بک‌اند و API', roleEn: 'Frontend, backend and API delivery' },
        { id: 'r-qa', fa: 'تضمین کیفیت و امنیت', en: 'QA & Security', theme: 'emerald', color: '#10b981', roleFa: 'تست خودکار و ممیزی امنیت', roleEn: 'Automated testing & security audits' },
        { id: 'r-devops', fa: 'استقرار و پایش', en: 'Release & DevOps', theme: 'amber', color: '#f59e0b', roleFa: 'پایش CI/CD و انتشار نسخه', roleEn: 'CI/CD monitoring and release rollout' },
      ],
      agents: [
        ['r-arch', 'آرمان شمس', 'Arman Shams', 'معمار سیستم', 'Staff Architect', 'nova-reasoner', ['tool-notion-sync', 'tool-github-repo']],
        ['r-arch', 'بهار نوری', 'Bahar Nouri', 'مدیر فنی محصول', 'Technical PM', 'nova-pro-2.5', ['tool-jira-tracker', 'tool-notion-sync']],
        ['r-eng', 'سامان رضوی', 'Saman Razavi', 'مهندس ارشد فول‌استک', 'Senior Full-Stack Engineer', 'pulse-coder', ['tool-github-repo', 'tool-mcp-knowledge']],
        ['r-eng', 'پویا کریمی', 'Pouya Karimi', 'متخصص API و داده', 'Backend & API Engineer', 'pulse-coder', ['tool-github-repo', 'tool-sql-analytics']],
        ['r-qa', 'هستی مرادی', 'Hasti Moradi', 'مهندس تست خودکار', 'QA Automation Lead', 'nova-fast-2', ['tool-github-repo', 'tool-jira-tracker']],
        ['r-devops', 'مهدی سالاری', 'Mahdi Salari', 'مهندس انتشار SRE', 'Release SRE', 'nova-fast-2', ['tool-slack-notify', 'tool-github-repo']],
      ],
      workflowName: L('چرخه تحویل ویژگی و انتشار نسخه', 'Feature Delivery & Release Pipeline'),
    },
    {
      id: 'tpl-marketing-agency',
      category: 'marketing',
      color: '#f59e0b',
      name: L('آژانس بازاریابی دیجیتال', 'Digital Marketing Agency'),
      tagline: L('کمپین‌های چندکاناله، استراتژی عملکرد، طراحی خلاقانه و بهینه‌سازی ROAS', 'Multi-channel campaigns, performance analytics, creative direction & ROAS optimization'),
      rooms: [
        { id: 'r-strat', fa: 'استراتژی و بازار', en: 'Strategy & Insights', theme: 'sky', color: '#0ea5e9', roleFa: 'پژوهش مخاطب و تدوین بریف', roleEn: 'Audience insights & campaign briefs' },
        { id: 'r-creative', fa: 'آتلیه خلاقیت', en: 'Creative Studio', theme: 'emerald', color: '#10b981', roleFa: 'هویت بصری و بنر تبلیغاتی', roleEn: 'Ad creatives & brand visuals' },
        { id: 'r-copy', fa: 'کپی و سوشال', en: 'Copy & Social', theme: 'amber', color: '#f59e0b', roleFa: 'سناریوی محتوا و انتشار شبکه‌ها', roleEn: 'Campaign copy & social publishing' },
        { id: 'r-perf', fa: 'بازاریابی عملکردی', en: 'Performance Media', theme: 'indigo', color: '#6366f1', roleFa: 'بهینه‌سازی بودجه و نرخ تبدیل', roleEn: 'Paid media & ROAS tracking' },
      ],
      agents: [
        ['r-strat', 'نازنین راد', 'Nazanin Rad', 'استراتژیست برند', 'Brand Strategist', 'nova-pro-2.5', ['tool-web-intel', 'tool-notion-sync']],
        ['r-creative', 'فرهاد جلالی', 'Farhad Jalali', 'کارگردان هنری', 'Creative Director', 'atlas-vision', ['tool-figma-kit', 'tool-brand-linter']],
        ['r-copy', 'شیوا مرادی', 'Shiva Moradi', 'کپی‌رایتر ارشد', 'Lead Copywriter', 'nova-pro-2.5', ['tool-notion-sync', 'tool-telegram-bot']],
        ['r-copy', 'رامتین ملکی', 'Ramtin Maleki', 'مدیر شبکه‌های اجتماعی', 'Social Media Manager', 'nova-fast-2', ['tool-trello-board', 'tool-telegram-bot']],
        ['r-perf', 'کیارش ادیب', 'Kiarash Adib', 'تحلیلگر کمپین و ROAS', 'Performance Analyst', 'nova-reasoner', ['tool-sheets-model', 'tool-crm-segments']],
      ],
      workflowName: L('اجرای کمپین تبلیغاتی ۳۶۰ درجه', '360-Degree Campaign Rollout'),
    },
    {
      id: 'tpl-product-team',
      category: 'product',
      color: '#0d9488',
      name: L('تیم مدیریت محصول', 'Product Management Team'),
      tagline: L('کشف نیاز کاربر، اولویت‌بندی نقشه راه، طراحی تجربه و پایش پذیرش ویژگی', 'User discovery, roadmap prioritization, UX specs and adoption tracking'),
      rooms: [
        { id: 'r-disc', fa: 'کشف و پژوهش', en: 'Product Discovery', theme: 'sky', color: '#0ea5e9', roleFa: 'مصاحبه و اعتبارسنجی ایده', roleEn: 'Discovery interviews & validation' },
        { id: 'r-ux', fa: 'طراحی تجربه کاربری', en: 'UX Architecture', theme: 'emerald', color: '#10b981', roleFa: 'پروتوتایپ و جریان کاربر', roleEn: 'Prototypes & user flows' },
        { id: 'r-metrics', fa: 'سنجش و رشد محصول', en: 'Product Analytics', theme: 'indigo', color: '#6366f1', roleFa: 'پایش پذیرش و قیف محصول', roleEn: 'Adoption & funnel metrics' },
      ],
      agents: [
        ['r-disc', 'دنیا احمدی', 'Donya Ahmadi', 'پژوهشگر محصول', 'Product Researcher', 'nova-pro-2.5', ['tool-review-scraper', 'tool-mcp-knowledge']],
        ['r-disc', 'کاوه شفیعی', 'Kaveh Shafiei', 'مدیر نقشه راه', 'Roadmap Strategist', 'nova-reasoner', ['tool-notion-sync', 'tool-jira-tracker']],
        ['r-ux', 'آوا بهزادی', 'Ava Behzadi', 'طراح ارشد UX', 'Lead UX Designer', 'atlas-vision', ['tool-figma-kit', 'tool-brand-linter']],
        ['r-metrics', 'حامد توکلی', 'Hamed Tavakoli', 'تحلیلگر محصول', 'Product Analyst', 'nova-reasoner', ['tool-sql-analytics', 'tool-mcp-telemetry']],
      ],
      workflowName: L('کشف ویژگی تا تحویل اسپرینت', 'Discovery-to-Sprint Delivery'),
    },
    {
      id: 'tpl-support-center',
      category: 'operations',
      color: '#10b981',
      name: L('مرکز پشتیبانی مشتریان', 'Customer Support Center'),
      tagline: L('تریاژ خودکار تیکت‌ها، پاسخ‌گویی چندسطحی، ارجاع فنی و تحلیل رضایت مشتری', 'Automated ticket triage, multi-tier resolution, escalation & CSAT analytics'),
      rooms: [
        { id: 'r-triage', fa: 'پذیرش و تریاژ', en: 'Intake & Triage', theme: 'sky', color: '#0ea5e9', roleFa: 'دسته‌بندی فوری و تشخیص اولویت', roleEn: 'Instant categorization & SLA routing' },
        { id: 'r-tier2', fa: 'پشتیبانی تخصصی', en: 'Tier-2 Resolution', theme: 'emerald', color: '#10b981', roleFa: 'حل مسائل پیچیده و پیگیری', roleEn: 'Complex issue resolution' },
        { id: 'r-voc', fa: 'صدای مشتری و کیفیت', en: 'Voice of Customer', theme: 'amber', color: '#f59e0b', roleFa: 'پایش CSAT و به‌روزرسانی راهنما', roleEn: 'CSAT tracking & KB updates' },
      ],
      agents: [
        ['r-triage', 'الناز کرمی', 'Elnaz Karami', 'کارشناس تریاژ هوشمند', 'Smart Triage Agent', 'nova-fast-2', ['tool-crm-segments', 'tool-mcp-knowledge']],
        ['r-tier2', 'بهرام افشار', 'Bahram Afshar', 'متخصص پشتیبانی فنی', 'Technical Support Lead', 'nova-pro-2.5', ['tool-jira-tracker', 'tool-slack-notify']],
        ['r-voc', 'مهسا رحیمی', 'Mahsa Rahimi', 'تحلیلگر رضایت مشتری', 'CX Quality Analyst', 'nova-pro-2.5', ['tool-sheets-model', 'tool-notion-sync']],
      ],
      workflowName: L('تریاژ، حل مسئله و بازخورد تیکت', 'Ticket Triage & Resolution Flow'),
    },
    {
      id: 'tpl-content-studio',
      category: 'creative',
      color: '#ec4899',
      name: L('استودیو تولید محتوا', 'Content Production Studio'),
      tagline: L('ایده‌پردازی، نگارش تخصصی، ویراستاری برند، طراحی گرافیک و تقویم انتشار', 'Editorial ideation, long-form writing, brand QA, visuals & publishing calendar'),
      rooms: [
        { id: 'r-ed', fa: 'تحریریه و ایده‌پردازی', en: 'Editorial Desk', theme: 'amber', color: '#f59e0b', roleFa: 'پژوهش موضوع و نگارش مقاله', roleEn: 'Topic research & long-form drafting' },
        { id: 'r-vis', fa: 'گرافیک و تدوین بصری', en: 'Visual Production', theme: 'emerald', color: '#10b981', roleFa: 'تصویرسازی و کاور محتوا', roleEn: 'Editorial illustrations & covers' },
        { id: 'r-dist', fa: 'سئو و توزیع', en: 'SEO & Distribution', theme: 'sky', color: '#0ea5e9', roleFa: 'بهینه‌سازی سئو و انتشار', roleEn: 'SEO tuning & distribution' },
      ],
      agents: [
        ['r-ed', 'پریسا یوسفی', 'Parisa Yousefi', 'سردبیر محتوا', 'Managing Editor', 'nova-pro-2.5', ['tool-notion-sync', 'tool-mcp-knowledge']],
        ['r-ed', 'سهیل کاشانی', 'Soheil Kashani', 'نویسنده تخصصی', 'Senior Staff Writer', 'nova-pro-2.5', ['tool-web-intel', 'tool-brand-linter']],
        ['r-vis', 'ترانه صفوی', 'Taraneh Safavi', 'طراح گرافیک تحریریه', 'Editorial Visual Designer', 'atlas-vision', ['tool-figma-kit', 'tool-brand-linter']],
        ['r-dist', 'نوید شاکری', 'Navid Shakeri', 'استراتژیست سئو و توزیع', 'SEO & Distribution Lead', 'nova-fast-2', ['tool-trello-board', 'tool-telegram-bot']],
      ],
      workflowName: L('تولید مقاله تا انتشار چندکاناله', 'Editorial Brief-to-Publish Pipeline'),
    },
    {
      id: 'tpl-data-dept',
      category: 'data',
      color: '#6366f1',
      name: L('دپارتمان تحلیل داده', 'Data Analysis Department'),
      tagline: L('مهندسی کوئری، مدل‌سازی پیش‌بینی، تشخیص ناهنجاری و گزارش‌دهی مدیریتی', 'SQL engineering, predictive modeling, anomaly detection & executive BI'),
      rooms: [
        { id: 'r-ing', fa: 'مهندسی و کیفیت داده', en: 'Data Engineering', theme: 'indigo', color: '#6366f1', roleFa: 'اعتبارسنجی جداول و پایپ‌لاین', roleEn: 'Schema validation & SQL pipelines' },
        { id: 'r-sci', fa: 'علم داده و پیش‌بینی', en: 'Data Science', theme: 'sky', color: '#0ea5e9', roleFa: 'مدل‌سازی روند و کوهورت', roleEn: 'Forecasting & cohort modeling' },
        { id: 'r-exec', fa: 'گزارش‌دهی مدیریتی', en: 'Executive BI', theme: 'emerald', color: '#10b981', roleFa: 'خلاصه تصمیم‌سازی مدیران', roleEn: 'Board-ready KPI narratives' },
      ],
      agents: [
        ['r-ing', 'فرزین امینی', 'Farzin Amini', 'مهندس داده ارشد', 'Senior Data Engineer', 'pulse-coder', ['tool-sql-analytics', 'tool-mcp-telemetry']],
        ['r-sci', 'یلدا منصوری', 'Yalda Mansouri', 'دانشمند داده', 'Lead Data Scientist', 'nova-reasoner', ['tool-sql-analytics', 'tool-sheets-model']],
        ['r-exec', 'شهرام پناهی', 'Shahram Panahi', 'تحلیلگر هوش تجاری', 'Executive BI Analyst', 'nova-pro-2.5', ['tool-sheets-model', 'tool-slack-notify']],
      ],
      workflowName: L('پایش روزانه KPI و گزارش مدیریتی', 'Daily KPI Audit & Executive Brief'),
    },
    {
      id: 'tpl-research-team',
      category: 'research',
      color: '#14b8a6',
      name: L('تیم پژوهش و نوآوری', 'Research Team'),
      tagline: L('مرور منابع علمی، تحلیل فناوری‌های نوظهور، جمع‌بندی شواهد و تدوین گزارش', 'Literature synthesis, frontier tech tracking, evidence review & briefing'),
      rooms: [
        { id: 'r-lit', fa: 'پایش منابع و مقالات', en: 'Literature Scout', theme: 'sky', color: '#0ea5e9', roleFa: 'گردآوری منابع معتبر', roleEn: 'Source discovery & citation gathering' },
        { id: 'r-syn', fa: 'تحلیل و سنتز دانش', en: 'Synthesis Lab', theme: 'indigo', color: '#6366f1', roleFa: 'مقایسه فرضیات و اعتبارسنجی', roleEn: 'Cross-source verification & synthesis' },
        { id: 'r-pub', fa: 'تدوین گزارش پژوهشی', en: 'Research Briefing', theme: 'emerald', color: '#10b981', roleFa: 'انتشار وایت‌پیپر و خلاصه', roleEn: 'Whitepapers & executive briefs' },
      ],
      agents: [
        ['r-lit', 'آیدا کاظمی', 'Aida Kazemi', 'پژوهشگر جست‌وجوی منابع', 'Literature Researcher', 'nova-fast-2', ['tool-web-intel', 'tool-mcp-knowledge']],
        ['r-syn', 'دکتر رامین پرتو', 'Dr. Ramin Parto', 'پژوهشگر ارشد سنتز', 'Principal Research Analyst', 'nova-reasoner', ['tool-mcp-knowledge', 'tool-notion-sync']],
        ['r-pub', 'سپیده علوی', 'Sepideh Alavi', 'ویراستار علمی', 'Research Editor', 'nova-pro-2.5', ['tool-notion-sync', 'tool-slack-notify']],
      ],
      workflowName: L('پژوهش عمیق و تدوین وایت‌پیپر', 'Deep Research & Whitepaper Pipeline'),
    },
    {
      id: 'tpl-hr-dept',
      category: 'operations',
      color: '#a855f7',
      name: L('دپارتمان منابع انسانی', 'Human Resources Department'),
      tagline: L('جذب استعداد، غربالگری رزومه، آنبوردینگ کارکنان و سنجش فرهنگ سازمانی', 'Talent sourcing, structured screening, onboarding & people operations'),
      rooms: [
        { id: 'r-rec', fa: 'جذب و استخدام', en: 'Talent Acquisition', theme: 'sky', color: '#0ea5e9', roleFa: 'آگهی شغلی و ارزیابی رزومه', roleEn: 'Job specs & candidate screening' },
        { id: 'r-onb', fa: 'آنبوردینگ و آموزش', en: 'Onboarding & L&D', theme: 'emerald', color: '#10b981', roleFa: 'برنامه ۳۰-۶۰-۹۰ روزه', roleEn: '30-60-90 day onboarding plans' },
        { id: 'r-ops', fa: 'عملیات و فرهنگ سازمانی', en: 'People Operations', theme: 'amber', color: '#f59e0b', roleFa: 'سیاست‌ها و نظرسنجی تیم', roleEn: 'Policies & engagement pulses' },
      ],
      agents: [
        ['r-rec', 'غزل طاهری', 'Ghazal Taheri', 'متخصص جذب استعداد', 'Talent Sourcing Lead', 'nova-pro-2.5', ['tool-notion-sync', 'tool-crm-segments']],
        ['r-onb', 'پیمان رفیعی', 'Peyman Rafiei', 'هماهنگ‌کننده آنبوردینگ', 'Onboarding Specialist', 'nova-fast-2', ['tool-slack-notify', 'tool-trello-board']],
        ['r-ops', 'مریم ساعی', 'Maryam Saei', 'شریک کسب‌وکار HR', 'HR Business Partner', 'nova-pro-2.5', ['tool-mcp-knowledge', 'tool-sheets-model']],
      ],
      workflowName: L('جذب کاندیدا تا برنامه آنبوردینگ', 'Candidate Intake-to-Onboarding Flow'),
    },
    {
      id: 'tpl-enterprise-office',
      category: 'enterprise',
      color: '#0ea5e9',
      name: L('دفتر اداری سازمانی', 'Enterprise Administrative Office'),
      tagline: L('مدیریت مکاتبات، تطبیق قراردادها، هماهنگی جلسات هیئت‌مدیره و گزارش‌دهی', 'Executive correspondence, compliance triage, board prep & governance reporting'),
      rooms: [
        { id: 'r-exec', fa: 'دبیرخانه مدیریت', en: 'Executive Secretariat', theme: 'sky', color: '#0ea5e9', roleFa: 'مکاتبات، دستور جلسه و صورت‌جلسه', roleEn: 'Correspondence, agendas & minutes' },
        { id: 'r-comp', fa: 'تطبیق و اسناد حقوقی', en: 'Compliance & Docs', theme: 'indigo', color: '#6366f1', roleFa: 'بررسی قرارداد و ریسک اداری', roleEn: 'Contract review & policy checks' },
        { id: 'r-fin', fa: 'هماهنگی مالی و بودجه', en: 'Finance Coordination', theme: 'amber', color: '#f59e0b', roleFa: 'کنترل بودجه و تأیید هزینه‌ها', roleEn: 'Budget checks & expense sign-off' },
      ],
      agents: [
        ['r-exec', 'نگین صمدی', 'Negin Samadi', 'رئیس دفتر هوشمند', 'AI Chief of Staff', 'nova-pro-2.5', ['tool-notion-sync', 'tool-slack-notify']],
        ['r-comp', 'کامران وثوقی', 'Kamran Vosoughi', 'تحلیلگر تطبیق و قرارداد', 'Compliance Analyst', 'nova-reasoner', ['tool-mcp-knowledge', 'tool-notion-sync']],
        ['r-fin', 'روشنک فرید', 'Roshanak Farid', 'کنترلر بودجه اداری', 'Budget Controller', 'nova-pro-2.5', ['tool-sheets-model', 'tool-custom-pricing']],
      ],
      workflowName: L('بررسی سند اداری و تأیید هیئت‌مدیره', 'Document Compliance & Executive Sign-off'),
    },
    {
      id: 'tpl-personal-team',
      category: 'personal',
      color: '#2dd4bf',
      name: L('تیم دستیار شخصی هوشمند', 'Personal AI Assistant Team'),
      tagline: L('برنامه‌ریزی روزانه، پژوهش سریع، خلاصه‌سازی یادداشت‌ها و پیگیری اهداف شخصی', 'Daily planning, fast research, note synthesis & personal goal tracking'),
      rooms: [
        { id: 'r-plan', fa: 'برنامه‌ریزی و تمرکز', en: 'Planning & Focus', theme: 'emerald', color: '#10b981', roleFa: 'اولویت‌بندی روزانه و پیگیری عادت‌ها', roleEn: 'Daily priorities & habit tracking' },
        { id: 'r-learn', fa: 'پژوهش و یادگیری', en: 'Research & Learning', theme: 'sky', color: '#0ea5e9', roleFa: 'خلاصه‌سازی مقالات و یادگیری', roleEn: 'Reading digests & study notes' },
      ],
      agents: [
        ['r-plan', 'نوا پلنر', 'Nova Planner', 'دستیار برنامه‌ریزی روزانه', 'Daily Executive Planner', 'nova-fast-2', ['tool-notion-sync', 'tool-trello-board']],
        ['r-learn', 'دانا', 'Dana Scout', 'دستیار پژوهش و مطالعه', 'Personal Research Scout', 'nova-pro-2.5', ['tool-web-intel', 'tool-mcp-knowledge']],
        ['r-plan', 'آرا', 'Ara Writer', 'دستیار نگارش و ایمیل', 'Personal Writing Coach', 'nova-pro-2.5', ['tool-notion-sync', 'tool-brand-linter']],
      ],
      workflowName: L('مرور صبحگاهی و برنامه روزانه', 'Morning Brief & Daily Focus Plan'),
    },
  ];

  function buildWorkspaceFromTemplate(templateId) {
    const spec = TEMPLATE_SPECS.find((t) => t.id === templateId);
    if (!spec) return null;

    const rooms = spec.rooms.map((r, idx) => ({
      id: r.id, slot: idx, title: L(r.fa, r.en), role: L(r.roleFa, r.roleEn),
      theme: r.theme, accentColor: r.color, icon: 'layers',
      furniturePreset: idx % 2 === 0 ? 'studio' : 'lab',
      lightingPreset: 'crisp', seatingPreset: 'cluster',
    }));

    const roomById = new Map(rooms.map((r) => [r.id, r]));
    const accessories = ['visor', 'antenna', 'headset', 'halo', 'badge'];
    const expressions = ['focused', 'friendly', 'analytical', 'creative'];

    const agents = spec.agents.map((a, idx) => {
      const [roomId, nameFa, nameEn, titleFa, titleEn, modelId, tools] = a;
      const rm = roomById.get(roomId);
      return makeAgent({
        id: `agent-${spec.id.slice(4, 9)}-${idx + 1}`,
        roomId,
        nameFa, nameEn, titleFa, titleEn,
        deptFa: rm?.title.fa || 'تیم', deptEn: rm?.title.en || 'Team',
        descFa: `${titleFa} فعال در واحد ${rm?.title.fa || ''}`,
        descEn: `${titleEn} operating inside ${rm?.title.en || ''}`,
        persFa: 'دقیق، ساختارمند و نتیجه‌گرا', persEn: 'Clear, structured and outcome-driven',
        color: rm?.accentColor || spec.color,
        acc: accessories[idx % accessories.length],
        expr: expressions[idx % expressions.length],
        modelId, tools, docs: ['doc-tpl-handbook'],
        done: 12 + idx * 5, rate: 96.5 + (idx % 3), dur: 32 + idx * 3, tok: 82000 + idx * 14000, cost: Number((0.62 + idx * 0.19).toFixed(2)),
        prompt: `You are ${nameEn}, ${titleEn} in ${spec.name.en}.`,
      });
    });

    const wfId = uid('wf');
    const nodes = [
      { id: 'n-start', type: 'start', x: 60, y: 180, label: L('شروع ورک‌فلو', 'Trigger'), config: {} },
    ];
    const edges = [];
    let prevId = 'n-start';
    agents.slice(0, 4).forEach((ag, i) => {
      const nid = `n-ag-${i + 1}`;
      nodes.push({
        id: nid, type: 'agent', x: 260 + i * 240, y: i % 2 === 0 ? 120 : 240,
        label: L(`${ag.name.fa} — ${ag.jobTitle.fa}`, `${ag.name.en} — ${ag.jobTitle.en}`),
        roomId: ag.roomId, agentId: ag.id, toolId: ag.toolIds[0] || null, config: { timeoutMs: 25000, retryCount: 2 },
      });
      edges.push({ id: uid('e'), from: prevId, to: nid, label: L('گام بعدی', 'next') });
      prevId = nid;
    });
    const apprId = 'n-approve';
    const outId = 'n-out';
    const endId = 'n-end';
    const lastAg = agents[agents.length - 1];
    nodes.push({ id: apprId, type: 'human_approval', x: 260 + 4 * 240, y: 180, label: L('تأیید مدیر', 'Lead Approval'), roomId: lastAg?.roomId, agentId: lastAg?.id, config: { reviewer: 'Team Lead', allowRevision: true } });
    nodes.push({ id: outId, type: 'output', x: 260 + 5 * 240, y: 180, label: L('گزارش نهایی', 'Final Report'), roomId: lastAg?.roomId, agentId: lastAg?.id, config: { saveToKnowledgeBase: true } });
    nodes.push({ id: endId, type: 'end', x: 260 + 6 * 240, y: 180, label: L('پایان', 'End'), config: {} });
    edges.push({ id: uid('e'), from: prevId, to: apprId, label: L('بازبینی', 'review') });
    edges.push({ id: uid('e'), from: apprId, to: outId, label: L('تأیید', 'approved') });
    edges.push({ id: uid('e'), from: outId, to: endId, label: '' });

    const wf = {
      id: wfId, name: spec.workflowName, description: spec.tagline, status: 'active',
      updatedAt: new Date().toISOString(), nodes, edges, groups: [], comments: [],
      versions: [{ id: uid('ver'), name: L('نسخه ۱ قالب', 'Template v1'), createdAt: new Date().toISOString(), note: L('نصب‌شده از گالری قالب‌ها', 'Installed from Templates Gallery') }],
    };

    const tasks = agents.map((ag, idx) => ({
      id: uid('task'),
      title: L(`اجرای مأموریت ${ag.jobTitle.fa}`, `Deliver ${ag.jobTitle.en} milestone`),
      description: L(`تسک اولیه قالب ${spec.name.fa}`, `Starter task from ${spec.name.en} template`),
      status: idx === 0 ? 'completed' : idx === 1 ? 'in_progress' : idx === 2 ? 'needs_approval' : 'ready',
      priority: idx < 2 ? 'high' : 'medium',
      assignedAgentId: ag.id, roomId: ag.roomId, dueDate: dayFromNow(idx + 1),
      dependencies: [], inputDocIds: ['doc-tpl-handbook'], output: '',
      workflowId: wfId, executionId: null, comments: [],
      activity: [{ at: ago(20), text: L('ایجادشده از قالب', 'Created from template') }],
    }));

    return {
      id: uid('ws'),
      isDemo: false,
      templateId: spec.id,
      name: spec.name,
      subtitle: spec.tagline,
      industry: L(spec.category, spec.category),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      activeWorkflowId: wfId,
      rooms,
      agents,
      tools: S.createDefaultTools(),
      integrations: S.createDefaultIntegrations(),
      mcpServers: S.createDefaultMcpServers(),
      knowledgeDocs: [
        {
          id: 'doc-tpl-handbook',
          title: L(`دفترچه عملیات ${spec.name.fa}`, `${spec.name.en} Operations Handbook`),
          folder: 'Operations', tags: [spec.category, 'handbook'], status: 'indexed',
          updatedAt: ago(10), author: L('قالب نوا', 'Nova Template'),
          roomIds: rooms.map((r) => r.id), agentIds: agents.map((a) => a.id),
          linkedWorkflowIds: [wfId], linkedConversationIds: [],
          content: L(`راهنمای اجرایی برای ${spec.name.fa}: ${spec.tagline.fa}`, `Operating guide for ${spec.name.en}: ${spec.tagline.en}`),
          versions: [{ id: 'v1.0', at: ago(10), note: L('سند پایه قالب', 'Template starter doc') }],
        },
      ],
      workflows: [wf],
      tasks,
      executions: [
        {
          id: uid('exec'), workflowId: wfId, workflowName: wf.name, status: 'completed', scenario: 'success',
          startedAt: ago(35), completedAt: ago(33), durationMs: 6400, totalTokens: 7400, estimatedCostUsd: 0.054,
          triggeredBy: L('قالب نوا', 'Template Seed'),
          summary: L('اجرای نمونه اولیه برای تأیید سلامت جریان کاری.', 'Starter sample execution confirming pipeline health.'),
          reportMarkdown: L(`# گزارش نمونه ${spec.name.fa}\nتمامی مراحل با موفقیت تکمیل شدند.`, `# ${spec.name.en} Sample Report\nAll starter stages completed cleanly.`),
          workflowSnapshot: JSON.parse(JSON.stringify(wf)),
          steps: nodes.slice(0, 4).map((n, i) => ({
            id: `ts-${i}`, nodeId: n.id, nodeType: n.type, label: n.label,
            roomId: n.roomId || null, agentId: n.agentId || null, toolId: n.toolId || null,
            status: 'completed', durationMs: 1400, tokens: 1850, costUsd: 0.013, branch: 'main',
            input: { template: spec.id }, output: { ok: true }, error: null, startedAt: ago(35), completedAt: ago(34),
          })),
        },
      ],
      approvals: [],
      conversations: [
        {
          id: uid('conv'), type: 'ai_manager', title: L('مدیر مرکزی هوش مصنوعی نوا', 'Nova Central AI Manager'),
          pinned: true, participantAgentIds: [], roomId: null, relatedWorkflowId: wfId, updatedAt: ago(5),
          messages: [{ id: uid('msg'), senderType: 'manager', senderName: L('مدیر هوشمند نوا', 'Nova AI Manager'), text: L(`سازمان «${spec.name.fa}» با ${rooms.length} اتاق و ${agents.length} کارمند هوش مصنوعی آماده است.`, `"${spec.name.en}" is live with ${rooms.length} rooms and ${agents.length} AI employees.`), at: ago(5), reactions: [] }],
        },
      ],
      meetings: [],
      notifications: [],
      activityEvents: [{ id: uid('act'), type: 'workspace', actor: L('قالب نوا', 'Nova Templates'), message: L(`قالب «${spec.name.fa}» نصب شد`, `Installed "${spec.name.en}" template`), at: new Date().toISOString(), roomId: null }],
      members: [{ id: 'mem-owner', name: L('شما', 'You'), email: 'owner@workspace.local', role: 'owner', status: 'active', permissions: ['manage_workspace', 'approve_outputs', 'edit_workflows', 'manage_agents', 'manage_tools'] }],
    };
  }

  return {
    TEMPLATE_SPECS,
    listTemplates: () => TEMPLATE_SPECS,
    buildWorkspaceFromTemplate,
  };
});

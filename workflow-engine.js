// Pure workflow, agent-room, and tool-bot state engine.
// Shared between browser runtime (window.NovaWorkflowEngine) and Node unit tests.

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.NovaWorkflowEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const STORAGE_KEY = 'nova_multiroom_workflows_v2';

  function createEmptyState() {
    return { workflows: [], activeWorkflowId: null };
  }

  const CAMPUS_SLOTS = [
    { x: -6.8, z: -4.2 },
    { x: 6.8, z: -4.2 },
    { x: -6.8, z: 4.5 },
    { x: 6.8, z: 4.5 },
    { x: 0, z: -10.8 },
    { x: 0, z: 11.1 },
  ];

  const THEME_PALETTES = {
    sky: {
      id: 'sky',
      label: 'آبی پژوهش',
      hex: '#0ea5e9',
      color: 0x0ea5e9,
      glow: 0x38bdf8,
      soft: '#e0f2fe',
      ink: '#0369a1',
    },
    indigo: {
      id: 'indigo',
      label: 'نیلی تحلیل',
      hex: '#6366f1',
      color: 0x6366f1,
      glow: 0x818cf8,
      soft: '#e0e7ff',
      ink: '#4338ca',
    },
    coral: {
      id: 'coral',
      label: 'نارنجی طراحی',
      hex: '#f97316',
      color: 0xf97316,
      glow: 0xfb923c,
      soft: '#ffedd5',
      ink: '#c2410c',
    },
    teal: {
      id: 'teal',
      label: 'سبزآبی نگارش',
      hex: '#0d9488',
      color: 0x0d9488,
      glow: 0x2dd4bf,
      soft: '#ccfbf1',
      ink: '#0f766e',
    },
    emerald: {
      id: 'emerald',
      label: 'زمردی برنامه‌ریزی',
      hex: '#10b981',
      color: 0x10b981,
      glow: 0x34d399,
      soft: '#d1fae5',
      ink: '#047857',
    },
    rose: {
      id: 'rose',
      label: 'رز کنترل کیفیت',
      hex: '#e11d48',
      color: 0xe11d48,
      glow: 0xfb7185,
      soft: '#ffe4e6',
      ink: '#be123c',
    },
  };

  const BOT_ACCESSORIES = [
    'glasses',
    'hexhud',
    'beret',
    'headphones',
    'sprout',
    'radar',
    'stylus',
    'star',
  ];

  const ROOM_TEMPLATES = [
    {
      templateId: 'planning',
      title: 'تیم عملیات و اسپرینت',
      role: 'مدیریت پروژه، تسک‌ها و نقشه راه',
      theme: 'emerald',
      tools: [
        {
          id: 'planning.week',
          name: 'مدیر اسپرینت Linear',
          desc: 'تقسیم اهداف به تسک‌های اسپرینت و زمان‌بندی در Linear',
          kind: 'planning.week',
          accessory: 'sprout',
          enabled: true,
        },
        {
          id: 'planning.list',
          name: 'تیکت‌ساز Jira',
          desc: 'تبدیل نیازمندی‌های محصول به تیکت و چک‌لیست اجرایی',
          kind: 'planning.list',
          accessory: 'star',
          enabled: true,
        },
        {
          id: 'planning.milestone',
          name: 'نقشه‌راه Productboard',
          desc: 'تخمین نقاط عطف (Milestones) و وابستگی تحویل‌پذیرها',
          kind: 'planning.milestone',
          accessory: 'radar',
          enabled: true,
        },
      ],
    },
    {
      templateId: 'qa',
      title: 'تیم مهندسی و کنترل کیفیت',
      role: 'بازبینی کد، امنیت و پایش خطا',
      theme: 'rose',
      tools: [
        {
          id: 'qa.audit',
          name: 'بازبین کد GitHub PR',
          desc: 'بررسی استاندارد کد، تست‌ها و ممیزی ریسک پیش از ادغام',
          kind: 'qa.audit',
          accessory: 'hexhud',
          enabled: true,
        },
        {
          id: 'qa.checklist',
          name: 'پایش خطای Sentry QA',
          desc: 'کنترل پایداری سرویس و چک‌لیست نهایی پیش‌انتشار',
          kind: 'qa.checklist',
          accessory: 'glasses',
          enabled: true,
        },
      ],
    },
    {
      templateId: 'growth',
      title: 'تیم رشد و بازاریابی',
      role: 'کمپین، سئو و جذب کاربر',
      theme: 'coral',
      tools: [
        {
          id: 'growth.copy',
          name: 'کمپین‌ساز HubSpot',
          desc: 'تدوین تیتر صفحه فرود، ایمیل کمپین و CTA هدفمند',
          kind: 'growth.copy',
          accessory: 'headphones',
          enabled: true,
        },
        {
          id: 'growth.channels',
          name: 'تحلیلگر Google Ads',
          desc: 'پیشنهاد ترکیب کانال‌های جذب و توزیع بودجه کمپین',
          kind: 'growth.channels',
          accessory: 'radar',
          enabled: true,
        },
      ],
    },
  ];

  function createDefaultWorkflows(lang = 'fa') {
    if (lang === 'en') {
      return [
        {
          id: 'wf-launch',
          name: 'Product Launch Campaign',
          subtitle: '4 connected teams running parallel data & design tracks',
          brief: 'Nova Smart Travel App — v2.4',
          rooms: [
            {
              id: 'room-research',
              title: 'Product Research Team',
              role: 'User interviews, Dovetail & competitor radar',
              theme: 'sky',
              slot: 0,
              tools: [
                {
                  id: 'research.interview',
                  name: 'Dovetail Analyst',
                  desc: 'Design user interview guides and extract core pain points',
                  kind: 'research.interview',
                  accessory: 'glasses',
                  enabled: true,
                },
                {
                  id: 'research.source',
                  name: 'Perplexity Search',
                  desc: 'Verify live web sources and separate evidence from assumptions',
                  kind: 'research.source',
                  accessory: 'radar',
                  enabled: true,
                },
                {
                  id: 'research.market',
                  name: 'Similarweb Radar',
                  desc: 'Track competitor traffic and uncover market differentiation gaps',
                  kind: 'research.market',
                  accessory: 'star',
                  enabled: true,
                },
              ],
            },
            {
              id: 'room-analysis',
              title: 'Data & BI Team',
              role: 'SQL analytics, Mixpanel funnels & growth KPIs',
              theme: 'indigo',
              slot: 1,
              tools: [
                {
                  id: 'analysis.stats',
                  name: 'SQL / BigQuery',
                  desc: 'Run product KPI queries and synthesize executive metrics',
                  kind: 'analysis.stats',
                  accessory: 'hexhud',
                  enabled: true,
                },
                {
                  id: 'analysis.change',
                  name: 'Mixpanel Funnel',
                  desc: 'Measure conversion lift, retention cohorts, and period growth',
                  kind: 'analysis.change',
                  accessory: 'radar',
                  enabled: true,
                },
                {
                  id: 'analysis.pattern',
                  name: 'Google Sheets Analyst',
                  desc: 'Detect drop-off bottlenecks and numeric anomalies in tables',
                  kind: 'analysis.pattern',
                  accessory: 'glasses',
                  enabled: true,
                },
              ],
            },
            {
              id: 'room-design',
              title: 'UI/UX Design Team',
              role: 'Figma systems, user flows & product PRDs',
              theme: 'coral',
              slot: 2,
              tools: [
                {
                  id: 'design.palette',
                  name: 'Figma Color Tokens',
                  desc: 'Generate WCAG-accessible palette systems for Figma',
                  kind: 'design.palette',
                  accessory: 'beret',
                  enabled: true,
                },
                {
                  id: 'design.brief',
                  name: 'Notion PRD Writer',
                  desc: 'Draft product specs, brand tone, and screen structure',
                  kind: 'design.brief',
                  accessory: 'stylus',
                  enabled: true,
                },
                {
                  id: 'design.layout',
                  name: 'Miro Wireframer',
                  desc: 'Map information architecture and key screen hierarchy',
                  kind: 'design.layout',
                  accessory: 'hexhud',
                  enabled: true,
                },
              ],
            },
            {
              id: 'room-writing',
              title: 'Content & Publishing',
              role: 'Ahrefs SEO, copywriting & Slack delivery',
              theme: 'teal',
              slot: 3,
              tools: [
                {
                  id: 'writing.outline',
                  name: 'Notion Docs Copy',
                  desc: 'Write headlines, landing page messaging, and launch narratives',
                  kind: 'writing.outline',
                  accessory: 'headphones',
                  enabled: true,
                },
                {
                  id: 'writing.count',
                  name: 'Ahrefs SEO Editor',
                  desc: 'Audit readability, keyword focus, and word count balance',
                  kind: 'writing.count',
                  accessory: 'stylus',
                  enabled: true,
                },
                {
                  id: 'writing.publish',
                  name: 'Slack Publisher',
                  desc: 'Compile team outputs and publish final package to Slack',
                  kind: 'writing.publish',
                  accessory: 'star',
                  enabled: true,
                },
              ],
            },
          ],
          edges: [
            { id: 'e-res-ana', from: 'room-research', to: 'room-analysis' },
            { id: 'e-res-des', from: 'room-research', to: 'room-design' },
            { id: 'e-ana-wri', from: 'room-analysis', to: 'room-writing' },
            { id: 'e-des-wri', from: 'room-design', to: 'room-writing' },
          ],
        },
        {
          id: 'wf-sprint',
          name: 'Sprint Planning',
          subtitle: '3 chained teams from user research to Linear delivery',
          brief: 'Checkout & annual billing redesign',
          rooms: [
            {
              id: 'room-res-s',
              title: 'Product Research Team',
              role: 'Friction discovery via Dovetail interviews',
              theme: 'sky',
              slot: 0,
              tools: [
                {
                  id: 'research.interview',
                  name: 'Dovetail Analyst',
                  desc: 'Extract top checkout pain points from customer interviews',
                  kind: 'research.interview',
                  accessory: 'glasses',
                  enabled: true,
                },
                {
                  id: 'research.source',
                  name: 'Perplexity Search',
                  desc: 'Benchmark modern SaaS checkout conversion standards',
                  kind: 'research.source',
                  accessory: 'radar',
                  enabled: true,
                },
              ],
            },
            {
              id: 'room-plan-s',
              title: 'Operations & Sprint Team',
              role: 'Linear sprints, Jira tickets & roadmap',
              theme: 'emerald',
              slot: 1,
              tools: [
                {
                  id: 'planning.week',
                  name: 'Linear Sprint Planner',
                  desc: 'Distribute sprint tasks across a five-day build cycle',
                  kind: 'planning.week',
                  accessory: 'sprout',
                  enabled: true,
                },
                {
                  id: 'planning.list',
                  name: 'Jira Ticket Generator',
                  desc: 'Generate scoped issues with acceptance criteria',
                  kind: 'planning.list',
                  accessory: 'star',
                  enabled: true,
                },
              ],
            },
            {
              id: 'room-wri-s',
              title: 'Documentation Team',
              role: 'Notion release specs & Slack announcement',
              theme: 'teal',
              slot: 3,
              tools: [
                {
                  id: 'writing.outline',
                  name: 'Notion Docs Spec',
                  desc: 'Draft clean release documentation and rollout plan',
                  kind: 'writing.outline',
                  accessory: 'headphones',
                  enabled: true,
                },
                {
                  id: 'writing.publish',
                  name: 'Slack Publisher',
                  desc: 'Share sprint plan and kickoff summary in team channel',
                  kind: 'writing.publish',
                  accessory: 'star',
                  enabled: true,
                },
              ],
            },
          ],
          edges: [
            { id: 'e-s1', from: 'room-res-s', to: 'room-plan-s' },
            { id: 'e-s2', from: 'room-plan-s', to: 'room-wri-s' },
          ],
        },
      ];
    }
    return [
      {
        id: 'wf-launch',
        name: 'کمپین معرفی محصول',
        subtitle: '۴ تیم تخصصی متصل با اجرای موازی داده و طراحی',
        brief: 'اپلیکیشن هوشمند سفر نوا',
        rooms: [
          {
            id: 'room-research',
            title: 'تیم پژوهش محصول',
            role: 'پژوهشگر بازار، Dovetail و رصد رقبا',
            theme: 'sky',
            slot: 0,
            tools: [
              {
                id: 'research.interview',
                name: 'تحلیلگر Dovetail',
                desc: 'طراحی پرسش‌های مصاحبه عمیق و استخراج نیاز کاربر',
                kind: 'research.interview',
                accessory: 'glasses',
                enabled: true,
              },
              {
                id: 'research.source',
                name: 'جست‌وجوی Perplexity',
                desc: 'جست‌وجوی منابع وب، راستی‌آزمایی و استخراج شواهد',
                kind: 'research.source',
                accessory: 'radar',
                enabled: true,
              },
              {
                id: 'research.market',
                name: 'رصد رقبا Similarweb',
                desc: 'تحلیل ترافیک رقبا و استخراج فرصت‌های تمایز بازار',
                kind: 'research.market',
                accessory: 'star',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-analysis',
            title: 'تیم داده و هوش تجاری',
            role: 'تحلیل‌گر SQL، Mixpanel و شاخص‌های رشد',
            theme: 'indigo',
            slot: 1,
            tools: [
              {
                id: 'analysis.stats',
                name: 'کوئری SQL / BigQuery',
                desc: 'اجرای تحلیل‌های آماری، KPIهای کلیدی و میانگین عملکرد',
                kind: 'analysis.stats',
                accessory: 'hexhud',
                enabled: true,
              },
              {
                id: 'analysis.change',
                name: 'تحلیل قیف Mixpanel',
                desc: 'سنجش نرخ تبدیل، رشد دوره‌ای و ماندگاری کاربران',
                kind: 'analysis.change',
                accessory: 'radar',
                enabled: true,
              },
              {
                id: 'analysis.pattern',
                name: 'تحلیلگر Google Sheets',
                desc: 'شناسایی گلوگاه‌ها و ناهنجاری‌های عددی در جداول',
                kind: 'analysis.pattern',
                accessory: 'glasses',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-design',
            title: 'تیم طراحی UI/UX',
            role: 'طراح Figma، معماری جریان و بریف محصول',
            theme: 'coral',
            slot: 2,
            tools: [
              {
                id: 'design.palette',
                name: 'توکن رنگ Figma',
                desc: 'تولید پالت رنگ هماهنگ با کنتراست WCAG برای Figma',
                kind: 'design.palette',
                accessory: 'beret',
                enabled: true,
              },
              {
                id: 'design.brief',
                name: 'سندساز محصول Notion',
                desc: 'تدوین PRD، لحن برند و مشخصات فنی در Notion',
                kind: 'design.brief',
                accessory: 'stylus',
                enabled: true,
              },
              {
                id: 'design.layout',
                name: 'وایرفریم‌ساز Miro',
                desc: 'طراحی معماری اطلاعات و سلسله‌مراتب صفحات کلیدی',
                kind: 'design.layout',
                accessory: 'hexhud',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-writing',
            title: 'تیم محتوا و انتشار',
            role: 'کارشناس سئو Ahrefs، کپی‌رایتینگ و Slack',
            theme: 'teal',
            slot: 3,
            tools: [
              {
                id: 'writing.outline',
                name: 'کپی‌رایتینگ Notion Docs',
                desc: 'نگارش سناریو، تیترها و ساختار محتوای معرفی محصول',
                kind: 'writing.outline',
                accessory: 'headphones',
                enabled: true,
              },
              {
                id: 'writing.count',
                name: 'سئو و ویرایش Ahrefs',
                desc: 'کنترل خوانایی، کلمات کلیدی سئو و شمارش دقیق واژگان',
                kind: 'writing.count',
                accessory: 'stylus',
                enabled: true,
              },
              {
                id: 'writing.publish',
                name: 'ارسال خروجی به Slack',
                desc: 'تجمیع گزارش اتاق‌ها و ارسال بسته نهایی در Slack',
                kind: 'writing.publish',
                accessory: 'star',
                enabled: true,
              },
            ],
          },
        ],
        edges: [
          { id: 'e-res-ana', from: 'room-research', to: 'room-analysis' },
          { id: 'e-res-des', from: 'room-research', to: 'room-design' },
          { id: 'e-ana-wri', from: 'room-analysis', to: 'room-writing' },
          { id: 'e-des-wri', from: 'room-design', to: 'room-writing' },
        ],
      },
      {
        id: 'wf-sprint',
        name: 'برنامه‌ریزی اسپرینت',
        subtitle: '۳ تیم زنجیره‌ای از پژوهش تا تحویل در Linear',
        brief: 'بازطراحی صفحه پرداخت و سبد خرید',
        rooms: [
          {
            id: 'room-res-s',
            title: 'تیم پژوهش محصول',
            role: 'پژوهشگر نقاط اصطکاک با Dovetail',
            theme: 'sky',
            slot: 0,
            tools: [
              {
                id: 'research.interview',
                name: 'تحلیلگر Dovetail',
                desc: 'استخراج دردهای واقعی مشتریان از مصاحبه‌ها',
                kind: 'research.interview',
                accessory: 'glasses',
                enabled: true,
              },
              {
                id: 'research.source',
                name: 'جست‌وجوی Perplexity',
                desc: 'اولویت‌بندی یافته‌ها و مقایسه استانداردهای پرداخت',
                kind: 'research.source',
                accessory: 'radar',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-plan-s',
            title: 'تیم عملیات و اسپرینت',
            role: 'مدیر پروژه Linear، Jira و نقشه راه',
            theme: 'emerald',
            slot: 1,
            tools: [
              {
                id: 'planning.week',
                name: 'مدیر اسپرینت Linear',
                desc: 'تقسیم تسک‌های اسپرینت در پنج روز کاری',
                kind: 'planning.week',
                accessory: 'sprout',
                enabled: true,
              },
              {
                id: 'planning.list',
                name: 'تیکت‌ساز Jira',
                desc: 'ایجاد تیکت‌ها و چک‌لیست معیار پذیرش',
                kind: 'planning.list',
                accessory: 'star',
                enabled: true,
              },
              {
                id: 'planning.milestone',
                name: 'نقشه‌راه Productboard',
                desc: 'تعیین نقاط عطف و کنترل ریسک تحویل',
                kind: 'planning.milestone',
                accessory: 'radar',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-wri-s',
            title: 'تیم مستندسازی',
            role: 'تدوین سند در Notion و ابلاغ به Slack',
            theme: 'teal',
            slot: 3,
            tools: [
              {
                id: 'writing.outline',
                name: 'سندساز Notion Docs',
                desc: 'نگارش سند رسمی و ساختار برنامه اجرا',
                kind: 'writing.outline',
                accessory: 'headphones',
                enabled: true,
              },
              {
                id: 'writing.publish',
                name: 'ارسال خروجی به Slack',
                desc: 'تولید و انتشار گزارش اسپرینت در کانال تیم',
                kind: 'writing.publish',
                accessory: 'star',
                enabled: true,
              },
            ],
          },
        ],
        edges: [
          { id: 'e-s1', from: 'room-res-s', to: 'room-plan-s' },
          { id: 'e-s2', from: 'room-plan-s', to: 'room-wri-s' },
        ],
      },
      {
        id: 'wf-audit',
        name: 'گزارش رشد و ممیزی',
        subtitle: '۳ تیم تخصصی برای تحلیل SQL، QA و گزارش هیئت‌مدیره',
        brief: 'گزارش عملکرد فصل پاییز · رشد از ۸۰ به ۱۲۰',
        rooms: [
          {
            id: 'room-ana-a',
            title: 'تیم داده و هوش تجاری',
            role: 'تحلیل‌گر BigQuery و قیف Mixpanel',
            theme: 'indigo',
            slot: 0,
            tools: [
              {
                id: 'analysis.stats',
                name: 'کوئری SQL / BigQuery',
                desc: 'محاسبه جمع، میانگین و شاخص‌های کلیدی',
                kind: 'analysis.stats',
                accessory: 'hexhud',
                enabled: true,
              },
              {
                id: 'analysis.change',
                name: 'تحلیل قیف Mixpanel',
                desc: 'محاسبه دقیق نرخ رشد و تبدیل دوره‌ای',
                kind: 'analysis.change',
                accessory: 'radar',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-qa-a',
            title: 'تیم مهندسی و کنترل کیفیت',
            role: 'بازبین GitHub PR و ممیزی Sentry',
            theme: 'rose',
            slot: 1,
            tools: [
              {
                id: 'qa.audit',
                name: 'بازبین کد GitHub PR',
                desc: 'کنترل صحت ارقام، کد و تطابق با هدف',
                kind: 'qa.audit',
                accessory: 'glasses',
                enabled: true,
              },
              {
                id: 'qa.checklist',
                name: 'پایش خطای Sentry QA',
                desc: 'تأیید نهایی کیفیت و آمادگی گزارش مدیریتی',
                kind: 'qa.checklist',
                accessory: 'star',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-des-a',
            title: 'تیم طراحی ارائه',
            role: 'سیستم طراحی Figma و اسلاید Notion',
            theme: 'coral',
            slot: 2,
            tools: [
              {
                id: 'design.palette',
                name: 'توکن رنگ Figma',
                desc: 'انتخاب رنگ‌های استاندارد برای نمودارها در Figma',
                kind: 'design.palette',
                accessory: 'beret',
                enabled: true,
              },
              {
                id: 'design.brief',
                name: 'سندساز محصول Notion',
                desc: 'طراحی ساختار صفحات و اسلایدهای گزارش نهایی',
                kind: 'design.brief',
                accessory: 'stylus',
                enabled: true,
              },
            ],
          },
        ],
        edges: [
          { id: 'e-a1', from: 'room-ana-a', to: 'room-qa-a' },
          { id: 'e-a2', from: 'room-qa-a', to: 'room-des-a' },
        ],
      },
    ];
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function faNum(n) {
    return Number(n).toLocaleString('fa-IR', { maximumFractionDigits: 2 });
  }

  function extractNumbers(text) {
    const latin = String(text || '')
      .replace(/[۰-۹٠-٩]/g, (c) => String(c.charCodeAt(0) % 16))
      .replaceAll('٫', '.')
      .replaceAll('٬', '');
    return (latin.match(/[+-]?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number).filter(Number.isFinite);
  }

  function validateWorkflowGraph(workflow) {
    if (!workflow || !Array.isArray(workflow.rooms) || workflow.rooms.length === 0) {
      return { valid: false, error: 'ورک‌فلو باید حداقل یک اتاق کار داشته باشد.', waves: [] };
    }
    const roomIds = new Set(workflow.rooms.map((r) => r.id));
    const inDegree = new Map();
    const adj = new Map();
    for (const r of workflow.rooms) {
      inDegree.set(r.id, 0);
      adj.set(r.id, []);
    }
    const edges = Array.isArray(workflow.edges) ? workflow.edges : [];
    for (const edge of edges) {
      if (!roomIds.has(edge.from) || !roomIds.has(edge.to)) {
        return { valid: false, error: 'اتصال نامعتبر بین اتاق‌ها وجود دارد.', waves: [] };
      }
      if (edge.from === edge.to) {
        return { valid: false, error: 'یک اتاق نمی‌تواند به خودش متصل شود.', waves: [] };
      }
      adj.get(edge.from).push(edge.to);
      inDegree.set(edge.to, inDegree.get(edge.to) + 1);
    }

    // Kahn's algorithm grouped into execution waves (parallel stages).
    const waves = [];
    const remaining = new Set(roomIds);
    while (remaining.size > 0) {
      const ready = [...remaining].filter((id) => inDegree.get(id) === 0);
      if (ready.length === 0) {
        return { valid: false, error: 'در اتصال اتاق‌ها حلقه (Cycle) وجود دارد.', waves: [] };
      }
      waves.push(ready);
      for (const id of ready) {
        remaining.delete(id);
        for (const next of adj.get(id)) {
          inDegree.set(next, inDegree.get(next) - 1);
        }
      }
    }
    return { valid: true, error: '', waves };
  }

  function wouldCreateCycle(workflow, fromId, toId) {
    if (fromId === toId) return true;
    const exists = (workflow.edges || []).some((e) => e.from === fromId && e.to === toId);
    if (exists) return false;
    const trial = {
      rooms: workflow.rooms,
      edges: [...(workflow.edges || []), { id: 'trial', from: fromId, to: toId }],
    };
    return !validateWorkflowGraph(trial).valid;
  }

  function addEdge(workflow, fromId, toId) {
    if (fromId === toId) {
      return { ok: false, error: 'اتاق نمی‌تواند به خودش وصل شود.', workflow };
    }
    if ((workflow.edges || []).some((e) => e.from === fromId && e.to === toId)) {
      return { ok: false, error: 'این اتصال از قبل وجود دارد.', workflow };
    }
    if (wouldCreateCycle(workflow, fromId, toId)) {
      return { ok: false, error: 'این اتصال باعث ایجاد حلقه در ورک‌فلو می‌شود.', workflow };
    }
    const next = clone(workflow);
    next.edges.push({ id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, from: fromId, to: toId });
    return { ok: true, error: '', workflow: next };
  }

  function removeEdge(workflow, fromId, toId) {
    const next = clone(workflow);
    next.edges = next.edges.filter((e) => !(e.from === fromId && e.to === toId));
    return { ok: true, workflow: next };
  }

  function nextFreeSlot(rooms) {
    const used = new Set(rooms.map((r) => r.slot));
    for (let i = 0; i < CAMPUS_SLOTS.length; i++) {
      if (!used.has(i)) return i;
    }
    return -1;
  }

  function createWorkflow(state, { name, brief, subtitle, workspaceId } = {}) {
    const cleanName = String(name || '').trim();
    if (!cleanName) {
      return { ok: false, error: 'نام ورک‌فلو را وارد کنید.', state };
    }
    const wf = {
      id: `wf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      workspaceId: workspaceId || null,
      name: cleanName,
      subtitle: String(subtitle || 'بوم گرافیکی ورک‌فلو').trim(),
      brief: String(brief || '').trim(),
      rooms: [],
      edges: [],
    };
    const nextState = {
      workflows: [...(state?.workflows || []), wf],
      activeWorkflowId: wf.id,
    };
    return { ok: true, error: '', workflow: wf, state: nextState };
  }

  function deleteWorkflow(state, workflowId) {
    const nextWorkflows = (state?.workflows || []).filter((w) => w.id !== workflowId);
    const nextActive = nextWorkflows.some((w) => w.id === state?.activeWorkflowId)
      ? state.activeWorkflowId
      : nextWorkflows[0]?.id || null;
    return { ok: true, state: { workflows: nextWorkflows, activeWorkflowId: nextActive } };
  }

  function addRoomToWorkflow(workflow, spec) {
    const usedSlots = new Set(workflow.rooms.map((r) => r.slot));
    const hasRequestedSlot =
      Number.isInteger(spec?.slot) &&
      spec.slot >= 0 &&
      spec.slot < CAMPUS_SLOTS.length &&
      !usedSlots.has(spec.slot);
    const slot = hasRequestedSlot ? spec.slot : nextFreeSlot(workflow.rooms);
    if (slot < 0) {
      return { ok: false, error: 'حداکثر ۶ اتاق هم‌زمان در یک ورک‌فلو پشتیبانی می‌شود.', workflow };
    }
    const title = String(spec?.title || '').trim();
    if (!title) {
      return { ok: false, error: 'نام اتاق کار را وارد کنید.', workflow };
    }
    const next = clone(workflow);
    const id = `room-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const theme = THEME_PALETTES[spec.theme] ? spec.theme : 'emerald';
    const tools = Array.isArray(spec.tools)
      ? clone(spec.tools).slice(0, 4)
      : [
          {
            id: `${id}.tool1`,
            name: 'ایجنت پژوهش و Notion',
            desc: 'تحلیل هدف ورودی و تدوین خلاصه ساختاریافته در Notion',
            kind: 'custom',
            accessory: BOT_ACCESSORIES[slot % BOT_ACCESSORIES.length],
            enabled: true,
          },
          {
            id: `${id}.tool2`,
            name: 'کنترل کیفیت و Slack',
            desc: 'بازبینی خروجی و ارسال گزارش آماده به مرحله بعدی',
            kind: 'custom',
            accessory: BOT_ACCESSORIES[(slot + 2) % BOT_ACCESSORIES.length],
            enabled: true,
          },
        ];

    next.rooms.push({
      id,
      title,
      role: String(spec.role || 'تیم تخصصی ورک‌فلو').trim(),
      theme,
      slot,
      tools,
    });

    if (spec.connectFromId && next.rooms.some((r) => r.id === spec.connectFromId)) {
      next.edges.push({
        id: `e-${Date.now().toString(36)}`,
        from: spec.connectFromId,
        to: id,
      });
    }
    return { ok: true, roomId: id, error: '', workflow: next };
  }

  function removeRoomFromWorkflow(workflow, roomId) {
    const next = clone(workflow);
    next.rooms = next.rooms.filter((r) => r.id !== roomId);
    next.edges = next.edges.filter((e) => e.from !== roomId && e.to !== roomId);
    return { ok: true, error: '', workflow: next };
  }

  function addToolBotToRoom(workflow, roomId, toolSpec) {
    const name = String(toolSpec?.name || '').trim();
    if (!name) {
      return { ok: false, error: 'نام ایجنت یا ابزار را وارد کنید.', workflow };
    }
    const next = clone(workflow);
    const room = next.rooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'اتاق موردنظر پیدا نشد.', workflow };
    if (room.tools.length >= 4) {
      return { ok: false, error: 'در هر اتاق حداکثر ۴ ایجنت و ابزار قرار می‌گیرد.', workflow };
    }
    const id = `${roomId}.t${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 4)}`;
    room.tools.push({
      id,
      name,
      desc: String(toolSpec.desc || 'ابزار تخصصی متصل به این اتاق کار').trim(),
      kind: toolSpec.kind || 'custom',
      accessory: BOT_ACCESSORIES.includes(toolSpec.accessory)
        ? toolSpec.accessory
        : BOT_ACCESSORIES[room.tools.length % BOT_ACCESSORIES.length],
      enabled: true,
    });
    return { ok: true, toolId: id, error: '', workflow: next };
  }

  function removeToolBotFromRoom(workflow, roomId, toolId) {
    const next = clone(workflow);
    const room = next.rooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'اتاق پیدا نشد.', workflow };
    room.tools = room.tools.filter((t) => t.id !== toolId);
    return { ok: true, error: '', workflow: next };
  }

  function toggleToolBotEnabled(workflow, roomId, toolId) {
    const next = clone(workflow);
    const room = next.rooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'اتاق پیدا نشد.', workflow };
    const tool = room.tools.find((t) => t.id === toolId);
    if (!tool) return { ok: false, error: 'ایجنت موردنظر پیدا نشد.', workflow };
    tool.enabled = !tool.enabled;
    return { ok: true, enabled: tool.enabled, workflow: next };
  }

  function executeTool(tool, brief, upstreamSummary = '', lang = 'fa') {
    const cleanBrief = String(brief || (lang === 'en' ? 'Nova Studio Project' : 'پروژه استودیو نوا')).trim();
    const kind = tool.kind || tool.id;
    const nums = extractNumbers(cleanBrief);

    if (lang === 'en') {
      const enNum = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
      if (kind === 'research.interview') {
        return {
          title: tool.name,
          text: `Dovetail synthesis for "${cleanBrief}":\n1. Where do users lose the most time today?\n2. What current workaround breaks down under team scale?\n3. Which capability delivers immediate trust on day one?`,
        };
      }
      if (kind === 'research.source') {
        return {
          title: tool.name,
          text: `Perplexity source verification for "${cleanBrief}":\n✓ Primary sources and publication dates audited\n✓ 3 verifiable benchmarks extracted from field data\n✓ Ready for handoff to Analytics and Design rooms`,
        };
      }
      if (kind === 'research.market') {
        return {
          title: tool.name,
          text: `Similarweb market report for "${cleanBrief}":\n• Core gap: fast, unified workflows without tool fragmentation\n• Key advantage: human-in-the-loop approval before publishing`,
        };
      }
      if (kind === 'analysis.stats') {
        const values = nums.length >= 2 ? nums : [82, 96, 114];
        const sum = values.reduce((a, b) => a + b, 0);
        const avg = sum / values.length;
        return {
          title: tool.name,
          text: `BigQuery / SQL summary for "${cleanBrief}":\nRecords: ${enNum(values.length)} · Total: ${enNum(sum)} · Average: ${enNum(avg)}`,
        };
      }
      if (kind === 'analysis.change') {
        const a = nums.length >= 2 && nums[0] !== 0 ? nums[0] : 80;
        const b = nums.length >= 2 && nums[0] !== 0 ? nums[1] : 120;
        const pct = ((b - a) / Math.abs(a)) * 100;
        return {
          title: tool.name,
          text: `Mixpanel Funnel Report (${enNum(a)} -> ${enNum(b)}):\nNet growth of ${enNum(pct)}% with steady conversion lift across cohorts`,
        };
      }
      if (kind === 'analysis.pattern') {
        return {
          title: tool.name,
          text: `Google Sheets pattern audit for "${cleanBrief}":\n• Highest engagement occurs during initial workflow creation\n• Guided prompt templates can boost activation by 24%`,
        };
      }
      if (kind === 'design.palette') {
        const hue = Array.from(cleanBrief).reduce((h, c) => (h * 31 + c.codePointAt(0)) % 360, 175);
        const swatches = [
          { label: 'Primary', color: `hsl(${hue} 72% 42%)` },
          { label: 'Accent', color: `hsl(${(hue + 150) % 360} 76% 54%)` },
          { label: 'Surface', color: `hsl(${(hue + 20) % 360} 38% 96%)` },
        ];
        return {
          title: tool.name,
          text: `Figma Color Tokens for "${cleanBrief}":\n` + swatches.map((s) => `${s.label}: ${s.color}`).join('\n'),
          swatches,
        };
      }
      if (kind === 'design.brief') {
        return {
          title: tool.name,
          text: `Notion Product PRD for "${cleanBrief}":\n• Voice & tone: clear, architectural, high-trust\n• Audience: product, design, and engineering teams\n• Deliverables: hero workspace, interactive graph, and review queue`,
        };
      }
      if (kind === 'design.layout') {
        return {
          title: tool.name,
          text: `Miro Wireframe Architecture for "${cleanBrief}":\n• Focused sidebar navigation with clean breadcrumbs\n• Primary visual canvas with single-elevation cards\n• Docked inspector drawer for live tool outputs`,
        };
      }
      if (kind === 'planning.week') {
        return {
          title: tool.name,
          text: `Linear Sprint Plan for "${cleanBrief}":\nMon: Scope alignment & schema\nTue: Architecture & core engine\nWed: Interactive UI & state wiring\nThu: Code audit & QA verification\nFri: Release sign-off`,
        };
      }
      if (kind === 'planning.list') {
        return {
          title: tool.name,
          text: `Jira Tickets for "${cleanBrief}":\n□ Sign off core PRD requirements\n□ Wire specialized tools and API routes\n□ Complete QA regression checklist before launch`,
        };
      }
      if (kind === 'qa.audit' || kind === 'qa.checklist') {
        return {
          title: tool.name,
          text: `GitHub / Sentry Quality Audit for "${cleanBrief}":\n✓ Logic, copy, and edge states verified\n✓ Zero critical regressions or release blockers found`,
        };
      }
      if (kind === 'growth.copy' || kind === 'growth.channels') {
        return {
          title: tool.name,
          text: `HubSpot / Ads Plan for "${cleanBrief}":\n• Headline: "${cleanBrief} — structured, faster, unified"\n• Channels: landing page, lifecycle email, and search intent`,
        };
      }
      return {
        title: tool.name,
        text: `Output from "${tool.name}" for "${cleanBrief}":\nExecution completed cleanly and handoff package is ready for the next stage.`,
      };
    }

    if (kind === 'research.interview') {
      return {
        title: tool.name,
        text: `خروجی Dovetail برای «${cleanBrief}»:\n۱. مهم‌ترین چالش کاربر در مواجهه با ${cleanBrief} چیست؟\n۲. آخرین بار برای حل آن چه راه‌حلی امتحان شد؟\n۳. کدام قابلیت بیشترین ارزش فوری را ایجاد می‌کند؟`,
      };
    }
    if (kind === 'research.source') {
      return {
        title: tool.name,
        text: `جست‌وجوی وب و راستی‌آزمایی Perplexity برای «${cleanBrief}»:\n✓ اعتبار منابع اولیه و تاریخ انتشار بررسی شد\n✓ ۳ نکته قابل استناد از داده‌های میدانی استخراج شد\n✓ آماده انتقال به تیم تحلیل و طراحی`,
      };
    }
    if (kind === 'research.market') {
      return {
        title: tool.name,
        text: `گزارش Similarweb برای «${cleanBrief}»:\n• شکاف اصلی بازار: تجربه سریع، ساده و یکپارچه\n• فرصت کلیدی: خودکارسازی جریان‌های تکراری تیم`,
      };
    }
    if (kind === 'analysis.stats') {
      const values = nums.length >= 2 ? nums : [82, 96, 114];
      const sum = values.reduce((a, b) => a + b, 0);
      const avg = sum / values.length;
      return {
        title: tool.name,
        text: `نتیجه کوئری BigQuery / SQL برای «${cleanBrief}»:\nتعداد رکورد: ${faNum(values.length)} · مجموع: ${faNum(sum)} · میانگین: ${faNum(avg)}`,
      };
    }
    if (kind === 'analysis.change') {
      const a = nums.length >= 2 && nums[0] !== 0 ? nums[0] : 80;
      const b = nums.length >= 2 && nums[0] !== 0 ? nums[1] : 120;
      const pct = ((b - a) / Math.abs(a)) * 100;
      return {
        title: tool.name,
        text: `گزارش قیف Mixpanel (${faNum(a)} ← ${faNum(b)}):\nرشد خالص ${faNum(pct)}٪ با روند صعودی پایدار در نرخ تبدیل`,
      };
    }
    if (kind === 'analysis.pattern') {
      return {
        title: tool.name,
        text: `تحلیل جدول Google Sheets برای «${cleanBrief}»:\n• بیشترین درگیری کاربران در گام اول ثبت شده است\n• بهینه‌سازی مرحله راهنما می‌تواند تبدیل را ۲۴٪ افزایش دهد`,
      };
    }
    if (kind === 'design.palette') {
      const hue = Array.from(cleanBrief).reduce((h, c) => (h * 31 + c.codePointAt(0)) % 360, 175);
      const swatches = [
        { label: 'رنگ اصلی', color: `hsl(${hue} 72% 42%)` },
        { label: 'رنگ مکمل', color: `hsl(${(hue + 150) % 360} 76% 54%)` },
        { label: 'سطح زمینه', color: `hsl(${(hue + 20) % 360} 38% 96%)` },
      ];
      return {
        title: tool.name,
        text: `توکن‌های پالت رنگ Figma برای «${cleanBrief}»:\n` + swatches.map((s) => `${s.label}: ${s.color}`).join('\n'),
        swatches,
      };
    }
    if (kind === 'design.brief') {
      return {
        title: tool.name,
        text: `سند محصول Notion (PRD) برای «${cleanBrief}»:\n• حس و لحن: مدرن، شفاف و حرفه‌ای\n• مخاطب هدف: تیم‌های محصول و کارشناسان فنی\n• خروجی کلیدی: صفحه اصلی، کامپوننت‌های تعاملی و راهنمای سیستم طراحی`,
      };
    }
    if (kind === 'design.layout') {
      return {
        title: tool.name,
        text: `وایرفریم Miro برای «${cleanBrief}»:\n• نوار ناوبری مینیمال با مسیر واضح\n• بوم اصلی متمرکز با سلسله‌مراتب استاندارد\n• پنل جزئیات کشویی برای ابزارها و گزارش‌ها`,
      };
    }
    if (kind === 'planning.week') {
      return {
        title: tool.name,
        text: `اسپرینت Linear برای «${cleanBrief}»:\nشنبه: تعریف Scope و ورودی‌ها\nیکشنبه: طراحی معماری و منابع\nدوشنبه: پیاده‌سازی نسخه اول\nسه‌شنبه: بررسی کد و QA\nچهارشنبه: تحویل نهایی`,
      };
    }
    if (kind === 'planning.list') {
      return {
        title: tool.name,
        text: `تیکت‌های Jira برای «${cleanBrief}»:\n□ تأیید نیازمندی‌های اصلی در PRD\n□ اتصال ابزارهای کلیدی و APIها\n□ بررسی کیفیت و تست نهایی پیش از انتشار`,
      };
    }
    if (kind === 'planning.milestone') {
      return {
        title: tool.name,
        text: `نقشه راه Productboard برای «${cleanBrief}»:\n• فاز ۱ (روز دوم): تأیید معماری و طرح Figma\n• فاز ۲ (روز چهارم): تست یکپارچه و رفع باگ\n• فاز ۳ (روز پنجم): انتشار رسمی`,
      };
    }
    if (kind === 'writing.outline' || kind === 'writing.draft') {
      return {
        title: tool.name,
        text: `ساختار محتوا در Notion Docs برای «${cleanBrief}»:\n۱. شروع با مسئله واقعی کاربر\n۲. معرفی راهکار و تمایز کلیدی محصول\n۳. نمایش نتایج عددی و شاخص‌های واقعی\n۴. دعوت به اقدام شفاف و سریع`,
      };
    }
    if (kind === 'writing.count' || kind === 'writing.summary') {
      const sample = (upstreamSummary || cleanBrief).trim();
      const words = sample.match(/[\p{L}\p{N}]+(?:‌[\p{L}\p{N}]+)*/gu)?.length || 1;
      return {
        title: tool.name,
        text: `گزارش Ahrefs SEO: ${faNum(words)} واژه بررسی شد · چگالی کلمات کلیدی و خوانایی متن تأیید شد.`,
      };
    }
    if (kind === 'writing.publish' || kind === 'writing.checklist') {
      return {
        title: tool.name,
        text: `بسته نهایی «${cleanBrief}» آماده شد و خلاصه خروجی‌ها برای ارسال به کانال Slack تیم مرتب گردید.`,
      };
    }
    if (kind === 'qa.audit' || kind === 'qa.checklist') {
      return {
        title: tool.name,
        text: `ممیزی کیفیت GitHub / Sentry برای «${cleanBrief}»:\n✓ هماهنگی کد، متن و داده‌ها تأیید شد\n✓ هیچ خطای بحرانی یا ریسک انتشار مشاهده نشد`,
      };
    }
    if (kind === 'growth.copy' || kind === 'growth.channels') {
      return {
        title: tool.name,
        text: `کمپین HubSpot / Google Ads برای «${cleanBrief}»:\n• تیتر پیشنهادی: «${cleanBrief} — دقیق‌تر، سریع‌تر، یکپارچه»\n• کانال‌های پیشنهادی: صفحه فرود، خبرنامه و تبلیغات جست‌وجو`,
      };
    }
    return {
      title: tool.name,
      text: `خروجی «${tool.name}» برای «${cleanBrief}»:\nپردازش با موفقیت تکمیل شد و نتیجه آماده تحویل به مرحله بعدی ورک‌فلو است.`,
    };
  }

  function loadState(storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    try {
      const raw = store && store.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.workflows)) {
          const activeId = parsed.workflows.some((w) => w.id === parsed.activeWorkflowId)
            ? parsed.activeWorkflowId
            : parsed.workflows[0]?.id || null;
          return { workflows: parsed.workflows, activeWorkflowId: activeId };
        }
      }
    } catch {
      // Fall back to empty state on fresh launch.
    }
    return createEmptyState();
  }

  function saveState(state, storage) {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    try {
      if (store) store.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  return {
    STORAGE_KEY,
    CAMPUS_SLOTS,
    THEME_PALETTES,
    BOT_ACCESSORIES,
    ROOM_TEMPLATES,
    createEmptyState,
    createDefaultWorkflows,
    createWorkflow,
    deleteWorkflow,
    validateWorkflowGraph,
    wouldCreateCycle,
    addEdge,
    removeEdge,
    addRoomToWorkflow,
    removeRoomFromWorkflow,
    addToolBotToRoom,
    removeToolBotFromRoom,
    toggleToolBotEnabled,
    executeTool,
    loadState,
    saveState,
    faNum,
  };
});

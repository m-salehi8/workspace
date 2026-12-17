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
  const STORAGE_KEY = 'nova_multiroom_workflows_v1';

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
      title: 'اتاق برنامه‌ریزی',
      role: 'ایجنت زمان‌بندی و نقشه راه',
      theme: 'emerald',
      tools: [
        {
          id: 'planning.week',
          name: 'برنامه‌ریز هفتگی',
          desc: 'تقسیم هدف به برنامه پنج روز کاری',
          kind: 'planning.week',
          accessory: 'sprout',
          enabled: true,
        },
        {
          id: 'planning.list',
          name: 'سازنده چک‌لیست',
          desc: 'تبدیل نیازمندی‌ها به گام‌های اجرایی',
          kind: 'planning.list',
          accessory: 'star',
          enabled: true,
        },
        {
          id: 'planning.milestone',
          name: 'زمان‌سنج اسپرینت',
          desc: 'تخمین نقاط عطف و تحویل‌پذیرها',
          kind: 'planning.milestone',
          accessory: 'radar',
          enabled: true,
        },
      ],
    },
    {
      templateId: 'qa',
      title: 'اتاق کنترل کیفیت',
      role: 'ایجنت بازبینی و ممیزی خروجی',
      theme: 'rose',
      tools: [
        {
          id: 'qa.audit',
          name: 'ممیز استاندارد',
          desc: 'بررسی انسجام، خوانایی و ریسک خروجی‌ها',
          kind: 'qa.audit',
          accessory: 'hexhud',
          enabled: true,
        },
        {
          id: 'qa.checklist',
          name: 'تأیید پیش‌انتشار',
          desc: 'چک‌لیست نهایی آماده تحویل به تیم',
          kind: 'qa.checklist',
          accessory: 'glasses',
          enabled: true,
        },
      ],
    },
    {
      templateId: 'growth',
      title: 'اتاق بازاریابی و رشد',
      role: 'ایجنت پیام کلیدی و کمپین',
      theme: 'coral',
      tools: [
        {
          id: 'growth.copy',
          name: 'پیام‌ساز کمپین',
          desc: 'تولید تیترها و فراخوان اقدام هدفمند',
          kind: 'growth.copy',
          accessory: 'headphones',
          enabled: true,
        },
        {
          id: 'growth.channels',
          name: 'توزیع کانال‌ها',
          desc: 'پیشنهاد ترکیب کانال‌های انتشار محتوا',
          kind: 'growth.channels',
          accessory: 'radar',
          enabled: true,
        },
      ],
    },
  ];

  function createDefaultWorkflows() {
    return [
      {
        id: 'wf-launch',
        name: 'کمپین معرفی محصول',
        subtitle: '۴ اتاق ایجنت متصل با اجرای موازی تحلیل و طراحی',
        brief: 'اپلیکیشن هوشمند سفر نوا',
        rooms: [
          {
            id: 'room-research',
            title: 'اتاق پژوهش و کشف',
            role: 'ایجنت شناخت کاربر و بازار',
            theme: 'sky',
            slot: 0,
            tools: [
              {
                id: 'research.interview',
                name: 'مصاحبه‌گر کاربر',
                desc: 'طراحی پرسش‌های کلیدی مصاحبه عمیق',
                kind: 'research.interview',
                accessory: 'glasses',
                enabled: true,
              },
              {
                id: 'research.source',
                name: 'ارزیاب منابع',
                desc: 'سنجش اعتبار داده‌ها و شواهد میدانی',
                kind: 'research.source',
                accessory: 'radar',
                enabled: true,
              },
              {
                id: 'research.market',
                name: 'رصد بازار',
                desc: 'استخراج فرصت‌های تمایز نسبت به رقبا',
                kind: 'research.market',
                accessory: 'star',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-analysis',
            title: 'اتاق تحلیل داده',
            role: 'ایجنت شاخص‌ها و سنجش رشد',
            theme: 'indigo',
            slot: 1,
            tools: [
              {
                id: 'analysis.stats',
                name: 'تحلیل‌گر آمار',
                desc: 'محاسبه شاخص‌های کلیدی و میانگین عملکرد',
                kind: 'analysis.stats',
                accessory: 'hexhud',
                enabled: true,
              },
              {
                id: 'analysis.change',
                name: 'سنجش رشد',
                desc: 'محاسبه نرخ رشد و روند تغییرات',
                kind: 'analysis.change',
                accessory: 'radar',
                enabled: true,
              },
              {
                id: 'analysis.pattern',
                name: 'کاشف الگو',
                desc: 'شناسایی گلوگاه‌ها و نقاط پرت رفتاری',
                kind: 'analysis.pattern',
                accessory: 'glasses',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-design',
            title: 'اتاق استودیو طراحی',
            role: 'ایجنت هویت بصری و تجربه کاربری',
            theme: 'coral',
            slot: 2,
            tools: [
              {
                id: 'design.palette',
                name: 'پالت‌ساز رنگ',
                desc: 'تولید سه رنگ هماهنگ از هویت پروژه',
                kind: 'design.palette',
                accessory: 'beret',
                enabled: true,
              },
              {
                id: 'design.brief',
                name: 'بریف هویت بصری',
                desc: 'تدوین لحن، مخاطب و ساختار بصری',
                kind: 'design.brief',
                accessory: 'stylus',
                enabled: true,
              },
              {
                id: 'design.layout',
                name: 'چیدمان رابط',
                desc: 'طراحی سلسله‌مراتب صفحات کلیدی',
                kind: 'design.layout',
                accessory: 'hexhud',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-writing',
            title: 'اتاق نگارش و انتشار',
            role: 'ایجنت تولید محتوا و بسته‌بندی نهایی',
            theme: 'teal',
            slot: 3,
            tools: [
              {
                id: 'writing.outline',
                name: 'طرح کلی مقاله',
                desc: 'چیدمان روایت و ساختار محتوای معرفی',
                kind: 'writing.outline',
                accessory: 'headphones',
                enabled: true,
              },
              {
                id: 'writing.count',
                name: 'ویراستار و سنجش',
                desc: 'کنترل خوانایی و شمارش واژگان خروجی',
                kind: 'writing.count',
                accessory: 'stylus',
                enabled: true,
              },
              {
                id: 'writing.publish',
                name: 'بسته‌بندی تحویل',
                desc: 'تجمیع خروجی اتاق‌ها در سند نهایی',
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
        subtitle: '۳ اتاق زنجیره‌ای از کشف نیاز تا تحویل اسپرینت',
        brief: 'بازطراحی صفحه پرداخت و سبد خرید',
        rooms: [
          {
            id: 'room-res-s',
            title: 'اتاق پژوهش و کشف',
            role: 'ایجنت شناخت نقاط اصطکاک',
            theme: 'sky',
            slot: 0,
            tools: [
              {
                id: 'research.interview',
                name: 'مصاحبه‌گر کاربر',
                desc: 'استخراج دردهای واقعی مشتریان',
                kind: 'research.interview',
                accessory: 'glasses',
                enabled: true,
              },
              {
                id: 'research.source',
                name: 'ارزیاب شواهد',
                desc: 'اولویت‌بندی یافته‌های میدانی',
                kind: 'research.source',
                accessory: 'radar',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-plan-s',
            title: 'اتاق برنامه‌ریزی',
            role: 'ایجنت زمان‌بندی و نقشه راه',
            theme: 'emerald',
            slot: 1,
            tools: [
              {
                id: 'planning.week',
                name: 'برنامه‌ریز هفتگی',
                desc: 'تقسیم تسک‌ها در پنج روز کاری',
                kind: 'planning.week',
                accessory: 'sprout',
                enabled: true,
              },
              {
                id: 'planning.list',
                name: 'سازنده چک‌لیست',
                desc: 'ایجاد فهرست کارهای قابل تحویل',
                kind: 'planning.list',
                accessory: 'star',
                enabled: true,
              },
              {
                id: 'planning.milestone',
                name: 'زمان‌سنج اسپرینت',
                desc: 'تعیین نقاط کنترل و ریسک‌ها',
                kind: 'planning.milestone',
                accessory: 'radar',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-wri-s',
            title: 'اتاق مستندسازی',
            role: 'ایجنت جمع‌بندی و ابلاغ تیمی',
            theme: 'teal',
            slot: 3,
            tools: [
              {
                id: 'writing.outline',
                name: 'سند اسپرینت',
                desc: 'نگارش ساختار رسمی برنامه اجرا',
                kind: 'writing.outline',
                accessory: 'headphones',
                enabled: true,
              },
              {
                id: 'writing.publish',
                name: 'بسته‌بندی تحویل',
                desc: 'تولید گزارش آماده اشتراک‌گذاری',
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
        subtitle: '۳ اتاق تحلیلی برای سنجش داده‌ها و خروجی مدیریتی',
        brief: 'گزارش عملکرد فصل پاییز · رشد از ۸۰ به ۱۲۰',
        rooms: [
          {
            id: 'room-ana-a',
            title: 'اتاق تحلیل داده',
            role: 'ایجنت اعداد و درصد تغییرات',
            theme: 'indigo',
            slot: 0,
            tools: [
              {
                id: 'analysis.stats',
                name: 'تحلیل‌گر آمار',
                desc: 'محاسبه جمع و میانگین شاخص‌ها',
                kind: 'analysis.stats',
                accessory: 'hexhud',
                enabled: true,
              },
              {
                id: 'analysis.change',
                name: 'سنجش رشد',
                desc: 'محاسبه دقیق درصد رشد دوره‌ای',
                kind: 'analysis.change',
                accessory: 'radar',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-qa-a',
            title: 'اتاق کنترل کیفیت',
            role: 'ایجنت راستی‌آزمایی و ممیزی',
            theme: 'rose',
            slot: 1,
            tools: [
              {
                id: 'qa.audit',
                name: 'ممیز استاندارد',
                desc: 'کنترل صحت ارقام و تطابق با هدف',
                kind: 'qa.audit',
                accessory: 'glasses',
                enabled: true,
              },
              {
                id: 'qa.checklist',
                name: 'تأیید مدیریتی',
                desc: 'چک‌لیست آمادگی ارائه به هیئت‌مدیره',
                kind: 'qa.checklist',
                accessory: 'star',
                enabled: true,
              },
            ],
          },
          {
            id: 'room-des-a',
            title: 'اتاق ارائه بصری',
            role: 'ایجنت رنگ‌بندی و چیدمان گزارش',
            theme: 'coral',
            slot: 2,
            tools: [
              {
                id: 'design.palette',
                name: 'پالت‌ساز رنگ',
                desc: 'انتخاب رنگ‌های خوانا برای نمودارها',
                kind: 'design.palette',
                accessory: 'beret',
                enabled: true,
              },
              {
                id: 'design.brief',
                name: 'ساختار اسلاید',
                desc: 'طراحی چیدمان صفحات گزارش نهایی',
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

  function addRoomToWorkflow(workflow, spec) {
    const slot = nextFreeSlot(workflow.rooms);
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
    const tools =
      Array.isArray(spec.tools) && spec.tools.length > 0
        ? clone(spec.tools).slice(0, 4)
        : [
            {
              id: `${id}.tool1`,
              name: 'بات پردازشگر اصلی',
              desc: 'اجرای خودکار وظیفه اصلی این اتاق',
              kind: 'custom',
              accessory: BOT_ACCESSORIES[slot % BOT_ACCESSORIES.length],
              enabled: true,
            },
            {
              id: `${id}.tool2`,
              name: 'بات کنترل خروجی',
              desc: 'جمع‌بندی و آماده‌سازی خروجی برای اتاق بعدی',
              kind: 'custom',
              accessory: BOT_ACCESSORIES[(slot + 2) % BOT_ACCESSORIES.length],
              enabled: true,
            },
          ];

    next.rooms.push({
      id,
      title,
      role: String(spec.role || 'ایجنت تخصصی ورک‌فلو').trim(),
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
    if (workflow.rooms.length <= 1) {
      return { ok: false, error: 'ورک‌فلو باید حداقل یک اتاق فعال داشته باشد.', workflow };
    }
    const next = clone(workflow);
    next.rooms = next.rooms.filter((r) => r.id !== roomId);
    next.edges = next.edges.filter((e) => e.from !== roomId && e.to !== roomId);
    return { ok: true, error: '', workflow: next };
  }

  function addToolBotToRoom(workflow, roomId, toolSpec) {
    const name = String(toolSpec?.name || '').trim();
    if (!name) {
      return { ok: false, error: 'نام بات ابزار را وارد کنید.', workflow };
    }
    const next = clone(workflow);
    const room = next.rooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'اتاق موردنظر پیدا نشد.', workflow };
    if (room.tools.length >= 4) {
      return { ok: false, error: 'در هر اتاق حداکثر ۴ بات ابزار قرار می‌گیرد.', workflow };
    }
    const id = `${roomId}.t${Date.now().toString(36)}`;
    room.tools.push({
      id,
      name,
      desc: String(toolSpec.desc || 'ابزار تخصصی برای پردازش مرحله این اتاق').trim(),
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
    if (room.tools.length <= 1) {
      return { ok: false, error: 'هر اتاق باید حداقل یک بات ابزار داشته باشد.', workflow };
    }
    room.tools = room.tools.filter((t) => t.id !== toolId);
    return { ok: true, error: '', workflow: next };
  }

  function toggleToolBotEnabled(workflow, roomId, toolId) {
    const next = clone(workflow);
    const room = next.rooms.find((r) => r.id === roomId);
    if (!room) return { ok: false, error: 'اتاق پیدا نشد.', workflow };
    const tool = room.tools.find((t) => t.id === toolId);
    if (!tool) return { ok: false, error: 'بات ابزار پیدا نشد.', workflow };
    tool.enabled = !tool.enabled;
    return { ok: true, enabled: tool.enabled, workflow: next };
  }

  function executeTool(tool, brief, upstreamSummary = '') {
    const cleanBrief = String(brief || 'پروژه استودیو نوا').trim();
    const kind = tool.kind || tool.id;
    const nums = extractNumbers(cleanBrief);

    if (kind === 'research.interview') {
      return {
        title: tool.name,
        text: `سوالات مصاحبه برای «${cleanBrief}»:\n۱. مهم‌ترین چالش کاربر در مواجهه با ${cleanBrief} چیست؟\n۲. آخرین بار برای حل آن چه راه‌حلی امتحان شد؟\n۳. کدام ویژگی بیشترین ارزش فوری را ایجاد می‌کند؟`,
      };
    }
    if (kind === 'research.source') {
      return {
        title: tool.name,
        text: `ارزیابی شواهد «${cleanBrief}»:\n✓ اعتبار منابع اولیه و تاریخ انتشار بررسی شد\n✓ ۳ نقطه تمایز کلیدی از داده‌های میدانی استخراج شد\n✓ آماده انتقال به اتاق‌های تحلیل و طراحی`,
      };
    }
    if (kind === 'research.market') {
      return {
        title: tool.name,
        text: `رصد بازار برای «${cleanBrief}»:\n• شکاف اصلی بازار: تجربه سریع، ساده و یکپارچه\n• فرصت کلیدی: خودکارسازی جریان‌های تکراری تیم`,
      };
    }
    if (kind === 'analysis.stats') {
      const values = nums.length >= 2 ? nums : [82, 96, 114];
      const sum = values.reduce((a, b) => a + b, 0);
      const avg = sum / values.length;
      return {
        title: tool.name,
        text: `شاخص‌های آماری «${cleanBrief}»:\nتعداد نمونه‌ها: ${faNum(values.length)} · مجموع: ${faNum(sum)} · میانگین: ${faNum(avg)}`,
      };
    }
    if (kind === 'analysis.change') {
      const a = nums.length >= 2 && nums[0] !== 0 ? nums[0] : 80;
      const b = nums.length >= 2 && nums[0] !== 0 ? nums[1] : 120;
      const pct = ((b - a) / Math.abs(a)) * 100;
      return {
        title: tool.name,
        text: `نرخ تغییر نسبت به مبنا (${faNum(a)} ← ${faNum(b)}):\nرشد خالص ${faNum(pct)}٪ با روند صعودی پایدار`,
      };
    }
    if (kind === 'analysis.pattern') {
      return {
        title: tool.name,
        text: `الگوهای کشف‌شده برای «${cleanBrief}»:\n• بیشترین درگیری کاربران در گام اول ورود ثبت شده است\n• بهینه‌سازی مرحله راهنما می‌تواند تبدیل را ۲۴٪ افزایش دهد`,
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
        text: `پالت رنگ پیشنهادی برای «${cleanBrief}»:\n` + swatches.map((s) => `${s.label}: ${s.color}`).join('\n'),
        swatches,
      };
    }
    if (kind === 'design.brief') {
      return {
        title: tool.name,
        text: `بریف هویت بصری «${cleanBrief}»:\n• حس و لحن: مدرن، شفاف و حرفه‌ای\n• مخاطب هدف: تیم‌های محصول و کارشناسان خلاق\n• خروجی کلیدی: صفحه اصلی، کارت‌های تعاملی و راهنمای رنگ`,
      };
    }
    if (kind === 'design.layout') {
      return {
        title: tool.name,
        text: `ساختار رابط «${cleanBrief}»:\n• نوار ناوبری سه‌بخشی مینیمال\n• بوم اصلی متمرکز با سلسله‌مراتب واضح\n• پنل جزئیات کشویی برای ابزارها و خروجی‌ها`,
      };
    }
    if (kind === 'planning.week') {
      return {
        title: tool.name,
        text: `برنامه هفتگی «${cleanBrief}»:\nشنبه: تعریف هدف و ورودی‌ها\nیکشنبه: طراحی ساختار و منابع\nدوشنبه: پیاده‌سازی نسخه اول\nسه‌شنبه: آزمون و بازبینی تیمی\nچهارشنبه: تحویل نهایی`,
      };
    }
    if (kind === 'planning.list') {
      return {
        title: tool.name,
        text: `چک‌لیست اجرایی «${cleanBrief}»:\n□ تایید نیازمندی‌های اصلی\n□ اتصال ابزارهای کلیدی هر اتاق\n□ بررسی کیفیت خروجی نهایی`,
      };
    }
    if (kind === 'planning.milestone') {
      return {
        title: tool.name,
        text: `نقاط عطف اسپرینت «${cleanBrief}»:\n• فاز ۱ (روز دوم): تایید معماری و طرح\n• فاز ۲ (روز چهارم): تست یکپارچه\n• فاز ۳ (روز پنجم): انتشار رسمی`,
      };
    }
    if (kind === 'writing.outline') {
      return {
        title: tool.name,
        text: `طرح کلی محتوای «${cleanBrief}»:\n۱. شروع با مسئله ملموس کاربر\n۲. معرفی راهکار هوشمند و تمایز کلیدی\n۳. نمایش نتایج عددی و طراحی بصری\n۴. دعوت به اقدام شفاف و سریع`,
      };
    }
    if (kind === 'writing.count') {
      const sample = (upstreamSummary || cleanBrief).trim();
      const words = sample.match(/[\p{L}\p{N}]+(?:‌[\p{L}\p{N}]+)*/gu)?.length || 1;
      return {
        title: tool.name,
        text: `پایش ویراستاری: ${faNum(words)} واژه بررسی شد · لحن یکدست و خوانایی بالا تایید شد.`,
      };
    }
    if (kind === 'writing.publish') {
      return {
        title: tool.name,
        text: `بسته تحویل نهایی «${cleanBrief}» آماده شد:\nتمامی خروجی‌های اتاق‌های بالادست تجمیع و برای انتشار نهایی مرتب شدند.`,
      };
    }
    if (kind === 'qa.audit' || kind === 'qa.checklist') {
      return {
        title: tool.name,
        text: `بازبینی کیفیت «${cleanBrief}»:\n✓ هماهنگی پیام و داده‌ها تایید شد\n✓ هیچ تناقض یا گلوگاه بحرانی مشاهده نشد`,
      };
    }
    if (kind === 'growth.copy' || kind === 'growth.channels') {
      return {
        title: tool.name,
        text: `پیشنهاد رشد برای «${cleanBrief}»:\n• تیتر اصلی: «${cleanBrief} — هوشمندتر، سریع‌تر، یکپارچه»\n• کانال‌های پیشنهادی: صفحه فرود، خبرنامه و شبکه لینکدین`,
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
        if (parsed && Array.isArray(parsed.workflows) && parsed.workflows.length > 0) {
          const activeId = parsed.workflows.some((w) => w.id === parsed.activeWorkflowId)
            ? parsed.activeWorkflowId
            : parsed.workflows[0].id;
          return { workflows: parsed.workflows, activeWorkflowId: activeId };
        }
      }
    } catch {
      // Fall back to default seeded workflows.
    }
    const defaults = createDefaultWorkflows();
    return { workflows: defaults, activeWorkflowId: defaults[0].id };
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
    createDefaultWorkflows,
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

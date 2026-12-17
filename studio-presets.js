// Pure creative presets, lighting atmospheres, camera choreography, room prop signatures,
// contextual chat prompts, and real workspace metrics for Nova Studio.
// Shared between browser runtime (window.NovaStudioPresets) and Node unit tests.

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.NovaStudioPresets = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const STUDIO_ATMOSPHERES = {
    atelier: {
      id: 'atelier',
      clearColor: 0xe7eef6,
      hemiSky: 0xf7fbff,
      hemiGround: 0xc4b5a2,
      hemiIntensity: 1.32,
      keyColor: 0xffe2b8,
      keyIntensity: 1.52,
      keyPos: [8, 14, 10],
      fillColor: 0x9ecbff,
      fillIntensity: 0.52,
      fillPos: [-10, 8, -6],
      rimColor: 0xf6d7a2,
      rimIntensity: 0.26,
      rimPos: [0, 6, -12],
      floorBase: '#efe6d8',
      floorPlankRgb: [232, 214, 190],
      floorGrainColor: 'rgba(120, 90, 60, 0.16)',
      floorStroke: 'rgba(140, 110, 80, 0.18)',
      corridorBase: '#e4ebf2',
      corridorGrid: 'rgba(120, 140, 160, 0.2)',
      wallColor: 0xf4f1ea,
      wallEmissive: 0xe7e2d8,
      wallEmissiveIntensity: 0.08,
      trimColor: 0x8d97a6,
      glassColor: 0x7eb6d6,
      glassOpacity: 0.22,
      pendantGlow: 0xfff1d2,
      moteColor: 0xd4a574,
      swatch: '#f4f1ea',
      fogDensity: 0.006,
    },
    nocturne: {
      id: 'nocturne',
      clearColor: 0x0c1018,
      hemiSky: 0xdbe6f5,
      hemiGround: 0x3b2a22,
      hemiIntensity: 1.46,
      keyColor: 0xffebd0,
      keyIntensity: 1.68,
      keyPos: [10, 18, 12],
      fillColor: 0x67b8f7,
      fillIntensity: 0.86,
      fillPos: [-12, 11, -12],
      rimColor: 0xf5c07a,
      rimIntensity: 0.54,
      rimPos: [0, 9, -15],
      floorBase: '#211813',
      floorPlankRgb: [46, 34, 26],
      floorGrainColor: 'rgba(18, 11, 7, 0.28)',
      floorStroke: 'rgba(14, 9, 6, 0.36)',
      corridorBase: '#1d222e',
      corridorGrid: 'rgba(227, 180, 94, 0.14)',
      wallColor: 0x222736,
      wallEmissive: 0x14131d,
      wallEmissiveIntensity: 0.24,
      trimColor: 0x3a322d,
      glassColor: 0x7dd3fc,
      glassOpacity: 0.14,
      pendantGlow: 0xffe4a8,
      moteColor: 0xf5d08a,
      swatch: '#2a201b',
      fogDensity: 0.011,
    },
    daylight: {
      id: 'daylight',
      clearColor: 0xdce7f2,
      hemiSky: 0xfefce8,
      hemiGround: 0xc8b8a4,
      hemiIntensity: 1.56,
      keyColor: 0xfff7e6,
      keyIntensity: 1.72,
      keyPos: [12, 21, 10],
      fillColor: 0x93c5fd,
      fillIntensity: 0.82,
      fillPos: [-12, 13, -10],
      rimColor: 0xfde68a,
      rimIntensity: 0.42,
      rimPos: [0, 10, -14],
      floorBase: '#d4bd9e',
      floorPlankRgb: [204, 179, 146],
      floorGrainColor: 'rgba(122, 88, 56, 0.18)',
      floorStroke: 'rgba(110, 82, 54, 0.2)',
      corridorBase: '#e9e4db',
      corridorGrid: 'rgba(161, 136, 98, 0.24)',
      wallColor: 0xf3efe6,
      wallEmissive: 0xe5dfd3,
      wallEmissiveIntensity: 0.12,
      trimColor: 0x94a3b8,
      glassColor: 0x0ea5e9,
      glassOpacity: 0.15,
      pendantGlow: 0xfff8dc,
      moteColor: 0xd97706,
      swatch: '#e2d4be',
      fogDensity: 0.011,
    },
    sunset: {
      id: 'sunset',
      clearColor: 0x1b121e,
      hemiSky: 0xfec89a,
      hemiGround: 0x3b2638,
      hemiIntensity: 1.42,
      keyColor: 0xffb878,
      keyIntensity: 1.76,
      keyPos: [16, 12, 12],
      fillColor: 0x818cf8,
      fillIntensity: 0.9,
      fillPos: [-14, 11, -12],
      rimColor: 0xfb923c,
      rimIntensity: 0.62,
      rimPos: [0, 8, -15],
      floorBase: '#27191c',
      floorPlankRgb: [54, 34, 36],
      floorGrainColor: 'rgba(24, 12, 14, 0.26)',
      floorStroke: 'rgba(251, 191, 36, 0.12)',
      corridorBase: '#2c1f2c',
      corridorGrid: 'rgba(251, 180, 102, 0.18)',
      wallColor: 0x312132,
      wallEmissive: 0x1f1323,
      wallEmissiveIntensity: 0.26,
      trimColor: 0x5b3f4f,
      glassColor: 0xfdba74,
      glassOpacity: 0.15,
      pendantGlow: 0xffd29d,
      moteColor: 0xfbbf24,
      swatch: '#9a3412',
      fogDensity: 0.011,
    },
  };

  const CAMERA_PRESETS = {
    aisle: {
      id: 'aisle',
      posDesktop: [6.2, 2.45, 10.6],
      posNarrow: [4.4, 3.05, 12.4],
      look: [0, 1.05, 0.2],
      fovDesktop: 48,
      fovNarrow: 56,
      minY: 1.55,
    },
    walk: {
      id: 'walk',
      posDesktop: [0, 1.72, 7.4],
      posNarrow: [0, 1.85, 8.8],
      look: [0, 1.15, -0.6],
      fovDesktop: 52,
      fovNarrow: 58,
      minY: 1.45,
    },
    plan: {
      id: 'plan',
      posDesktop: [0, 21.4, 0.6],
      posNarrow: [0, 24.8, 0.8],
      look: [0, 0, 0],
      fovDesktop: 38,
      fovNarrow: 48,
      minY: 6,
    },
  };

  const CAMERA_ALIASES = {
    overview: 'aisle',
    walkthrough: 'walk',
    topdown: 'plan',
    isometric: 'plan',
  };

  const ATMOSPHERE_ALIASES = {
    golden: 'sunset',
  };

  const ROOM_SIGNATURES = {
    sky: { propType: 'holo_chart', artStyle: 'grid' },
    indigo: { propType: 'neural_crystal', artStyle: 'orbit' },
    coral: { propType: 'studio_easel', artStyle: 'blocks' },
    teal: { propType: 'holo_chart', artStyle: 'waves' },
    emerald: { propType: 'server_rack', artStyle: 'bars' },
    rose: { propType: 'server_rack', artStyle: 'bars' },
  };

  const THEME_ORDER = ['sky', 'indigo', 'coral', 'teal', 'emerald', 'rose'];

  function getAtmospherePreset(id) {
    const key = STUDIO_ATMOSPHERES[id] ? id : ATMOSPHERE_ALIASES[id];
    return STUDIO_ATMOSPHERES[key] || STUDIO_ATMOSPHERES.atelier;
  }

  function getCameraPreset(id) {
    const key = CAMERA_PRESETS[id] ? id : CAMERA_ALIASES[id];
    return CAMERA_PRESETS[key] || CAMERA_PRESETS.aisle;
  }

  function getRoomSignature(theme) {
    return ROOM_SIGNATURES[theme] || ROOM_SIGNATURES.teal;
  }

  function getNextThemeKey(currentTheme) {
    const idx = THEME_ORDER.indexOf(currentTheme);
    if (idx < 0) return THEME_ORDER[0];
    return THEME_ORDER[(idx + 1) % THEME_ORDER.length];
  }

  function getQuickChatPrompts(room, lang = 'fa') {
    const theme = room?.theme || 'teal';
    const title = room?.title || (lang === 'en' ? 'this room' : 'این اتاق');
    const byTheme = {
      fa: {
        sky: [
          '۳ بینش کلیدی بازار و رقبا را خلاصه کن',
          'فهرست نیازهای فوری کاربران هدف را استخراج کن',
          'یک چک‌لیست مصاحبه کاربری کوتاه بنویس',
        ],
        indigo: [
          'شاخص‌های اصلی قیف تبدیل و نقاط افت را تحلیل کن',
          '۳ فرضیه قابل تست برای رشد هفته آینده پیشنهاد بده',
          'خلاصه مدیریتی داده‌ها را در ۴ خط آماده کن',
        ],
        coral: [
          'یک پالت رنگی مدرن و ۳ تیتر شاخص پیشنهاد بده',
          'ساختار صفحه فرود جدید را مرحله‌به‌مرحله بچین',
          'میکروکپی دکمه‌ها و پیام خوش‌آمدگویی را بازنویسی کن',
        ],
        teal: [
          'تقویم محتوای ۷ روزه برای معرفی محصول بنویس',
          '۳ زاویه پیام‌رسانی متفاوت برای کمپین طراحی کن',
          'متن اعلان انتشار برای تیم و مشتریان را آماده کن',
        ],
        emerald: [
          'نقشه راه ۲ هفته‌ای با اولویت‌بندی ریسک‌ها بساز',
          'کارهای اسپرینت بعدی را به وظایف شفاف بشکن',
          'معیارهای موفقیت این فاز را فهرست کن',
        ],
        rose: [
          'چک‌لیست کنترل کیفیت قبل از انتشار را آماده کن',
          'گلوگاه‌های احتمالی فنی و راهکار رفع آن‌ها را فهرست کن',
          'خلاصه وضعیت آماده انتشار برای تیم مهندسی بنویس',
        ],
      },
      en: {
        sky: [
          'Summarize top 3 market & competitor insights',
          'Extract the highest-priority user pain points',
          'Draft a focused 5-question discovery script',
        ],
        indigo: [
          'Break down key funnel drop-offs and KPI trends',
          'Propose 3 high-impact growth experiments for this sprint',
          'Write a 4-bullet executive metrics brief',
        ],
        coral: [
          'Propose a cohesive color palette and 3 hero headlines',
          'Outline the section architecture for our launch page',
          'Refine button microcopy and onboarding messaging',
        ],
        teal: [
          'Create a 7-day launch content cadence',
          'Draft 3 distinct campaign positioning angles',
          'Write a crisp release announcement for Slack & email',
        ],
        emerald: [
          'Draft a 2-week execution roadmap with top risks',
          'Break this goal into scoped sprint issues',
          'Define concrete success criteria for this phase',
        ],
        rose: [
          'Generate a pre-release QA and rollout checklist',
          'List likely performance bottlenecks and mitigations',
          'Prepare a release-readiness summary for engineering',
        ],
      },
    };
    const localePack = byTheme[lang === 'en' ? 'en' : 'fa'];
    return localePack[theme] || [
      lang === 'en' ? `Propose next action items for ${title}` : `اقدامات بعدی «${title}» را پیشنهاد بده`,
    ];
  }

  function computeWorkspaceMetrics({ workflows = [], activeWorkflow = null, runs = [], docs = [] }) {
    const activeRooms = activeWorkflow?.rooms || [];
    const totalTools = workflows.reduce(
      (sum, w) => sum + (w.rooms || []).reduce((rSum, r) => rSum + (r.tools || []).length, 0),
      0,
    );
    const enabledTools = workflows.reduce(
      (sum, w) =>
        sum + (w.rooms || []).reduce((rSum, r) => rSum + (r.tools || []).filter((t) => t.enabled).length, 0),
      0,
    );
    const pendingRuns = runs.filter((r) => r.status === 'pending_review').length;
    const approvedRuns = runs.filter((r) => r.status === 'approved').length;
    const totalRoomCapacity = Math.max(activeRooms.length * 4, 1);
    const activeRoomTools = activeRooms.reduce((s, r) => s + (r.tools || []).length, 0);

    return {
      workflowCount: workflows.length,
      activeRoomCount: activeRooms.length,
      totalTools,
      enabledTools,
      enabledRatioPct: totalTools ? Math.round((enabledTools / totalTools) * 100) : 0,
      capacityRatioPct: activeRooms.length ? Math.round((activeRoomTools / totalRoomCapacity) * 100) : 0,
      pendingRuns,
      approvedRuns,
      totalRuns: runs.length,
      approvalRatioPct: runs.length ? Math.round((approvedRuns / runs.length) * 100) : 0,
      docCount: docs.length,
    };
  }

  return {
    STUDIO_ATMOSPHERES,
    CAMERA_PRESETS,
    ROOM_SIGNATURES,
    THEME_ORDER,
    getAtmospherePreset,
    getCameraPreset,
    getRoomSignature,
    getNextThemeKey,
    getQuickChatPrompts,
    computeWorkspaceMetrics,
  };
});

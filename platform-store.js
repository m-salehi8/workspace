// Pure final-product platform state & realistic Persian mock data store.
// Shared between browser runtime (window.NovaPlatformStore) and Node unit tests.

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.NovaPlatformStore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const PLATFORM_STORAGE_KEY = 'nova_platform_final_v2';

  const WORKSPACES = [
    {
      id: 'ws-product',
      name: 'تیم محصول نوا',
      plan: 'طرح حرفه‌ای سازمانی',
      membersCount: 14,
      ownerName: 'مهدی رضایی',
      ownerRole: 'مدیر محصول',
      ownerInitials: 'مر',
    },
    {
      id: 'ws-agency',
      name: 'استودیو خلاقیت سپهر',
      plan: 'طرح آژانس',
      membersCount: 8,
      ownerName: 'سارا کاظمی',
      ownerRole: 'مدیر خلاقیت',
      ownerInitials: 'سک',
    },
  ];

  const TOOL_CATALOG = [
    {
      id: 'research.interview',
      name: 'تحلیلگر Dovetail',
      category: 'پژوهش',
      desc: 'طراحی راهنمای مصاحبه عمیق و استخراج بینش از مصاحبه‌های کاربری در Dovetail',
      kind: 'research.interview',
      accessory: 'glasses',
    },
    {
      id: 'research.source',
      name: 'جست‌وجوی Perplexity',
      category: 'پژوهش',
      desc: 'جست‌وجوی زنده منابع وب، اعتبارسنجی شواهد و تفکیک فرض از داده مستند',
      kind: 'research.source',
      accessory: 'radar',
    },
    {
      id: 'research.market',
      name: 'رصد رقبا Similarweb',
      category: 'پژوهش',
      desc: 'مقایسه ترافیک رقبا، کشف شکاف‌های بازار و پیشنهاد ارزش متمایز محصول',
      kind: 'research.market',
      accessory: 'star',
    },
    {
      id: 'analysis.stats',
      name: 'کوئری SQL / BigQuery',
      category: 'تحلیل',
      desc: 'اجرای کوئری روی جداول داده، محاسبه KPIهای محصول و استخراج خلاصه مدیریتی',
      kind: 'analysis.stats',
      accessory: 'hexhud',
    },
    {
      id: 'analysis.change',
      name: 'تحلیل قیف Mixpanel',
      category: 'تحلیل',
      desc: 'سنجش نرخ تبدیل، نرخ رشد دوره‌ای و تحلیل ماندگاری کاربران در Mixpanel',
      kind: 'analysis.change',
      accessory: 'radar',
    },
    {
      id: 'analysis.pattern',
      name: 'تحلیلگر Google Sheets',
      category: 'تحلیل',
      desc: 'شناسایی گلوگاه‌های تجربه کاربری، ریزش کاربران و الگوهای عددی در شیت‌ها',
      kind: 'analysis.pattern',
      accessory: 'glasses',
    },
    {
      id: 'design.palette',
      name: 'توکن رنگ Figma',
      category: 'طراحی',
      desc: 'تولید سیستم رنگی با کنتراست استاندارد WCAG و خروجی آماده برای Figma',
      kind: 'design.palette',
      accessory: 'beret',
    },
    {
      id: 'design.brief',
      name: 'سندساز محصول Notion',
      category: 'طراحی',
      desc: 'تدوین PRD، لحن برند، مشخصات فنی و ساختار طراحی صفحه در Notion',
      kind: 'design.brief',
      accessory: 'stylus',
    },
    {
      id: 'design.layout',
      name: 'وایرفریم‌ساز Miro',
      category: 'طراحی',
      desc: 'پیشنهاد معماری اطلاعات، جریان کاربری و سلسله‌مراتب صفحات کلیدی',
      kind: 'design.layout',
      accessory: 'hexhud',
    },
    {
      id: 'writing.draft',
      name: 'کمپین‌ساز HubSpot',
      category: 'نگارش',
      desc: 'نگارش متن صفحه فرود، تیترهای ارزش‌آفرین و سناریوی ایمیل کمپین در HubSpot',
      kind: 'writing.draft',
      accessory: 'headphones',
    },
    {
      id: 'writing.summary',
      name: 'سئو و ویرایش Ahrefs',
      category: 'نگارش',
      desc: 'تحقیق کلمات کلیدی، بهینه‌سازی خوانایی و خلاصه‌سازی گزارش‌های سئو',
      kind: 'writing.summary',
      accessory: 'stylus',
    },
    {
      id: 'writing.checklist',
      name: 'ارسال خروجی به Slack',
      category: 'نگارش',
      desc: 'تجمیع گزارش تیم‌ها، آماده‌سازی چک‌لیست نهایی و انتشار خودکار در Slack',
      kind: 'writing.checklist',
      accessory: 'star',
    },
    {
      id: 'planning.week',
      name: 'مدیر اسپرینت Linear',
      category: 'برنامه‌ریزی',
      desc: 'تقسیم هدف پروژه به تسک‌های اسپرینت و تخصیص دقیق در Linear',
      kind: 'planning.week',
      accessory: 'sprout',
    },
    {
      id: 'planning.list',
      name: 'تیکت‌ساز Jira',
      category: 'برنامه‌ریزی',
      desc: 'تبدیل نیازمندی‌های محصول به تیکت‌های اجرایی و اولویت‌بندی اسپرینت در Jira',
      kind: 'planning.list',
      accessory: 'star',
    },
    {
      id: 'qa.audit',
      name: 'بازبین کد GitHub PR',
      category: 'کنترل کیفیت',
      desc: 'بازبینی استاندارد کد، کشف خطاهای منطقی و ارزیابی ریسک پیش از Merge',
      kind: 'qa.audit',
      accessory: 'hexhud',
    },
    {
      id: 'qa.checklist',
      name: 'پایش خطای Sentry QA',
      category: 'کنترل کیفیت',
      desc: 'ارزیابی پایداری، رصد خطاهای محیط تولید و صدور گزارش تأیید پیش‌انتشار',
      kind: 'qa.checklist',
      accessory: 'glasses',
    },
  ];

  function createDefaultKnowledgeDocs() {
    return [
      {
        id: 'doc-vision',
        title: 'سند چشم‌انداز محصول نوا.md',
        type: 'سند راهبردی',
        size: '۱۸ کیلوبایت',
        updatedAt: 'امروز، ۱۰:۴۵',
        author: 'مهدی رضایی',
        rooms: ['room-research', 'room-design', 'room-writing'],
        summary: 'اهداف سه‌ماهه چهارم، پرسونای هدف (تیم‌های محصول ۲۰ تا ۱۵۰ نفره) و معیارهای موفقیت انتشار.',
        content:
          'چشم‌انداز محصول نوا در سه‌ماهه چهارم:\n۱. کاهش زمان آماده‌سازی کمپین‌های معرفی محصول از ۵ روز به کمتر از ۲ ساعت از طریق اتاق‌های کار چندایجنتی.\n۲. تمرکز بر بازار تیم‌های محصول، رشد و طراحی در شرکت‌های فناوری فارسی‌زبان.\n۳. حفظ کنترل انسانی (تأیید پیش‌انتشار) در تمام مراحل حساس قبل از ارسال نهایی به مشتری.',
      },
      {
        id: 'doc-interviews',
        title: 'نتایج مصاحبه ۳۲ کاربر پایلوت.csv',
        type: 'داده پژوهش',
        size: '۶۴ کیلوبایت',
        updatedAt: 'دیروز، ۱۶:۲۰',
        author: 'نگار احمدی',
        rooms: ['room-research', 'room-analysis'],
        summary: 'جمع‌بندی مصاحبه‌های عمیق با مدیران محصول؛ ۷۸٪ کاربران خواستار اتصال مستقیم خروجی پژوهش به طراحی بودند.',
        content:
          'یافته‌های کلیدی مصاحبه با ۳۲ کاربر پایلوت:\n• ۷۸٪ کاربران هنگام انتقال داده‌های پژوهش به تیم طراحی دچار افت اطلاعات می‌شوند.\n• ۶۴٪ کاربران ترجیح می‌دهند قبل از نهایی‌شدن متن کمپین، خروجی را ویرایش و تأیید کنند.\n• ۵۲٪ کاربران به دنبال آرشیو قابل جست‌وجو از تمام اجراهای قبلی تیم هستند.',
      },
      {
        id: 'doc-brand',
        title: 'راهنمای هویت بصری و لحن برند.pdf',
        type: 'راهنمای برند',
        size: '۲.۴ مگابایت',
        updatedAt: '۳ روز پیش',
        author: 'سارا کاظمی',
        rooms: ['room-design', 'room-writing'],
        summary: 'پالت رنگی رسمی، فونت Vazirmatn، لحن حرفه‌ای-صمیمی فارسی و ممنوعیت عبارات تبلیغاتی اغراق‌آمیز.',
        content:
          'اصول لحن و هویت بصری استودیو نوا:\n• لحن نوشتار: شفاف، دقیق، حرفه‌ای و به دور از کلیشه‌های تبلیغاتی.\n• رنگ اصلی برند: سبزآبی معماری (#0F766E) در کنار خاکستری خنثی و فضای سفید فراوان.\n• تمام اعداد در جدول‌ها و شاخص‌ها باید با نمایش دقیق و خوانا تنظیم شوند.',
      },
      {
        id: 'doc-kpis',
        title: 'شاخص‌های کلیدی فصل سوم ۱۴۰۴.xlsx',
        type: 'گزارش عددی',
        size: '۴۲ کیلوبایت',
        updatedAt: '۵ روز پیش',
        author: 'آرش موسوی',
        rooms: ['room-analysis', 'room-research'],
        summary: 'نرخ فعال‌سازی ۶۱.۴٪، نرخ بازگشت هفتگی ۴۸.۲٪ و میانگین اجرای ورک‌فلو ۱۱.۶ بار به ازای هر تیم.',
        content:
          'خلاصه شاخص‌های کلیدی فصل سوم:\n• تعداد تیم‌های فعال ماهانه: ۱۴۲ تیم (+۲۸٪ نسبت به فصل قبل)\n• نرخ فعال‌سازی در ۴۸ ساعت اول: ۶۱.۴٪\n• میانگین زمان صرفه‌جویی‌شده در هر ورک‌فلو: ۳.۸ ساعت\n• گلوگاه اصلی: مرحله اتصال منابع داخلی به اتاق تحلیل داده',
      },
    ];
  }

  function createDefaultRuns() {
    return [
      {
        id: 'run-1042',
        workflowId: 'wf-launch',
        workflowName: 'کمپین معرفی محصول',
        brief: 'اپلیکیشن هوشمند سفر نوا — نسخه ۲.۴',
        status: 'pending_review',
        startedAt: 'امروز، ۱۱:۱۵',
        duration: '۱ دقیقه و ۱۸ ثانیه',
        triggeredBy: 'مهدی رضایی',
        wavesCount: 3,
        reviewNote: '',
        roomOutputs: [
          {
            roomId: 'room-research',
            roomTitle: 'تیم پژوهش محصول',
            theme: 'sky',
            status: 'done',
            items: [
              {
                toolId: 'research.interview',
                toolName: 'تحلیلگر Dovetail',
                text: 'پرسش‌های کلیدی مصاحبه با مسافران پرتردد:\n۱. بیشترین اتلاف وقت در برنامه‌ریزی سفرهای کاری و خانوادگی در کدام مرحله رخ می‌دهد؟\n۲. چه عاملی باعث اعتماد شما به پیشنهاد مسیر هوشمند می‌شود؟\n۳. آخرین بار کدام ابزار رزرو باعث رهاکردن فرآیند خرید شد؟',
              },
              {
                toolId: 'research.market',
                toolName: 'رصد رقبا Similarweb',
                text: 'فرصت تمایز کلیدی: یکپارچه‌سازی برنامه‌ریزی روزبه‌روز سفر با بودجه‌بندی لحظه‌ای؛ رقبا تنها روی رزرو بلیت و هتل متمرکزند.',
              },
            ],
          },
          {
            roomId: 'room-analysis',
            roomTitle: 'تیم داده و هوش تجاری',
            theme: 'indigo',
            status: 'done',
            items: [
              {
                toolId: 'analysis.stats',
                toolName: 'کوئری SQL / BigQuery',
                text: 'شاخص‌های پایلوت نسخه ۲.۴: نرخ تکمیل برنامه سفر از ۴۴٪ به ۶۹٪ رسید (+۲۵ واحد درصد) و زمان انتخاب اقامتگاه ۴۱٪ کاهش یافت.',
              },
              {
                toolId: 'analysis.pattern',
                toolName: 'تحلیلگر Google Sheets',
                text: 'الگوی رفتاری مهم: کاربرانی که در ۳ دقیقه اول حداقل یک مقصد ذخیره می‌کنند، ۳.۲ برابر بیشتر به اشتراک ماهانه تبدیل می‌شوند.',
              },
            ],
          },
          {
            roomId: 'room-design',
            roomTitle: 'تیم طراحی UI/UX',
            theme: 'coral',
            status: 'done',
            items: [
              {
                toolId: 'design.palette',
                toolName: 'توکن رنگ Figma',
                text: 'پالت پیشنهادی کمپین سفر نوا با کنتراست استاندارد برای صفحه فرود و اپلیکیشن:',
                swatches: ['#0F766E', '#F97316', '#F1F5F9'],
              },
              {
                toolId: 'design.brief',
                toolName: 'سندساز محصول Notion',
                text: 'ساختار صفحه معرفی: هیرو با پیش‌نمایش زنده برنامه ۳ روزه سفر + نوار شاخص‌های واقعی پایلوت + مقایسه شفاف پلن‌ها.',
              },
            ],
          },
          {
            roomId: 'room-writing',
            roomTitle: 'تیم محتوا و انتشار',
            theme: 'teal',
            status: 'pending_review',
            items: [
              {
                toolId: 'writing.draft',
                toolName: 'کمپین‌ساز HubSpot',
                text: 'تیتر اصلی: «سفر بعدی شما، در دو دقیقه برنامه‌ریزی می‌شود.»\nزیرتیتر: از مسیرهای هوشمند و برآورد دقیق هزینه تا چک‌لیست روزانه — همه در یک فضای منظم برای سفرهای بی‌دغدغه.',
              },
            ],
          },
        ],
      },
      {
        id: 'run-1041',
        workflowId: 'wf-content',
        workflowName: 'کارخانه محتوای محصول',
        brief: 'راهنمای جامع انتقال تیم‌ها به ورک‌فلوهای چندایجنتی',
        status: 'pending_review',
        startedAt: 'امروز، ۰۹:۳۰',
        duration: '۵۴ ثانیه',
        triggeredBy: 'سارا کاظمی',
        wavesCount: 2,
        reviewNote: '',
        roomOutputs: [
          {
            roomId: 'room-c-research',
            roomTitle: 'تیم پژوهش و محتوا',
            theme: 'sky',
            status: 'done',
            items: [
              {
                toolId: 'research.source',
                toolName: 'جست‌وجوی Perplexity',
                text: '۴ مطالعه موردی داخلی استخراج شد؛ بیشترین علاقه خوانندگان به مثال‌های واقعی کاهش خطای دستی در تیم‌های عملیات بود.',
              },
            ],
          },
          {
            roomId: 'room-c-write',
            roomTitle: 'تیم تحریریه و سئو',
            theme: 'teal',
            status: 'pending_review',
            items: [
              {
                toolId: 'writing.draft',
                toolName: 'کپی‌رایتینگ Notion Docs',
                text: 'سرفصل‌های مقاله:\n۱. چرا ابزارهای تک‌چتی برای پروژه‌های تیمی کافی نیستند؟\n۲. معماری اتاق کار و ابزارهای تخصصی هر تیم\n۳. الگوی تأیید انسانی در مراحل حساس انتشار',
              },
            ],
          },
        ],
      },
      {
        id: 'run-1040',
        workflowId: 'wf-launch',
        workflowName: 'کمپین معرفی محصول',
        brief: 'بازطراحی صفحه پرداخت و اشتراک سالانه',
        status: 'pending_review',
        startedAt: 'دیروز، ۱۷:۴۰',
        duration: '۱ دقیقه و ۰۶ ثانیه',
        triggeredBy: 'آرش موسوی',
        wavesCount: 3,
        reviewNote: '',
        roomOutputs: [
          {
            roomId: 'room-analysis',
            roomTitle: 'تیم داده و هوش تجاری',
            theme: 'indigo',
            status: 'done',
            items: [
              {
                toolId: 'analysis.change',
                toolName: 'تحلیل قیف Mixpanel',
                text: 'پیش‌بینی اثر بازطراحی: افزایش نرخ انتخاب پلن سالانه از ۲۴٪ به ۳۷٪ با نمایش دقیق صرفه‌جویی عددی.',
              },
            ],
          },
          {
            roomId: 'room-design',
            roomTitle: 'تیم طراحی UI/UX',
            theme: 'coral',
            status: 'pending_review',
            items: [
              {
                toolId: 'design.layout',
                toolName: 'وایرفریم‌ساز Miro',
                text: 'جدول مقایسه ۳ پلن با تفکیک دقیق سقف اتاق‌ها، تعداد اجرا و پشتیبانی اختصاصی — بدون المان‌های تزئینی اضافی.',
              },
            ],
          },
        ],
      },
      {
        id: 'run-1039',
        workflowId: 'wf-launch',
        workflowName: 'کمپین معرفی محصول',
        brief: 'گزارش فصلی عملکرد محصول برای هیئت‌مدیره',
        status: 'approved',
        startedAt: '۲ روز پیش، ۱۴:۱۰',
        duration: '۱ دقیقه و ۱۲ ثانیه',
        triggeredBy: 'مهدی رضایی',
        wavesCount: 3,
        reviewNote: 'تأیید شد و به نسخه ارائه هیئت‌مدیره اضافه گردید.',
        roomOutputs: [
          {
            roomId: 'room-writing',
            roomTitle: 'تیم محتوا و انتشار',
            theme: 'teal',
            status: 'done',
            items: [
              {
                toolId: 'writing.summary',
                toolName: 'سندساز محصول Notion',
                text: 'رشد ۲۸٪ تیم‌های فعال، پایداری ۹۹.۸٪ سرویس و تکمیل فاز اول استودیو چنداتاقه بدون تأخیر در نقشه راه.',
              },
            ],
          },
        ],
      },
      {
        id: 'run-1038',
        workflowId: 'wf-content',
        workflowName: 'کارخانه محتوای محصول',
        brief: 'بسته اطلاع‌رسانی حضور در نمایشگاه الکامپ',
        status: 'approved',
        startedAt: '۴ روز پیش، ۱۱:۰۵',
        duration: '۴۸ ثانیه',
        triggeredBy: 'نگار احمدی',
        wavesCount: 2,
        reviewNote: 'متن نهایی در لینکدین و خبرنامه منتشر شد.',
        roomOutputs: [
          {
            roomId: 'room-c-write',
            roomTitle: 'تیم تحریریه و سئو',
            theme: 'teal',
            status: 'done',
            items: [
              {
                toolId: 'writing.checklist',
                toolName: 'ارسال خروجی به Slack',
                text: 'چک‌لیست تحویل: ۱. معرفی‌نامه غرفه آماده ۲. سناریوی دموی زنده ۳ دقیقه‌ای ۳. فرم ثبت‌نام دسترسی زودهنگام.',
              },
            ],
          },
        ],
      },
      {
        id: 'run-1037',
        workflowId: 'wf-launch',
        workflowName: 'کمپین معرفی محصول',
        brief: 'تحلیل ریزش کاربران هفته اول پس از ثبت‌نام',
        status: 'needs_revision',
        startedAt: '۶ روز پیش، ۱۵:۵۰',
        duration: '۱ دقیقه و ۲۲ ثانیه',
        triggeredBy: 'آرش موسوی',
        wavesCount: 3,
        reviewNote: 'لطفاً تفکیک کاربران موبایل و دسکتاپ به بخش تحلیل اضافه شود.',
        roomOutputs: [
          {
            roomId: 'room-analysis',
            roomTitle: 'تیم داده و هوش تجاری',
            theme: 'indigo',
            status: 'done',
            items: [
              {
                toolId: 'analysis.pattern',
                toolName: 'تحلیلگر Google Sheets',
                text: 'بیشترین افت در مرحله ساخت اولین ورک‌فلو سفارشی اتفاق می‌افتد؛ افزودن ۳ قالب آماده نرخ تکمیل را به طرز محسوسی بهبود می‌دهد.',
              },
            ],
          },
        ],
      },
    ];
  }

  function createDefaultChats() {
    return {
      'room-research': [
        {
          id: 'msg-r1',
          role: 'user',
          author: 'مهدی رضایی',
          time: '۱۰:۱۲',
          text: 'بر اساس سند مصاحبه‌های پایلوت، ۳ محور اصلی نیاز کاربران برای نسخه جدید سفر نوا چیست؟',
          attachedDocId: 'doc-interviews',
        },
        {
          id: 'msg-r2',
          role: 'assistant',
          author: 'تیم پژوهش محصول',
          toolName: 'جست‌وجوی Perplexity',
          time: '۱۰:۱۲',
          text: 'با بررسی «نتایج مصاحبه ۳۲ کاربر پایلوت»، سه محور پرتکرار استخراج شد:\n۱. یکپارچگی میان داده‌های پژوهش و بریف طراحی (۷۸٪ اشاره مستقیم).\n۲. وجود مرحلهٔ بازبینی و تأیید انسانی قبل از انتشار نهایی (۶۴٪).\n۳. دسترسی سریع به تاریخچهٔ اجراها و قابلیت کپی یا خروجی گرفتن از نتایج (۵۲٪).',
        },
      ],
      'room-analysis': [
        {
          id: 'msg-a1',
          role: 'user',
          author: 'آرش موسوی',
          time: '۰۹:۴۰',
          text: 'روند شاخص فعال‌سازی و نرخ بازگشت هفتگی فصل سوم را بررسی کن.',
          attachedDocId: 'doc-kpis',
        },
        {
          id: 'msg-a2',
          role: 'assistant',
          author: 'تیم داده و هوش تجاری',
          toolName: 'کوئری SQL / BigQuery',
          time: '۰۹:۴۱',
          text: 'خلاصه تحلیل شاخص‌های فصل سوم:\n• نرخ فعال‌سازی ۴۸ ساعته: ۶۱.۴٪ (رشد ۹.۲٪ نسبت به فصل دوم)\n• نرخ بازگشت هفتگی: ۴۸.۲٪\n• میانگین اجرای ورک‌فلو برای هر تیم فعال: ۱۱.۶ بار در ماه\nپیشنهاد عملی: تمرکز بر کاهش زمان اتصال اسناد دانش در جلسه اول کاربر.',
        },
      ],
      'room-design': [
        {
          id: 'msg-d1',
          role: 'user',
          author: 'سارا کاظمی',
          time: '۱۱:۰۴',
          text: 'یک پالت رنگی مینیمال و حرفه‌ای برای صفحه معرفی نسخه ۲.۴ پیشنهاد بده.',
          attachedDocId: 'doc-brand',
        },
        {
          id: 'msg-d2',
          role: 'assistant',
          author: 'تیم طراحی UI/UX',
          toolName: 'توکن رنگ Figma',
          time: '۱۱:۰۴',
          text: 'پالت پیشنهادی هماهنگ با راهنمای هویت بصری استودیو نوا و آماده همگام‌سازی با Figma:',
          swatches: ['#0F766E', '#0EA5E9', '#F8FAFC'],
        },
      ],
      'room-writing': [
        {
          id: 'msg-w1',
          role: 'user',
          author: 'مهدی رضایی',
          time: '۱۱:۲۰',
          text: 'یک تیتر کوتاه و غیرکلیشه‌ای برای معرفی قابلیت اتاق‌های کار متصل بنویس.',
        },
        {
          id: 'msg-w2',
          role: 'assistant',
          author: 'تیم محتوا و انتشار',
          toolName: 'کمپین‌ساز HubSpot',
          time: '۱۱:۲۰',
          text: 'سه پیشنهاد تیتر مستقیم و شفاف:\n۱. «از پژوهش تا انتشار؛ هر تخصص در اتاق کار خودش.»\n۲. «ورک‌فلوهای چندایجنتی با کنترل کامل تیم شما.»\n۳. «اتاق‌های کار هوشمند، متصل به پایگاه دانش سازمان.»',
        },
      ],
    };
  }

  function createEmptyPlatformState() {
    return {
      version: 2,
      workspaces: [],
      activeWorkspaceId: null,
      activeNav: 'canvas',
      settings: {
        orgName: '',
        userName: '',
        userRole: '',
        simulationSpeed: 'normal',
        requireApprovalGate: true,
      },
      knowledgeDocs: [],
      runs: [],
      chats: {},
    };
  }

  function createDefaultPlatformState(lang = 'fa') {
    if (lang === 'en') {
      return {
        version: 2,
        workspaces: [
          {
            id: 'ws-product',
            name: 'Nova Product Team',
            plan: 'Enterprise Pro',
            membersCount: 14,
            ownerName: 'Mahdi Rezaei',
            ownerRole: 'Head of Product',
            ownerInitials: 'MR',
          },
          {
            id: 'ws-agency',
            name: 'Sepehr Creative Studio',
            plan: 'Agency Plan',
            membersCount: 8,
            ownerName: 'Sara Kazemi',
            ownerRole: 'Creative Director',
            ownerInitials: 'SK',
          },
        ],
        activeWorkspaceId: 'ws-product',
        activeNav: 'overview',
        settings: {
          orgName: 'Nova Product Team',
          userName: 'Mahdi Rezaei',
          userRole: 'Head of Product',
          simulationSpeed: 'normal',
          requireApprovalGate: true,
        },
        knowledgeDocs: [
          {
            id: 'doc-vision',
            title: 'Nova Product Vision Q4.md',
            type: 'Strategy Doc',
            size: '18 KB',
            updatedAt: 'Today, 10:45',
            author: 'Mahdi Rezaei',
            rooms: ['room-research', 'room-design', 'room-writing'],
            summary: 'Q4 product goals, target personas (20-150 person product teams), and launch success KPIs.',
            content:
              'Nova Studio Q4 Product Vision:\n1. Cut campaign and product launch prep time from 5 days to under 2 hours via multi-agent rooms.\n2. Keep human-in-the-loop approval gates on every critical deliverable before shipping.\n3. Provide seamless bilingual RTL/LTR collaboration across global and regional teams.',
          },
          {
            id: 'doc-interviews',
            title: 'Pilot Interviews (32 Users).csv',
            type: 'Research Data',
            size: '64 KB',
            updatedAt: 'Yesterday, 16:20',
            author: 'Negar Ahmadi',
            rooms: ['room-research', 'room-analysis'],
            summary: '78% of PMs wanted direct handoff from user research findings to UI/UX design rooms.',
            content:
              'Key findings from 32 pilot product leads:\n• 78% lose context when handing research insights to design teams.\n• 64% require human review before final campaign publication.\n• 52% want a searchable archive of all historical agent runs.',
          },
          {
            id: 'doc-brand',
            title: 'Visual Identity & Tone Guide.pdf',
            type: 'Brand Guide',
            size: '2.4 MB',
            updatedAt: '3 days ago',
            author: 'Sara Kazemi',
            rooms: ['room-design', 'room-writing'],
            summary: 'Architectural palette, crisp sans typography, and clear human language without hype.',
            content:
              'Nova Studio Design Principles:\n• Tone: direct, architectural, clear, free of generic marketing clichés.\n• Primary Accent: Architectural Teal (#0F766E) paired with disciplined graphite neutrals.\n• Tabular numerals enforced across all tables and dashboards.',
          },
        ],
        runs: [
          {
            id: 'run-1042',
            workflowId: 'wf-launch',
            workflowName: 'Product Launch Campaign',
            brief: 'Nova Smart Travel App — v2.4',
            status: 'pending_review',
            startedAt: 'Today, 11:15',
            duration: '1m 18s',
            triggeredBy: 'Mahdi Rezaei',
            wavesCount: 3,
            reviewNote: '',
            roomOutputs: [
              {
                roomId: 'room-research',
                roomTitle: 'Product Research Team',
                theme: 'sky',
                status: 'done',
                items: [
                  {
                    toolId: 'research.interview',
                    toolName: 'Dovetail Analyst',
                    text: 'Top interview findings: business travelers lose 45+ minutes reconciling itineraries with expense budgets.',
                  },
                ],
              },
              {
                roomId: 'room-design',
                roomTitle: 'UI/UX Design Team',
                theme: 'coral',
                status: 'done',
                items: [
                  {
                    toolId: 'design.palette',
                    toolName: 'Figma Color Tokens',
                    text: 'Recommended campaign palette with WCAG AA contrast:',
                    swatches: ['#0F766E', '#F97316', '#F1F5F9'],
                  },
                ],
              },
              {
                roomId: 'room-writing',
                roomTitle: 'Content & Publishing',
                theme: 'teal',
                status: 'pending_review',
                items: [
                  {
                    toolId: 'writing.draft',
                    toolName: 'Notion Docs Copy',
                    text: 'Headline: "Plan your next trip in two minutes."\nSubhead: Smart day-by-day routes, live budget tracking, and shared checklists in one calm workspace.',
                  },
                ],
              },
            ],
          },
          {
            id: 'run-1039',
            workflowId: 'wf-launch',
            workflowName: 'Product Launch Campaign',
            brief: 'Q3 Board Performance Report',
            status: 'approved',
            startedAt: '2 days ago, 14:10',
            duration: '1m 12s',
            triggeredBy: 'Mahdi Rezaei',
            wavesCount: 3,
            reviewNote: 'Approved and included in board deck.',
            roomOutputs: [
              {
                roomId: 'room-writing',
                roomTitle: 'Content & Publishing',
                theme: 'teal',
                status: 'done',
                items: [
                  {
                    toolId: 'writing.summary',
                    toolName: 'Notion Docs Copy',
                    text: 'Active teams grew 28% QoQ with 99.8% uptime and on-schedule delivery of the multi-room studio.',
                  },
                ],
              },
            ],
          },
        ],
        chats: {
          'room-research': [
            {
              id: 'msg-r1',
              role: 'user',
              author: 'Mahdi Rezaei',
              time: '10:12',
              text: 'Based on the pilot interviews, what are the top 3 needs for v2.4?',
              attachedDocId: 'doc-interviews',
            },
            {
              id: 'msg-r2',
              role: 'assistant',
              author: 'Product Research Team',
              toolName: 'Perplexity Search',
              time: '10:12',
              text: 'From "Pilot Interviews (32 Users).csv":\n1. Direct handoff from research findings to design specs (78%).\n2. Human review gate prior to campaign publishing (64%).\n3. Searchable archive of past team runs (52%).',
            },
          ],
          'room-design': [
            {
              id: 'msg-d1',
              role: 'user',
              author: 'Sara Kazemi',
              time: '11:04',
              text: 'Propose a clean minimal palette for the v2.4 launch page.',
              attachedDocId: 'doc-brand',
            },
            {
              id: 'msg-d2',
              role: 'assistant',
              author: 'UI/UX Design Team',
              toolName: 'Figma Color Tokens',
              time: '11:04',
              text: 'Palette aligned with Nova Studio visual guidelines and ready for Figma:',
              swatches: ['#0F766E', '#0EA5E9', '#F8FAFC'],
            },
          ],
        },
      };
    }
    return {
      version: 2,
      workspaces: WORKSPACES.map((w) => ({ ...w })),
      activeWorkspaceId: WORKSPACES[0].id,
      activeNav: 'overview', // overview | studio3d | canvas | chat | runs | library
      settings: {
        orgName: 'تیم محصول نوا',
        userName: 'مهدی رضایی',
        userRole: 'مدیر محصول',
        simulationSpeed: 'normal', // fast | normal
        requireApprovalGate: true,
      },
      knowledgeDocs: createDefaultKnowledgeDocs(),
      runs: createDefaultRuns(),
      chats: createDefaultChats(),
    };
  }

  function loadPlatformState(storage) {
    const store = storage || (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return createEmptyPlatformState();
    try {
      const raw = store.getItem(PLATFORM_STORAGE_KEY);
      if (!raw) return createEmptyPlatformState();
      const parsed = JSON.parse(raw);
      const empty = createEmptyPlatformState();
      if (!parsed || typeof parsed !== 'object') return empty;
      const workspaces = Array.isArray(parsed.workspaces) ? parsed.workspaces : [];
      const activeWorkspaceId = workspaces.some((w) => w.id === parsed.activeWorkspaceId)
        ? parsed.activeWorkspaceId
        : workspaces[0]?.id || null;
      return {
        ...empty,
        ...parsed,
        workspaces,
        activeWorkspaceId,
        settings: { ...empty.settings, ...(parsed.settings || {}) },
        knowledgeDocs: Array.isArray(parsed.knowledgeDocs) ? parsed.knowledgeDocs : [],
        runs: Array.isArray(parsed.runs) ? parsed.runs : [],
        chats: parsed.chats && typeof parsed.chats === 'object' ? parsed.chats : {},
      };
    } catch {
      return createEmptyPlatformState();
    }
  }

  function savePlatformState(state, storage) {
    const store = storage || (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return;
    try {
      store.setItem(PLATFORM_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in private browsing.
    }
  }

  function createWorkspace(state, { name, ownerName, ownerRole, plan } = {}) {
    const cleanName = String(name || '').trim();
    if (!cleanName) {
      return { ok: false, error: 'نام فضای کاری را وارد کنید.', state };
    }
    const cleanOwner = String(ownerName || '').trim() || 'سازنده فضا';
    const cleanRole = String(ownerRole || '').trim() || 'طراح ورک‌فلو';
    const ws = {
      id: `ws-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      name: cleanName,
      plan: String(plan || 'فضای کاری سفارشی').trim(),
      membersCount: 1,
      ownerName: cleanOwner,
      ownerRole: cleanRole,
    };
    const nextState = {
      ...state,
      workspaces: [...(state.workspaces || []), ws],
      activeWorkspaceId: ws.id,
      settings: {
        ...state.settings,
        orgName: ws.name,
        userName: ws.ownerName,
        userRole: ws.ownerRole,
      },
    };
    return { ok: true, workspace: ws, state: nextState };
  }

  function switchWorkspace(state, workspaceId) {
    const chosen = (state.workspaces || []).find((w) => w.id === workspaceId);
    if (!chosen) return { ok: false, error: 'فضای کاری پیدا نشد.', state };
    return {
      ok: true,
      workspace: chosen,
      state: {
        ...state,
        activeWorkspaceId: chosen.id,
        settings: {
          ...state.settings,
          orgName: chosen.name,
          userName: chosen.ownerName,
          userRole: chosen.ownerRole,
        },
      },
    };
  }

  function deleteWorkspace(state, workspaceId) {
    const nextWorkspaces = (state.workspaces || []).filter((w) => w.id !== workspaceId);
    const nextActive = nextWorkspaces[0] || null;
    return {
      ok: true,
      state: {
        ...state,
        workspaces: nextWorkspaces,
        activeWorkspaceId: nextActive ? nextActive.id : null,
        knowledgeDocs: (state.knowledgeDocs || []).filter((d) => d.workspaceId !== workspaceId),
        runs: (state.runs || []).filter((r) => r.workspaceId !== workspaceId),
        settings: nextActive
          ? {
              ...state.settings,
              orgName: nextActive.name,
              userName: nextActive.ownerName,
              userRole: nextActive.ownerRole,
            }
          : {
              ...state.settings,
              orgName: '',
              userName: '',
              userRole: '',
            },
      },
    };
  }

  function getWorkspaceRuns(state) {
    const wsId = state?.activeWorkspaceId;
    const runs = state?.runs || [];
    if (!wsId) return [];
    return runs.filter((r) => !r.workspaceId || r.workspaceId === wsId);
  }

  function getWorkspaceDocs(state) {
    const wsId = state?.activeWorkspaceId;
    const docs = state?.knowledgeDocs || [];
    if (!wsId) return [];
    return docs.filter((d) => !d.workspaceId || d.workspaceId === wsId);
  }

  function updateRunStatus(state, runId, nextStatus, reviewNote) {
    const allowed = new Set(['pending_review', 'approved', 'needs_revision', 'running']);
    if (!allowed.has(nextStatus)) return { ok: false, error: 'وضعیت نامعتبر است.' };
    const exists = state.runs.some((r) => r.id === runId);
    if (!exists) return { ok: false, error: 'اجرای موردنظر پیدا نشد.' };
    const nextRuns = state.runs.map((r) =>
      r.id === runId
        ? {
            ...r,
            status: nextStatus,
            reviewNote: typeof reviewNote === 'string' ? reviewNote.trim() : r.reviewNote,
          }
        : r,
    );
    return { ok: true, state: { ...state, runs: nextRuns } };
  }

  function recordCompletedRun(state, runRecord) {
    const status = state.settings?.requireApprovalGate ? 'pending_review' : 'approved';
    const nextRun = {
      id: runRecord.id || `run-${Date.now().toString(36).slice(-4)}`,
      workspaceId: runRecord.workspaceId || state.activeWorkspaceId || null,
      workflowId: runRecord.workflowId,
      workflowName: runRecord.workflowName,
      brief: runRecord.brief,
      status: runRecord.status || status,
      startedAt: runRecord.startedAt || 'هم‌اکنون',
      duration: runRecord.duration || '۲۴ ثانیه',
      triggeredBy: state.settings?.userName || 'سازنده فضا',
      wavesCount: runRecord.wavesCount || 1,
      reviewNote: '',
      roomOutputs: runRecord.roomOutputs || [],
    };
    return {
      ...state,
      runs: [nextRun, ...state.runs].slice(0, 40),
    };
  }

  function addKnowledgeDoc(state, { title, type, content, rooms }) {
    const cleanTitle = String(title || '').trim();
    const cleanContent = String(content || '').trim();
    if (!cleanTitle) return { ok: false, error: 'عنوان سند را وارد کنید.' };
    if (!cleanContent) return { ok: false, error: 'متن یا محتوای سند نمی‌تواند خالی باشد.' };
    const byteKb = Math.max(1, Math.round((cleanContent.length * 2) / 1024));
    const doc = {
      id: `doc-${Date.now().toString(36)}`,
      workspaceId: state.activeWorkspaceId || null,
      title: cleanTitle,
      type: String(type || 'یادداشت پروژه').trim(),
      size: `${byteKb} کیلوبایت`,
      updatedAt: 'هم‌اکنون',
      author: state.settings?.userName || 'سازنده فضا',
      rooms: Array.isArray(rooms) ? rooms : [],
      summary: cleanContent.slice(0, 110) + (cleanContent.length > 110 ? '…' : ''),
      content: cleanContent,
    };
    return {
      ok: true,
      doc,
      state: { ...state, knowledgeDocs: [doc, ...state.knowledgeDocs] },
    };
  }

  function deleteKnowledgeDoc(state, docId) {
    return {
      ...state,
      knowledgeDocs: state.knowledgeDocs.filter((d) => d.id !== docId),
    };
  }

  function toggleDocRoomAccess(state, docId, roomId) {
    const nextDocs = state.knowledgeDocs.map((doc) => {
      if (doc.id !== docId) return doc;
      const has = doc.rooms.includes(roomId);
      return {
        ...doc,
        rooms: has ? doc.rooms.filter((id) => id !== roomId) : [...doc.rooms, roomId],
      };
    });
    return { ...state, knowledgeDocs: nextDocs };
  }

  function appendChatMessage(state, roomId, message) {
    const prev = Array.isArray(state.chats[roomId]) ? state.chats[roomId] : [];
    const nextMsg = {
      id: message.id || `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      time: message.time || 'هم‌اکنون',
      ...message,
    };
    return {
      ...state,
      chats: {
        ...state.chats,
        [roomId]: [...prev, nextMsg],
      },
    };
  }

  function formatRunMarkdown(run) {
    const lines = [
      `# ${run.workflowName} — ${run.brief}`,
      `- شناسه اجرا: ${run.id}`,
      `- وضعیت: ${run.status}`,
      `- زمان اجرا: ${run.startedAt} (${run.duration})`,
      `- اجراکننده: ${run.triggeredBy}`,
      '',
    ];
    for (const ro of run.roomOutputs || []) {
      lines.push(`## ${ro.roomTitle}`);
      for (const item of ro.items || []) {
        lines.push(`### ${item.toolName}`);
        lines.push(item.text || '');
        if (item.swatches?.length) lines.push(`پالت رنگی: ${item.swatches.join(' · ')}`);
        lines.push('');
      }
    }
    if (run.reviewNote) {
      lines.push(`## یادداشت بازبینی`, run.reviewNote, '');
    }
    return lines.join('\n');
  }

  function computeDashboardMetrics(workflowState, platformState) {
    const wsId = platformState?.activeWorkspaceId;
    const workflows = (workflowState?.workflows || []).filter(
      (w) => !wsId || !w.workspaceId || w.workspaceId === wsId,
    );
    const totalTools = workflows.reduce(
      (acc, wf) => acc + wf.rooms.reduce((rAcc, r) => rAcc + r.tools.filter((t) => t.enabled).length, 0),
      0,
    );
    const runs = wsId ? getWorkspaceRuns(platformState) : platformState?.runs || [];
    const docs = wsId ? getWorkspaceDocs(platformState) : platformState?.knowledgeDocs || [];
    const pendingReviews = runs.filter((r) => r.status === 'pending_review').length;
    const approvedRuns = runs.filter((r) => r.status === 'approved').length;
    return {
      workflowsCount: workflows.length,
      activeToolsCount: totalTools,
      pendingReviewsCount: pendingReviews,
      totalRunsCount: runs.length,
      approvedRunsCount: approvedRuns,
      docsCount: docs.length,
    };
  }

  return {
    PLATFORM_STORAGE_KEY,
    WORKSPACES,
    TOOL_CATALOG,
    createEmptyPlatformState,
    createDefaultPlatformState,
    loadPlatformState,
    savePlatformState,
    createWorkspace,
    switchWorkspace,
    deleteWorkspace,
    getWorkspaceRuns,
    getWorkspaceDocs,
    updateRunStatus,
    recordCompletedRun,
    addKnowledgeDoc,
    deleteKnowledgeDoc,
    toggleDocRoomAccess,
    appendChatMessage,
    formatRunMarkdown,
    computeDashboardMetrics,
  };
});

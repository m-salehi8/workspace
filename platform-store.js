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
  const PLATFORM_STORAGE_KEY = 'nova_platform_final_v1';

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
      name: 'مصاحبه‌گر کاربر',
      category: 'پژوهش',
      desc: 'طراحی راهنمای مصاحبه عمیق، پرسش‌های پیگیری و سناریوی تست کاربردپذیری',
      kind: 'research.interview',
      accessory: 'glasses',
    },
    {
      id: 'research.source',
      name: 'ارزیاب منابع',
      category: 'پژوهش',
      desc: 'ممیزی اعتبار شواهد میدانی، استخراج نکات قابل استناد و تفکیک فرض از داده',
      kind: 'research.source',
      accessory: 'radar',
    },
    {
      id: 'research.market',
      name: 'رصد بازار',
      category: 'پژوهش',
      desc: 'مقایسه رقبا، کشف شکاف‌های بازار و پیشنهاد ارزش متمایز محصول',
      kind: 'research.market',
      accessory: 'star',
    },
    {
      id: 'analysis.stats',
      name: 'تحلیل‌گر آمار',
      category: 'تحلیل',
      desc: 'تحلیل شاخص‌های کلیدی عملکرد، میانگین‌ها، انحراف معیار و خلاصه مدیریتی',
      kind: 'analysis.stats',
      accessory: 'hexhud',
    },
    {
      id: 'analysis.change',
      name: 'سنجش رشد',
      category: 'تحلیل',
      desc: 'محاسبه نرخ رشد دوره‌ای، تحلیل قیف تبدیل و پیش‌بینی روند فصل بعد',
      kind: 'analysis.change',
      accessory: 'radar',
    },
    {
      id: 'analysis.pattern',
      name: 'کاشف الگو',
      category: 'تحلیل',
      desc: 'شناسایی گلوگاه‌های تجربه کاربری، ریزش کاربران و الگوهای رفتاری پنهان',
      kind: 'analysis.pattern',
      accessory: 'glasses',
    },
    {
      id: 'design.palette',
      name: 'پالت‌ساز رنگ',
      category: 'طراحی',
      desc: 'تولید سیستم رنگی هماهنگ با کنتراست استاندارد WCAG و کدهای دقیق',
      kind: 'design.palette',
      accessory: 'beret',
    },
    {
      id: 'design.brief',
      name: 'بریف هویت بصری',
      category: 'طراحی',
      desc: 'تدوین لحن بصری، تایپوگرافی، چیدمان و دستورالعمل طراحی صفحه',
      kind: 'design.brief',
      accessory: 'stylus',
    },
    {
      id: 'design.layout',
      name: 'چیدمان رابط',
      category: 'طراحی',
      desc: 'پیشنهاد معماری اطلاعات، سلسله‌مراتب صفحات کلیدی و جریان کاربری',
      kind: 'design.layout',
      accessory: 'hexhud',
    },
    {
      id: 'writing.draft',
      name: 'نویسنده کمپین',
      category: 'نگارش',
      desc: 'نگارش متن صفحه فرود، تیترهای ارزش‌آفرین و پیام‌های کلیدی محصول',
      kind: 'writing.draft',
      accessory: 'headphones',
    },
    {
      id: 'writing.summary',
      name: 'خلاصه‌ساز مدیریتی',
      category: 'نگارش',
      desc: 'تبدیل گزارش‌های طولانی به خلاصه اجرایی یک‌صفحه‌ای و قابل تصمیم‌گیری',
      kind: 'writing.summary',
      accessory: 'stylus',
    },
    {
      id: 'writing.checklist',
      name: 'بسته‌بندی انتشار',
      category: 'نگارش',
      desc: 'آماده‌سازی چک‌لیست نهایی، متون شبکه اجتماعی و بسته تحویل به تیم',
      kind: 'writing.checklist',
      accessory: 'star',
    },
    {
      id: 'planning.week',
      name: 'برنامه‌ریز هفتگی',
      category: 'برنامه‌ریزی',
      desc: 'تقسیم هدف پروژه به برنامه دقیق پنج روز کاری با تحویل‌پذیر مشخص',
      kind: 'planning.week',
      accessory: 'sprout',
    },
    {
      id: 'planning.list',
      name: 'سازنده چک‌لیست',
      category: 'برنامه‌ریزی',
      desc: 'تبدیل نیازمندی‌های محصول به تسک‌های اجرایی و اولویت‌بندی اسپرینت',
      kind: 'planning.list',
      accessory: 'star',
    },
    {
      id: 'qa.audit',
      name: 'ممیز استاندارد',
      category: 'کنترل کیفیت',
      desc: 'بازبینی کیفیت خروجی‌ها، کشف تناقض‌های متنی و ارزیابی ریسک انتشار',
      kind: 'qa.audit',
      accessory: 'hexhud',
    },
    {
      id: 'qa.checklist',
      name: 'تأیید پیش‌انتشار',
      category: 'کنترل کیفیت',
      desc: 'ارزیابی معیارهای آمادگی انتشار و صدور گزارش تأیید نهایی',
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
            roomTitle: 'اتاق پژوهش و کشف',
            theme: 'sky',
            status: 'done',
            items: [
              {
                toolId: 'research.interview',
                toolName: 'مصاحبه‌گر کاربر',
                text: 'پرسش‌های کلیدی مصاحبه با مسافران پرتردد:\n۱. بیشترین اتلاف وقت در برنامه‌ریزی سفرهای کاری و خانوادگی در کدام مرحله رخ می‌دهد؟\n۲. چه عاملی باعث اعتماد شما به پیشنهاد مسیر هوشمند می‌شود؟\n۳. آخرین بار کدام ابزار رزرو باعث رهاکردن فرآیند خرید شد؟',
              },
              {
                toolId: 'research.market',
                toolName: 'رصد بازار',
                text: 'فرصت تمایز کلیدی: یکپارچه‌سازی برنامه‌ریزی روزبه‌روز سفر با بودجه‌بندی لحظه‌ای؛ رقبا تنها روی رزرو بلیت و هتل متمرکزند.',
              },
            ],
          },
          {
            roomId: 'room-analysis',
            roomTitle: 'اتاق تحلیل داده',
            theme: 'indigo',
            status: 'done',
            items: [
              {
                toolId: 'analysis.stats',
                toolName: 'تحلیل‌گر آمار',
                text: 'شاخص‌های پایلوت نسخه ۲.۴: نرخ تکمیل برنامه سفر از ۴۴٪ به ۶۹٪ رسید (+۲۵ واحد درصد) و زمان انتخاب اقامتگاه ۴۱٪ کاهش یافت.',
              },
              {
                toolId: 'analysis.pattern',
                toolName: 'کاشف الگو',
                text: 'الگوی رفتاری مهم: کاربرانی که در ۳ دقیقه اول حداقل یک مقصد ذخیره می‌کنند، ۳.۲ برابر بیشتر به اشتراک ماهانه تبدیل می‌شوند.',
              },
            ],
          },
          {
            roomId: 'room-design',
            roomTitle: 'اتاق استودیو طراحی',
            theme: 'coral',
            status: 'done',
            items: [
              {
                toolId: 'design.palette',
                toolName: 'پالت‌ساز رنگ',
                text: 'پالت پیشنهادی کمپین سفر نوا با کنتراست استاندارد برای صفحه فرود و اپلیکیشن:',
                swatches: ['#0F766E', '#F97316', '#F1F5F9'],
              },
              {
                toolId: 'design.brief',
                toolName: 'بریف هویت بصری',
                text: 'ساختار صفحه معرفی: هیرو با پیش‌نمایش زنده برنامه ۳ روزه سفر + نوار شاخص‌های واقعی پایلوت + مقایسه شفاف پلن‌ها.',
              },
            ],
          },
          {
            roomId: 'room-writing',
            roomTitle: 'اتاق نگارش و انتشار',
            theme: 'teal',
            status: 'pending_review',
            items: [
              {
                toolId: 'writing.draft',
                toolName: 'نویسنده کمپین',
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
            roomTitle: 'اتاق پژوهش موضوع',
            theme: 'sky',
            status: 'done',
            items: [
              {
                toolId: 'research.source',
                toolName: 'ارزیاب منابع',
                text: '۴ مطالعه موردی داخلی استخراج شد؛ بیشترین علاقه خوانندگان به مثال‌های واقعی کاهش خطای دستی در تیم‌های عملیات بود.',
              },
            ],
          },
          {
            roomId: 'room-c-write',
            roomTitle: 'اتاق تحریریه و انتشار',
            theme: 'teal',
            status: 'pending_review',
            items: [
              {
                toolId: 'writing.draft',
                toolName: 'نویسنده مقاله',
                text: 'سرفصل‌های مقاله:\n۱. چرا ابزارهای تک‌چتی برای پروژه‌های تیمی کافی نیستند؟\n۲. معماری اتاق کار و بات‌های تخصصی\n۳. الگوی تأیید انسانی در مراحل حساس انتشار',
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
            roomTitle: 'اتاق تحلیل داده',
            theme: 'indigo',
            status: 'done',
            items: [
              {
                toolId: 'analysis.change',
                toolName: 'سنجش رشد',
                text: 'پیش‌بینی اثر بازطراحی: افزایش نرخ انتخاب پلن سالانه از ۲۴٪ به ۳۷٪ با نمایش دقیق صرفه‌جویی عددی.',
              },
            ],
          },
          {
            roomId: 'room-design',
            roomTitle: 'اتاق استودیو طراحی',
            theme: 'coral',
            status: 'pending_review',
            items: [
              {
                toolId: 'design.layout',
                toolName: 'چیدمان رابط',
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
            roomTitle: 'اتاق نگارش و انتشار',
            theme: 'teal',
            status: 'done',
            items: [
              {
                toolId: 'writing.summary',
                toolName: 'خلاصه‌ساز مدیریتی',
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
            roomTitle: 'اتاق تحریریه و انتشار',
            theme: 'teal',
            status: 'done',
            items: [
              {
                toolId: 'writing.checklist',
                toolName: 'بسته‌بندی انتشار',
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
            roomTitle: 'اتاق تحلیل داده',
            theme: 'indigo',
            status: 'done',
            items: [
              {
                toolId: 'analysis.pattern',
                toolName: 'کاشف الگو',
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
          author: 'اتاق پژوهش و کشف',
          toolName: 'ارزیاب منابع',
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
          author: 'اتاق تحلیل داده',
          toolName: 'تحلیل‌گر آمار',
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
          author: 'اتاق استودیو طراحی',
          toolName: 'پالت‌ساز رنگ',
          time: '۱۱:۰۴',
          text: 'پالت پیشنهادی هماهنگ با راهنمای هویت بصری استودیو نوا و کنتراست خوانا در حالت روز:',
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
          author: 'اتاق نگارش و انتشار',
          toolName: 'نویسنده کمپین',
          time: '۱۱:۲۰',
          text: 'سه پیشنهاد تیتر مستقیم و شفاف:\n۱. «از پژوهش تا انتشار؛ هر تخصص در اتاق کار خودش.»\n۲. «ورک‌فلوهای چندایجنتی با کنترل کامل تیم شما.»\n۳. «اتاق‌های کار هوشمند، متصل به پایگاه دانش سازمان.»',
        },
      ],
    };
  }

  function createDefaultPlatformState() {
    return {
      version: 1,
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
    if (!store) return createDefaultPlatformState();
    try {
      const raw = store.getItem(PLATFORM_STORAGE_KEY);
      if (!raw) return createDefaultPlatformState();
      const parsed = JSON.parse(raw);
      const defaults = createDefaultPlatformState();
      if (!parsed || typeof parsed !== 'object') return defaults;
      return {
        ...defaults,
        ...parsed,
        settings: { ...defaults.settings, ...(parsed.settings || {}) },
        knowledgeDocs: Array.isArray(parsed.knowledgeDocs) ? parsed.knowledgeDocs : defaults.knowledgeDocs,
        runs: Array.isArray(parsed.runs) ? parsed.runs : defaults.runs,
        chats: parsed.chats && typeof parsed.chats === 'object' ? parsed.chats : defaults.chats,
      };
    } catch {
      return createDefaultPlatformState();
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
      workflowId: runRecord.workflowId,
      workflowName: runRecord.workflowName,
      brief: runRecord.brief,
      status: runRecord.status || status,
      startedAt: runRecord.startedAt || 'هم‌اکنون',
      duration: runRecord.duration || '۲۴ ثانیه',
      triggeredBy: state.settings?.userName || 'مهدی رضایی',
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
      title: cleanTitle,
      type: String(type || 'یادداشت پروژه').trim(),
      size: `${byteKb} کیلوبایت`,
      updatedAt: 'هم‌اکنون',
      author: state.settings?.userName || 'مهدی رضایی',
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
    const workflows = workflowState?.workflows || [];
    const totalTools = workflows.reduce(
      (acc, wf) => acc + wf.rooms.reduce((rAcc, r) => rAcc + r.tools.filter((t) => t.enabled).length, 0),
      0,
    );
    const pendingReviews = (platformState?.runs || []).filter((r) => r.status === 'pending_review').length;
    const approvedRuns = (platformState?.runs || []).filter((r) => r.status === 'approved').length;
    return {
      workflowsCount: workflows.length,
      activeToolsCount: totalTools,
      pendingReviewsCount: pendingReviews,
      totalRunsCount: (platformState?.runs || []).length,
      approvedRunsCount: approvedRuns,
      docsCount: (platformState?.knowledgeDocs || []).length,
    };
  }

  return {
    PLATFORM_STORAGE_KEY,
    WORKSPACES,
    TOOL_CATALOG,
    createDefaultPlatformState,
    loadPlatformState,
    savePlatformState,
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

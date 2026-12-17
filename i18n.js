// Bilingual (Persian FA / English EN) i18n dictionary and helpers for Nova Studio.
// Shared between browser runtime (window.NovaI18n) and Node unit tests.

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.NovaI18n = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const LANG_STORAGE_KEY = 'nova_platform_lang_v1';

  const STRINGS = {
    fa: {
      appTitle: 'استودیو نوا — دفتر سه‌بعدی و معمار ورک‌فلو',
      appDesc: 'استودیو نوا — پلتفرم اتاق‌های کار چندایجنتی، معمار هوشمند و استودیو سه‌بعدی تیم',
      brandName: 'استودیو نوا',
      noWorkspace: 'بدون فضای کاری',
      readyFromScratch: 'آماده طراحی از صفر',
      customWorkspace: 'فضای کاری سفارشی',
      newUser: 'کاربر جدید',
      guestUser: 'کاربر مهمان',
      workspaceCreator: 'سازنده فضا',
      workflowDesigner: 'طراح ورک‌فلو',
      newWorkspaceStart: 'شروع فضای کاری جدید',
      memberCount: '{n} عضو',
      roomCount: '{n} اتاق',
      botCount: '{n} ابزار',
      activeToolsCount: '{n} ابزار فعال',
      connectedRoomsCount: '{n} اتاق متصل',
      connectedToolsCount: '{n} ابزار متصل',
      edgesCount: '{n} اتصال',
      emptyCanvasTag: 'بوم خالی',
      stageLabel: 'مرحله {n}',
      fromRoom: 'از {title}',
      toRoom: 'به {title}',
      byUser: 'توسط {name}',
      now: 'هم‌اکنون',
      secondsDuration: '{n} ثانیه',
      outOfFour: '{n} از ۴',
      waveProgress: '{done} از {total} مرحله',
      capacityFull: 'ظرفیت ۴ ابزار تکمیل است',
      noToolsYet: 'هنوز ابزاری اضافه نشده است',
      noWorkspaceYetHint: 'ابتدا یک فضای کاری بسازید',
      noWorkflowYetHint: 'هنوز ورک‌فلویی نیست',
      newWorkspaceBtn: '+ فضای کاری جدید',
      newWorkflowShort: '+ جدید',
      newWorkflowBtn: '+ ورک‌فلو جدید',

      // Sidebar Nav
      navArchitect: 'بهم بگو تا بسازم',
      navCanvas: 'طراح گرافیکی',
      navStudio3d: 'استودیو سه‌بعدی',
      navOverview: 'نمای کلی',
      navChat: 'گفت‌وگو با اتاق‌ها',
      navRuns: 'کارتابل و تاریخچه',
      navLibrary: 'پایگاه دانش و ابزارها',
      sidebarWorkflows: 'ورک‌فلوهای فعال',
      quickSearch: 'جست‌وجوی سریع',
      desk2d: 'میز کار دوبعدی',
      searchPlaceholder: 'جست‌وجو در اتاق‌ها، ورک‌فلوها و اسناد...',
      runWorkflow: 'اجرای ورک‌فلو',
      stopRun: 'توقف اجرا',
      openMenuAria: 'باز کردن منو',
      mainNavAria: 'ناوبری اصلی پلتفرم',

      // Onboarding
      onboardEyebrow: 'معماری فضای کاری چندایجنتی',
      onboardTitle: 'فضای کاری خودتان را از صفر یا با یک پرامپت بسازید',
      onboardSub:
        'اتاق‌های تخصصی، ایجنت‌ها و جریان‌های کاری تیم را به صورت گرافیکی بچینید یا از دستیار «بهم بگو تا بسازم» بخواهید کل ساختار را با شما طراحی کند.',
      onboardWsName: 'نام فضای کاری',
      onboardWsPlaceholder: 'مثلاً: استودیو طراحی نوا',
      onboardWfName: 'نام اولین ورک‌فلو',
      onboardWfPlaceholder: 'مثلاً: مسیر تولید محصول جدید',
      onboardUserName: 'نام شما (اختیاری)',
      onboardUserPlaceholder: 'مثلاً: سارا محمدی',
      onboardSubmit: 'ساخت فضای کاری و ورود به طراح',
      onboardSample: 'بارگذاری پروژه نمونه',
      onboardArchitectCta: 'ساخت با پرامپت (بهم بگو تا بسازم)',
      onboardArchitectHint: 'فقط توضیح بده چه تیم یا باتی می‌خواهی؛ گفتگو می‌کنیم و مستقیم به فضای کارت اضافه می‌شود.',
      onboardErrRequired: 'لطفاً نام فضای کاری و نام اولین ورک‌فلو را بنویسید.',
      onboardPoint1Title: 'طراح گرافیکی + استودیو سه‌بعدی',
      onboardPoint1Desc: 'هر اتاق و ایجنت هم‌زمان روی بوم دو‌بعدی و فضای سه‌بعدی زنده ساخته می‌شود.',
      onboardPoint2Title: 'معمار مکالمه‌ای (بهم بگو تا بسازم)',
      onboardPoint2Desc: 'پرامپت بده، بررسی و گفتگو می‌کنیم و پیشنهاد اتاق، بات یا فضای کاری آماده افزودن می‌شود.',
      onboardPoint3Title: 'دوزبانه کامل (فارسی / English)',
      onboardPoint3Desc: 'پشتیبانی کامل از چیدمان راست‌به‌چپ فارسی و چپ‌به‌راست انگلیسی در تمام بخش‌ها.',

      // Architect ("Tell Me to Build")
      archTitle: 'بهم بگو تا بسازم',
      archSub: 'پرامپت بده چه اتاق، بات، ورک‌فلو یا فضای کاری می‌خواهی؛ با هم بررسی و گفتگو می‌کنیم و پیشنهاد آمادهٔ افزودن می‌آید.',
      archNewSession: 'گفت‌وگوی جدید',
      archContextTitle: 'وضعیت فضای کاری فعلی',
      archStartersTitle: 'پیشنهادهای سریع برای شروع',
      archInputPlaceholder: 'مثلاً: یک تیم سئو و محتوا با ۳ بات بساز، یا یک بات تحلیلگر SQL به اتاق داده اضافه کن...',
      archSend: 'بررسی و پیشنهاد',
      archThinking: 'در حال تحلیل پرامپت و طراحی پیشنهاد...',
      archEmptyTitle: 'چه چیزی می‌خواهی بسازی؟',
      archEmptyDesc: 'نیازت را به زبان ساده بنویس. اگر لازم باشد سؤال می‌پرسم و سپس پیشنهاد دقیق اتاق، بات، ورک‌فلو یا فضای کاری را با دکمه افزودن مستقیم آماده می‌کنم.',
      archIntentRoom: 'پیشنهاد اتاق کار',
      archIntentBot: 'پیشنهاد ایجنت / بات',
      archIntentWorkflow: 'پیشنهاد ورک‌فلو',
      archIntentWorkspace: 'پیشنهاد فضای کاری کامل',
      archIntentClarify: 'بررسی و گفت‌وگو',
      archTargetRoomLabel: 'افزودن به اتاق:',
      archConnectFromLabel: 'اتصال ورودی از:',
      archNoUpstream: 'شروع مستقل (بدون اتصال قبلی)',
      archApplyBot: 'افزودن بات به اتاق',
      archApplyRoom: 'افزودن اتاق به فضای کاری',
      archApplyWorkflow: 'افزودن ورک‌فلو به فضای کاری',
      archApplyWorkspace: 'ساخت فضای کاری جدید',
      archApplied: 'اضافه شد ✓',
      archOpenCanvas: 'مشاهده در طراح',
      archOpen3d: 'نمای سه‌بعدی',
      archRetry: 'تلاش مجدد',
      archAnalysisLabel: 'تحلیل پرامپت',
      archFollowUpLabel: 'ادامه گفتگو:',
      archNoRoomsForBot: 'ابتدا یک اتاق بسازید (یا از من بخواهید اتاقش را هم بسازم)',
      archNoWsHint: 'هنوز فضای کاری فعالی ندارید. می‌توانید یک فضای کاری کامل با پرامپت بسازید.',
      archRoomsPreview: '{n} اتاق · {b} بات',
      archBotAppliedToast: 'بات «{name}» به اتاق «{room}» اضافه شد',
      archRoomAppliedToast: 'اتاق «{name}» به فضای کاری اضافه شد',
      archWfAppliedToast: 'ورک‌فلو «{name}» ساخته شد',
      archWsAppliedToast: 'فضای کاری «{name}» ساخته و فعال شد',
      archStarter1: 'یک فضای کاری کامل برای استارتاپ SaaS با تیم پژوهش، طراحی و رشد بساز',
      archStarter2: 'یک اتاق مهندسی و کنترل کیفیت با بات بازبین کد و پایش خطا اضافه کن',
      archStarter3: 'یک بات تحلیلگر رقبا و بازار پیشنهاد بده که به اتاق پژوهش اضافه کنم',
      archStarter4: 'یک ورک‌فلو تولید محتوای سئو از ایده تا انتشار در اسلک طراحی کن',
      archErrNetwork: 'ارتباط با سرویس معمار هوش مصنوعی برقرار نشد.',
      archErrMissingKey: 'کلید Gemini API در تنظیمات سرور (Settings > Secrets) پیکربندی نشده است.',

      // Overview
      ovTitle: 'نمای کلی فضای کاری',
      ovSubWithWs: 'فضای کاری «{ws}» — مدیریت اتاق‌ها، ایجنت‌ها، ابزارهای متصل و صف اجراها',
      ovSubDefault: 'مدیریت اتاق‌های کار چندایجنتی، صف تأیید خروجی‌ها و وضعیت اجرای ورک‌فلوهای تیم',
      ovEnter3d: 'ورود به استودیو سه‌بعدی',
      ovAddRoom: '+ اتاق کار جدید',
      ovQuickBriefPlaceholder: 'موضوع یا هدف جدید بنویسید تا اتاق‌های کار به‌صورت خودکار اجرا شوند...',
      ovStartRun: 'شروع اجرای ورک‌فلو',
      ovNoWorkflowOpt: 'ابتدا ورک‌فلو بسازید',
      ovKpiWf: 'ورک‌فلوهای فعال',
      ovKpiWfSub: '{n} اتاق در ورک‌فلو جاری',
      ovKpiWfReady: 'آماده ساخت ورک‌فلو',
      ovKpiTools: 'ابزارها و ایجنت‌های آماده',
      ovKpiToolsSub: 'متصل به اتاق‌های تخصصی',
      ovKpiPending: 'در انتظار تأیید انسانی',
      ovKpiPendingSub: 'آماده بازبینی و انتشار',
      ovKpiRuns: 'اجراهای ثبت‌شده',
      ovKpiRunsSub: '{n} سند در پایگاه دانش',
      ovApprovalsTitle: 'کارتابل تأیید و بازبینی',
      ovSeeAllRuns: 'مشاهده همه اجراها',
      ovAllApproved: 'همهٔ خروجی‌های کارتابل بررسی و تأیید شده‌اند.',
      ovNoRunsYet: 'هنوز هیچ اجرایی ثبت نشده است.',
      ovOpenCanvasBtn: 'ورود به طراح گرافیکی',
      ovApproveBtn: 'تأیید و نهایی‌سازی',
      ovInspectBtn: 'بازبینی کامل',
      ovReviseBtn: 'نیازمند اصلاح',
      ovRecentRuns: 'اجراهای اخیر ورک‌فلو',
      thSubject: 'موضوع اجرا',
      thWorkflow: 'ورک‌فلو',
      thStatus: 'وضعیت',
      thTime: 'زمان',
      ovActiveRooms: 'اتاق‌های کار ورک‌فلو فعال',
      ov3dView: 'نمای سه‌بعدی',
      ovNoRoomsYet: 'هنوز اتاقی در این ورک‌فلو ساخته نشده است.',
      ovCreateFirstRoom: '+ ساخت اولین اتاق کار',
      ovRoom3dBtn: 'اتاق سه‌بعدی',
      ovChatBtn: 'گفت‌وگو',
      ovConnectedDocs: 'اسناد متصل به اتاق‌ها',
      ovManageDocs: 'مدیریت اسناد',
      ovNoDocsYet: 'هنوز سندی به پایگاه دانش این فضا اضافه نشده است.',
      ovAddDocBtn: '+ افزودن سند',
      ovViewBtn: 'مشاهده',

      // 3D Studio
      studioBriefPlaceholder: 'موضوع ورک‌فلو...',
      studioConnectRooms: 'اتصال اتاق‌ها',
      studioNewRoom: '+ اتاق جدید',
      studioFitCamera: 'نمای کلی از بالا',
      studioZoomIn: 'بزرگ‌نمایی',
      studioZoomOut: 'کوچک‌نمایی',
      studioPromptBtn: 'پیشنهاد با پرامپت',
      studioNoWfOpt: 'بدون ورک‌فلو',
      studioBannerNoWf: 'ابتدا یک ورک‌فلو بسازید تا اتاق‌های خود را در فضای سه‌بعدی بچینید',
      studioBannerConnectFrom: 'مبدأ: «{title}» — حالا روی اتاق مقصد کلیک کنید',
      studioBannerConnectPick: 'حالت اتصال: ابتدا اتاق مبدأ و سپس اتاق مقصد را انتخاب کنید',
      studioBannerDone: 'اتمام',
      studioBannerRoomHint: '{title} · روی هر ایجنت یا ابزار کلیک کنید تا اجرا شود',
      studioBannerBackAll: 'بازگشت به کل فضا',
      studioBannerEmpty: 'زمین استودیو خالی است — روی یکی از جایگاه‌های «+ ساخت اتاق» کلیک کنید',
      studioBannerAddRoom: '+ ساخت اتاق',
      studioEmptySlotTag: '+ ساخت اتاق ({n})',
      inspectorToolsTab: 'ایجنت‌ها و ابزارها',
      inspectorConnTab: 'اتصالات',
      inspectorOutTab: 'خروجی‌ها',
      inspectorChatBtn: 'گفت‌وگو با این اتاق',
      inspectorOverviewBtn: 'نمای کلی',
      inspectorNoTools: 'هنوز ایجنت یا ابزاری به این اتاق اضافه نشده است.',
      inspectorAddBotBtn: '+ افزودن ایجنت و ابزار جدید',
      inspectorCatalogBtn: 'کاتالوگ ابزارها',
      inspectorRunTool: 'اجرای ابزار',
      inspectorDelete: 'حذف',
      inspectorInputs: 'ورودی‌ها ({n})',
      inspectorOutputs: 'خروجی‌ها ({n})',
      inspectorDisconnect: 'قطع',
      inspectorStartNode: 'نقطه شروع ورک‌فلو (ورودی مستقیم از موضوع پروژه)',
      inspectorEndNode: 'مرحله پایانی (تحویل خروجی به کارتابل تأیید)',
      inspectorConnectBtn: 'اتصال',
      inspectorDeleteRoom: 'حذف این اتاق از ورک‌فلو',
      inspectorNoOutputs: 'هنوز خروجی برای این اتاق ثبت نشده است. روی «اجرای ابزار» یا «اجرای ورک‌فلو» بزنید.',
      runPanelLive: 'اجرای زنده ورک‌فلو',
      runPanelResult: 'نتیجه اجرای ورک‌فلو',
      runPanelArchive: 'باز کردن در کارتابل',
      runPanelCopy: 'کپی خروجی',

      // 2D Canvas
      canvasConnectBtn: 'اتصال دو اتاق',
      canvasAddRoomBtn: '+ ساخت اتاق جدید',
      canvasTo3dBtn: 'نمای سه‌بعدی',
      canvasPromptBtn: 'ساخت با پرامپت',
      canvasBannerFrom: 'اتصال از «{title}» — حالا روی پورت ورودی یا کارت اتاق مقصد کلیک کنید',
      canvasBannerPick: 'حالت اتصال فعال است: روی پورت خروجی اتاق مبدأ و سپس پورت ورودی اتاق مقصد کلیک کنید',
      canvasEmptyNoWfTitle: 'هنوز ورک‌فلویی در این فضا ندارید',
      canvasEmptyNoWfDesc: 'اولین ورک‌فلو را بسازید تا بتوانید اتاق‌ها، ایجنت‌ها و ابزارهای واقعی را روی بوم طراحی کنید.',
      canvasEmptyNoWfBtn: '+ ساخت اولین ورک‌فلو',
      canvasEmptyNoRoomsTitle: 'ورک‌فلو «{name}» خالی است',
      canvasEmptyNoRoomsDesc: 'اولین اتاق کار خودتان را بسازید، یا از «بهم بگو تا بسازم» بخواهید اتاق‌ها و بات‌ها را برای شما پیشنهاد دهد.',
      canvasEmpty3dBtn: 'مشاهده زمین سه‌بعدی',
      canvasAddBotBtn: '+ افزودن ایجنت و ابزار',
      canvasPortInTitle: 'پورت ورودی — کلیک برای پایان اتصال',
      canvasPortOutTitle: 'پورت خروجی — کلیک برای شروع اتصال به اتاق بعدی',
      canvasEdgeCutTitle: 'برای قطع این اتصال کلیک کنید',

      // Chat
      chatRoomsHead: 'اتاق‌های کار',
      chatNoRooms: 'هنوز اتاقی ساخته نشده است.',
      chatNoSelection: 'اتاقی انتخاب نشده است',
      chatNoSelectionSub: 'ابتدا در طراح گرافیکی یا «بهم بگو تا بسازم» یک اتاق و ایجنت بسازید',
      chatEmptyState: 'برای شروع گفت‌وگو ابتدا یک اتاق کار و ابزار بسازید.',
      chatGoCanvas: 'ساخت اتاق در طراح گرافیکی',
      chatShow3d: 'نمایش اتاق در سه‌بعدی',
      chatAutoTool: 'انتخاب خودکار ایجنت و ابزار',
      chatToolPrefix: 'ابزار: {name}',
      chatNoDoc: 'بدون سند پیوست',
      chatDocPrefix: 'سند: {title}',
      chatAttachedDoc: 'سند پیوست: {title}',
      chatStartPrompt: 'گفت‌وگو با «{title}» را آغاز کنید. می‌توانید یک ابزار مشخص و یک سند از پایگاه دانش پیوست کنید.',
      chatInputPlaceholder: 'درخواست خود را برای این اتاق کار بنویسید...',
      chatSend: 'ارسال',
      chatSaveDoc: 'ذخیره در پایگاه دانش',
      chatCopyReply: 'کپی پاسخ',
      chatSavedDocTitle: 'خروجی {title}.md',
      chatBasedOnDoc: 'بر اساس سند «{title}»:',

      // Runs & Approvals
      runsSearchPlaceholder: 'جست‌وجو در اجراها و موضوع‌ها...',
      runsFilterAll: 'همه',
      runsFilterPending: 'در انتظار تأیید',
      runsFilterApproved: 'تأییدشده',
      runsFilterRevision: 'نیازمند اصلاح',
      runsEmptyList: 'هنوز اجرایی در این فضا ثبت نشده است.',
      runsEmptyDetail: 'پس از اجرای یک ورک‌فلو، گزارش خروجی‌ها و صف تأیید اینجا نمایش داده می‌شود.',
      runsCopyReport: 'کپی گزارش',
      runsDownloadMd: 'دانلود فایل Markdown',
      runsReviewBoxTitle: 'وضعیت تأیید و بازبینی انسانی',
      runsReviewPlaceholder: 'یادداشت بازبینی یا دستورالعمل اصلاح برای تیم...',
      runsSendRevision: 'ارسال برای اصلاح',

      // Library
      libTitle: 'پایگاه دانش و کاتالوگ ابزارها',
      libSub: 'اسناد مرجع سازمان را به اتاق‌های کار متصل کنید و ابزارهای واقعی را به هر تیم بیفزایید',
      libDocsTab: 'اسناد پایگاه دانش',
      libToolsTab: 'کاتالوگ ابزارها و ایجنت‌ها',
      libAddDocBtn: '+ افزودن سند',
      thDocTitle: 'عنوان سند',
      thDocType: 'نوع',
      thDocRooms: 'اتاق‌های متصل',
      thDocUpdated: 'به‌روزرسانی',
      libNoDocsRow: 'هنوز سندی در این فضا ثبت نشده است.',
      libNoDocsDetail: 'سندی برای نمایش وجود ندارد. با «+ افزودن سند» اولین سند خود را اضافه کنید.',
      libDocAccessLabel: 'دسترسی اتاق‌های کار به این سند',
      libNoRoomsAccess: 'هنوز اتاقی در ورک‌فلو فعال نیست.',
      libInstallInRoom: 'نصب در اتاق:',
      libCreateRoomFirstOpt: 'ابتدا اتاق بسازید',
      libAddCustomBot: '+ افزودن ایجنت و ابزار سفارشی',
      libInstallBtn: 'افزودن به اتاق',
      libQuickTestBtn: 'تست سریع',
      catAll: 'همه',

      // Dialogs
      cancel: 'انصراف',
      close: 'بستن',
      saveChanges: 'ذخیره تغییرات',
      dlgAddRoomTitle: 'ساخت اتاق کار جدید',
      dlgRoomName: 'نام اتاق / تیم',
      dlgRoomNamePh: 'مثلاً: تیم پژوهش محصول',
      dlgRoomRole: 'تخصص و مأموریت اتاق',
      dlgRoomRolePh: 'مثلاً: تحلیل مصاحبه‌های کاربری و رصد بازار',
      dlgRoomTheme: 'رنگ هویت اتاق',
      dlgRoomFrom: 'اتصال ورودی از اتاق قبلی',
      dlgRoomSlot: 'موقعیت در استودیو سه‌بعدی',
      dlgRoomSlotAuto: 'انتخاب خودکار جایگاه',
      dlgRoomStartEmpty: 'شروع با اتاق خالی (ایجنت‌ها و ابزارها را خودم اضافه می‌کنم)',
      dlgRoomSubmit: 'ساخت اتاق کار',
      dlgRoomTemplates: 'یا ساخت سریع با قالب آماده (همراه با ابزارهای متصل)',
      dlgAddBotTitle: 'افزودن ایجنت و ابزار جدید',
      dlgBotDefaultName: 'ایجنت و ابزار جدید',
      dlgBotDefaultDesc: 'این ایجنت وظیفه مشخص‌شده را با ابزار متصل اجرا می‌کند',
      dlgBotName: 'نام ایجنت / ابزار',
      dlgBotNamePh: 'مثلاً: تحلیلگر SQL (Mixpanel)',
      dlgBotTargetRoom: 'قرارگیری در اتاق',
      dlgBotCharacter: 'نقش و کاراکتر ایجنت در فضای سه‌بعدی',
      dlgBotToolKind: 'ابزار اصلی متصل به ایجنت',
      dlgBotDesc: 'مأموریت و دستورالعمل اجرایی',
      dlgBotDescPh: 'مثلاً: تحلیل قیف تبدیل هفته گذشته و ارسال خلاصه به Slack',
      dlgBotSubmit: 'افزودن به اتاق',
      dlgAddWsTitle: 'ساخت فضای کاری جدید',
      dlgWsName: 'نام فضای کاری',
      dlgWsNamePh: 'مثلاً: تیم بازاریابی',
      dlgWsWf: 'نام اولین ورک‌فلو (اختیاری)',
      dlgWsWfPh: 'مثلاً: کمپین بهار',
      dlgWsOwner: 'نام مدیر / سازنده',
      dlgWsOwnerPh: 'مثلاً: علی کریمی',
      dlgWsRole: 'سمت',
      dlgWsRolePh: 'مثلاً: مدیر رشد',
      dlgWsSubmit: 'ساخت فضای کاری',
      dlgAddWfTitle: 'ساخت ورک‌فلو جدید',
      dlgWfName: 'نام ورک‌فلو',
      dlgWfNamePh: 'مثلاً: تولید محتوای محصول',
      dlgWfBrief: 'موضوع یا هدف پیش‌فرض (اختیاری)',
      dlgWfBriefPh: 'مثلاً: معرفی نسخه جدید سرویس ابری',
      dlgWfSubmit: 'ساخت ورک‌فلو',
      dlgAddDocTitle: 'افزودن سند به پایگاه دانش',
      dlgDocTitle: 'عنوان سند',
      dlgDocTitlePh: 'مثلاً: گزارش مصاحبه مشتریان سازمانی.md',
      dlgDocType: 'نوع سند',
      dlgDocContent: 'محتوای سند (در دسترس اتاق‌های کار انتخاب‌شده)',
      dlgDocContentPh: 'متن، خلاصه داده‌ها یا دستورالعمل‌های پروژه را بنویسید...',
      dlgDocSubmit: 'ذخیره در پایگاه دانش',
      docTypeStrategy: 'سند راهبردی',
      docTypeResearch: 'داده پژوهش',
      docTypeBrand: 'راهنمای برند',
      docTypeMetrics: 'گزارش عددی',
      docTypeNote: 'یادداشت پروژه',
      dlgPalettePh: 'جست‌وجو در اتاق‌ها، بخش‌ها، ورک‌فلوها و اسناد...',
      palSectionMeta: 'بخش پلتفرم',
      palRoomMeta: 'اتاق کار سه‌بعدی',
      palWfMeta: 'ورک‌فلو',
      palDocMeta: 'سند پایگاه دانش',
      palEmpty: 'موردی یافت نشد.',
      dlgSettingsTitle: 'تنظیمات فضای کاری',
      setOrgName: 'نام فضای کاری',
      setUserName: 'نام کاربر',
      setUserRole: 'سمت',
      setLang: 'زبان رابط کاربری',
      setSimSpeed: 'سرعت شبیه‌سازی اجرای اتاق‌ها',
      setSpeedNormal: 'واقع‌گرایانه (نمایش کامل جریان داده‌ها)',
      setSpeedFast: 'سریع (برای تست فوری خروجی‌ها)',
      setApprovalTitle: 'دروازه تأیید انسانی قبل از نهایی‌شدن',
      setApprovalSub: 'اجراهای جدید با وضعیت «در انتظار تأیید» وارد کارتابل می‌شوند',
      setResetEmpty: 'شروع از صفحه خالی',
      setLoadSample: 'بارگذاری نمونه',

      // Statuses
      status_pending_review: 'در انتظار تأیید',
      status_approved: 'تأیید شده',
      status_needs_revision: 'نیازمند اصلاح',
      status_running: 'در حال اجرا',
      toolStatus_idle: 'آماده',
      toolStatus_running: 'در حال اجرا',
      toolStatus_done: 'تکمیل شد',
      toolStatus_disabled: 'خاموش',

      // Toasts
      toastWsSwitched: 'فضای کاری «{name}» فعال شد',
      toastApproved: 'خروجی با موفقیت تأیید و نهایی شد',
      toastRevision: 'وضعیت به «نیازمند اصلاح» تغییر کرد',
      toastEdgeCut: 'اتصال بین دو اتاق قطع شد',
      toastEdgeAdded: 'مسیر ورک‌فلو بین دو اتاق متصل شد',
      toastToolDeleted: 'ابزار از اتاق حذف شد',
      toastRoomDeleted: 'اتاق کار حذف شد',
      toastRoomDeletedNamed: 'اتاق «{name}» حذف شد',
      toastBotReady: 'خروجی «{name}» آماده شد',
      toastBuildWsFirst: 'ابتدا فضای کاری خودتان را بسازید',
      toastRunStopped: 'اجرای ورک‌فلو متوقف شد',
      toastCreateWfFirst: 'ابتدا یک ورک‌فلو بسازید',
      toastCreateRoomFirst: 'ابتدا حداقل یک اتاق کار بسازید',
      toastAddToolFirst: 'ابتدا حداقل یک ابزار یا ایجنت فعال به اتاق‌ها اضافه کنید',
      toastRunDoneApproval: 'اجرا تکمیل شد و برای تأیید به کارتابل ارسال شد',
      toastRunDone: 'ورک‌فلو با موفقیت اجرا و ثبت شد',
      toastSampleLoaded: 'پروژه نمونه با موفقیت بارگذاری شد',
      toastClearedAll: 'تمام داده‌ها پاک شد — آماده ساخت از صفر',
      toastWsCreated: 'فضای کاری «{name}» ساخته شد',
      toastWsCreatedOnboard: 'فضای کاری «{name}» ساخته شد — حالا اولین اتاق را بسازید',
      toastWfCreated: 'ورک‌فلو «{name}» ساخته شد',
      toastRoomCreated: 'اتاق «{name}» ساخته شد',
      toastBotAdded: 'ایجنت «{name}» به اتاق اضافه شد',
      toastToolInstalled: 'ابزار «{tool}» به «{room}» اضافه شد',
      toastDocAdded: 'سند جدید به پایگاه دانش اضافه شد',
      toastDocDeleted: 'سند از پایگاه دانش حذف شد',
      toastMsgSavedDoc: 'پاسخ در پایگاه دانش ذخیره شد',
      toastCopied: 'کپی شد',
      toastReportCopied: 'گزارش کامل کپی شد',
      toastMdDownloaded: 'فایل Markdown دانلود شد',
      toastSettingsSaved: 'تنظیمات فضای کاری ذخیره شد',
      toastPickTargetPort: 'حالا روی پورت ورودی اتاق مقصد کلیک کنید',
      toastPickSourcePortFirst: 'ابتدا پورت خروجی اتاق مبدأ را کلیک کنید',
      toastRoomsFull: 'ظرفیت همه اتاق‌ها تکمیل است (حداکثر ۴ ابزار در هر اتاق)',
      toastLangSwitched: 'زبان رابط کاربری به فارسی تغییر کرد',

      // Creative 3D Studio Dock, Atmospheres & Cameras
      studioDockAtmos: 'نورپردازی',
      studioAtmosNocturne: 'آتلیه شبانه',
      studioAtmosDaylight: 'روز روشن',
      studioAtmosSunset: 'غروب طلایی',
      studioCamOverview: 'ایزومتریک',
      studioCamWalk: 'قدم‌زدن',
      studioCamTop: 'پلان بالا',
      studioAutoOrbit: 'چرخش خودکار',
      studioSoundOn: 'صدای محیط',
      studioSoundOff: 'بی‌صدا',
      studioZenHide: 'نمای خلوت',
      studioZenShow: 'نمایش کنترل‌ها',
      studioThemeBtn: 'تغییر رنگ اتاق',
      toastThemeChanged: 'هویت رنگی اتاق «{name}» تغییر کرد',
      toastSoundEnabled: 'صدای آرام محیط استودیو فعال شد',
      toastSoundMuted: 'صدای محیط استودیو خاموش شد',

      // 2D Canvas Creative Controls
      canvasZoomReset: '۱۰۰٪',
      canvasQuickRunRoom: 'اجرای سریع این اتاق',
      canvasCycleTheme: 'تغییر رنگ هویت',
      toastRoomQuickDone: 'اجرای سریع اتاق «{name}» تکمیل شد',

      // Overview Blueprint & Metrics
      ovBlueprintTitle: 'نقشه زنده جریان کار',
      ovBlueprintSub: 'مسیر حرکت خروجی‌ها بین اتاق‌های کار — برای ورود سه‌بعدی روی هر اتاق کلیک کنید',
      ovKpiCapacity: '{pct}٪ ظرفیت اتاق‌ها',
      ovKpiEnabledRatio: '{pct}٪ ابزارها فعال',
      ovKpiApprovalRate: '{pct}٪ تأییدشده',

      // Chat Crew & Quick Prompts
      chatCrewLabel: 'تیم فعال اتاق',
      chatCrewAll: 'خودکار',
      chatPromptsLabel: 'پیشنهادهای سریع گفتگو',

      // Runs Timeline & Architect Blueprint
      runsTimelineTitle: 'مسیر اجرای مراحل',
      archBlueprintLabel: 'معماری پیشنهادی جریان کار',
    },

    en: {
      appTitle: 'Nova Studio — 3D Agent Office & Workflow Architect',
      appDesc: 'Nova Studio — Multi-agent workspace platform, AI architect, workflow canvas, and 3D team studio',
      brandName: 'Nova Studio',
      noWorkspace: 'No Workspace',
      readyFromScratch: 'Ready to build',
      customWorkspace: 'Custom Workspace',
      newUser: 'New Member',
      guestUser: 'Guest User',
      workspaceCreator: 'Workspace Lead',
      workflowDesigner: 'Workflow Architect',
      newWorkspaceStart: 'Create New Workspace',
      memberCount: '{n} members',
      roomCount: '{n} rooms',
      botCount: '{n} bots',
      activeToolsCount: '{n} active tools',
      connectedRoomsCount: '{n} linked rooms',
      connectedToolsCount: '{n} linked tools',
      edgesCount: '{n} links',
      emptyCanvasTag: 'Empty canvas',
      stageLabel: 'Stage {n}',
      fromRoom: 'From {title}',
      toRoom: 'To {title}',
      byUser: 'by {name}',
      now: 'Just now',
      secondsDuration: '{n}s',
      outOfFour: '{n} / 4',
      waveProgress: '{done} of {total} stages',
      capacityFull: 'Room capacity reached (4 tools)',
      noToolsYet: 'No agents or tools added yet',
      noWorkspaceYetHint: 'Create a workspace first',
      noWorkflowYetHint: 'No workflows yet',
      newWorkspaceBtn: '+ New Workspace',
      newWorkflowShort: '+ New',
      newWorkflowBtn: '+ New Workflow',

      // Sidebar Nav
      navArchitect: 'Tell Me to Build',
      navCanvas: 'Graph Builder',
      navStudio3d: '3D Studio',
      navOverview: 'Overview',
      navChat: 'Room Chat',
      navRuns: 'Runs & Approvals',
      navLibrary: 'Knowledge & Tools',
      sidebarWorkflows: 'Active Workflows',
      quickSearch: 'Quick Search',
      desk2d: '2D Workbench',
      searchPlaceholder: 'Search rooms, workflows, and docs...',
      runWorkflow: 'Run Workflow',
      stopRun: 'Stop Run',
      openMenuAria: 'Open menu',
      mainNavAria: 'Main platform navigation',

      // Onboarding
      onboardEyebrow: 'Multi-Agent Workspace Architecture',
      onboardTitle: 'Design your workspace from scratch or with a prompt',
      onboardSub:
        'Assemble specialized agent rooms and tool pipelines visually, or talk with Tell Me to Build to architect your workspace, rooms, and bots interactively.',
      onboardWsName: 'Workspace Name',
      onboardWsPlaceholder: 'e.g., Nova Product Studio',
      onboardWfName: 'First Workflow Name',
      onboardWfPlaceholder: 'e.g., Product Launch Pipeline',
      onboardUserName: 'Your Name (optional)',
      onboardUserPlaceholder: 'e.g., Sara Mohammadi',
      onboardSubmit: 'Create Workspace & Open Builder',
      onboardSample: 'Load Sample Project',
      onboardArchitectCta: 'Build with a Prompt (Tell Me to Build)',
      onboardArchitectHint: 'Describe the team, room, or bot you need — discuss, refine, and add it directly to your workspace.',
      onboardErrRequired: 'Please enter both a workspace name and your first workflow name.',
      onboardPoint1Title: '2D Graph Builder + 3D Studio',
      onboardPoint1Desc: 'Every room and agent bot syncs live across the workflow graph and interactive 3D studio.',
      onboardPoint2Title: 'Conversational AI Architect',
      onboardPoint2Desc: 'Prompt what you want to build, iterate in chat, and apply rooms, bots, or full workspaces in one click.',
      onboardPoint3Title: 'Full Bilingual Support (FA / EN)',
      onboardPoint3Desc: 'Switch effortlessly between English (LTR) and Persian (RTL) across every view and diagram.',

      // Architect ("Tell Me to Build")
      archTitle: 'Tell Me to Build',
      archSub: 'Describe a room, agent bot, workflow, or full workspace — I will analyze your prompt, discuss options, and propose ready-to-add blueprints.',
      archNewSession: 'New Session',
      archContextTitle: 'Current Workspace Context',
      archStartersTitle: 'Quick Prompt Starters',
      archInputPlaceholder: 'e.g., Build an SEO & Content room with 3 bots, or add a SQL analyst bot to my Data room...',
      archSend: 'Analyze & Propose',
      archThinking: 'Analyzing your prompt and drafting architecture...',
      archEmptyTitle: 'What would you like to build?',
      archEmptyDesc: 'Tell me your goal in plain language. I will ask clarifying questions if needed and propose structured rooms, agent bots, workflows, or full workspaces you can add in one click.',
      archIntentRoom: 'Room Proposal',
      archIntentBot: 'Agent Bot Proposal',
      archIntentWorkflow: 'Workflow Proposal',
      archIntentWorkspace: 'Full Workspace Proposal',
      archIntentClarify: 'Discovery & Discussion',
      archTargetRoomLabel: 'Add into room:',
      archConnectFromLabel: 'Connect input from:',
      archNoUpstream: 'Start node (no upstream link)',
      archApplyBot: 'Add Bot to Room',
      archApplyRoom: 'Add Room to Workspace',
      archApplyWorkflow: 'Add Workflow to Workspace',
      archApplyWorkspace: 'Create Full Workspace',
      archApplied: 'Added ✓',
      archOpenCanvas: 'View in Builder',
      archOpen3d: 'Open 3D Studio',
      archRetry: 'Retry',
      archAnalysisLabel: 'Prompt Analysis',
      archFollowUpLabel: 'Continue refining:',
      archNoRoomsForBot: 'Create a room first (or ask me to propose a room too)',
      archNoWsHint: 'You do not have an active workspace yet. Describe your team and I will propose a complete workspace.',
      archRoomsPreview: '{n} rooms · {b} bots',
      archBotAppliedToast: 'Bot "{name}" added to "{room}"',
      archRoomAppliedToast: 'Room "{name}" added to workspace',
      archWfAppliedToast: 'Workflow "{name}" created',
      archWsAppliedToast: 'Workspace "{name}" created and activated',
      archStarter1: 'Create a full SaaS startup workspace with Research, Product Design, and Growth rooms',
      archStarter2: 'Add an Engineering QA room with a GitHub PR reviewer and Sentry monitor bot',
      archStarter3: 'Propose a competitor intelligence bot I can add to my research room',
      archStarter4: 'Design an SEO content workflow from keyword research to Slack publishing',
      archErrNetwork: 'Could not reach the AI Architect service.',
      archErrMissingKey: 'Gemini API key is not configured in Settings > Secrets.',

      // Overview
      ovTitle: 'Workspace Overview',
      ovSubWithWs: 'Workspace "{ws}" — manage multi-agent rooms, tools, and workflow approval queues',
      ovSubDefault: 'Manage multi-agent rooms, deliverable approvals, and team workflow runs',
      ovEnter3d: 'Open 3D Studio',
      ovAddRoom: '+ New Room',
      ovQuickBriefPlaceholder: 'Enter a topic or goal to run your connected agent rooms automatically...',
      ovStartRun: 'Start Workflow Run',
      ovNoWorkflowOpt: 'Create a workflow first',
      ovKpiWf: 'Active Workflows',
      ovKpiWfSub: '{n} rooms in active workflow',
      ovKpiWfReady: 'Ready to build',
      ovKpiTools: 'Ready Agents & Tools',
      ovKpiToolsSub: 'Connected across specialized rooms',
      ovKpiPending: 'Pending Human Approval',
      ovKpiPendingSub: 'Ready for review & publish',
      ovKpiRuns: 'Recorded Runs',
      ovKpiRunsSub: '{n} docs in knowledge base',
      ovApprovalsTitle: 'Approval & Review Queue',
      ovSeeAllRuns: 'View all runs',
      ovAllApproved: 'All queued deliverables have been reviewed and approved.',
      ovNoRunsYet: 'No workflow runs have been recorded yet.',
      ovOpenCanvasBtn: 'Open Graph Builder',
      ovApproveBtn: 'Approve & Finalize',
      ovInspectBtn: 'Full Review',
      ovReviseBtn: 'Needs Revision',
      ovRecentRuns: 'Recent Workflow Runs',
      thSubject: 'Run Brief',
      thWorkflow: 'Workflow',
      thStatus: 'Status',
      thTime: 'Time',
      ovActiveRooms: 'Active Workflow Rooms',
      ov3dView: '3D View',
      ovNoRoomsYet: 'No rooms have been created in this workflow yet.',
      ovCreateFirstRoom: '+ Create First Room',
      ovRoom3dBtn: '3D Room',
      ovChatBtn: 'Chat',
      ovConnectedDocs: 'Linked Knowledge Docs',
      ovManageDocs: 'Manage Docs',
      ovNoDocsYet: 'No documents added to this workspace yet.',
      ovAddDocBtn: '+ Add Document',
      ovViewBtn: 'Inspect',

      // 3D Studio
      studioBriefPlaceholder: 'Workflow brief...',
      studioConnectRooms: 'Connect Rooms',
      studioNewRoom: '+ New Room',
      studioFitCamera: 'Top Overview',
      studioZoomIn: 'Zoom In',
      studioZoomOut: 'Zoom Out',
      studioPromptBtn: 'Build with Prompt',
      studioNoWfOpt: 'No Workflow',
      studioBannerNoWf: 'Create a workflow first to place rooms in the 3D studio',
      studioBannerConnectFrom: 'Source: "{title}" — now click the destination room',
      studioBannerConnectPick: 'Connect mode: select a source room, then a destination room',
      studioBannerDone: 'Done',
      studioBannerRoomHint: '{title} · click any agent bot to run it live',
      studioBannerBackAll: 'Back to Campus',
      studioBannerEmpty: 'Studio floor is empty — click any "+ Add Room" bay to place a room',
      studioBannerAddRoom: '+ Add Room',
      studioEmptySlotTag: '+ Add Room ({n})',
      inspectorToolsTab: 'Agents & Tools',
      inspectorConnTab: 'Connections',
      inspectorOutTab: 'Outputs',
      inspectorChatBtn: 'Chat with Room',
      inspectorOverviewBtn: 'Overview',
      inspectorNoTools: 'No agents or tools have been added to this room yet.',
      inspectorAddBotBtn: '+ Add Agent / Tool',
      inspectorCatalogBtn: 'Tool Catalog',
      inspectorRunTool: 'Run Tool',
      inspectorDelete: 'Remove',
      inspectorInputs: 'Inputs ({n})',
      inspectorOutputs: 'Outputs ({n})',
      inspectorDisconnect: 'Unlink',
      inspectorStartNode: 'Workflow entry point (receives brief directly)',
      inspectorEndNode: 'Terminal stage (delivers output to approval queue)',
      inspectorConnectBtn: 'Connect',
      inspectorDeleteRoom: 'Delete room from workflow',
      inspectorNoOutputs: 'No output recorded yet. Click "Run Tool" or "Run Workflow".',
      runPanelLive: 'Live Workflow Run',
      runPanelResult: 'Workflow Run Result',
      runPanelArchive: 'Open in Approvals',
      runPanelCopy: 'Copy Output',

      // 2D Canvas
      canvasConnectBtn: 'Connect Rooms',
      canvasAddRoomBtn: '+ New Room',
      canvasTo3dBtn: '3D View',
      canvasPromptBtn: 'Build with Prompt',
      canvasBannerFrom: 'Linking from "{title}" — click the input port or card of the destination room',
      canvasBannerPick: 'Connect mode active: click a source room output port, then a target room input port',
      canvasEmptyNoWfTitle: 'No workflows in this workspace yet',
      canvasEmptyNoWfDesc: 'Create your first workflow to design rooms, agents, and live tool pipelines on the canvas.',
      canvasEmptyNoWfBtn: '+ Create First Workflow',
      canvasEmptyNoRoomsTitle: 'Workflow "{name}" is empty',
      canvasEmptyNoRoomsDesc: 'Add your first agent room manually, or ask Tell Me to Build to design rooms and bots for you.',
      canvasEmpty3dBtn: 'View 3D Floor',
      canvasAddBotBtn: '+ Add Agent / Tool',
      canvasPortInTitle: 'Input port — click to finish connection',
      canvasPortOutTitle: 'Output port — click to start connection to next room',
      canvasEdgeCutTitle: 'Click to disconnect this link',

      // Chat
      chatRoomsHead: 'Agent Rooms',
      chatNoRooms: 'No rooms created yet.',
      chatNoSelection: 'No room selected',
      chatNoSelectionSub: 'Create a room in Graph Builder or Tell Me to Build first',
      chatEmptyState: 'Create a room and add a tool to start chatting.',
      chatGoCanvas: 'Create Room in Builder',
      chatShow3d: 'Inspect in 3D',
      chatAutoTool: 'Auto-select agent & tool',
      chatToolPrefix: 'Tool: {name}',
      chatNoDoc: 'No attached document',
      chatDocPrefix: 'Doc: {title}',
      chatAttachedDoc: 'Attached: {title}',
      chatStartPrompt: 'Start a conversation with "{title}". You can pick a specific tool and attach a knowledge document.',
      chatInputPlaceholder: 'Write a request for this agent room...',
      chatSend: 'Send',
      chatSaveDoc: 'Save to Knowledge Base',
      chatCopyReply: 'Copy Reply',
      chatSavedDocTitle: '{title} Output.md',
      chatBasedOnDoc: 'Based on "{title}":',

      // Runs & Approvals
      runsSearchPlaceholder: 'Search runs, briefs, or authors...',
      runsFilterAll: 'All',
      runsFilterPending: 'Pending Review',
      runsFilterApproved: 'Approved',
      runsFilterRevision: 'Needs Revision',
      runsEmptyList: 'No workflow runs recorded in this workspace yet.',
      runsEmptyDetail: 'After running a workflow, full deliverables and approval controls will appear here.',
      runsCopyReport: 'Copy Report',
      runsDownloadMd: 'Download Markdown',
      runsReviewBoxTitle: 'Human Approval & Review',
      runsReviewPlaceholder: 'Add review notes or revision instructions for the team...',
      runsSendRevision: 'Request Revision',

      // Library
      libTitle: 'Knowledge Base & Tool Catalog',
      libSub: 'Connect reference documents to agent rooms and install real specialized tools on any team',
      libDocsTab: 'Knowledge Docs',
      libToolsTab: 'Tools & Agents Catalog',
      libAddDocBtn: '+ Add Document',
      thDocTitle: 'Document Title',
      thDocType: 'Type',
      thDocRooms: 'Linked Rooms',
      thDocUpdated: 'Updated',
      libNoDocsRow: 'No documents in this workspace yet.',
      libNoDocsDetail: 'No document selected. Click "+ Add Document" to create your first reference doc.',
      libDocAccessLabel: 'Room Access Permissions',
      libNoRoomsAccess: 'No rooms exist in the active workflow yet.',
      libInstallInRoom: 'Install in room:',
      libCreateRoomFirstOpt: 'Create a room first',
      libAddCustomBot: '+ Custom Agent / Tool',
      libInstallBtn: 'Add to Room',
      libQuickTestBtn: 'Quick Test',
      catAll: 'All',

      // Dialogs
      cancel: 'Cancel',
      close: 'Close',
      saveChanges: 'Save Changes',
      dlgAddRoomTitle: 'Create New Agent Room',
      dlgRoomName: 'Room / Team Name',
      dlgRoomNamePh: 'e.g., Product Research Team',
      dlgRoomRole: 'Room Specialty & Mission',
      dlgRoomRolePh: 'e.g., User interviews and competitive market intelligence',
      dlgRoomTheme: 'Room Identity Color',
      dlgRoomFrom: 'Connect Input From',
      dlgRoomSlot: '3D Studio Bay Position',
      dlgRoomSlotAuto: 'Auto-assign bay',
      dlgRoomStartEmpty: 'Start empty (I will add agents and tools myself)',
      dlgRoomSubmit: 'Create Room',
      dlgRoomTemplates: 'Or quick-create from a ready template (with linked tools)',
      dlgAddBotTitle: 'Add New Agent & Tool',
      dlgBotDefaultName: 'New Agent Bot',
      dlgBotDefaultDesc: 'This agent executes the defined mission using its linked tool',
      dlgBotName: 'Agent / Tool Name',
      dlgBotNamePh: 'e.g., SQL Analyst (Mixpanel)',
      dlgBotTargetRoom: 'Assign to Room',
      dlgBotCharacter: '3D Agent Character & Role',
      dlgBotToolKind: 'Primary Connected Tool',
      dlgBotDesc: 'Mission & Execution Instructions',
      dlgBotDescPh: 'e.g., Analyze weekly conversion funnel and post summary to Slack',
      dlgBotSubmit: 'Add to Room',
      dlgAddWsTitle: 'Create New Workspace',
      dlgWsName: 'Workspace Name',
      dlgWsNamePh: 'e.g., Growth Marketing Team',
      dlgWsWf: 'First Workflow Name (optional)',
      dlgWsWfPh: 'e.g., Q4 Launch Campaign',
      dlgWsOwner: 'Owner / Creator Name',
      dlgWsOwnerPh: 'e.g., Alex Morgan',
      dlgWsRole: 'Role',
      dlgWsRolePh: 'e.g., Head of Product',
      dlgWsSubmit: 'Create Workspace',
      dlgAddWfTitle: 'Create New Workflow',
      dlgWfName: 'Workflow Name',
      dlgWfNamePh: 'e.g., Product Content Engine',
      dlgWfBrief: 'Default Brief or Goal (optional)',
      dlgWfBriefPh: 'e.g., Launch announcement for Cloud v2',
      dlgWfSubmit: 'Create Workflow',
      dlgAddDocTitle: 'Add Knowledge Document',
      dlgDocTitle: 'Document Title',
      dlgDocTitlePh: 'e.g., Enterprise Customer Interviews.md',
      dlgDocType: 'Document Type',
      dlgDocContent: 'Document Content (available to linked agent rooms)',
      dlgDocContentPh: 'Paste notes, research findings, or brand guidelines...',
      dlgDocSubmit: 'Save to Knowledge Base',
      docTypeStrategy: 'Strategy Doc',
      docTypeResearch: 'Research Data',
      docTypeBrand: 'Brand Guide',
      docTypeMetrics: 'Metrics Report',
      docTypeNote: 'Project Note',
      dlgPalettePh: 'Search rooms, sections, workflows, and documents...',
      palSectionMeta: 'Section',
      palRoomMeta: '3D Agent Room',
      palWfMeta: 'Workflow',
      palDocMeta: 'Knowledge Doc',
      palEmpty: 'No matching results.',
      dlgSettingsTitle: 'Workspace Settings',
      setOrgName: 'Workspace Name',
      setUserName: 'Your Name',
      setUserRole: 'Role',
      setLang: 'Interface Language',
      setSimSpeed: 'Workflow Simulation Speed',
      setSpeedNormal: 'Realistic (full data packet flow)',
      setSpeedFast: 'Fast (instant output testing)',
      setApprovalTitle: 'Human approval gate before finalizing',
      setApprovalSub: 'New workflow runs enter the queue as "Pending Review"',
      setResetEmpty: 'Start from Empty Slate',
      setLoadSample: 'Load Sample Project',

      // Statuses
      status_pending_review: 'Pending Review',
      status_approved: 'Approved',
      status_needs_revision: 'Needs Revision',
      status_running: 'Running',
      toolStatus_idle: 'Ready',
      toolStatus_running: 'Running',
      toolStatus_done: 'Completed',
      toolStatus_disabled: 'Paused',

      // Toasts
      toastWsSwitched: 'Switched to workspace "{name}"',
      toastApproved: 'Deliverable approved and finalized',
      toastRevision: 'Status updated to "Needs Revision"',
      toastEdgeCut: 'Connection removed between rooms',
      toastEdgeAdded: 'Workflow link connected between rooms',
      toastToolDeleted: 'Tool removed from room',
      toastRoomDeleted: 'Room removed from workflow',
      toastRoomDeletedNamed: 'Room "{name}" removed',
      toastBotReady: 'Output from "{name}" is ready',
      toastBuildWsFirst: 'Create your workspace first',
      toastRunStopped: 'Workflow run stopped',
      toastCreateWfFirst: 'Create a workflow first',
      toastCreateRoomFirst: 'Create at least one room first',
      toastAddToolFirst: 'Enable or add at least one agent tool first',
      toastRunDoneApproval: 'Run completed and sent to approval queue',
      toastRunDone: 'Workflow executed and recorded',
      toastSampleLoaded: 'Sample project loaded',
      toastClearedAll: 'All data cleared — ready to build from scratch',
      toastWsCreated: 'Workspace "{name}" created',
      toastWsCreatedOnboard: 'Workspace "{name}" created — add your first room',
      toastWfCreated: 'Workflow "{name}" created',
      toastRoomCreated: 'Room "{name}" created',
      toastBotAdded: 'Agent "{name}" added to room',
      toastToolInstalled: 'Tool "{tool}" added to "{room}"',
      toastDocAdded: 'Document added to knowledge base',
      toastDocDeleted: 'Document removed from knowledge base',
      toastMsgSavedDoc: 'Reply saved to knowledge base',
      toastCopied: 'Copied to clipboard',
      toastReportCopied: 'Full report copied',
      toastMdDownloaded: 'Markdown report downloaded',
      toastSettingsSaved: 'Workspace settings saved',
      toastPickTargetPort: 'Now click the input port of the target room',
      toastPickSourcePortFirst: 'Click a source room output port first',
      toastRoomsFull: 'All rooms are at max capacity (4 tools per room)',
      toastLangSwitched: 'Interface language switched to English',

      // Creative 3D Studio Dock, Atmospheres & Cameras
      studioDockAtmos: 'Atmosphere',
      studioAtmosNocturne: 'Nocturne',
      studioAtmosDaylight: 'Daylight',
      studioAtmosSunset: 'Golden Hour',
      studioCamOverview: 'Isometric',
      studioCamWalk: 'Walkthrough',
      studioCamTop: 'Floor Plan',
      studioAutoOrbit: 'Auto-Orbit',
      studioSoundOn: 'Sound On',
      studioSoundOff: 'Muted',
      studioZenHide: 'Clean View',
      studioZenShow: 'Show Controls',
      studioThemeBtn: 'Change Room Theme',
      toastThemeChanged: 'Updated theme color for "{name}"',
      toastSoundEnabled: 'Ambient studio audio enabled',
      toastSoundMuted: 'Ambient studio audio muted',

      // 2D Canvas Creative Controls
      canvasZoomReset: '100%',
      canvasQuickRunRoom: 'Quick-run this room',
      canvasCycleTheme: 'Cycle room theme color',
      toastRoomQuickDone: 'Quick run finished for "{name}"',

      // Overview Blueprint & Metrics
      ovBlueprintTitle: 'Live Workflow Blueprint',
      ovBlueprintSub: 'How outputs travel across your agent rooms — click any room to jump into 3D',
      ovKpiCapacity: '{pct}% room capacity',
      ovKpiEnabledRatio: '{pct}% tools active',
      ovKpiApprovalRate: '{pct}% approved',

      // Chat Crew & Quick Prompts
      chatCrewLabel: 'Active Room Crew',
      chatCrewAll: 'Auto',
      chatPromptsLabel: 'Quick Prompts',

      // Runs Timeline & Architect Blueprint
      runsTimelineTitle: 'Execution Stage Timeline',
      archBlueprintLabel: 'Proposed Workflow Blueprint',
    },
  };

  const ACCESSORY_LABELS = {
    fa: {
      glasses: 'ایجنت پژوهشگر',
      hexhud: 'ایجنت تحلیل‌گر داده',
      beret: 'ایجنت طراح محصول',
      headphones: 'ایجنت محتوا و ارتباطات',
      sprout: 'ایجنت مدیر محصول',
      radar: 'ایجنت رشد و بازار',
      stylus: 'ایجنت معمار سیستم',
      star: 'ایجنت راهبر تیم',
    },
    en: {
      glasses: 'Research Agent',
      hexhud: 'Data Analyst',
      beret: 'Product Designer',
      headphones: 'Content & Comms',
      sprout: 'Product Manager',
      radar: 'Growth & Market',
      stylus: 'Systems Architect',
      star: 'Team Lead',
    },
  };

  const BOT_KIND_OPTIONS = {
    fa: [
      { id: 'custom', label: 'ایجنت همه‌کاره · Custom' },
      { id: 'research.interview', label: 'پژوهش و وب · Dovetail' },
      { id: 'analysis.stats', label: 'داده و SQL · Mixpanel' },
      { id: 'design.palette', label: 'طراحی سیستم · Figma' },
      { id: 'writing.outline', label: 'مستندات و سئو · Notion' },
      { id: 'planning.week', label: 'اسپرینت و تسک · Linear' },
      { id: 'qa.audit', label: 'ممیزی کد و QA · GitHub' },
    ],
    en: [
      { id: 'custom', label: 'General Agent · Custom' },
      { id: 'research.interview', label: 'Research & Web · Dovetail' },
      { id: 'analysis.stats', label: 'Data & SQL · Mixpanel' },
      { id: 'design.palette', label: 'Design System · Figma' },
      { id: 'writing.outline', label: 'Docs & SEO · Notion' },
      { id: 'planning.week', label: 'Sprint & Tasks · Linear' },
      { id: 'qa.audit', label: 'Code Audit & QA · GitHub' },
    ],
  };

  const BAY_LABELS = {
    fa: [
      'جایگاه ۱ (شمال چپ)',
      'جایگاه ۲ (شمال راست)',
      'جایگاه ۳ (جنوب چپ)',
      'جایگاه ۴ (جنوب راست)',
      'جایگاه ۵ (بال غرب)',
      'جایگاه ۶ (بال شرق)',
    ],
    en: [
      'Bay 1 (North West)',
      'Bay 2 (North East)',
      'Bay 3 (South West)',
      'Bay 4 (South East)',
      'Bay 5 (West Wing)',
      'Bay 6 (East Wing)',
    ],
  };

  const THEME_LABELS = {
    fa: {
      sky: 'آبی',
      indigo: 'نیلی',
      coral: 'نارنجی',
      teal: 'سبزآبی',
      emerald: 'زمردی',
      rose: 'رز',
    },
    en: {
      sky: 'Sky',
      indigo: 'Indigo',
      coral: 'Coral',
      teal: 'Teal',
      emerald: 'Emerald',
      rose: 'Rose',
    },
  };

  const TOOL_CATALOG_EN = {
    'research.interview': {
      name: 'Dovetail Interview Analyst',
      category: 'Research',
      desc: 'Design deep user interview guides and synthesize insights inside Dovetail',
    },
    'research.source': {
      name: 'Perplexity Web Search',
      category: 'Research',
      desc: 'Search live web sources, verify citations, and separate facts from assumptions',
    },
    'research.market': {
      name: 'Similarweb Competitor Radar',
      category: 'Research',
      desc: 'Compare competitor traffic, uncover market gaps, and craft differentiation angles',
    },
    'analysis.stats': {
      name: 'SQL / BigQuery Runner',
      category: 'Analytics',
      desc: 'Query product tables, compute core KPIs, and generate executive summaries',
    },
    'analysis.change': {
      name: 'Mixpanel Funnel Analyst',
      category: 'Analytics',
      desc: 'Track conversion rates, period-over-period growth, and user retention cohorts',
    },
    'analysis.pattern': {
      name: 'Google Sheets Pattern Finder',
      category: 'Analytics',
      desc: 'Detect UX bottlenecks, churn signals, and numeric anomalies across spreadsheets',
    },
    'design.palette': {
      name: 'Figma Color Tokens',
      category: 'Design',
      desc: 'Generate WCAG-compliant color systems and design tokens ready for Figma',
    },
    'design.brief': {
      name: 'Notion Product PRD Writer',
      category: 'Design',
      desc: 'Author structured PRDs, brand tone specs, and technical requirements in Notion',
    },
    'design.layout': {
      name: 'Miro Wireframe Architect',
      category: 'Design',
      desc: 'Propose information architecture, user flows, and key screen hierarchies',
    },
    'writing.draft': {
      name: 'HubSpot Campaign Writer',
      category: 'Writing',
      desc: 'Draft landing page copy, value-driven headlines, and email sequences in HubSpot',
    },
    'writing.summary': {
      name: 'Ahrefs SEO & Editor',
      category: 'Writing',
      desc: 'Research target keywords, tighten readability, and summarize SEO audits',
    },
    'writing.checklist': {
      name: 'Slack Delivery Publisher',
      category: 'Writing',
      desc: 'Aggregate room outputs, build launch checklists, and publish directly to Slack',
    },
    'planning.week': {
      name: 'Linear Sprint Planner',
      category: 'Planning',
      desc: 'Break product goals into sprint issues and balanced weekly assignments in Linear',
    },
    'planning.list': {
      name: 'Jira Ticket Generator',
      category: 'Planning',
      desc: 'Convert requirements into scoped engineering tickets with acceptance criteria',
    },
    'qa.audit': {
      name: 'GitHub PR Code Reviewer',
      category: 'Quality',
      desc: 'Audit code standards, spot logic regressions, and assess pre-merge risk',
    },
    'qa.checklist': {
      name: 'Sentry QA Monitor',
      category: 'Quality',
      desc: 'Verify production stability, inspect error spikes, and issue release sign-off',
    },
  };

  const ROOM_TEMPLATES_EN = {
    planning: {
      title: 'Operations & Sprint Team',
      role: 'Project management, tasks, and roadmap',
      tools: {
        'planning.week': { name: 'Linear Sprint Planner', desc: 'Break goals into sprint tasks and schedules in Linear' },
        'planning.list': { name: 'Jira Ticket Generator', desc: 'Convert requirements into tickets and checklists' },
        'planning.milestone': { name: 'Productboard Roadmap', desc: 'Estimate milestones and delivery dependencies' },
      },
    },
    qa: {
      title: 'Engineering & QA Team',
      role: 'Code review, security, and error monitoring',
      tools: {
        'qa.audit': { name: 'GitHub PR Reviewer', desc: 'Check code standards, tests, and pre-merge risks' },
        'qa.checklist': { name: 'Sentry QA Monitor', desc: 'Verify service stability and release checklist' },
      },
    },
    growth: {
      title: 'Growth & Marketing Team',
      role: 'Campaigns, SEO, and user acquisition',
      tools: {
        'growth.copy': { name: 'HubSpot Campaign Writer', desc: 'Draft landing headlines, emails, and targeted CTAs' },
        'growth.channels': { name: 'Google Ads Strategist', desc: 'Recommend acquisition channels and budget mix' },
      },
    },
  };

  let currentLang = 'fa';

  function normalizeLang(lang) {
    return String(lang || '').toLowerCase().startsWith('en') ? 'en' : 'fa';
  }

  function loadLang(storage, searchStr) {
    const query =
      typeof searchStr === 'string'
        ? searchStr
        : typeof window !== 'undefined' && window.location
          ? window.location.search
          : '';
    if (query) {
      const params = new URLSearchParams(query);
      const qLang = params.get('lang');
      if (qLang === 'en' || qLang === 'fa') {
        currentLang = qLang;
        return currentLang;
      }
    }
    const store = storage || (typeof window !== 'undefined' ? window.localStorage : null);
    try {
      const saved = store && store.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'fa') {
        currentLang = saved;
        return currentLang;
      }
    } catch {
      // Ignore storage restrictions
    }
    currentLang = 'fa';
    return currentLang;
  }

  function setLang(lang, storage) {
    currentLang = normalizeLang(lang);
    const store = storage || (typeof window !== 'undefined' ? window.localStorage : null);
    try {
      if (store) store.setItem(LANG_STORAGE_KEY, currentLang);
    } catch {
      // Ignore storage restrictions
    }
    return currentLang;
  }

  function getLang() {
    return currentLang;
  }

  function getDir(lang = currentLang) {
    return normalizeLang(lang) === 'en' ? 'ltr' : 'rtl';
  }

  function t(key, vars = null, lang = currentLang) {
    const code = normalizeLang(lang);
    let template = STRINGS[code]?.[key];
    if (template === undefined) template = STRINGS.fa[key] ?? key;
    if (vars && typeof vars === 'object') {
      for (const [k, v] of Object.entries(vars)) {
        template = template.replaceAll(`{${k}}`, String(v ?? ''));
      }
    }
    return template;
  }

  function formatNum(n, lang = currentLang) {
    const locale = normalizeLang(lang) === 'en' ? 'en-US' : 'fa-IR';
    return Number(n).toLocaleString(locale, { maximumFractionDigits: 2 });
  }

  function getAccessoryLabel(acc, lang = currentLang) {
    const code = normalizeLang(lang);
    return ACCESSORY_LABELS[code]?.[acc] || acc;
  }

  function getBotKindOptions(lang = currentLang) {
    return BOT_KIND_OPTIONS[normalizeLang(lang)] || BOT_KIND_OPTIONS.fa;
  }

  function getBayLabels(lang = currentLang) {
    return BAY_LABELS[normalizeLang(lang)] || BAY_LABELS.fa;
  }

  function getThemeLabel(themeId, lang = currentLang) {
    const code = normalizeLang(lang);
    return THEME_LABELS[code]?.[themeId] || themeId;
  }

  function localizeToolCatalogItem(item, lang = currentLang) {
    if (normalizeLang(lang) !== 'en') return item;
    const tr = TOOL_CATALOG_EN[item.id];
    if (!tr) return item;
    return { ...item, name: tr.name, category: tr.category, desc: tr.desc };
  }

  function localizeRoomTemplate(tpl, lang = currentLang) {
    if (normalizeLang(lang) !== 'en') return tpl;
    const tr = ROOM_TEMPLATES_EN[tpl.templateId];
    if (!tr) return tpl;
    return {
      ...tpl,
      title: tr.title,
      role: tr.role,
      tools: tpl.tools.map((tool) => {
        const tt = tr.tools?.[tool.id];
        return tt ? { ...tool, name: tt.name, desc: tt.desc } : tool;
      }),
    };
  }

  function applyDocumentLanguage(doc = typeof document !== 'undefined' ? document : null, lang = currentLang) {
    if (!doc) return;
    const code = normalizeLang(lang);
    const dir = getDir(code);
    doc.documentElement.lang = code;
    doc.documentElement.dir = dir;
    doc.title = t('appTitle', null, code);
    const metaDesc = doc.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t('appDesc', null, code));
    const ogTitle = doc.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', t('appTitle', null, code));
    const ogDesc = doc.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', t('appDesc', null, code));

    doc.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k, null, code);
    });
    doc.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const k = el.getAttribute('data-i18n-placeholder');
      if (k) el.setAttribute('placeholder', t(k, null, code));
    });
    doc.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const k = el.getAttribute('data-i18n-aria');
      if (k) el.setAttribute('aria-label', t(k, null, code));
    });
    doc.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const k = el.getAttribute('data-i18n-title');
      if (k) el.setAttribute('title', t(k, null, code));
    });
  }

  return {
    LANG_STORAGE_KEY,
    STRINGS,
    loadLang,
    setLang,
    getLang,
    getDir,
    t,
    formatNum,
    getAccessoryLabel,
    getBotKindOptions,
    getBayLabels,
    getThemeLabel,
    localizeToolCatalogItem,
    localizeRoomTemplate,
    applyDocumentLanguage,
  };
});

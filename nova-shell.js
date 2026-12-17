(function (root) {
  'use strict';

  const D = root.NovaData;
  const E = root.NovaExecutionEngine;
  const { L, pick } = D;

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const NAV_GROUPS = [
    {
      id: 'workspace',
      label: L('فضای کاری', 'WORKSPACE'),
      items: [
        { id: 'overview', label: L('نمای کلی', 'Overview'), icon: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>' },
        { id: 'manager', label: L('مدیر هوش مصنوعی', 'AI Manager'), icon: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>' },
        { id: 'studio3d', label: L('دفتر سه‌بعدی AI', 'AI Office (3D)'), icon: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>' },
        { id: 'canvas', label: L('طراح ورک‌فلو', 'Workflow Designer'), icon: '<rect x="3" y="4" width="6" height="6" rx="1"/><rect x="15" y="4" width="6" height="6" rx="1"/><rect x="9" y="14" width="6" height="6" rx="1"/><path d="M9 7h6M12 7v7"/>' },
        { id: 'employees', label: L('کارمندان هوش مصنوعی', 'AI Employees'), icon: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 5.5 4.5"/>' },
      ],
    },
    {
      id: 'collaboration',
      label: L('همکاری تیمی', 'COLLABORATION'),
      items: [
        { id: 'chat', label: L('گفت‌وگوها', 'Conversations'), icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
        { id: 'meetings', label: L('اتاق جلسات AI', 'Meeting Room'), icon: '<rect x="2" y="5" width="14" height="14" rx="2"/><path d="M16 10l5-3v10l-5-3"/>' },
        { id: 'tasks', label: L('تسک‌ها و کانبان', 'Tasks & Kanban'), icon: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="14" rx="1"/>' },
      ],
    },
    {
      id: 'resources',
      label: L('منابع و ابزارها', 'RESOURCES'),
      items: [
        { id: 'knowledge', label: L('پایگاه دانش', 'Knowledge Base'), icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
        { id: 'tools', label: L('ابزارها و اتصالات', 'Tools & Integrations'), icon: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>' },
        { id: 'templates', label: L('قالب‌های سازمان', 'Templates'), icon: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M17 13v8M13 17h8"/>' },
      ],
    },
    {
      id: 'monitoring',
      label: L('پایش و کنترل', 'MONITORING'),
      items: [
        { id: 'executions', label: L('تاریخچه و بازپخش', 'Execution History'), icon: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>' },
        { id: 'approvals', label: L('کارتابل تأیید انسانی', 'Approval Inbox'), badge: 'approvals', icon: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
        { id: 'analytics', label: L('تحلیل و رصد', 'Analytics & Observability'), icon: '<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>' },
      ],
    },
    {
      id: 'system',
      label: L('سیستم', 'SYSTEM'),
      items: [
        { id: 'settings', label: L('تنظیمات فضای کاری', 'Workspace Settings'), icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>' },
        { id: 'appearance', label: L('ظاهر و عملکرد', 'Appearance'), icon: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>' },
        { id: 'members', label: L('اعضا و دسترسی‌ها', 'Members & Permissions'), icon: '<path d="M12 2l7 4v6c0 5-3.5 9-7 10-3.5-1-7-5-7-10V6l7-4z"/>' },
      ],
    },
  ];

  const APP_CATALOG = [
    { id: 'int-slack', name: 'Slack', mark: 'Sl', color: '#E01E5A', category: 'communication', blurb: L('پیام کانال را به یک اتاق بسپار', 'Hand a channel message to a room'), trigger: L('پیام تازه در کانال', 'New message in a channel'), action: L('کارمند اتاق خلاصه می‌کند و پیش‌نویس پاسخ می‌سازد', 'The room’s agent summarizes and drafts a reply') },
    { id: 'int-telegram', name: 'Telegram', mark: 'Tg', color: '#2AABEE', category: 'communication', blurb: L('پست کانال را وارد انتشار کن', 'Bring a channel post into publishing'), trigger: L('پست تازه در کانال', 'New channel post'), action: L('اتاق محتوا متن را برای بقیه کانال‌ها آماده می‌کند', 'Content room adapts the copy for other channels') },
    { id: 'int-notion', name: 'Notion', mark: 'No', color: '#111111', category: 'productivity', blurb: L('صفحهٔ دانش را به اتاق بده', 'Give a knowledge page to a room'), trigger: L('به‌روزرسانی یک صفحه', 'A page is updated'), action: L('اتاق پژوهش نکته‌های تازه را به کار جاری وصل می‌کند', 'Research room links the new notes to current work') },
    { id: 'int-user-gmail', name: 'Gmail', mark: 'Gm', color: '#EA4335', category: 'communication', blurb: L('ایمیل مهم را به میز اتاق بیاور', 'Bring an important email to a room'), trigger: L('ایمیل تازه با برچسب انتخابی', 'New email with a chosen label'), action: L('اتاق مسئول پیش‌نویس جواب را در کارتابل می‌گذارد', 'The room drafts a reply and queues it for review') },
    { id: 'int-user-gcal', name: 'تقویم گوگل', mark: 'Ca', color: '#188038', category: 'productivity', blurb: L('جلسهٔ پیشِ رو را به اتاق خبر بده', 'Tell a room about an upcoming meeting'), trigger: L('رویداد تا یک ساعت دیگر', 'Event starting within the hour'), action: L('اتاق جلسه دستور جلسه و کارها را می‌چیند', 'Meeting room prepares the agenda and tasks') },
    { id: 'int-sheets', name: 'Google Sheets', mark: 'Sh', color: '#0F9D58', category: 'data_analysis', blurb: L('ردیف تازهٔ جدول را به تحلیل بده', 'Send a new sheet row into analysis'), trigger: L('ردیف تازه در برگه', 'New row in a sheet'), action: L('اتاق داده شاخص را می‌خواند و انحراف را علامت می‌زند', 'Data room reads the metric and flags a shift') },
    { id: 'int-github', name: 'GitHub', mark: 'Gh', color: '#24292F', category: 'development', blurb: L('تغییر مخزن را به اتاق محصول برسان', 'Route a repo change to the product room'), trigger: L('درخواست بازبینی یا پوش تازه', 'New pull request or push'), action: L('اتاق مربوط خلاصهٔ تغییر را برای بازبینی می‌نویسد', 'The room writes a change summary for review') },
    { id: 'int-figma', name: 'Figma', mark: 'Fg', color: '#A259FF', category: 'design', blurb: L('فریم تازه را به اتاق طراحی وصل کن', 'Connect a new frame to the design room'), trigger: L('به‌روزرسانی فایل طراحی', 'Design file updated'), action: L('اتاق طراحی تفاوت نسخه را برای تأیید آماده می‌کند', 'Design room prepares the version diff for approval') },
    { id: 'int-user-linear', name: 'Linear', mark: 'Ln', color: '#5E6AD2', category: 'productivity', blurb: L('تیکت محصول را وارد صف اتاق کن', 'Drop a product ticket into a room queue'), trigger: L('مسئلهٔ تازه یا تغییر وضعیت', 'New issue or status change'), action: L('اتاق مسئول کار را روی تخته می‌گذارد', 'The room places the work on the board') },
    { id: 'int-user-webhook', name: 'وب‌هوک خودت', mark: 'Wh', color: '#0D9488', category: 'custom', blurb: L('هر اپی که وب‌هوک دارد', 'Any app that can send a webhook'), trigger: L('رویداد سفارشی از اپ تو', 'Custom event from your app'), action: L('اتاق انتخاب‌شده رویداد را برمی‌دارد و گام بعد را می‌سازد', 'The chosen room picks up the event and prepares the next step') },
  ];

  function boot() {
    const store = D.createStore(window.localStorage);
    const exec = E.createController(store);

    let activeView = 'studio3d';
    let collapsedGroups = new Set();
    let wsMenuOpen = false;
    let notifOpen = false;
    let selectedRoomId = null;
    let roomDrawerOpen = false;
    let selectedConduit = null;
    let showAddRoomModal = false;
    let studioCam = 'aisle';
    let studioAtm = 'atelier';
    let railMenuOpen = false;
    let addRoomSlot = null;
    let campus = null;
    let lastCampusSignature = '';
    let toastTimer = null;
    let activeReplayFrame = null;
    let autoOrbit = false;
    let showConnectSheet = false;
    let connectStep = 'pick';
    let connectAppId = null;
    let connectRoomIds = [];
    let connectLabel = '';
    const getLang = () => (root.NovaI18n ? root.NovaI18n.getLang() : 'fa');
    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    function applyTheme(themePref) {
      const pref = themePref || store.getState().preferences.theme || 'dark';
      let resolved = pref;
      if (pref === 'system') {
        resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      }
      document.documentElement.setAttribute('data-theme', resolved);
      const btn = document.getElementById('btn-theme-toggle');
      if (btn) btn.title = resolved === 'light' ? tr('تغییر به تم تیره', 'Switch to Dark Theme') : tr('تغییر به تم روشن', 'Switch to Light Theme');
    }

    function applyCompactSidebar() {
      const compact = Boolean(store.getState().preferences.compactSidebar);
      document.body.dataset.compactSidebar = compact ? 'true' : 'false';
    }

    function applyLanguage(lang) {
      if (root.NovaI18n) root.NovaI18n.setLang(lang);
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
      document.querySelectorAll('[data-lang-btn]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.langBtn === lang));
      });
      lastCampusSignature = '';
      renderChrome();
      renderActiveView();
      renderConnectSheet();
      syncCampus(true);
    }

    function openConnectSheet(opts = {}) {
      const ws = store.getActiveWorkspace();
      showConnectSheet = true;
      connectStep = 'pick';
      connectAppId = null;
      connectLabel = '';
      connectRoomIds = opts.roomId ? [opts.roomId] : [];
      if (ws && opts.appId) {
        const catalogApp = APP_CATALOG.find((item) => item.id === opts.appId);
        const existing = (ws.integrations || []).find((item) => item.id === opts.appId);
        connectAppId = opts.appId;
        connectStep = 'setup';
        connectLabel = existing?.accountLabel || catalogApp?.name || '';
        if (existing?.boundRoomIds?.length && !opts.roomId) connectRoomIds = existing.boundRoomIds.slice();
      }
      renderConnectSheet();
    }

    function closeConnectSheet() {
      showConnectSheet = false;
      connectStep = 'pick';
      connectAppId = null;
      renderConnectSheet();
    }

    function renderConnectSheet() {
      const rootEl = document.getElementById('connect-sheet-root');
      if (!rootEl) return;
      if (!showConnectSheet) {
        rootEl.innerHTML = '';
        return;
      }
      const lang = getLang();
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const app = APP_CATALOG.find((item) => item.id === connectAppId) || null;
      const existing = app ? (ws.integrations || []).find((item) => item.id === app.id && item.userConnected) : null;

      const pickGrid = `
        <div class="nv-app-grid">
          ${APP_CATALOG.map((item) => {
            const saved = (ws.integrations || []).find((row) => row.id === item.id);
            const mine = saved?.userConnected && saved.status === 'connected';
            return `
              <button type="button" class="nv-app-tile ${mine ? 'is-linked' : ''}" data-connect-app="${esc(item.id)}">
                <span class="nv-app-mark" style="background:${esc(item.color)}">${esc(item.mark)}</span>
                <span class="nv-app-copy">
                  <strong>${esc(item.name)}</strong>
                  <em>${esc(pick(item.blurb, lang))}</em>
                </span>
                ${mine ? `<span class="nv-app-badge">${tr('وصل است', 'Linked')}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      `;

      const roomChips = (ws.rooms || []).map((rm) => {
        const on = connectRoomIds.includes(rm.id);
        return `<button type="button" class="nv-room-chip ${on ? 'is-on' : ''}" data-connect-room="${esc(rm.id)}" aria-pressed="${on}">
          <span class="nv-dot" style="background:${esc(rm.accentColor || '#0d9488')}"></span>
          ${esc(pick(rm.title, lang))}
        </button>`;
      }).join('');

      const chosenRooms = (ws.rooms || []).filter((rm) => connectRoomIds.includes(rm.id));
      const roomNames = chosenRooms.map((rm) => pick(rm.title, lang)).join(lang === 'en' ? ', ' : '، ') || tr('هنوز اتاقی انتخاب نشده', 'No room yet');

      const setup = app ? `
        <button type="button" class="nv-back-link" data-connect-act="back">${tr('اپ دیگر', 'Another app')}</button>
        <div class="nv-setup-app">
          <span class="nv-app-mark" style="background:${esc(app.color)}">${esc(app.mark)}</span>
          <div>
            <h4>${esc(app.name)}</h4>
            <p>${esc(pick(app.blurb, lang))}</p>
          </div>
        </div>
        <label class="nv-block-label">${tr('این اتصال را چه بنامم؟', 'Name this connection')}
          <input id="connect-label" name="label" maxlength="48" value="${esc(connectLabel)}" placeholder="${esc(tr('مثلاً اسلک تیم محصول', 'e.g. Product Slack'))}" />
        </label>
        <div class="nv-block-label">${tr('کدام اتاق‌ها از این اپ استفاده کنند؟', 'Which rooms should use this app?')}</div>
        <div class="nv-room-chip-row">${roomChips}</div>
        <div class="nv-recipe" aria-label="${tr('شکل اتوماسیون', 'Automation shape')}">
          <div><span>${tr('وقتی', 'When')}</span><strong>${esc(pick(app.trigger, lang))}</strong></div>
          <div><span>${tr('در', 'In')}</span><strong>${esc(roomNames)}</strong></div>
          <div><span>${tr('آنگاه', 'Then')}</span><strong>${esc(pick(app.action, lang))}</strong></div>
        </div>
        <p class="nv-sheet-note">${tr('این طرح روی همین مرورگر می‌ماند تا گردش‌کار را بچینی. درخواستی به سرویس بیرونی فرستاده نمی‌شود.', 'This layout stays in this browser while you shape the workflow. Nothing is sent to an outside service.')}</p>
      ` : '';

      rootEl.innerHTML = `
        <div class="nv-sheet-back">
          <form class="nv-sheet" id="connect-form" role="dialog" aria-modal="true" aria-labelledby="connect-title">
            <div class="nv-sheet-head">
              <div>
                <p class="nv-coach-kicker">${tr('اتوماسیون دفتر', 'Office automation')}</p>
                <h3 id="connect-title">${connectStep === 'setup' ? tr('این اپ کجای گردش‌کار بنشیند؟', 'Where should this app sit in the workflow?') : tr('اپ خودت را به دفتر وصل کن', 'Connect your app to the office')}</h3>
              </div>
              <button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" data-connect-act="close" aria-label="${tr('بستن', 'Close')}">✕</button>
            </div>
            <div class="nv-sheet-body">
              ${connectStep === 'setup' ? setup : `
                <p class="nv-sheet-lead">${tr('اپ را انتخاب کن. بعد اتاق‌هایی را که باید آن را ببینند مشخص کن تا روی نقشهٔ دفتر علامت بخورد.', 'Pick an app, then choose the rooms that should see it. The office map will mark them.')}</p>
                ${pickGrid}
              `}
            </div>
            ${connectStep === 'setup' ? `
              <div class="nv-sheet-foot">
                ${existing ? `<button type="button" class="nv-btn nv-btn-ghost" data-connect-act="unlink">${tr('برداشتن از دفتر', 'Remove from office')}</button>` : '<span></span>'}
                <button type="submit" class="nv-btn nv-btn-primary" ${connectRoomIds.length ? '' : 'disabled'}>${existing ? tr('به‌روزرسانی اتصال', 'Update connection') : tr('وصل کن به گردش‌کار', 'Link into the workflow')}</button>
              </div>
            ` : ''}
          </form>
        </div>
      `;

      const back = rootEl.querySelector('.nv-sheet-back');
      back?.addEventListener('click', (e) => {
        if (e.target === back) closeConnectSheet();
      });
      rootEl.querySelectorAll('button[data-connect-act="close"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          closeConnectSheet();
        });
      });
      rootEl.querySelector('[data-connect-act="back"]')?.addEventListener('click', () => {
        connectStep = 'pick';
        connectAppId = null;
        renderConnectSheet();
      });
      rootEl.querySelectorAll('[data-connect-app]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = APP_CATALOG.find((item) => item.id === btn.dataset.connectApp);
          if (!next) return;
          const saved = (ws.integrations || []).find((item) => item.id === next.id && item.userConnected);
          connectAppId = next.id;
          connectStep = 'setup';
          connectLabel = saved?.accountLabel || next.name;
          if (saved?.boundRoomIds?.length) {
            const kept = connectRoomIds.slice();
            saved.boundRoomIds.forEach((id) => { if (!kept.includes(id)) kept.push(id); });
            connectRoomIds = kept;
          }
          renderConnectSheet();
          document.getElementById('connect-label')?.focus();
        });
      });
      rootEl.querySelectorAll('[data-connect-room]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.connectRoom;
          const labelEl = document.getElementById('connect-label');
          if (labelEl) connectLabel = labelEl.value;
          connectRoomIds = connectRoomIds.includes(id)
            ? connectRoomIds.filter((roomId) => roomId !== id)
            : connectRoomIds.concat(id);
          renderConnectSheet();
        });
      });
      const labelEl = document.getElementById('connect-label');
      if (labelEl) {
        labelEl.addEventListener('input', () => { connectLabel = labelEl.value; });
      }
      rootEl.querySelector('[data-connect-act="unlink"]')?.addEventListener('click', () => {
        if (!app) return;
        store.toggleIntegration(app.id);
        showToast(tr(`${app.name} از دفتر برداشته شد`, `${app.name} removed from the office`));
        closeConnectSheet();
        if (activeView === 'studio3d') renderStudio3DHud();
        else if (views[activeView]?.render) views[activeView].render();
      });
      rootEl.querySelector('#connect-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!app || !connectRoomIds.length) return;
        const label = (document.getElementById('connect-label')?.value || connectLabel || app.name).trim();
        store.connectUserApp({
          id: app.id,
          name: app.name,
          category: app.category,
          accountLabel: label || app.name,
          roomIds: connectRoomIds.slice(),
          description: app.blurb,
          trigger: app.trigger,
          action: app.action,
        });
        showToast(tr(`${app.name} به ${connectRoomIds.length} اتاق وصل شد`, `${app.name} linked to ${connectRoomIds.length} rooms`));
        closeConnectSheet();
        if (activeView === 'studio3d') {
          roomDrawerOpen = connectRoomIds.length === 1;
          if (connectRoomIds.length === 1) selectedRoomId = connectRoomIds[0];
          renderStudio3DHud();
        } else if (views.tools?.render && activeView === 'tools') {
          views.tools.render();
        } else if (views[activeView]?.render) {
          views[activeView].render();
        }
      });
    }

    function showToast(msg) {
      const el = document.getElementById('toast');
      if (!el) return;
      el.textContent = msg;
      el.dataset.open = 'true';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { el.dataset.open = 'false'; }, 3000);
    }

    // Mount view controllers
    const agentDrawerRoot = document.getElementById('agent-drawer-root');
    const views = {
      overview: root.NovaSystemUI.createOverviewUI({ container: document.getElementById('view-overview'), store, exec, getLang, onToast: showToast, onNavigate: navigate }),
      manager: root.NovaTasksManagerUI.createManagerUI({ container: document.getElementById('view-manager'), store, exec, getLang, onToast: showToast, onNavigate: navigate }),
      canvas: root.NovaWorkflowUI.createWorkflowDesignerUI({
        container: document.getElementById('view-canvas'), store, exec, getLang, onToast: showToast,
        onOpenApproval: (aprId) => { navigate('approvals'); if (aprId) views.approvals.selectApproval(aprId); },
        onOpenExecution: (exId) => { navigate('executions'); if (exId) views.executions.selectExecution(exId); },
      }),
      employees: root.NovaEmployeesUI.createEmployeesUI({
        container: document.getElementById('view-employees'),
        drawerContainer: agentDrawerRoot,
        store, getLang, onToast: showToast,
        onAgentChanged: () => syncCampus(true),
      }),
      chat: root.NovaCollabUI.createConversationsUI({ container: document.getElementById('view-chat'), store, getLang, onToast: showToast, onNavigate: navigate }),
      meetings: root.NovaCollabUI.createMeetingsUI({ container: document.getElementById('view-meetings'), store, getLang, onToast: showToast, onNavigate: navigate }),
      tasks: root.NovaTasksManagerUI.createTasksUI({ container: document.getElementById('view-tasks'), store, getLang, onToast: showToast, onNavigate: navigate }),
      knowledge: root.NovaResourcesUI.createKnowledgeUI({ container: document.getElementById('view-knowledge'), store, getLang, onToast: showToast, onNavigate: navigate }),
      tools: root.NovaResourcesUI.createToolsUI({
        container: document.getElementById('view-tools'),
        store,
        getLang,
        onToast: showToast,
        onConnectApp: (appId) => openConnectSheet(appId ? { appId } : {}),
      }),
      templates: root.NovaResourcesUI.createTemplatesUI({ container: document.getElementById('view-templates'), store, getLang, onToast: showToast, onNavigate: navigate }),
      executions: root.NovaMonitoringUI.createExecutionsUI({
        container: document.getElementById('view-executions'), store, exec, getLang, onToast: showToast, onNavigate: navigate,
        onReplayFrame: (frame, ex) => {
          activeReplayFrame = frame;
          applyReplayToCampus(frame, ex);
        },
      }),
      approvals: root.NovaMonitoringUI.createApprovalsUI({ container: document.getElementById('view-approvals'), store, exec, getLang, onToast: showToast, onNavigate: navigate }),
      analytics: root.NovaMonitoringUI.createAnalyticsUI({ container: document.getElementById('view-analytics'), store, getLang, onNavigate: navigate }),
      settings: root.NovaSystemUI.createSettingsUI({ container: document.getElementById('view-settings'), store, getLang, onToast: showToast, onNavigate: navigate }),
      appearance: root.NovaSystemUI.createAppearanceUI({
        container: document.getElementById('view-appearance'), store, getLang, onToast: showToast,
        onThemeChange: applyTheme,
        onPerfChange: (mode) => { if (campus && campus.setPerformanceMode) campus.setPerformanceMode(mode); },
        onLangChange: applyLanguage,
      }),
      members: root.NovaSystemUI.createMembersUI({ container: document.getElementById('view-members'), store, getLang, onToast: showToast }),
    };

    function openAgentDrawer(agentId) {
      if (views.employees && views.employees.openProfile) {
        views.employees.openProfile(agentId);
      }
    }

    function navigate(viewId) {
      const target = viewId === 'runs' ? 'approvals' : viewId === 'library' ? 'knowledge' : viewId === 'architect' ? 'manager' : viewId;
      activeView = target;
      document.body.dataset.view = target;
      document.body.dataset.mobileNav = 'false';
      document.querySelectorAll('.stage > .view-panel').forEach((sec) => {
        sec.dataset.active = sec.id === `view-${activeView}` ? 'true' : 'false';
      });
      renderChrome();
      renderActiveView();
      if (activeView === 'studio3d') {
        initCampusIfNeeded();
        syncCampus(false);
        setTimeout(() => campus && campus.resize && campus.resize(), 40);
      }
    }

    function renderActiveView() {
      if (activeView === 'studio3d') {
        renderStudio3DHud();
      } else if (views[activeView] && views[activeView].render) {
        views[activeView].render();
      }
    }

    // =========================================================================
    // 3D AI OFFICE INTEGRATION & FLOATING HUD
    // =========================================================================
    function initCampusIfNeeded() {
      if (campus) return;
      const mount = document.getElementById('campus-viewport');
      if (!mount || typeof window.createWorkflowCampus !== 'function') return;
      campus = window.createWorkflowCampus({
        container: mount,
        engine: window.NovaWorkflowEngine,
        onSelectRoom: (roomId) => {
          selectedRoomId = roomId;
          studioCam = '';
          selectedConduit = null;
          if (campus.focusRoom) campus.focusRoom(roomId);
          renderStudio3DHud();
        },
        onDoubleClickRoom: (roomId) => {
          selectedRoomId = roomId;
          studioCam = '';
          roomDrawerOpen = true;
          selectedConduit = null;
          if (campus.focusRoom) campus.focusRoom(roomId);
          renderStudio3DHud();
        },
        onSelectBot: (roomId, toolId) => {
          selectedRoomId = roomId;
          openAgentDrawer(toolId);
        },
        onSelectAIManager: () => {
          navigate('manager');
        },
        onSelectConduit: (conn) => {
          selectedConduit = conn;
          renderStudio3DHud();
        },
        onSelectEmptySlot: (slot) => {
          addRoomSlot = slot;
          showAddRoomModal = true;
          renderStudio3DHud();
        },
        onHoverChange: (_roomId, _toolId, hit) => {
          update3DHoverTooltip(hit);
        },
        onProjectLabels: (roomProjs, botProjs, _emptyProjs, mgrProj) => {
          renderProjectedLabels(roomProjs, botProjs, mgrProj);
        },
      });
      const perf = store.getState().preferences.performanceMode || 'high';
      if (campus.setPerformanceMode) campus.setPerformanceMode(perf);
      syncCampus(true);
    }

    function syncCampus(force) {
      if (!campus) return;
      const lang = getLang();
      const snap = store.toCampusWorkflowSnapshot(lang);
      const sig = JSON.stringify({
        id: snap.id,
        rooms: snap.rooms.map((r) => [r.id, r.slot, r.title, r.theme, r.accentColor, r.tools.map((t) => [t.id, t.name, t.enabled, t.accessory, t.accentColor])]),
        conns: snap.connections.map((c) => [c.from, c.to]),
      });
      if (force || sig !== lastCampusSignature) {
        lastCampusSignature = sig;
        campus.setWorkflow(snap);
      }
      // Always sync live agent statuses without rebuilding geometry
      const ws = store.getActiveWorkspace();
      if (ws) {
        ws.agents.forEach((ag) => {
          if (!ag.archived && ag.roomId) {
            campus.setBotStatus(ag.roomId, ag.id, ag.enabled ? ag.status : 'disabled');
          }
        });
        const live = exec.getLiveState();
        ws.rooms.forEach((rm) => {
          const isWorking = live.activeRoomIds.includes(rm.id);
          const hasApr = ws.agents.some((a) => a.roomId === rm.id && a.status === 'approval_required');
          const hasErr = ws.agents.some((a) => a.roomId === rm.id && a.status === 'error');
          const st = hasErr ? 'error' : hasApr ? 'approval_required' : isWorking ? 'working' : 'idle';
          campus.setRoomStatus(rm.id, st);
        });
      }
    }

    function applyReplayToCampus(frame, ex) {
      if (!campus || !frame) return;
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      ws.rooms.forEach((rm) => {
        campus.setRoomStatus(rm.id, frame.activeRoomIds.includes(rm.id) ? 'working' : 'idle');
      });
      ws.agents.forEach((ag) => {
        if (!ag.archived && ag.roomId) {
          const st = frame.activeAgentIds.includes(ag.id) ? 'working' : (ag.enabled ? 'idle' : 'disabled');
          campus.setBotStatus(ag.roomId, ag.id, st);
        }
      });
      if (frame.currentStep?.roomId && frame.index > 0) {
        const prevStep = ex?.steps?.[frame.index - 1];
        if (prevStep?.roomId && prevStep.roomId !== frame.currentStep.roomId && campus.launchPacket) {
          campus.launchPacket(prevStep.roomId, frame.currentStep.roomId);
        }
      }
      if (activeView === 'studio3d') renderStudio3DHud();
    }

    function update3DHoverTooltip(hit) {
      const tip = document.getElementById('studio-hover-tip');
      if (!tip) return;
      if (!hit || hit.type !== 'conduit') {
        tip.hidden = true;
        return;
      }
      tip.hidden = false;
      tip.innerHTML = `<strong>${tr('مسیر انتقال داده', 'Data Conduit')}</strong><span>${tr('کلیک برای بررسی اتصال', 'Click to inspect connection')}</span>`;
    }

    function renderProjectedLabels(roomProjs, botProjs, mgrProj) {
      const layer = document.getElementById('labels-layer');
      if (!layer || activeView !== 'studio3d') return;
      const lang = getLang();
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      let html = '';

      if (mgrProj && mgrProj.hovered) {
        html += `<button type="button" class="nv-3d-tag nv-3d-mgr is-hot" data-3d-mgr="1" style="left:${Math.round(mgrProj.x)}px;top:${Math.round(mgrProj.y)}px">${tr('مدیر هوش مصنوعی', 'AI Manager')}</button>`;
      }

      (roomProjs || []).forEach((rp) => {
        const id = rp.roomId || rp.id;
        if (!rp.hovered && id !== selectedRoomId) return;
        const rm = ws.rooms.find((r) => r.id === id);
        if (!rm) return;
        const linked = (ws.integrations || []).filter((item) => item.status === 'connected' && item.userConnected && (item.boundRoomIds || []).includes(id)).length;
        html += `<button type="button" class="nv-3d-tag nv-3d-room ${id === selectedRoomId ? 'is-selected' : ''}" data-3d-room="${esc(rm.id)}" style="left:${Math.round(rp.x)}px;top:${Math.round(rp.y)}px;border-color:${esc(rm.accentColor || '#2dd4bf')}">
          <span class="nv-dot" style="background:${esc(rm.accentColor || '#2dd4bf')}"></span>
          <span>${esc(pick(rm.title, lang))}</span>
          ${linked ? `<span class="nv-3d-link">${linked}</span>` : ''}
        </button>`;
      });

      (botProjs || []).forEach((bp) => {
        const ag = ws.agents.find((a) => a.id === bp.toolId);
        if (!ag) return;
        const st = ag.enabled ? ag.status : 'disabled';
        const notable = st === 'working' || st === 'running' || st === 'error' || st === 'approval_required';
        if (!bp.hovered && !notable) return;
        const stInfo = D.AGENT_STATUSES[st] || D.AGENT_STATUSES.idle;
        html += `
          <button type="button" class="nv-3d-tag nv-3d-bot" data-3d-bot="${esc(ag.id)}" style="left:${Math.round(bp.x)}px;top:${Math.round(bp.y)}px">
            <span class="nv-dot" style="background:${stInfo.color}"></span>
            <strong>${esc(pick(ag.name, lang))}</strong>
            <span class="nv-3d-bot-st">${esc(lang === 'en' ? stInfo.en : stInfo.fa)}</span>
          </button>
        `;
      });

      layer.innerHTML = html;
      layer.querySelectorAll('[data-3d-mgr]').forEach((b) => b.addEventListener('click', () => navigate('manager')));
      layer.querySelectorAll('[data-3d-room]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedRoomId = b.dataset['3dRoom'];
          studioCam = '';
          autoOrbit = false;
          if (campus && campus.setAutoOrbit) campus.setAutoOrbit(false);
          if (campus && campus.focusRoom) campus.focusRoom(selectedRoomId);
          renderStudio3DHud();
        });
        b.addEventListener('dblclick', () => {
          selectedRoomId = b.dataset['3dRoom'];
          studioCam = '';
          autoOrbit = false;
          if (campus && campus.setAutoOrbit) campus.setAutoOrbit(false);
          roomDrawerOpen = true;
          if (campus && campus.focusRoom) campus.focusRoom(selectedRoomId);
          renderStudio3DHud();
        });
      });
      layer.querySelectorAll('[data-3d-bot]').forEach((b) => b.addEventListener('click', () => openAgentDrawer(b.dataset['3dBot'])));
    }

    const ROOM_THEMES = [
      { id: 'teal', fa: 'سبزآبی', en: 'Teal', color: '#0d9488' },
      { id: 'sky', fa: 'آبی', en: 'Sky', color: '#0ea5e9' },
      { id: 'indigo', fa: 'نیلی', en: 'Indigo', color: '#6366f1' },
      { id: 'emerald', fa: 'زمردی', en: 'Emerald', color: '#10b981' },
      { id: 'amber', fa: 'کهربا', en: 'Amber', color: '#f59e0b' },
      { id: 'rose', fa: 'گل‌بهی', en: 'Rose', color: '#f43f5e' },
    ];
    const FURNITURE = [
      { id: 'studio', fa: 'استودیو', en: 'Studio' },
      { id: 'lab', fa: 'آزمایشگاه', en: 'Lab' },
      { id: 'executive', fa: 'مدیریت', en: 'Executive' },
      { id: 'minimal', fa: 'خلوت', en: 'Quiet' },
    ];
    const ROOM_LIGHTS = [
      { id: 'crisp', fa: 'شفاف', en: 'Crisp' },
      { id: 'warm', fa: 'گرم', en: 'Warm' },
      { id: 'focused', fa: 'متمرکز', en: 'Focused' },
      { id: 'ambient', fa: 'محیطی', en: 'Ambient' },
    ];
    const ATMOSPHERES = [
      { id: 'atelier', fa: 'آتلیه', en: 'Atelier', swatch: '#f4f1ea' },
      { id: 'daylight', fa: 'روز', en: 'Day', swatch: '#e2d4be' },
      { id: 'sunset', fa: 'غروب', en: 'Dusk', swatch: '#c2410c' },
      { id: 'nocturne', fa: 'شب', en: 'Night', swatch: '#2a201b' },
    ];
    const CAMERAS = [
      { id: 'aisle', fa: 'راهرو', en: 'Aisle' },
      { id: 'walk', fa: 'پیاده', en: 'Walk' },
      { id: 'plan', fa: 'پلان', en: 'Plan' },
    ];

    function choiceTiles(name, options, current) {
      return `
        <div class="nv-tile-row" role="group" aria-label="${esc(name)}">
          ${options.map((o) => `
            <button type="button" class="nv-tile ${current === o.id ? 'is-on' : ''}" data-tile="${esc(name)}" data-value="${esc(o.id)}" aria-pressed="${current === o.id ? 'true' : 'false'}">
              ${o.color ? `<span class="nv-tile-dot" style="background:${esc(o.color)}"></span>` : ''}${esc(tr(o.fa, o.en))}
            </button>
          `).join('')}
          <input type="hidden" name="${esc(name)}" value="${esc(current || options[0]?.id || '')}" />
        </div>
      `;
    }

    function renderStudio3DHud() {
      const rail = document.getElementById('studio-rail');
      const roomDrawer = document.getElementById('studio-room-drawer');
      const conduitCard = document.getElementById('studio-conduit-card');
      const modalRoot = document.getElementById('studio-add-room-modal');
      const wrap = document.querySelector('#view-studio3d .nv-studio-wrap');
      if (!rail) return;

      const lang = getLang();
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const wf = store.getActiveWorkflow(ws);
      const live = exec.getLiveState();
      if (wrap) wrap.dataset.inspector = roomDrawerOpen && selectedRoomId ? 'true' : 'false';

      const myApps = (ws.integrations || []).filter((item) => item.userConnected && item.status === 'connected');

      rail.innerHTML = `
        <div class="nv-rail-head">
          <button type="button" class="nv-rail-wf" data-s3d-act="toggle-wf" aria-expanded="${railMenuOpen ? 'true' : 'false'}">
            <span class="nv-kicker">${tr('ورک‌فلو', 'Workflow')}</span>
            <strong>${esc(wf ? pick(wf.name, lang) : tr('بدون ورک‌فلو', 'No workflow'))}</strong>
          </button>
          ${railMenuOpen ? `
            <div class="nv-rail-menu">
              ${(ws.workflows || []).map((w) => `
                <button type="button" class="nv-rail-menu-item ${w.id === wf?.id ? 'is-on' : ''}" data-s3d-wf="${esc(w.id)}">${esc(pick(w.name, lang))}</button>
              `).join('')}
            </div>
          ` : ''}
          ${live.active || live.status === 'waiting_approval' ? `
            <div class="nv-rail-live">
              ${live.active ? `<span>${tr('در حال اجرا', 'Running')}</span><button type="button" class="nv-btn nv-btn-sm nv-btn-warn" data-s3d-act="stop">${tr('توقف', 'Stop')}</button>` : ''}
              ${live.status === 'waiting_approval' ? `<button type="button" class="nv-btn nv-btn-sm nv-btn-warn" data-s3d-act="open-approval">${tr('بررسی تأیید', 'Review')}</button>` : ''}
            </div>
          ` : ''}
        </div>
        <div class="nv-rail-rooms">
          <button type="button" class="nv-rail-room is-mgr" data-s3d-act="open-manager">
            <span class="nv-rail-accent" style="background:#2dd4bf"></span>
            <span class="nv-rail-copy"><strong>${tr('مدیر هوش مصنوعی', 'AI Manager')}</strong><span>${tr('هماهنگی دفتر', 'Office command')}</span></span>
          </button>
          ${(ws.rooms || []).map((rm) => {
            const count = ws.agents.filter((a) => a.roomId === rm.id && !a.archived).length;
            const linked = myApps.filter((item) => (item.boundRoomIds || []).includes(rm.id)).length;
            const active = selectedRoomId === rm.id;
            const running = live.activeRoomIds.includes(rm.id) || (activeReplayFrame && activeReplayFrame.activeRoomIds.includes(rm.id));
            return `
              <div class="nv-rail-room ${active ? 'is-active' : ''} ${running ? 'is-live' : ''}">
                <button type="button" class="nv-rail-room-main" data-s3d-room="${esc(rm.id)}">
                  <span class="nv-rail-accent" style="background:${esc(rm.accentColor || '#0d9488')}"></span>
                  <span class="nv-rail-copy">
                    <strong>${esc(pick(rm.title, lang))}</strong>
                    <span>${count} ${tr('نفر', 'people')}${linked ? ` · ${linked} ${tr('اپ', 'apps')}` : ''}</span>
                  </span>
                  ${running ? '<span class="nv-live-pip" aria-hidden="true"></span>' : ''}
                </button>
                ${active ? `<button type="button" class="nv-rail-detail" data-s3d-act="toggle-drawer" aria-pressed="${roomDrawerOpen ? 'true' : 'false'}">${tr('جزئیات', 'Details')}</button>` : ''}
              </div>
            `;
          }).join('')}
        </div>
        <div class="nv-rail-foot">
          <div class="nv-rail-controls">
            <span class="nv-kicker">${tr('دوربین', 'Camera')}</span>
            <div class="nv-seg" role="group" aria-label="${tr('دوربین', 'Camera')}">
              ${CAMERAS.map((c) => `<button type="button" class="nv-seg-btn ${studioCam === c.id ? 'is-on' : ''}" data-s3d-cam="${c.id}" aria-pressed="${studioCam === c.id ? 'true' : 'false'}">${tr(c.fa, c.en)}</button>`).join('')}
              <button type="button" class="nv-seg-btn ${autoOrbit ? 'is-on' : ''}" data-s3d-act="orbit" aria-pressed="${autoOrbit ? 'true' : 'false'}">${tr('گردش', 'Orbit')}</button>
            </div>
          </div>
          <div class="nv-rail-controls">
            <span class="nv-kicker">${tr('نور', 'Light')}</span>
            <div class="nv-swatches" role="group" aria-label="${tr('نور', 'Light')}">
              ${ATMOSPHERES.map((a) => `<button type="button" class="nv-swatch ${studioAtm === a.id ? 'is-on' : ''}" data-s3d-atm="${a.id}" style="--swatch:${a.swatch}" aria-pressed="${studioAtm === a.id ? 'true' : 'false'}" title="${esc(tr(a.fa, a.en))}"><span class="sr-only">${esc(tr(a.fa, a.en))}</span></button>`).join('')}
            </div>
          </div>
          <button type="button" class="nv-btn nv-btn-sm nv-btn-ghost nv-rail-add" data-s3d-act="connect-app">${myApps.length ? `${myApps.length} ${tr('اپ وصل', 'linked')}` : tr('وصل کردن اپ', 'Connect app')}</button>
          <button type="button" class="nv-btn nv-btn-sm nv-btn-ghost nv-rail-add" data-s3d-act="add-room">+ ${tr('اتاق جدید', 'Add Room')}</button>
        </div>
      `;

      // Conduit inspector popover
      if (conduitCard) {
        if (selectedConduit) {
          const fromR = ws.rooms.find((r) => r.id === selectedConduit.from);
          const toR = ws.rooms.find((r) => r.id === selectedConduit.to);
          conduitCard.hidden = false;
          conduitCard.innerHTML = `
            <div class="nv-doc-row-top">
              <strong>${tr('بازرس مسیر اتصال', 'Connection Inspector')}</strong>
              <button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" data-s3d-act="close-conduit">✕</button>
            </div>
            <div class="nv-meta-line">${fromR ? esc(pick(fromR.title, lang)) : esc(selectedConduit.from)} → ${toR ? esc(pick(toR.title, lang)) : esc(selectedConduit.to)}</div>
            <div class="nv-muted">${esc(selectedConduit.label || tr('جریان داده فعال', 'Active Data Conduit'))}</div>
          `;
        } else {
          conduitCard.hidden = true;
        }
      }

      // Detailed Room Customization & Agents Drawer
      if (roomDrawer) {
        const rm = selectedRoomId ? ws.rooms.find((r) => r.id === selectedRoomId) : null;
        if (roomDrawerOpen && rm) {
          const rAgents = ws.agents.filter((a) => a.roomId === rm.id && !a.archived);
          const linkedApps = (ws.integrations || []).filter((item) => item.userConnected && item.status === 'connected' && (item.boundRoomIds || []).includes(rm.id));
          roomDrawer.hidden = false;
          roomDrawer.innerHTML = `
            <div class="nv-room-panel-head" style="--room-accent:${esc(rm.accentColor || '#2dd4bf')}">
              <span class="nv-room-panel-mark" aria-hidden="true"></span>
              <div>
                <p class="nv-coach-kicker">${tr('داخل اتاق', 'Inside the room')}</p>
                <h3>${esc(pick(rm.title, lang))}</h3>
                <p>${esc(pick(rm.role, lang))}</p>
              </div>
              <button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" data-s3d-act="close-drawer" aria-label="${tr('بستن', 'Close')}">✕</button>
            </div>
            <div class="nv-drawer-body">
              <div class="nv-card-top">
                <h4>${tr('پشت میزها', 'At the desks')} <span class="nv-num">${rAgents.length}</span></h4>
                <button type="button" class="nv-link-btn" data-s3d-act="add-agent-here">+ ${tr('نفر', 'Person')}</button>
              </div>
              <div class="nv-faces">
                ${rAgents.map((ag) => {
                  const st = D.AGENT_STATUSES[ag.enabled ? ag.status : 'disabled'] || D.AGENT_STATUSES.idle;
                  const name = pick(ag.name, lang);
                  const first = name.split(' ')[0] || name;
                  return `
                    <button type="button" class="nv-face" data-s3d-open-agent="${esc(ag.id)}" title="${esc(name)}">
                      <span class="nv-person-face" style="background:${esc(ag.appearance?.accentColor || rm.accentColor || '#0d9488')}">${esc(name.slice(0, 1))}</span>
                      <strong>${esc(first)}</strong>
                      <em style="color:${st.color}">${esc(lang === 'en' ? st.en : st.fa)}</em>
                    </button>
                  `;
                }).join('') || `<p class="nv-room-app-empty">${tr('این اتاق هنوز کسی پشت میز ندارد.', 'Nobody is at a desk in this room yet.')}</p>`}
              </div>
              <div class="nv-card-top">
                <h4>${tr('اپ‌های وصل‌شده', 'Linked apps')}</h4>
                <button type="button" class="nv-link-btn" data-s3d-act="connect-app">${tr('وصل کردن', 'Connect')}</button>
              </div>
              <div class="nv-stack">
                ${linkedApps.length ? linkedApps.map((item) => `
                  <div class="nv-room-app">
                    <strong>${esc(item.name)}</strong>
                    <span>${esc(item.accountLabel || '')}</span>
                    <em>${esc(pick(item.recipe?.trigger, lang))} → ${esc(pick(item.recipe?.action, lang))}</em>
                  </div>
                `).join('') : `<button type="button" class="nv-room-app-empty nv-room-app-cta" data-s3d-act="connect-app">${tr('یک اپ وصل کن', 'Connect an app')}</button>`}
              </div>
              <details class="nv-room-details">
                <summary>${tr('چیدمان و رنگ اتاق', 'Layout and color')}</summary>
                <form id="s3d-room-form" class="nv-stack">
                  <label class="nv-block-label">${tr('نام اتاق', 'Room name')}
                    <input name="title" value="${esc(pick(rm.title, lang))}" required />
                  </label>
                  <label class="nv-block-label">${tr('رنگ', 'Color')}
                    <input name="accentColor" type="color" value="${esc(rm.accentColor || '#0d9488')}" />
                  </label>
                  <div class="nv-field">
                    <span class="nv-kicker">${tr('تم اتاق', 'Room Theme')}</span>
                    ${choiceTiles('theme', ROOM_THEMES, rm.theme || 'teal')}
                  </div>
                  <div class="nv-field">
                    <span class="nv-kicker">${tr('چیدمان', 'Layout')}</span>
                    ${choiceTiles('furniturePreset', FURNITURE, rm.furniturePreset || 'studio')}
                  </div>
                  <div class="nv-field">
                    <span class="nv-kicker">${tr('نور اتاق', 'Room Light')}</span>
                    ${choiceTiles('lightingPreset', ROOM_LIGHTS, rm.lightingPreset || 'crisp')}
                  </div>
                  <button type="submit" class="nv-btn nv-btn-primary nv-btn-sm">${tr('اعمال روی اتاق', 'Apply to the room')}</button>
                </form>
              </details>
            </div>
          `;
        } else {
          roomDrawer.hidden = true;
        }
      }

      // Add Room Modal
      if (modalRoot) {
        if (showAddRoomModal) {
          modalRoot.hidden = false;
          modalRoot.innerHTML = `
            <div class="nv-modal-backdrop" data-s3d-act="close-add-room">
              <form class="nv-modal" id="s3d-add-room-form">
                <div class="nv-modal-head">
                  <h3>${tr('افزودن اتاق دپارتمان جدید به دفتر سه‌بعدی', 'Add New 3D Department Room')}</h3>
                  <button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" data-s3d-act="close-add-room">✕</button>
                </div>
                <div class="nv-modal-body nv-stack">
                  <label class="nv-block-label">${tr('نام اتاق', 'Room Name')}<input name="title" required placeholder="${tr('مثلاً: دپارتمان حقوقی و تطبیق', 'e.g. Legal & Compliance')}" /></label>
                  <label class="nv-block-label">${tr('مأموریت اتاق', 'Department Role')}<input name="role" placeholder="${tr('بررسی قراردادها و ریسک محصول', 'Contract audits & launch compliance')}" /></label>
                  <div class="nv-field">
                    <span class="nv-kicker">${tr('تم رنگ', 'Color Theme')}</span>
                    ${choiceTiles('theme', ROOM_THEMES, 'teal')}
                  </div>
                  <label class="nv-block-label">${tr('رنگ هویت', 'Accent Color')}<input name="accentColor" type="color" value="#0d9488" /></label>
                </div>
                <div class="nv-modal-foot">
                  <button type="button" class="nv-btn nv-btn-ghost" data-s3d-act="close-add-room">${tr('انصراف', 'Cancel')}</button>
                  <button type="submit" class="nv-btn nv-btn-primary">${tr('ساخت اتاق در فضای سه‌بعدی', 'Create 3D Room')}</button>
                </div>
              </form>
            </div>
          `;
        } else {
          modalRoot.hidden = true;
          modalRoot.innerHTML = '';
        }
      }

      bindStudio3DEvents();
    }

    function bindStudio3DEvents() {
      const lang = getLang();
      const ws = store.getActiveWorkspace();

      document.querySelectorAll('[data-s3d-room]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedRoomId = b.dataset.s3dRoom;
          studioCam = '';
          selectedConduit = null;
          autoOrbit = false;
          if (campus && campus.setAutoOrbit) campus.setAutoOrbit(false);
          if (campus && campus.focusRoom) campus.focusRoom(selectedRoomId);
          renderStudio3DHud();
        });
        b.addEventListener('dblclick', () => {
          selectedRoomId = b.dataset.s3dRoom;
          studioCam = '';
          roomDrawerOpen = true;
          if (campus && campus.focusRoom) campus.focusRoom(selectedRoomId);
          renderStudio3DHud();
        });
      });
      document.querySelectorAll('[data-s3d-cam]').forEach((b) => {
        b.addEventListener('click', () => {
          studioCam = b.dataset.s3dCam;
          selectedRoomId = null;
          roomDrawerOpen = false;
          autoOrbit = false;
          if (campus && campus.setAutoOrbit) campus.setAutoOrbit(false);
          if (campus && campus.setCameraPreset) campus.setCameraPreset(studioCam);
          renderStudio3DHud();
        });
      });
      document.querySelectorAll('[data-s3d-atm]').forEach((b) => {
        b.addEventListener('click', () => {
          studioAtm = b.dataset.s3dAtm;
          if (campus && campus.setAtmosphere) campus.setAtmosphere(studioAtm);
          renderStudio3DHud();
        });
      });
      document.querySelectorAll('[data-s3d-wf]').forEach((b) => {
        b.addEventListener('click', () => {
          railMenuOpen = false;
          store.setActiveWorkflow(b.dataset.s3dWf);
          syncCampus(true);
          renderStudio3DHud();
        });
      });
      document.querySelectorAll('[data-tile]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const field = btn.dataset.tile;
          const form = btn.closest('form');
          const hidden = form?.querySelector(`input[name="${field}"]`);
          if (hidden) hidden.value = btn.dataset.value;
          btn.parentElement?.querySelectorAll(`[data-tile="${field}"]`).forEach((peer) => {
            const on = peer === btn;
            peer.classList.toggle('is-on', on);
            peer.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
      });
      document.querySelectorAll('[data-s3d-open-agent]').forEach((b) => {
        b.addEventListener('click', () => openAgentDrawer(b.dataset.s3dOpenAgent));
      });
      document.querySelectorAll('[data-s3d-act]').forEach((el) => {
        el.addEventListener('click', (e) => {
          const act = el.dataset.s3dAct;
          if (act === 'close-add-room' && e.target !== el && el.tagName !== 'BUTTON') return;
          if (act === 'stop') {
            exec.stop();
            showToast(tr('اجرا متوقف شد', 'Execution stopped'));
          } else if (act === 'toggle-wf') {
            railMenuOpen = !railMenuOpen;
          } else if (act === 'orbit') {
            autoOrbit = !autoOrbit;
            if (autoOrbit) {
              selectedRoomId = null;
              roomDrawerOpen = false;
              studioCam = 'aisle';
              if (campus && campus.focusOverview) campus.focusOverview();
              else if (campus && campus.setCameraPreset) campus.setCameraPreset('aisle');
            }
            if (campus && campus.setAutoOrbit) campus.setAutoOrbit(autoOrbit);
          } else if (act === 'connect-app') {
            openConnectSheet({ roomId: selectedRoomId });
          } else if (act === 'toggle-drawer') {
            roomDrawerOpen = !roomDrawerOpen;
          } else if (act === 'close-drawer') {
            roomDrawerOpen = false;
          } else if (act === 'close-conduit') {
            selectedConduit = null;
          } else if (act === 'open-manager') {
            navigate('manager');
            return;
          } else if (act === 'open-approval') {
            navigate('approvals');
            return;
          } else if (act === 'add-room') {
            addRoomSlot = null;
            showAddRoomModal = true;
          } else if (act === 'close-add-room') {
            showAddRoomModal = false;
          } else if (act === 'add-agent-here' && selectedRoomId) {
            const ag = store.createAgent({ roomId: selectedRoomId, name: L('متخصص جدید', 'New Specialist'), jobTitle: L('کارشناس هوش مصنوعی', 'AI Specialist') });
            syncCampus(true);
            openAgentDrawer(ag.id);
          }
          renderStudio3DHud();
        });
      });

      const roomForm = document.getElementById('s3d-room-form');
      if (roomForm && selectedRoomId && ws) {
        roomForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const rm = ws.rooms.find((r) => r.id === selectedRoomId);
          if (!rm) return;
          const fd = new FormData(roomForm);
          const nextTitle = Object.assign({}, typeof rm.title === 'object' ? rm.title : L(rm.title, rm.title));
          nextTitle[lang] = String(fd.get('title') || '').trim();
          store.updateRoom(rm.id, {
            title: nextTitle,
            accentColor: String(fd.get('accentColor') || rm.accentColor),
            theme: String(fd.get('theme') || rm.theme),
            furniturePreset: String(fd.get('furniturePreset') || rm.furniturePreset),
            lightingPreset: String(fd.get('lightingPreset') || rm.lightingPreset),
          });
          syncCampus(true);
          showToast(tr('شخصی‌سازی اتاق در فضای سه‌بعدی اعمال شد', 'Room customization updated in 3D'));
          renderStudio3DHud();
        });
      }

      const addForm = document.getElementById('s3d-add-room-form');
      if (addForm) {
        addForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(addForm);
          const title = String(fd.get('title') || '').trim();
          const role = String(fd.get('role') || '').trim();
          if (!title) return;
          const rm = store.createRoom({
            slot: Number.isFinite(addRoomSlot) ? addRoomSlot : undefined,
            title: L(title, title),
            role: L(role || 'دپارتمان تخصصی', role || 'Specialized Department'),
            theme: String(fd.get('theme') || 'teal'),
            accentColor: String(fd.get('accentColor') || '#0d9488'),
          });
          store.createAgent({ roomId: rm.id, name: L(`مسئول ${title}`, `${title} Lead`), jobTitle: L('متخصص دپارتمان', 'Department Specialist') });
          showAddRoomModal = false;
          selectedRoomId = rm.id;
          studioCam = '';
          syncCampus(true);
          if (campus && campus.focusRoom) campus.focusRoom(rm.id);
          showToast(tr('اتاق جدید به دفتر سه‌بعدی اضافه شد', 'New room added to 3D Office'));
          renderStudio3DHud();
        });
      }
    }

    // =========================================================================
    // SIDEBAR, TOPBAR, WORKSPACE SWITCHER, NOTIFICATIONS & COMMAND PALETTE
    // =========================================================================
    function renderChrome() {
      const lang = getLang();
      const state = store.getState();
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const pendingApprovals = (ws.approvals || []).filter((a) => a.status === 'pending' || a.status === 'revision_requested').length;
      const unreadNotifs = (ws.notifications || []).filter((n) => !n.read).length;

      // Workspace switcher button
      const wsName = document.getElementById('sidebar-ws-name');
      const wsSub = document.getElementById('sidebar-ws-plan');
      if (wsName) wsName.textContent = pick(ws.name, lang);
      if (wsSub) wsSub.textContent = `${(ws.rooms || []).length} ${tr('اتاق', 'rooms')} · ${(ws.agents || []).filter((a) => !a.archived).length} ${tr('کارمند', 'agents')}`;

      // Workspace switcher menu
      const wsMenu = document.getElementById('workspace-menu');
      if (wsMenu) {
        wsMenu.hidden = !wsMenuOpen;
        if (wsMenuOpen) {
          wsMenu.innerHTML = `
            <div class="nv-ws-list">
              ${state.workspaces.map((w) => `
                <button type="button" class="nv-ws-opt ${w.id === ws.id ? 'is-active' : ''}" data-ws-pick="${esc(w.id)}">
                  <span>${esc(pick(w.name, lang))}</span>
                  ${w.isDemo ? `<span class="nv-muted">Demo</span>` : ''}
                </button>
              `).join('')}
            </div>
            <div class="nv-divider" style="margin:6px 0"></div>
            <button type="button" class="nv-ws-opt" data-ws-act="new">+ ${tr('فضای کاری جدید', 'New Workspace')}</button>
            <button type="button" class="nv-ws-opt" data-ws-act="templates">${tr('نصب از قالب‌های شرکت', 'Install From Templates')}</button>
            <button type="button" class="nv-ws-opt" data-ws-act="duplicate">${tr('کپی فضای فعلی', 'Duplicate Current')}</button>
          `;
          wsMenu.querySelectorAll('[data-ws-pick]').forEach((b) => {
            b.addEventListener('click', () => {
              wsMenuOpen = false;
              store.switchWorkspace(b.dataset.wsPick);
              selectedRoomId = null;
              roomDrawerOpen = false;
              syncCampus(true);
              renderChrome();
              renderActiveView();
            });
          });
          wsMenu.querySelectorAll('[data-ws-act]').forEach((b) => {
            b.addEventListener('click', () => {
              wsMenuOpen = false;
              const act = b.dataset.wsAct;
              if (act === 'new') {
                store.createWorkspace(L('سازمان هوشمند جدید', 'New AI Organization'));
                navigate('overview');
              } else if (act === 'templates') {
                navigate('templates');
              } else if (act === 'duplicate') {
                store.duplicateWorkspace(ws.id);
                showToast(tr('کپی فضای کاری ایجاد شد', 'Workspace duplicated'));
                renderChrome();
                renderActiveView();
              }
            });
          });
        }
      }

      // Grouped Collapsible Navigation
      const navEl = document.getElementById('sidebar-nav');
      if (navEl) {
        navEl.innerHTML = NAV_GROUPS.map((grp) => {
          const isCollapsed = collapsedGroups.has(grp.id);
          return `
            <div class="nv-nav-group ${isCollapsed ? 'is-collapsed' : ''}">
              <button type="button" class="nv-nav-group-head" data-nav-group="${grp.id}">
                <span>${esc(pick(grp.label, lang))}</span>
                <span class="nv-caret">${isCollapsed ? '▸' : '▾'}</span>
              </button>
              <div class="nv-nav-group-items" ${isCollapsed ? 'hidden' : ''}>
                ${grp.items.map((it) => `
                  <button type="button" class="nav-item ${activeView === it.id ? 'is-active' : ''}" data-nav="${it.id}" ${activeView === it.id ? 'aria-current="page"' : ''} title="${esc(pick(it.label, lang))}">
                    <span class="nav-item-left">
                      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${it.icon}</svg>
                      <span class="nav-lbl">${esc(pick(it.label, lang))}</span>
                    </span>
                    ${it.badge === 'approvals' && pendingApprovals > 0 ? `<span class="nav-count tabular">${pendingApprovals}</span>` : ''}
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }).join('');

        navEl.querySelectorAll('[data-nav-group]').forEach((b) => {
          b.addEventListener('click', () => {
            const gid = b.dataset.navGroup;
            if (collapsedGroups.has(gid)) collapsedGroups.delete(gid);
            else collapsedGroups.add(gid);
            renderChrome();
          });
        });
        navEl.querySelectorAll('[data-nav]').forEach((b) => {
          b.addEventListener('click', () => navigate(b.dataset.nav));
        });
      }

      // Breadcrumb & Topbar buttons
      const bcOrg = document.getElementById('bc-org');
      const bcSec = document.getElementById('bc-section');
      if (bcOrg) bcOrg.textContent = pick(ws.name, lang);
      const curItem = NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeView);
      if (bcSec && curItem) bcSec.textContent = pick(curItem.label, lang);

      const notifBadge = document.getElementById('notif-badge');
      if (notifBadge) {
        notifBadge.hidden = unreadNotifs === 0;
        notifBadge.textContent = String(unreadNotifs);
      }

      const runBtn = document.getElementById('btn-run-workflow');
      const runLbl = document.getElementById('btn-run-label');
      const live = exec.getLiveState();
      if (runBtn && runLbl) {
        runBtn.dataset.running = live.active ? 'true' : 'false';
        runLbl.textContent = live.active ? tr('توقف اجرا', 'Stop Run') : tr('اجرای ورک‌فلو', 'Run Workflow');
      }

      const searchLabel = document.getElementById('topbar-search-txt');
      if (searchLabel) searchLabel.textContent = tr('جست‌وجوی ایجنت‌ها، اتاق‌ها، تسک‌ها و ورک‌فلوها...', 'Search agents, rooms, tasks, workflows...');
      const compactLbl = document.getElementById('sidebar-compact-lbl');
      if (compactLbl) compactLbl.textContent = tr('سایدبار فشرده', 'Compact Sidebar');
      const deskLbl = document.getElementById('sidebar-desk-lbl');
      if (deskLbl) deskLbl.textContent = tr('میز کار دوبعدی', '2D Desk');

      renderNotificationsDrawer();
    }

    function renderNotificationsDrawer() {
      const el = document.getElementById('notifications-drawer');
      if (!el) return;
      el.hidden = !notifOpen;
      if (!notifOpen) return;
      const lang = getLang();
      const ws = store.getActiveWorkspace();
      const items = ws?.notifications || [];
      el.innerHTML = `
        <div class="nv-drawer-head">
          <h4>${tr('اعلان‌های سازمان', 'Notifications')}</h4>
          <div class="nv-head-actions">
            <button type="button" class="nv-link-btn" id="btn-mark-all-read">${tr('خواندن همه', 'Mark all read')}</button>
            <button type="button" class="nv-btn nv-btn-ghost nv-btn-sm" id="btn-close-notif">✕</button>
          </div>
        </div>
        <div class="nv-drawer-body nv-stack">
          ${items.length === 0 ? `<div class="nv-muted">${tr('اعلانی وجود ندارد.', 'All caught up.')}</div>` : items.map((n) => `
            <button type="button" class="nv-doc-row ${n.read ? '' : 'is-unread'}" data-ntf-open="${esc(n.id)}">
              <div class="nv-doc-row-top">
                <strong>${esc(pick(n.title, lang))}</strong>
                ${!n.read ? `<span class="nv-dot" style="background:var(--accent-ink)"></span>` : ''}
              </div>
              <div class="nv-muted">${esc(pick(n.body, lang))}</div>
            </button>
          `).join('')}
        </div>
      `;
      const closeBtn = el.querySelector('#btn-close-notif');
      if (closeBtn) closeBtn.addEventListener('click', () => { notifOpen = false; renderNotificationsDrawer(); });
      const readAll = el.querySelector('#btn-mark-all-read');
      if (readAll) readAll.addEventListener('click', () => { store.markAllNotificationsRead(); renderChrome(); });
      el.querySelectorAll('[data-ntf-open]').forEach((b) => {
        b.addEventListener('click', () => {
          const n = items.find((x) => x.id === b.dataset.ntfOpen);
          if (!n) return;
          store.markNotificationRead(n.id);
          notifOpen = false;
          navigate(n.targetView || 'overview');
          if (n.targetView === 'approvals' && n.targetId) views.approvals.selectApproval(n.targetId);
          if (n.targetView === 'executions' && n.targetId) views.executions.selectExecution(n.targetId);
        });
      });
    }

    // Global Command Palette (Ctrl+K)
    function openCommandPalette() {
      const dlg = document.getElementById('palette-dialog');
      const input = document.getElementById('palette-input');
      if (!dlg || !input) return;
      input.value = '';
      input.placeholder = tr('جست‌وجو در ایجنت‌ها، اتاق‌ها، تسک‌ها، اسناد و بخش‌ها...', 'Search agents, rooms, tasks, workflows, docs...');
      renderPaletteResults('');
      if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
      setTimeout(() => input.focus(), 20);
    }

    function renderPaletteResults(query) {
      const list = document.getElementById('palette-list');
      const dlg = document.getElementById('palette-dialog');
      if (!list) return;
      const lang = getLang();
      const ws = store.getActiveWorkspace();
      const q = String(query || '').trim().toLowerCase();
      const entries = [];

      NAV_GROUPS.forEach((g) => g.items.forEach((it) => {
        entries.push({ kind: tr('بخش', 'View'), title: pick(it.label, lang), action: () => navigate(it.id) });
      }));
      (ws?.agents || []).filter((a) => !a.archived).forEach((ag) => {
        entries.push({ kind: tr('کارمند AI', 'Agent'), title: `${pick(ag.name, lang)} — ${pick(ag.jobTitle, lang)}`, action: () => { navigate('employees'); openAgentDrawer(ag.id); } });
      });
      (ws?.rooms || []).forEach((rm) => {
        entries.push({ kind: tr('اتاق 3D', 'Room'), title: pick(rm.title, lang), action: () => { navigate('studio3d'); selectedRoomId = rm.id; studioCam = ''; campus && campus.focusRoom && campus.focusRoom(rm.id); renderStudio3DHud(); } });
      });
      (ws?.workflows || []).forEach((wf) => {
        entries.push({ kind: tr('ورک‌فلو', 'Workflow'), title: pick(wf.name, lang), action: () => { store.setActiveWorkflow(wf.id); navigate('canvas'); } });
      });
      (ws?.tasks || []).slice(0, 12).forEach((t) => {
        entries.push({ kind: tr('تسک', 'Task'), title: pick(t.title, lang), action: () => navigate('tasks') });
      });
      (ws?.knowledgeDocs || []).forEach((d) => {
        entries.push({ kind: tr('سند', 'Doc'), title: pick(d.title, lang), action: () => navigate('knowledge') });
      });

      const hits = q ? entries.filter((e) => e.title.toLowerCase().includes(q) || e.kind.toLowerCase().includes(q)) : entries.slice(0, 14);
      list.innerHTML = hits.length === 0
        ? `<div class="nv-empty-sm">${tr('نتیجه‌ای یافت نشد.', 'No matching results.')}</div>`
        : hits.slice(0, 18).map((h, i) => `
            <button type="button" class="nv-palette-item" data-pal-idx="${i}">
              <span class="nv-chip">${esc(h.kind)}</span>
              <span>${esc(h.title)}</span>
            </button>
          `).join('');

      list.querySelectorAll('[data-pal-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          const item = hits[Number(b.dataset.palIdx)];
          if (dlg && dlg.open) dlg.close();
          if (item && item.action) item.action();
        });
      });
    }

    // Subscribe to Store & Execution Engine
    store.subscribe((_st, evType) => {
      applyTheme();
      applyCompactSidebar();
      renderChrome();
      if (activeView === 'studio3d') {
        syncCampus(evType && (evType.startsWith('room:') || evType.startsWith('agent:') || evType.startsWith('workspace:') || evType.startsWith('workflow:')));
        renderStudio3DHud();
      } else {
        renderActiveView();
      }
    });

    exec.subscribe((evType, payload) => {
      if (evType === 'step:start' && campus && payload?.step?.roomId) {
        const ws = store.getActiveWorkspace();
        const wf = store.getActiveWorkflow(ws);
        const prevEdge = wf?.edges?.find((e) => e.to === payload.node?.id);
        const prevNode = prevEdge ? wf.nodes.find((n) => n.id === prevEdge.from) : null;
        if (prevNode?.roomId && prevNode.roomId !== payload.step.roomId && campus.launchPacket) {
          campus.launchPacket(prevNode.roomId, payload.step.roomId);
        }
      }
      if (evType === 'execution:waiting_approval') {
        showToast(tr('اجرا برای تأیید انسانی متوقف شد — کارتابل تأیید را باز کنید', 'Execution paused for human approval — check Approval Inbox'));
      } else if (evType === 'approval:revision_ready') {
        showToast(tr('نسخه اصلاح‌شده توسط ایجنت آماده تأیید است', 'Revised draft from agent is ready for approval'));
      } else if (evType === 'execution:complete') {
        showToast(tr('اجرای ورک‌فلو با موفقیت تکمیل شد و گزارش ثبت گردید', 'Workflow execution completed & report saved'));
      }
      syncCampus(false);
    });

    // Global static DOM bindings
    document.getElementById('btn-workspace-switcher')?.addEventListener('click', () => { wsMenuOpen = !wsMenuOpen; renderChrome(); });
    document.getElementById('btn-mobile-nav')?.addEventListener('click', () => {
      document.body.dataset.mobileNav = document.body.dataset.mobileNav === 'true' ? 'false' : 'true';
    });
    document.getElementById('sidebar-backdrop')?.addEventListener('click', () => { document.body.dataset.mobileNav = 'false'; });
    document.getElementById('btn-compact-toggle')?.addEventListener('click', () => {
      store.updatePreferences({ compactSidebar: !store.getState().preferences.compactSidebar });
    });
    document.getElementById('btn-theme-toggle')?.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = cur === 'light' ? 'dark' : 'light';
      store.updatePreferences({ theme: next });
      applyTheme(next);
    });
    document.getElementById('btn-fullscreen-toggle')?.addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });
    document.getElementById('btn-notifications')?.addEventListener('click', () => { notifOpen = !notifOpen; renderNotificationsDrawer(); });
    document.getElementById('btn-open-palette')?.addEventListener('click', openCommandPalette);
    document.getElementById('palette-input')?.addEventListener('input', (e) => renderPaletteResults(e.target.value));
    document.getElementById('palette-dialog')?.addEventListener('click', (e) => {
      if (e.target.id === 'palette-dialog') e.target.close();
    });
    document.getElementById('btn-run-workflow')?.addEventListener('click', () => {
      if (exec.getLiveState().active) {
        exec.stop();
        showToast(tr('اجرا متوقف شد', 'Execution stopped'));
      } else {
        exec.start();
        showToast(tr('اجرای ورک‌فلو آغاز شد', 'Workflow execution started'));
      }
    });
    document.querySelectorAll('[data-lang-btn]').forEach((b) => {
      b.addEventListener('click', () => applyLanguage(b.dataset.langBtn));
    });

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCommandPalette();
      }
    });

    // Initial boot
    applyTheme();
    applyCompactSidebar();
    const initLang = getLang();
    document.documentElement.lang = initLang;
    document.documentElement.dir = initLang === 'en' ? 'ltr' : 'rtl';
    document.querySelectorAll('[data-lang-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.langBtn === initLang)));

    const initialWs = store.getActiveWorkspace();
    const startView = initialWs && (initialWs.rooms || []).length > 0 ? 'studio3d' : 'overview';
    navigate(startView);

    root.NovaStudioApp = { store, exec, navigate, openAgentDrawer, getLang, applyLanguage, applyTheme };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof globalThis !== 'undefined' ? globalThis : window);

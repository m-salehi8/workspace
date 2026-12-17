(function (root) {
  'use strict';

  const D = root.NovaData;
  const { L, pick, uid } = D;

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // =========================================================================
  // 1. WORKSPACE OVERVIEW (EXECUTIVE LANDING + GUIDED EMPTY STATE)
  // =========================================================================
  function createOverviewUI({ container, store, exec, getLang, onToast, onNavigate }) {
    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    function render() {
      const lang = getLang();
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const stats = store.computeAnalytics();
      const pendingApprovals = (ws.approvals || []).filter((a) => a.status === 'pending' || a.status === 'revision_requested');
      const isEmpty = (ws.rooms || []).length === 0 && (ws.agents || []).length === 0;

      if (isEmpty) {
        container.innerHTML = `
          <div class="nv-page">
            <div class="nv-card nv-empty-hero">
              <h2>${esc(pick(ws.name, lang))}</h2>
              <p class="nv-sub">${tr('این فضای کاری هنوز خالی است. یکی از مسیرهای زیر را برای راه‌اندازی سریع سازمان هوش مصنوعی انتخاب کنید:', 'This workspace is empty. Pick one of the guided starting points below to launch your AI organization:')}</p>
              <div class="nv-grid-3" style="margin-top:18px">
                <button type="button" class="nv-choice-card" data-ov-empty="scratch">
                  <strong>${tr('۱. شروع از صفر', '1. Start From Scratch')}</strong>
                  <span>${tr('ایجاد اولین اتاق و کارمند هوش مصنوعی', 'Create your first 3D room & AI employee')}</span>
                </button>
                <button type="button" class="nv-choice-card" data-ov-empty="template">
                  <strong>${tr('۲. استفاده از قالب آماده', '2. Use Organization Template')}</strong>
                  <span>${tr('نصب یکی از ۱۰ شرکت هوشمند آماده', 'Install from 10 complete virtual company templates')}</span>
                </button>
                <button type="button" class="nv-choice-card" data-ov-empty="manager">
                  <strong>${tr('۳. ساخت با مدیر هوش مصنوعی', '3. Build With AI Manager')}</strong>
                  <span>${tr('توضیح هدف به فارسی یا انگلیسی برای طراحی خودکار', 'Describe your goal to plan rooms & workflows')}</span>
                </button>
                <button type="button" class="nv-choice-card" data-ov-empty="demo">
                  <strong>${tr('۴. بازگشت به تیم محصول نوا', '4. Explore Demo Workspace')}</strong>
                  <span>${tr('مشاهده شرکت کامل با ۴ اتاق و ۱۲ کارمند', 'Explore Nova Product Team (4 rooms, 12 agents)')}</span>
                </button>
                <button type="button" class="nv-choice-card" data-ov-empty="import">
                  <strong>${tr('۵. وارد کردن فایل فضای کاری', '5. Import Workspace JSON')}</strong>
                  <span>${tr('بارگذاری فایل پشتیبان فضای کاری قبلی', 'Restore an exported Nova Studio JSON snapshot')}</span>
                </button>
              </div>
            </div>
          </div>
        `;
        container.querySelectorAll('[data-ov-empty]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const act = btn.dataset.ovEmpty;
            if (act === 'scratch') {
              const rm = store.createRoom({ title: L('اتاق عملیات اصلی', 'Core Operations Room'), role: L('هماهنگی تیم و اجرای وظایف', 'Team coordination & execution') });
              store.createAgent({ roomId: rm.id, name: L('آریا نوا', 'Aria Nova'), jobTitle: L('هماهنگ‌کننده عملیات', 'Operations Coordinator') });
              onToast(tr('اولین اتاق و کارمند ساخته شد', 'First room & AI employee created'));
              if (onNavigate) onNavigate('studio3d');
            } else if (act === 'template') {
              if (onNavigate) onNavigate('templates');
            } else if (act === 'manager') {
              if (onNavigate) onNavigate('manager');
            } else if (act === 'demo') {
              const demo = store.getState().workspaces.find((w) => w.isDemo || w.id === 'ws-nova-product');
              if (demo) store.switchWorkspace(demo.id);
              else store.resetDemoWorkspace();
              if (onNavigate) onNavigate('studio3d');
            } else if (act === 'import') {
              if (onNavigate) onNavigate('settings');
            }
          });
        });
        return;
      }

      container.innerHTML = `
        <div class="nv-page">
          <div class="nv-page-head">
            <div>
              <h2>${esc(pick(ws.name, lang))}</h2>
              <p class="nv-sub">${esc(pick(ws.subtitle, lang))}</p>
            </div>
            <div class="nv-head-actions">
              <button type="button" class="nv-btn nv-btn-primary" data-ov-nav="studio3d">${tr('ورود به دفتر سه‌بعدی', 'Open 3D AI Office')}</button>
              <button type="button" class="nv-btn nv-btn-ghost" data-ov-nav="manager">${tr('مدیر هوش مصنوعی', 'AI Manager')}</button>
              <button type="button" class="nv-btn nv-btn-ghost" data-ov-nav="canvas">${tr('طراح ورک‌فلو', 'Workflow Designer')}</button>
              <button type="button" class="nv-btn nv-btn-ghost" data-ov-act="run-wf">${tr('اجرای ورک‌فلو فعال', 'Run Workflow')}</button>
            </div>
          </div>

          <div class="nv-kpi-grid-5">
            <button type="button" class="nv-kpi-card" data-ov-nav="studio3d">
              <span class="nv-kpi-lbl">${tr('اتاق‌های سه‌بعدی', '3D Rooms')}</span>
              <strong class="nv-kpi-val nv-num">${(ws.rooms || []).length}</strong>
            </button>
            <button type="button" class="nv-kpi-card" data-ov-nav="employees">
              <span class="nv-kpi-lbl">${tr('کارمندان فعال', 'Active Agents')}</span>
              <strong class="nv-kpi-val nv-num">${stats.activeAgents}</strong>
            </button>
            <button type="button" class="nv-kpi-card" data-ov-nav="tasks">
              <span class="nv-kpi-lbl">${tr('تسک‌های تکمیل‌شده', 'Tasks Completed')}</span>
              <strong class="nv-kpi-val nv-num">${stats.tasksCompleted} / ${(ws.tasks || []).length}</strong>
            </button>
            <button type="button" class="nv-kpi-card" data-ov-nav="approvals">
              <span class="nv-kpi-lbl">${tr('منتظر تأیید انسانی', 'Pending Approvals')}</span>
              <strong class="nv-kpi-val nv-num">${stats.pendingApprovals}</strong>
            </button>
            <button type="button" class="nv-kpi-card" data-ov-nav="analytics">
              <span class="nv-kpi-lbl">${tr('نرخ موفقیت اجرا', 'Execution Success')}</span>
              <strong class="nv-kpi-val nv-num">${stats.successRate}%</strong>
            </button>
          </div>

          <div class="nv-grid-2">
            <section class="nv-card">
              <div class="nv-card-top">
                <h4>${tr('دپارتمان‌ها و اتاق‌های فعال', 'Active Departments & Rooms')}</h4>
                <button type="button" class="nv-link-btn" data-ov-nav="studio3d">${tr('مشاهده در دفتر سه‌بعدی', 'View in 3D Office')}</button>
              </div>
              <div class="nv-stack">
                ${(ws.rooms || []).map((rm) => {
                  const rAgents = (ws.agents || []).filter((a) => a.roomId === rm.id && !a.archived);
                  return `
                    <div class="nv-mini-card" style="border-inline-start:3px solid ${esc(rm.accentColor || '#0d9488')}">
                      <div class="nv-doc-row-top">
                        <strong>${esc(pick(rm.title, lang))}</strong>
                        <span class="nv-muted nv-num">${rAgents.length} ${tr('کارمند', 'agents')}</span>
                      </div>
                      <div class="nv-muted">${esc(pick(rm.role, lang))}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>

            <section class="nv-card">
              <div class="nv-card-top">
                <h4>${tr('کارتابل تأییدهای فوری', 'Pending Approvals')}</h4>
                <button type="button" class="nv-link-btn" data-ov-nav="approvals">${tr('باز کردن کارتابل', 'Open Inbox')}</button>
              </div>
              <div class="nv-stack">
                ${pendingApprovals.length === 0 ? `<div class="nv-muted">${tr('همه درخواست‌های تأیید بررسی شده‌اند.', 'All approvals are up to date.')}</div>` : pendingApprovals.slice(0, 4).map((apr) => `
                  <button type="button" class="nv-doc-row" data-ov-nav="approvals">
                    <div class="nv-doc-row-top">
                      <strong>${esc(pick(apr.title, lang))}</strong>
                      <span class="nv-status-txt is-${esc(apr.status)}">${esc(apr.status)}</span>
                    </div>
                    <div class="nv-meta-line"><span>${esc(pick(apr.reviewer, lang))}</span> · <span>${esc(apr.priority)}</span></div>
                  </button>
                `).join('')}
              </div>
            </section>
          </div>

          <section class="nv-card">
            <div class="nv-card-top">
              <h4>${tr('رویدادهای اخیر سازمان', 'Recent Organization Activity')}</h4>
              <button type="button" class="nv-link-btn" data-ov-nav="executions">${tr('تاریخچه اجراها', 'Execution History')}</button>
            </div>
            <div class="nv-stack">
              ${(ws.activityEvents || []).slice(0, 6).map((ev) => `
                <div class="nv-activity-row">
                  <strong>${esc(pick(ev.actor, lang))}</strong>
                  <span>${esc(pick(ev.message, lang))}</span>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      `;

      container.querySelectorAll('[data-ov-nav]').forEach((b) => {
        b.addEventListener('click', () => { if (onNavigate) onNavigate(b.dataset.ovNav); });
      });
      const runWf = container.querySelector('[data-ov-act="run-wf"]');
      if (runWf) {
        runWf.addEventListener('click', () => {
          exec.start();
          onToast(tr('شبیه‌سازی ورک‌فلو آغاز شد', 'Workflow simulation started'));
          if (onNavigate) onNavigate('studio3d');
        });
      }
    }

    return { render };
  }

  // =========================================================================
  // 2. WORKSPACE SETTINGS UI
  // =========================================================================
  function createSettingsUI({ container, store, getLang, onToast, onNavigate }) {
    let confirmReset = false;
    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    function render() {
      const lang = getLang();
      const state = store.getState();
      const ws = store.getActiveWorkspace();
      if (!ws) return;

      container.innerHTML = `
        <div class="nv-page">
          <div class="nv-page-head">
            <div>
              <h2>${tr('تنظیمات فضای کاری', 'Workspace Settings')}</h2>
              <p class="nv-sub">${tr('مدیریت نام، کپی‌برداری، پشتیبان‌گیری JSON و بازنشانی امن فضای دمو', 'Rename, duplicate, export/import JSON snapshots, and safely reset demo data')}</p>
            </div>
          </div>

          <div class="nv-grid-2">
            <section class="nv-card">
              <h4>${tr('مشخصات فضای کاری فعال', 'Active Workspace Details')}</h4>
              <form id="ws-rename-form" class="nv-stack">
                <label class="nv-block-label">${tr('نام فضای کاری', 'Workspace Name')}
                  <input name="name" value="${esc(pick(ws.name, lang))}" required />
                </label>
                <label class="nv-block-label">${tr('توضیح کوتاه', 'Subtitle')}
                  <input name="subtitle" value="${esc(pick(ws.subtitle, lang))}" />
                </label>
                <div class="nv-form-actions">
                  <button type="submit" class="nv-btn nv-btn-primary">${tr('ذخیره تغییرات', 'Save Details')}</button>
                  <button type="button" class="nv-btn nv-btn-ghost" data-set-act="duplicate">${tr('کپی از فضای کاری', 'Duplicate Workspace')}</button>
                  ${state.workspaces.length > 1 ? `<button type="button" class="nv-btn nv-btn-danger-ghost" data-set-act="delete">${tr('حذف فضای فعلی', 'Delete Workspace')}</button>` : ''}
                </div>
              </form>
            </section>

            <section class="nv-card">
              <h4>${tr('پشتیبان‌گیری و انتقال (JSON)', 'Export & Import Snapshot (JSON)')}</h4>
              <p class="nv-card-desc">${tr('تمام اتاق‌ها، ایجنت‌ها، ورک‌فلوها، تسک‌ها و پایگاه دانش در یک فایل JSON قابل حمل ذخیره می‌شوند.', 'Export or import a full portable JSON snapshot including rooms, agents, workflows, tasks, and knowledge docs.')}</p>
              <div class="nv-form-actions">
                <button type="button" class="nv-btn nv-btn-primary" data-set-act="export">${tr('دانلود فایل JSON', 'Export Workspace JSON')}</button>
                <label class="nv-btn nv-btn-ghost" style="cursor:pointer;">
                  ${tr('وارد کردن فایل JSON', 'Import Workspace JSON')}
                  <input type="file" id="ws-import-file" accept=".json" style="display:none" />
                </label>
              </div>
              <div class="nv-divider"></div>
              <h4>${tr('بازنشانی فضای کاری دمو', 'Reset Demo Workspace')}</h4>
              <p class="nv-card-desc">${tr('فقط فضای کاری پیش‌فرض «تیم محصول نوا» را به حالت اولیه برمی‌گرداند و فضاهای ساخته‌شده توسط شما حفظ می‌شوند.', 'Restores only the default "Nova Product Team" demo workspace while preserving all user-created workspaces.')}</p>
              ${confirmReset ? `
                <div class="nv-form-actions">
                  <button type="button" class="nv-btn nv-btn-warn" data-set-act="confirm-reset">${tr('تأیید بازنشانی دمو', 'Confirm Demo Reset')}</button>
                  <button type="button" class="nv-btn nv-btn-ghost" data-set-act="cancel-reset">${tr('انصراف', 'Cancel')}</button>
                </div>
              ` : `
                <button type="button" class="nv-btn nv-btn-ghost" data-set-act="ask-reset">${tr('بازنشانی دمو', 'Reset Demo Workspace')}</button>
              `}
            </section>
          </div>
        </div>
      `;

      const form = container.querySelector('#ws-rename-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(form);
          const nameVal = String(fd.get('name') || '').trim();
          const subVal = String(fd.get('subtitle') || '').trim();
          if (!nameVal) return;
          const nextName = Object.assign({}, typeof ws.name === 'object' ? ws.name : L(ws.name, ws.name));
          const nextSub = Object.assign({}, typeof ws.subtitle === 'object' ? ws.subtitle : L(ws.subtitle, ws.subtitle));
          nextName[lang] = nameVal;
          nextSub[lang] = subVal;
          store.renameWorkspace(ws.id, nextName);
          ws.subtitle = nextSub;
          store.commit('workspace:subtitle', { wsId: ws.id });
          onToast(tr('مشخصات فضای کاری ذخیره شد', 'Workspace details updated'));
          render();
        });
      }

      const dup = container.querySelector('[data-set-act="duplicate"]');
      if (dup) dup.addEventListener('click', () => {
        store.duplicateWorkspace(ws.id);
        onToast(tr('کپی فضای کاری ایجاد شد', 'Workspace duplicated'));
        render();
      });

      const del = container.querySelector('[data-set-act="delete"]');
      if (del) del.addEventListener('click', () => {
        if (store.deleteWorkspace(ws.id)) {
          onToast(tr('فضای کاری حذف شد', 'Workspace deleted'));
          render();
        }
      });

      const exp = container.querySelector('[data-set-act="export"]');
      if (exp) exp.addEventListener('click', () => {
        const json = store.exportWorkspaceJson(ws.id);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nova-workspace-${ws.id}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 500);
        onToast(tr('فایل پشتیبان فضای کاری دانلود شد', 'Workspace JSON exported'));
      });

      const imp = container.querySelector('#ws-import-file');
      if (imp) imp.addEventListener('change', () => {
        const f = imp.files && imp.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          const res = store.importWorkspaceJson(String(reader.result || ''));
          if (!res.ok) {
            onToast(`${tr('خطا در فایل:', 'Import error:')} ${res.error}`);
          } else {
            onToast(tr('فضای کاری با موفقیت وارد شد', 'Workspace imported successfully'));
            if (onNavigate) onNavigate('overview');
          }
        };
        reader.readAsText(f);
      });

      const askR = container.querySelector('[data-set-act="ask-reset"]');
      if (askR) askR.addEventListener('click', () => { confirmReset = true; render(); });
      const canR = container.querySelector('[data-set-act="cancel-reset"]');
      if (canR) canR.addEventListener('click', () => { confirmReset = false; render(); });
      const confR = container.querySelector('[data-set-act="confirm-reset"]');
      if (confR) confR.addEventListener('click', () => {
        confirmReset = false;
        store.resetDemoWorkspace();
        onToast(tr('فضای کاری دمو بازنشانی شد (فضاهای شخصی حفظ شدند)', 'Demo workspace reset cleanly'));
        render();
      });
    }

    return { render };
  }

  // =========================================================================
  // 3. APPEARANCE & PERFORMANCE UI
  // =========================================================================
  function createAppearanceUI({ container, store, getLang, onToast, onThemeChange, onPerfChange, onLangChange }) {
    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    function render() {
      const lang = getLang();
      const prefs = store.getState().preferences;

      container.innerHTML = `
        <div class="nv-page">
          <div class="nv-page-head">
            <div>
              <h2>${tr('ظاهر، تم و عملکرد گرافیکی', 'Appearance & Performance')}</h2>
              <p class="nv-sub">${tr('تنظیم تم روشن/تیره، زبان رابط کاربری، سایدبار فشرده و کیفیت رندر سه‌بعدی', 'Configure Dark/Light/System theme, language, compact sidebar, and 3D WebGL performance')}</p>
            </div>
          </div>

          <div class="nv-grid-2">
            <section class="nv-card">
              <h4>${tr('تم رنگی رابط کاربری', 'Color Theme')}</h4>
              <div class="nv-grid-3">
                ${[
                  ['dark', tr('تیره (Obsidian)', 'Dark (Obsidian)')],
                  ['light', tr('روشن (Enterprise)', 'Light (Enterprise)')],
                  ['system', tr('هماهنگ با سیستم', 'System Auto')],
                ].map(([val, lbl]) => `
                  <button type="button" class="nv-choice-card ${prefs.theme === val ? 'is-active' : ''}" data-ap-theme="${val}">
                    <strong>${lbl}</strong>
                  </button>
                `).join('')}
              </div>

              <div class="nv-divider"></div>
              <h4>${tr('زبان و جهت نمایش', 'Language & Direction')}</h4>
              <div class="nv-grid-2">
                <button type="button" class="nv-choice-card ${lang === 'fa' ? 'is-active' : ''}" data-ap-lang="fa"><strong>فارسی (RTL)</strong><span>Vazirmatn</span></button>
                <button type="button" class="nv-choice-card ${lang === 'en' ? 'is-active' : ''}" data-ap-lang="en"><strong>English (LTR)</strong><span>Plus Jakarta Sans</span></button>
              </div>

              <div class="nv-divider"></div>
              <label class="nv-check-row">
                <input type="checkbox" id="ap-compact" ${prefs.compactSidebar ? 'checked' : ''} />
                <span>${tr('حالت سایدبار فشرده (Compact Sidebar)', 'Enable Compact Sidebar Mode')}</span>
              </label>
            </section>

            <section class="nv-card">
              <h4>${tr('تنظیمات عملکرد دفتر سه‌بعدی (3D WebGL)', '3D Office Performance Preset')}</h4>
              <div class="nv-grid-2">
                ${[
                  ['low', tr('کم (صرفه‌جویی)', 'Low (Battery Saver)')],
                  ['medium', tr('متعادل', 'Medium (Balanced)')],
                  ['high', tr('بالا (جزئیات کامل)', 'High (Full Detail)')],
                  ['reduced_motion', tr('کاهش حرکت', 'Reduced Motion')],
                ].map(([val, lbl]) => `
                  <button type="button" class="nv-choice-card ${prefs.performanceMode === val ? 'is-active' : ''}" data-ap-perf="${val}">
                    <strong>${lbl}</strong>
                  </button>
                `).join('')}
              </div>

              <div class="nv-divider"></div>
              <h4>${tr('تنظیمات پیش‌فرض شبیه‌ساز اجرا', 'Default Simulation Controls')}</h4>
              <div class="nv-form-grid">
                <label>${tr('سرعت پیش‌فرض اجرا', 'Default Speed')}
                  <select id="ap-speed">
                    ${['0.5x', '1x', '2x', '5x', 'instant'].map((s) => `<option value="${s}" ${prefs.simSpeed === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </label>
                <label>${tr('سناریوی دمو', 'Demo Scenario')}
                  <select id="ap-scenario">
                    ${(root.NovaExecutionEngine?.DEMO_SCENARIOS || []).map((sc) => `
                      <option value="${esc(sc.id)}" ${prefs.demoScenario === sc.id ? 'selected' : ''}>${esc(lang === 'en' ? sc.en : sc.fa)}</option>
                    `).join('')}
                  </select>
                </label>
              </div>
            </section>
          </div>
        </div>
      `;

      container.querySelectorAll('[data-ap-theme]').forEach((b) => {
        b.addEventListener('click', () => {
          store.updatePreferences({ theme: b.dataset.apTheme });
          if (onThemeChange) onThemeChange(b.dataset.apTheme);
          onToast(tr('تم رابط کاربری به‌روزرسانی شد', 'Theme updated'));
          render();
        });
      });
      container.querySelectorAll('[data-ap-lang]').forEach((b) => {
        b.addEventListener('click', () => {
          if (onLangChange) onLangChange(b.dataset.apLang);
        });
      });
      container.querySelectorAll('[data-ap-perf]').forEach((b) => {
        b.addEventListener('click', () => {
          store.updatePreferences({ performanceMode: b.dataset.apPerf });
          if (onPerfChange) onPerfChange(b.dataset.apPerf);
          onToast(tr('تنظیمات عملکرد سه‌بعدی اعمال شد', '3D performance preset applied'));
          render();
        });
      });
      const compactCb = container.querySelector('#ap-compact');
      if (compactCb) {
        compactCb.addEventListener('change', () => {
          store.updatePreferences({ compactSidebar: compactCb.checked });
          render();
        });
      }
      const spSel = container.querySelector('#ap-speed');
      if (spSel) spSel.addEventListener('change', () => { store.updatePreferences({ simSpeed: spSel.value }); onToast(tr('سرعت شبیه‌سازی ذخیره شد', 'Simulation speed saved')); });
      const scSel = container.querySelector('#ap-scenario');
      if (scSel) scSel.addEventListener('change', () => { store.updatePreferences({ demoScenario: scSel.value }); onToast(tr('سناریوی دمو ذخیره شد', 'Demo scenario saved')); });
    }

    return { render };
  }

  // =========================================================================
  // 4. MEMBERS & PERMISSIONS UI
  // =========================================================================
  function createMembersUI({ container, store, getLang, onToast }) {
    const tr = (fa, en) => (getLang() === 'en' ? en : fa);

    const ROLE_PERMS = {
      owner: ['manage_workspace', 'approve_outputs', 'edit_workflows', 'manage_agents', 'manage_tools'],
      admin: ['approve_outputs', 'edit_workflows', 'manage_agents', 'manage_tools'],
      operator: ['approve_outputs', 'edit_workflows'],
      viewer: [],
    };

    function render() {
      const lang = getLang();
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const members = ws.members || [];

      container.innerHTML = `
        <div class="nv-page">
          <div class="nv-page-head">
            <div>
              <h2>${tr('اعضا و سطوح دسترسی', 'Members & Permissions')}</h2>
              <p class="nv-sub">${tr('مدیریت نقش‌های محلی اعضای سازمان و ماتریس دسترسی به ابزارها و تأییدهای انسانی', 'Manage local workspace roles and permission matrix for approvals, workflows, and agents')}</p>
            </div>
          </div>

          <form class="nv-card nv-inline-form" id="mem-add-form">
            <div class="nv-form-grid">
              <label>${tr('نام عضو', 'Member Name')}<input name="name" required placeholder="${tr('مثلاً: سارا رضایی', 'e.g. Sara Rezaei')}" /></label>
              <label>${tr('ایمیل نمایشی', 'Email (Local)')}<input name="email" type="email" required placeholder="sara@nova-product.ai" /></label>
              <label>${tr('نقش', 'Role')}
                <select name="role">
                  <option value="admin">${tr('ادمین', 'Admin')}</option>
                  <option value="operator">${tr('اپراتور', 'Operator')}</option>
                  <option value="viewer">${tr('مشاهده‌گر', 'Viewer')}</option>
                </select>
              </label>
            </div>
            <div class="nv-form-actions">
              <button type="submit" class="nv-btn nv-btn-primary">+ ${tr('افزودن عضو', 'Add Member')}</button>
            </div>
          </form>

          <section class="nv-card">
            <h4>${tr('اعضای فعلی', 'Workspace Roster')}</h4>
            <table class="nv-table">
              <thead>
                <tr>
                  <th>${tr('نام', 'Name')}</th>
                  <th>${tr('ایمیل', 'Email')}</th>
                  <th>${tr('نقش', 'Role')}</th>
                  <th>${tr('تأیید خروجی', 'Approve')}</th>
                  <th>${tr('ویرایش ورک‌فلو', 'Workflows')}</th>
                  <th>${tr('مدیریت ایجنت', 'Agents')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${members.map((m) => `
                  <tr>
                    <td><strong>${esc(pick(m.name, lang))}</strong></td>
                    <td><code>${esc(m.email)}</code></td>
                    <td>
                      <select data-mem-role="${esc(m.id)}" ${m.role === 'owner' ? 'disabled' : ''}>
                        ${['owner', 'admin', 'operator', 'viewer'].map((r) => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${r}</option>`).join('')}
                      </select>
                    </td>
                    <td>${(m.permissions || []).includes('approve_outputs') ? '✓' : '—'}</td>
                    <td>${(m.permissions || []).includes('edit_workflows') ? '✓' : '—'}</td>
                    <td>${(m.permissions || []).includes('manage_agents') ? '✓' : '—'}</td>
                    <td>${m.role !== 'owner' ? `<button type="button" class="nv-btn nv-btn-danger-ghost nv-btn-sm" data-mem-del="${esc(m.id)}">${tr('حذف', 'Remove')}</button>` : ''}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </section>
        </div>
      `;

      const addForm = container.querySelector('#mem-add-form');
      if (addForm) {
        addForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(addForm);
          const name = String(fd.get('name') || '').trim();
          const email = String(fd.get('email') || '').trim();
          const role = String(fd.get('role') || 'operator');
          if (!name || !email) return;
          ws.members.push({ id: uid('mem'), name: L(name, name), email, role, status: 'active', permissions: ROLE_PERMS[role] || [] });
          store.commit('member:add', { email });
          onToast(tr('عضو جدید اضافه شد', 'Member added to workspace'));
          render();
        });
      }

      container.querySelectorAll('[data-mem-role]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const m = ws.members.find((x) => x.id === sel.dataset.memRole);
          if (!m) return;
          m.role = sel.value;
          m.permissions = ROLE_PERMS[sel.value] || [];
          store.commit('member:role', { id: m.id, role: m.role });
          onToast(tr('نقش عضو به‌روزرسانی شد', 'Member role updated'));
          render();
        });
      });

      container.querySelectorAll('[data-mem-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ws.members = ws.members.filter((x) => x.id !== btn.dataset.memDel);
          store.commit('member:delete', { id: btn.dataset.memDel });
          onToast(tr('عضو حذف شد', 'Member removed'));
          render();
        });
      });
    }

    return { render };
  }

  root.NovaSystemUI = {
    createOverviewUI,
    createSettingsUI,
    createAppearanceUI,
    createMembersUI,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

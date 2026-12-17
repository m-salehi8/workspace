(function (root) {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function createEmployeesUI({ container, drawerContainer, store, getLang, onToast, onAgentChanged }) {
    const D = root.NovaData;
    const M = root.NovaAIManager;
    const { L, pick, uid } = D;

    let viewMode = 'grid';
    let search = '';
    let filterRoom = 'all';
    let filterStatus = 'all';
    let showArchived = false;
    let sortBy = 'tasks';
    let activeAgentId = null;
    let activeTab = 'overview';
    let showCreateForm = false;
    const playgroundChats = new Map();

    const isEn = () => getLang() === 'en';
    const tr = (fa, en) => (isEn() ? en : fa);

    const TABS = [
      { id: 'overview', fa: 'نمای کلی', en: 'Overview' },
      { id: 'config', fa: 'پیکربندی و مدل', en: 'Configuration' },
      { id: 'prompt', fa: 'پرامپت و شخصیت', en: 'Prompt & Personality' },
      { id: 'tools', fa: 'ابزارها', en: 'Tools' },
      { id: 'knowledge', fa: 'پایگاه دانش', en: 'Knowledge' },
      { id: 'memory', fa: 'حافظه', en: 'Memory' },
      { id: 'permissions', fa: 'دسترسی‌ها', en: 'Permissions' },
      { id: 'activity', fa: 'فعالیت‌ها', en: 'Activity' },
      { id: 'performance', fa: 'عملکرد', en: 'Performance' },
      { id: 'playground', fa: 'زمین تست', en: 'Test Playground' },
    ];

    function renderAvatarSvg(ag, size = 40) {
      const col = ag.appearance?.accentColor || '#2dd4bf';
      const st = D.AGENT_STATUSES[ag.status] || D.AGENT_STATUSES.idle;
      return `
        <div class="agent-bot-avatar" style="width:${size}px;height:${size}px;--bot-col:${col};">
          <svg viewBox="0 0 40 40" width="${size}" height="${size}">
            <rect x="6" y="8" width="28" height="24" rx="9" fill="var(--bg-elevated)" stroke="${col}" stroke-width="2" />
            <rect x="11" y="14" width="18" height="10" rx="4" fill="#090c10" />
            <circle cx="16.5" cy="19" r="2.2" fill="${col}" />
            <circle cx="23.5" cy="19" r="2.2" fill="${col}" />
            <line x1="20" y1="8" x2="20" y2="3" stroke="${col}" stroke-width="2" stroke-linecap="round" />
            <circle cx="20" cy="3" r="2" fill="${col}" />
          </svg>
          <span class="agent-st-dot" style="background:${st.color};" title="${esc(isEn() ? st.en : st.fa)}"></span>
        </div>
      `;
    }

    function openProfile(agentId, tab) {
      activeAgentId = agentId;
      if (tab) activeTab = tab;
      renderDrawer();
    }

    function closeProfile() {
      activeAgentId = null;
      renderDrawer();
    }

    function renderProfileTabContent(ag, ws) {
      const lang = getLang();
      const room = ws.rooms.find((r) => r.id === ag.roomId);
      const task = ag.currentTaskId ? ws.tasks.find((t) => t.id === ag.currentTaskId) : null;
      const st = D.AGENT_STATUSES[ag.status] || D.AGENT_STATUSES.idle;

      if (activeTab === 'overview') {
        return `
          <div class="ag-tab-stack">
            <div class="ag-stat-strip">
              <div><span class="meta-k">${tr('وضعیت فعلی', 'Status')}</span><strong style="color:${st.color}">${esc(isEn() ? st.en : st.fa)}</strong></div>
              <div><span class="meta-k">${tr('اتاق', 'Room')}</span><strong>${esc(room ? pick(room.title, lang) : '—')}</strong></div>
              <div><span class="meta-k">${tr('مدل هوش مصنوعی', 'AI Model')}</span><strong>${esc(ag.modelConfig.modelName)}</strong></div>
              <div><span class="meta-k">${tr('ابزارهای متصل', 'Assigned Tools')}</span><strong class="tabular">${ag.toolIds.length}</strong></div>
            </div>
            <div class="ag-block">
              <div class="meta-k">${tr('توضیح نقش', 'Role Description')}</div>
              <p>${esc(pick(ag.description, lang))}</p>
            </div>
            <div class="ag-block">
              <div class="meta-k">${tr('شخصیت کاری', 'Personality')}</div>
              <p>${esc(pick(ag.personality, lang))}</p>
            </div>
            <div class="ag-block">
              <div class="meta-k">${tr('مسئولیت‌ها', 'Responsibilities')}</div>
              <ul class="clean-list">${(ag.responsibilities || []).map((r) => `<li>${esc(pick(r, lang))}</li>`).join('')}</ul>
            </div>
            <div class="ag-block">
              <div class="meta-k">${tr('تسک جاری', 'Current Task')}</div>
              <div>${task ? esc(pick(task.title, lang)) : tr('بدون تسک فعال', 'No active task')}</div>
            </div>
            <div class="ag-inline-actions">
              <label class="meta-k">${tr('انتقال به اتاق:', 'Move to room:')}</label>
              <select class="select select-sm" data-ag-move-room>
                ${ws.rooms.map((r) => `<option value="${esc(r.id)}" ${r.id === ag.roomId ? 'selected' : ''}>${esc(pick(r.title, lang))}</option>`).join('')}
              </select>
              <button type="button" class="btn-secondary btn-sm" data-ag-act="duplicate">${tr('تکثیر کارمند', 'Duplicate')}</button>
              <button type="button" class="btn-secondary btn-sm" data-ag-act="toggle-enable">${ag.enabled ? tr('غیرفعال‌سازی', 'Disable') : tr('فعال‌سازی', 'Enable')}</button>
              <button type="button" class="btn-ghost btn-sm" style="color:var(--danger);" data-ag-act="toggle-archive">${ag.archived ? tr('بازگردانی از آرشیو', 'Unarchive') : tr('آرشیو', 'Archive')}</button>
            </div>
          </div>
        `;
      }

      if (activeTab === 'config') {
        const mc = ag.modelConfig;
        return `
          <form class="ag-tab-stack" data-ag-form="config">
            <div class="dialog-two-col">
              <div class="field">
                <label>${tr('نام کارمند', 'Agent Name')}</label>
                <input class="input" name="name" value="${esc(pick(ag.name, lang))}" />
              </div>
              <div class="field">
                <label>${tr('عنوان شغلی', 'Job Title')}</label>
                <input class="input" name="jobTitle" value="${esc(pick(ag.jobTitle, lang))}" />
              </div>
            </div>
            <div class="dialog-two-col">
              <div class="field">
                <label>${tr('ارائه‌دهنده و مدل (شبیه‌سازی)', 'Mock AI Model')}</label>
                <select class="select" name="modelId">
                  ${D.AI_MODELS.map((m) => `<option value="${m.id}" ${mc.modelId === m.id ? 'selected' : ''}>${esc(m.provider)} — ${esc(m.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>${tr('فرمت خروجی', 'Output Format')}</label>
                <select class="select" name="outputFormat">
                  ${['markdown', 'json', 'structured_report', 'plain_text'].map((f) => `<option value="${f}" ${mc.outputFormat === f ? 'selected' : ''}>${f}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="dialog-two-col">
              <div class="field">
                <label>${tr('دما (Temperature)', 'Temperature')}: <span class="tabular" data-temp-out>${mc.temperature}</span></label>
                <input type="range" name="temperature" min="0" max="1" step="0.05" value="${mc.temperature}" />
              </div>
              <div class="field">
                <label>${tr('حداکثر توکن', 'Max Tokens')}</label>
                <input class="input tabular" type="number" name="maxTokens" min="512" max="16384" step="256" value="${mc.maxTokens}" />
              </div>
            </div>
            <div class="dialog-two-col">
              <div class="field">
                <label>${tr('پنجره زمینه (Context)', 'Context Window')}</label>
                <input class="input tabular" type="number" name="contextWindow" value="${mc.contextWindow}" readonly />
              </div>
              <div class="field">
                <label>${tr('تایم‌اوت اجرا (ms)', 'Execution Timeout (ms)')}</label>
                <input class="input tabular" type="number" name="timeoutMs" step="1000" value="${mc.timeoutMs}" />
              </div>
            </div>
            <div class="dialog-two-col">
              <div class="field">
                <label>${tr('سیاست تلاش مجدد', 'Retry Policy (Max Retries)')}</label>
                <input class="input tabular" type="number" name="maxRetries" min="0" max="5" value="${mc.retryPolicy?.maxRetries ?? 2}" />
              </div>
              <div class="field">
                <label>${tr('رنگ اختصاصی ربات سه‌بعدی', '3D Robot Accent Color')}</label>
                <input class="input" type="color" name="accentColor" value="${esc(ag.appearance?.accentColor || '#2dd4bf')}" style="height:36px;padding:3px;" />
              </div>
            </div>
            <div class="dialog-two-col">
              <div class="field">
                <label>${tr('اکسسوری ربات سه‌بعدی', '3D Accessory')}</label>
                <select class="select" name="accessory">
                  ${D.ROBOT_ACCESSORIES.map((a) => `<option value="${a.id}" ${ag.appearance?.accessory === a.id ? 'selected' : ''}>${esc(isEn() ? a.en : a.fa)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>${tr('حالت چهره ربات', 'Face Expression')}</label>
                <select class="select" name="expression">
                  ${D.ROBOT_EXPRESSIONS.map((e) => `<option value="${e.id}" ${ag.appearance?.expression === e.id ? 'selected' : ''}>${esc(isEn() ? e.en : e.fa)}</option>`).join('')}
                </select>
              </div>
            </div>
            <button type="submit" class="btn-primary btn-sm">${tr('ذخیره پیکربندی', 'Save Configuration')}</button>
          </form>
        `;
      }

      if (activeTab === 'prompt') {
        return `
          <form class="ag-tab-stack" data-ag-form="prompt">
            <div class="field">
              <label>${tr('توضیح کوتاه', 'Description')}</label>
              <input class="input" name="description" value="${esc(pick(ag.description, lang))}" />
            </div>
            <div class="field">
              <label>${tr('شخصیت و لحن پاسخ‌گویی', 'Personality & Tone')}</label>
              <input class="input" name="personality" value="${esc(pick(ag.personality, lang))}" />
            </div>
            <div class="field">
              <label>${tr('پرامپت سیستمی (System Prompt)', 'System Prompt')}</label>
              <textarea class="textarea mono" rows="6" name="systemPrompt">${esc(ag.systemPrompt || '')}</textarea>
            </div>
            <button type="submit" class="btn-primary btn-sm">${tr('ذخیره شخصیت و پرامپت', 'Save Prompt & Personality')}</button>
          </form>
        `;
      }

      if (activeTab === 'tools') {
        return `
          <div class="ag-tab-stack">
            <p class="muted-text">${tr('ابزارها موجودیت مستقل هستند و می‌توانید آن‌ها را هم‌زمان به چند کارمند اختصاص دهید.', 'Tools are independent entities and can be shared across multiple AI employees.')}</p>
            <div class="ag-check-list">
              ${ws.tools.map((tl) => {
                const checked = ag.toolIds.includes(tl.id);
                return `
                  <label class="ag-check-row">
                    <input type="checkbox" data-ag-tool-toggle="${esc(tl.id)}" ${checked ? 'checked' : ''} />
                    <span class="ag-check-main">
                      <strong>${esc(pick(tl.name, lang))}</strong>
                      <small>${esc(tl.provider)} · ${esc(pick(tl.desc, lang))}</small>
                    </span>
                    <span class="meta-k">${tl.enabled ? tr('متصل', 'Connected') : tr('غیرفعال', 'Off')}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }

      if (activeTab === 'knowledge') {
        return `
          <div class="ag-tab-stack">
            <p class="muted-text">${tr('اسناد انتخاب‌شده در پایگاه دانش برای این کارمند قابل دسترسی و استناد خواهد بود.', 'Selected Knowledge Base documents are accessible for retrieval by this employee.')}</p>
            <div class="ag-check-list">
              ${ws.knowledgeDocs.map((doc) => {
                const checked = ag.knowledgeDocIds.includes(doc.id);
                return `
                  <label class="ag-check-row">
                    <input type="checkbox" data-ag-doc-toggle="${esc(doc.id)}" ${checked ? 'checked' : ''} />
                    <span class="ag-check-main">
                      <strong>${esc(pick(doc.title, lang))}</strong>
                      <small>${esc(doc.folder)} · ${(doc.tags || []).join(', ')}</small>
                    </span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        `;
      }

      if (activeTab === 'memory') {
        const ms = ag.memorySettings || { shortTerm: true, longTerm: true, sharedWorkspace: true, entries: [] };
        return `
          <div class="ag-tab-stack">
            <div class="ag-check-list">
              <label class="ag-check-row"><input type="checkbox" data-ag-mem-flag="shortTerm" ${ms.shortTerm ? 'checked' : ''} /><span><strong>${tr('حافظه کوتاه‌مدت نشست', 'Short-term Session Memory')}</strong></span></label>
              <label class="ag-check-row"><input type="checkbox" data-ag-mem-flag="longTerm" ${ms.longTerm ? 'checked' : ''} /><span><strong>${tr('حافظه بلندمدت کارمند', 'Long-term Agent Memory')}</strong></span></label>
              <label class="ag-check-row"><input type="checkbox" data-ag-mem-flag="sharedWorkspace" ${ms.sharedWorkspace ? 'checked' : ''} /><span><strong>${tr('حافظه مشترک فضای کاری', 'Shared Workspace Memory')}</strong></span></label>
            </div>
            <form class="inline-add-row" data-ag-form="add-memory">
              <input class="input input-sm" name="memText" placeholder="${tr('افزودن یادداشت حافظه جدید...', 'Add new memory fact...')}" required />
              <button type="submit" class="btn-secondary btn-sm">${tr('افزودن', 'Add')}</button>
            </form>
            <div class="ag-mem-list">
              ${(ms.entries || []).length ? ms.entries.map((m) => `
                <div class="ag-mem-item">
                  <span>${esc(pick(m.text, lang))}</span>
                  <button type="button" class="btn-ghost btn-xs" data-ag-del-mem="${esc(m.id)}">×</button>
                </div>
              `).join('') : `<div class="muted-text">${tr('هنوز حافظه‌ای ثبت نشده است.', 'No stored memory entries yet.')}</div>`}
            </div>
          </div>
        `;
      }

      if (activeTab === 'permissions') {
        const p = ag.permissions || {};
        return `
          <div class="ag-tab-stack">
            <div class="ag-check-list">
              <label class="ag-check-row"><input type="checkbox" data-ag-perm="canCallTools" ${p.canCallTools ? 'checked' : ''} /><span><strong>${tr('اجازه فراخوانی ابزارهای متصل', 'Can invoke assigned tools')}</strong></span></label>
              <label class="ag-check-row"><input type="checkbox" data-ag-perm="canWriteDocs" ${p.canWriteDocs ? 'checked' : ''} /><span><strong>${tr('اجازه ثبت و ویرایش اسناد پایگاه دانش', 'Can write Knowledge Base documents')}</strong></span></label>
              <label class="ag-check-row"><input type="checkbox" data-ag-perm="requiresApproval" ${p.requiresApproval ? 'checked' : ''} /><span><strong>${tr('الزام تأیید انسانی پیش از انتشار خروجی', 'Requires human approval before publishing')}</strong></span></label>
              <label class="ag-check-row"><input type="checkbox" data-ag-perm="canTriggerWorkflows" ${p.canTriggerWorkflows ? 'checked' : ''} /><span><strong>${tr('اجازه شروع ورک‌فلوهای مرتبط', 'Can trigger linked workflows')}</strong></span></label>
            </div>
          </div>
        `;
      }

      if (activeTab === 'activity') {
        return `
          <div class="ag-tab-stack">
            ${(ag.activityLog || []).map((ev) => `
              <div class="ag-log-row">
                <span>${esc(pick(ev.action, lang))}</span>
                <small class="muted-text tabular">${new Date(ev.at).toLocaleTimeString(lang === 'fa' ? 'fa-IR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</small>
              </div>
            `).join('') || `<div class="muted-text">${tr('فعالیتی ثبت نشده است.', 'No activity recorded.')}</div>`}
          </div>
        `;
      }

      if (activeTab === 'performance') {
        const mt = ag.metrics || {};
        return `
          <div class="ag-tab-stack">
            <div class="ag-stat-strip">
              <div><span class="meta-k">${tr('تسک‌های تکمیل‌شده', 'Tasks Completed')}</span><strong class="tabular">${mt.tasksCompleted || 0}</strong></div>
              <div><span class="meta-k">${tr('نرخ موفقیت', 'Success Rate')}</span><strong class="tabular" style="color:var(--ok)">${mt.successRate || 0}%</strong></div>
              <div><span class="meta-k">${tr('میانگین زمان', 'Avg Duration')}</span><strong class="tabular">${mt.avgDurationSec || 0}s</strong></div>
              <div><span class="meta-k">${tr('توکن مصرفی (تخمین)', 'Mock Tokens')}</span><strong class="tabular">${(mt.tokensUsed || 0).toLocaleString()}</strong></div>
              <div><span class="meta-k">${tr('هزینه تخمینی', 'Est. Cost (Demo)')}</span><strong class="tabular">$${(mt.estimatedCostUsd || 0).toFixed(2)}</strong></div>
            </div>
            <div class="muted-text" style="font-size:12px;">${tr('* اعداد فوق بر اساس اجراهای شبیه‌سازی‌شده محلی محاسبه شده‌اند.', '* Metrics are deterministic demo estimates calculated from local simulated executions.')}</div>
          </div>
        `;
      }

      // Tab 10: Test Playground
      const msgs = playgroundChats.get(ag.id) || [];
      return `
        <div class="ag-playground">
          <div class="ag-pg-messages">
            ${msgs.length ? msgs.map((m) => `
              <div class="pg-msg ${m.role === 'user' ? 'is-user' : 'is-agent'}">
                <div class="pg-msg-text">${esc(m.text)}</div>
                ${m.toolCalls?.length ? m.toolCalls.map((tc) => `
                  <div class="tool-call-card">
                    <span>${esc(pick(tc.toolName, lang))} · <strong class="tabular">${tc.durationMs}ms</strong> · ${tr('موفق', 'OK')}</span>
                  </div>
                `).join('') : ''}
              </div>
            `).join('') : `<div class="muted-text">${tr('پیامی بنویسید تا پاسخ شبیه‌سازی‌شده کارمند را با شخصیت، مدل و ابزارهای فعلی تست کنید.', 'Send a test message to preview deterministic simulated responses using this agent’s current prompt and tools.')}</div>`}
          </div>
          <form class="inline-add-row" data-ag-form="playground">
            <input class="input input-sm" name="pgInput" placeholder="${tr('مثلاً: مهم‌ترین ریسک کمپین لانچ چیست؟', 'e.g., What is the biggest risk in the launch campaign?')}" required />
            <button type="submit" class="btn-primary btn-sm">${tr('ارسال تست', 'Test')}</button>
          </form>
        </div>
      `;
    }

    function renderDrawer() {
      if (!drawerContainer) return;
      const ws = store.getActiveWorkspace();
      const ag = activeAgentId ? ws?.agents.find((a) => a.id === activeAgentId) : null;
      if (!ag) {
        drawerContainer.hidden = true;
        drawerContainer.innerHTML = '';
        return;
      }
      const lang = getLang();
      drawerContainer.hidden = false;
      drawerContainer.innerHTML = `
        <div class="drawer-backdrop" data-ag-close></div>
        <div class="agent-drawer-panel" role="dialog" aria-label="${esc(pick(ag.name, lang))}">
          <div class="drawer-head">
            <div style="display:flex;align-items:center;gap:12px;">
              ${renderAvatarSvg(ag, 44)}
              <div>
                <h2 style="margin:0;font-size:16px;">${esc(pick(ag.name, lang))}</h2>
                <div class="meta-k">${esc(pick(ag.jobTitle, lang))} · ${esc(pick(ag.department, lang))}</div>
              </div>
            </div>
            <button type="button" class="icon-btn" data-ag-close aria-label="Close">×</button>
          </div>
          <div class="drawer-tabs">
            ${TABS.map((t) => `<button type="button" class="drawer-tab ${activeTab === t.id ? 'is-active' : ''}" data-ag-tab="${t.id}">${esc(isEn() ? t.en : t.fa)}</button>`).join('')}
          </div>
          <div class="drawer-body">
            ${renderProfileTabContent(ag, ws)}
          </div>
        </div>
      `;
    }

    function render() {
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const lang = getLang();

      let list = ws.agents.filter((a) => (showArchived ? true : !a.archived));
      if (filterRoom !== 'all') list = list.filter((a) => a.roomId === filterRoom);
      if (filterStatus !== 'all') list = list.filter((a) => a.status === filterStatus);
      if (search.trim()) {
        const q = search.toLowerCase();
        list = list.filter((a) => pick(a.name, lang).toLowerCase().includes(q) || pick(a.jobTitle, lang).toLowerCase().includes(q) || pick(a.department, lang).toLowerCase().includes(q));
      }
      list = [...list].sort((a, b) => {
        if (sortBy === 'name') return pick(a.name, lang).localeCompare(pick(b.name, lang));
        if (sortBy === 'rate') return (b.metrics?.successRate || 0) - (a.metrics?.successRate || 0);
        if (sortBy === 'cost') return (b.metrics?.estimatedCostUsd || 0) - (a.metrics?.estimatedCostUsd || 0);
        return (b.metrics?.tasksCompleted || 0) - (a.metrics?.tasksCompleted || 0);
      });

      container.innerHTML = `
        <div class="page-wrap">
          <div class="page-header-row">
            <div>
              <h1 class="page-h1">${tr('کارمندان هوش مصنوعی', 'AI Employees')}</h1>
              <p class="page-sub">${tr('مدیریت هویت، مدل، ابزارها، حافظه و عملکرد تمام ایجنت‌های سازمان', 'Manage identity, models, tools, memory, permissions and live status across your AI workforce')}</p>
            </div>
            <div class="header-btn-group">
              <button type="button" class="btn-secondary btn-sm" data-emp-act="toggle-view">${viewMode === 'grid' ? tr('نمای لیست', 'List View') : tr('نمای شبکه‌ای', 'Grid View')}</button>
              <button type="button" class="btn-primary btn-sm" data-emp-act="toggle-create">+ ${tr('استخدام کارمند جدید', 'Create AI Employee')}</button>
            </div>
          </div>

          ${showCreateForm ? `
            <form class="surface-card create-inline-card" data-emp-create-form>
              <div class="card-title-row"><strong>${tr('استخدام کارمند هوش مصنوعی جدید', 'Configure New AI Employee')}</strong><button type="button" class="icon-btn" data-emp-act="toggle-create">×</button></div>
              <div class="form-grid-3">
                <div class="field"><label>${tr('نام', 'Name')}</label><input class="input" name="name" placeholder="${tr('مثلاً: دانیال رحیمی', 'e.g., Daniel Rahimi')}" required /></div>
                <div class="field"><label>${tr('عنوان شغلی', 'Job Title')}</label><input class="input" name="jobTitle" placeholder="${tr('مثلاً: تحلیلگر سئو', 'e.g., Growth Strategist')}" required /></div>
                <div class="field"><label>${tr('اتاق', 'Room')}</label>
                  <select class="select" name="roomId">
                    ${ws.rooms.map((r) => `<option value="${esc(r.id)}">${esc(pick(r.title, lang))}</option>`).join('')}
                  </select>
                </div>
                <div class="field"><label>${tr('مدل', 'AI Model')}</label>
                  <select class="select" name="modelId">
                    ${D.AI_MODELS.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}
                  </select>
                </div>
                <div class="field"><label>${tr('شخصیت', 'Personality')}</label><input class="input" name="personality" placeholder="${tr('دقیق و نتیجه‌گرا', 'Analytical & concise')}" /></div>
                <div class="field" style="display:flex;align-items:flex-end;"><button type="submit" class="btn-primary" style="width:100%;">${tr('افزودن به تیم', 'Add to Team')}</button></div>
              </div>
            </form>
          ` : ''}

          <div class="filter-bar">
            <input class="input input-sm" type="search" data-emp-search value="${esc(search)}" placeholder="${tr('جست‌وجوی نام، سمت یا دپارتمان...', 'Search name, title or department...')}" style="max-width:260px;" />
            <select class="select select-sm" data-emp-room>
              <option value="all">${tr('همه اتاق‌ها', 'All Rooms')}</option>
              ${ws.rooms.map((r) => `<option value="${esc(r.id)}" ${filterRoom === r.id ? 'selected' : ''}>${esc(pick(r.title, lang))}</option>`).join('')}
            </select>
            <select class="select select-sm" data-emp-status>
              <option value="all">${tr('همه وضعیت‌ها', 'All Statuses')}</option>
              ${Object.entries(D.AGENT_STATUSES).map(([k, v]) => `<option value="${k}" ${filterStatus === k ? 'selected' : ''}>${esc(isEn() ? v.en : v.fa)}</option>`).join('')}
            </select>
            <select class="select select-sm" data-emp-sort>
              <option value="tasks" ${sortBy === 'tasks' ? 'selected' : ''}>${tr('مرتب‌سازی: تسک‌های تکمیل‌شده', 'Sort: Tasks Completed')}</option>
              <option value="rate" ${sortBy === 'rate' ? 'selected' : ''}>${tr('مرتب‌سازی: نرخ موفقیت', 'Sort: Success Rate')}</option>
              <option value="cost" ${sortBy === 'cost' ? 'selected' : ''}>${tr('مرتب‌سازی: هزینه تخمینی', 'Sort: Est. Cost')}</option>
              <option value="name" ${sortBy === 'name' ? 'selected' : ''}>${tr('مرتب‌سازی: نام', 'Sort: Name')}</option>
            </select>
            <label class="inline-check"><input type="checkbox" data-emp-archived ${showArchived ? 'checked' : ''} /> <span>${tr('نمایش آرشیو', 'Show Archived')}</span></label>
          </div>

          ${viewMode === 'grid' ? `
            <div class="emp-grid">
              ${list.map((ag) => {
                const st = D.AGENT_STATUSES[ag.status] || D.AGENT_STATUSES.idle;
                const rm = ws.rooms.find((r) => r.id === ag.roomId);
                return `
                  <article class="surface-card emp-card ${ag.enabled ? '' : 'is-disabled'}" data-open-agent="${esc(ag.id)}">
                    <div class="emp-card-top">
                      ${renderAvatarSvg(ag, 42)}
                      <div class="emp-card-id">
                        <h3>${esc(pick(ag.name, lang))}</h3>
                        <div class="meta-k">${esc(pick(ag.jobTitle, lang))}</div>
                      </div>
                      <span class="status-label" style="color:${st.color}">${esc(isEn() ? st.en : st.fa)}</span>
                    </div>
                    <p class="emp-desc">${esc(pick(ag.description, lang))}</p>
                    <div class="emp-meta-row">
                      <span>${esc(rm ? pick(rm.title, lang) : '—')}</span>
                      <span>${esc(ag.modelConfig.modelName)}</span>
                      <span class="tabular">${ag.toolIds.length} ${tr('ابزار', 'tools')}</span>
                    </div>
                    <div class="emp-metrics-foot">
                      <span class="tabular">${ag.metrics.tasksCompleted} ${tr('تسک', 'tasks')}</span>
                      <span class="tabular">${ag.metrics.successRate}%</span>
                      <span class="tabular">$${ag.metrics.estimatedCostUsd.toFixed(2)}</span>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="surface-card table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>${tr('کارمند', 'Employee')}</th>
                    <th>${tr('اتاق', 'Room')}</th>
                    <th>${tr('مدل', 'Model')}</th>
                    <th>${tr('وضعیت', 'Status')}</th>
                    <th>${tr('ابزارها', 'Tools')}</th>
                    <th>${tr('تسک‌ها', 'Tasks')}</th>
                    <th>${tr('موفقیت', 'Success')}</th>
                    <th>${tr('هزینه (تخمین)', 'Est. Cost')}</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.map((ag) => {
                    const st = D.AGENT_STATUSES[ag.status] || D.AGENT_STATUSES.idle;
                    const rm = ws.rooms.find((r) => r.id === ag.roomId);
                    return `
                      <tr class="clickable-row" data-open-agent="${esc(ag.id)}">
                        <td><div style="display:flex;align-items:center;gap:10px;">${renderAvatarSvg(ag, 32)}<div><strong>${esc(pick(ag.name, lang))}</strong><div class="meta-k">${esc(pick(ag.jobTitle, lang))}</div></div></div></td>
                        <td>${esc(rm ? pick(rm.title, lang) : '—')}</td>
                        <td>${esc(ag.modelConfig.modelName)}</td>
                        <td style="color:${st.color};font-weight:600;">${esc(isEn() ? st.en : st.fa)}</td>
                        <td class="tabular">${ag.toolIds.length}</td>
                        <td class="tabular">${ag.metrics.tasksCompleted}</td>
                        <td class="tabular">${ag.metrics.successRate}%</td>
                        <td class="tabular">$${ag.metrics.estimatedCostUsd.toFixed(2)}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      `;
      if (activeAgentId) renderDrawer();
    }

    container.addEventListener('click', (e) => {
      const act = e.target.closest('[data-emp-act]')?.dataset.empAct;
      if (act === 'toggle-view') { viewMode = viewMode === 'grid' ? 'list' : 'grid'; render(); return; }
      if (act === 'toggle-create') { showCreateForm = !showCreateForm; render(); return; }
      const card = e.target.closest('[data-open-agent]');
      if (card) openProfile(card.dataset.openAgent, 'overview');
    });

    container.addEventListener('input', (e) => {
      if (e.target.matches('[data-emp-search]')) {
        search = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const inp = container.querySelector('[data-emp-search]');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      }
    });

    container.addEventListener('change', (e) => {
      if (e.target.matches('[data-emp-room]')) { filterRoom = e.target.value; render(); }
      else if (e.target.matches('[data-emp-status]')) { filterStatus = e.target.value; render(); }
      else if (e.target.matches('[data-emp-sort]')) { sortBy = e.target.value; render(); }
      else if (e.target.matches('[data-emp-archived]')) { showArchived = e.target.checked; render(); }
    });

    container.addEventListener('submit', (e) => {
      if (!e.target.matches('[data-emp-create-form]')) return;
      e.preventDefault();
      const fd = new FormData(e.target);
      const ag = store.createAgent({
        name: fd.get('name'),
        jobTitle: fd.get('jobTitle'),
        roomId: fd.get('roomId'),
        modelId: fd.get('modelId'),
        personality: fd.get('personality') || tr('دقیق و ساختارمند', 'Clear & structured'),
      });
      showCreateForm = false;
      render();
      onAgentChanged?.();
      onToast?.(tr(`کارمند «${pick(ag.name, 'fa')}» استخدام شد`, `Hired "${pick(ag.name, 'en')}"`));
    });

    if (drawerContainer) {
      drawerContainer.addEventListener('click', (e) => {
        if (e.target.closest('[data-ag-close]')) { closeProfile(); return; }
        const tabBtn = e.target.closest('[data-ag-tab]');
        if (tabBtn) { activeTab = tabBtn.dataset.agTab; renderDrawer(); return; }
        const act = e.target.closest('[data-ag-act]')?.dataset.agAct;
        const ws = store.getActiveWorkspace();
        const ag = activeAgentId ? ws?.agents.find((a) => a.id === activeAgentId) : null;
        if (!ag) return;
        if (act === 'duplicate') {
          const copy = store.duplicateAgent(ag.id);
          activeAgentId = copy.id;
          render();
          onAgentChanged?.();
          onToast?.(tr('کارمند تکثیر شد', 'Agent duplicated'));
        } else if (act === 'toggle-enable') {
          store.updateAgent(ag.id, { enabled: !ag.enabled });
          render();
          onAgentChanged?.();
        } else if (act === 'toggle-archive') {
          store.updateAgent(ag.id, { archived: !ag.archived });
          render();
          onAgentChanged?.();
        }
        const delMem = e.target.closest('[data-ag-del-mem]')?.dataset.agDelMem;
        if (delMem) {
          store.updateAgent(ag.id, { memorySettings: { entries: (ag.memorySettings.entries || []).filter((m) => m.id !== delMem) } });
          renderDrawer();
        }
      });

      drawerContainer.addEventListener('change', (e) => {
        const ws = store.getActiveWorkspace();
        const ag = activeAgentId ? ws?.agents.find((a) => a.id === activeAgentId) : null;
        if (!ag) return;
        if (e.target.matches('[data-ag-move-room]')) {
          store.updateAgent(ag.id, { roomId: e.target.value });
          render();
          onAgentChanged?.();
          onToast?.(tr('کارمند به اتاق جدید منتقل شد', 'Agent moved to new room'));
        } else if (e.target.matches('[data-ag-tool-toggle]')) {
          const tid = e.target.dataset.agToolToggle;
          const next = e.target.checked ? [...new Set([...ag.toolIds, tid])] : ag.toolIds.filter((x) => x !== tid);
          store.updateAgent(ag.id, { toolIds: next });
          render();
          onToast?.(tr('ابزارهای کارمند به‌روزرسانی شد', 'Assigned tools updated'));
        } else if (e.target.matches('[data-ag-doc-toggle]')) {
          const did = e.target.dataset.agDocToggle;
          const next = e.target.checked ? [...new Set([...ag.knowledgeDocIds, did])] : ag.knowledgeDocIds.filter((x) => x !== did);
          store.updateAgent(ag.id, { knowledgeDocIds: next });
          renderDrawer();
        } else if (e.target.matches('[data-ag-mem-flag]')) {
          store.updateAgent(ag.id, { memorySettings: { [e.target.dataset.agMemFlag]: e.target.checked } });
        } else if (e.target.matches('[data-ag-perm]')) {
          store.updateAgent(ag.id, { permissions: { [e.target.dataset.agPerm]: e.target.checked } });
        } else if (e.target.name === 'temperature') {
          const out = drawerContainer.querySelector('[data-temp-out]');
          if (out) out.textContent = e.target.value;
        }
      });

      drawerContainer.addEventListener('submit', (e) => {
        e.preventDefault();
        const ws = store.getActiveWorkspace();
        const ag = activeAgentId ? ws?.agents.find((a) => a.id === activeAgentId) : null;
        if (!ag) return;
        const kind = e.target.dataset.agForm;
        const fd = new FormData(e.target);
        if (kind === 'config') {
          const model = D.AI_MODELS.find((m) => m.id === fd.get('modelId')) || D.AI_MODELS[0];
          store.updateAgent(ag.id, {
            name: L(fd.get('name'), fd.get('name')),
            jobTitle: L(fd.get('jobTitle'), fd.get('jobTitle')),
            modelConfig: {
              provider: model.provider, modelId: model.id, modelName: model.name,
              contextWindow: model.contextWindow,
              temperature: Number(fd.get('temperature')),
              maxTokens: Number(fd.get('maxTokens')),
              outputFormat: fd.get('outputFormat'),
              timeoutMs: Number(fd.get('timeoutMs')),
              retryPolicy: { maxRetries: Number(fd.get('maxRetries')), backoffMs: 1000 },
            },
            appearance: {
              accentColor: fd.get('accentColor'),
              accessory: fd.get('accessory'),
              expression: fd.get('expression'),
            },
          });
          render();
          onAgentChanged?.();
          onToast?.(tr('پیکربندی کارمند ذخیره شد', 'Agent configuration saved'));
        } else if (kind === 'prompt') {
          store.updateAgent(ag.id, {
            description: L(fd.get('description'), fd.get('description')),
            personality: L(fd.get('personality'), fd.get('personality')),
            systemPrompt: String(fd.get('systemPrompt') || ''),
          });
          render();
          onToast?.(tr('شخصیت و پرامپت ذخیره شد', 'Personality & prompt saved'));
        } else if (kind === 'add-memory') {
          const txt = String(fd.get('memText') || '').trim();
          if (!txt) return;
          const entries = [...(ag.memorySettings.entries || []), { id: uid('mem'), scope: 'long_term', text: L(txt, txt), updatedAt: new Date().toISOString() }];
          store.updateAgent(ag.id, { memorySettings: { entries } });
          renderDrawer();
        } else if (kind === 'playground') {
          const txt = String(fd.get('pgInput') || '').trim();
          if (!txt) return;
          const list = playgroundChats.get(ag.id) || [];
          list.push({ role: 'user', text: txt });
          const reply = M.generateAgentReply(ag, txt, getLang(), ws);
          list.push({ role: 'agent', text: reply.rawText, toolCalls: reply.toolCalls });
          playgroundChats.set(ag.id, list);
          renderDrawer();
        }
      });
    }

    return { render, openProfile, closeProfile };
  }

  root.NovaEmployeesUI = { createEmployeesUI };
})(typeof globalThis !== 'undefined' ? globalThis : this);

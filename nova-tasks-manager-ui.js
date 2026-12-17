(function (root) {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function createManagerUI({ container, store, exec, getLang, onToast, onNavigate }) {
    const D = root.NovaData;
    const M = root.NovaAIManager;
    const { L, pick, uid } = D;

    let selectedMode = 'delegate';
    let currentPlan = null;
    let promptDraft = '';
    const isEn = () => getLang() === 'en';
    const tr = (fa, en) => (isEn() ? en : fa);

    function render() {
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const lang = getLang();
      const activeTasks = ws.tasks.filter((t) => !['completed', 'failed'].includes(t.status));
      const availAgents = ws.agents.filter((a) => a.enabled && !a.archived && a.status === 'idle');
      const busyAgents = ws.agents.filter((a) => ['working', 'thinking', 'waiting', 'approval_required'].includes(a.status));
      const pendingAppr = ws.approvals.filter((a) => a.status === 'pending' || a.status === 'revision_requested');

      const examples = isEn()
        ? [
            { mode: 'delegate', text: 'Create a complete marketing campaign for our new travel application.' },
            { mode: 'execute', text: 'Run Nova Travel Launch Campaign workflow now.' },
            { mode: 'build', text: 'Build a new Customer Support department with 2 AI agents.' },
          ]
        : [
            { mode: 'delegate', text: 'یک کمپین بازاریابی کامل برای اپلیکیشن سفر جدید ما بساز و اجرا کن.' },
            { mode: 'execute', text: 'ورک‌فلو کمپین لانچ اپلیکیشن سفر نوا را اجرا کن.' },
            { mode: 'build', text: 'یک اتاق جدید پشتیبانی مشتریان با ۲ کارمند هوشمند بساز.' },
          ];

      container.innerHTML = `
        <div class="page-wrap">
          <div class="page-header-row">
            <div>
              <h1 class="page-h1">${tr('مدیر مرکزی هوش مصنوعی نوا', 'Nova Central AI Manager')}</h1>
              <p class="page-sub">${tr('هماهنگ‌کننده هوشمند شرکت: تحلیل هدف، برنامه‌ریزی قابل ویرایش، ساخت تیم و اجرای چندایجنتی (شبیه‌سازی محلی)', 'Virtual company coordinator: analyze goals, edit proposed execution plans, build teams and launch workflows locally')}</p>
            </div>
            <div class="header-btn-group">
              <button type="button" class="btn-secondary btn-sm" data-mgr-nav="studio3d">${tr('نمایش در دفتر سه‌بعدی', 'Open 3D Office')}</button>
              <button type="button" class="btn-secondary btn-sm" data-mgr-nav="approvals">${tr('کارتابل تأیید', 'Approvals')} (${pendingAppr.length})</button>
            </div>
          </div>

          <div class="kpi-strip">
            <div class="surface-card kpi-card"><span class="meta-k">${tr('تسک‌های فعال', 'Active Tasks')}</span><strong class="kpi-val tabular">${activeTasks.length}</strong></div>
            <div class="surface-card kpi-card"><span class="meta-k">${tr('کارمندان آماده', 'Available Agents')}</span><strong class="kpi-val tabular" style="color:var(--ok)">${availAgents.length}</strong></div>
            <div class="surface-card kpi-card"><span class="meta-k">${tr('کارمندان مشغول', 'Busy Agents')}</span><strong class="kpi-val tabular" style="color:#3b82f6">${busyAgents.length}</strong></div>
            <div class="surface-card kpi-card"><span class="meta-k">${tr('در انتظار تأیید', 'Pending Approvals')}</span><strong class="kpi-val tabular" style="color:#f97316">${pendingAppr.length}</strong></div>
          </div>

          <div class="mgr-grid">
            <div class="surface-card mgr-command-card">
              <div class="mgr-mode-tabs">
                ${M.MODES.map((m) => `
                  <button type="button" class="mgr-mode-btn ${selectedMode === m.id ? 'is-active' : ''}" data-mgr-mode="${m.id}">
                    ${esc(isEn() ? m.en : m.fa)}
                  </button>
                `).join('')}
              </div>

              <form class="mgr-prompt-form" data-mgr-prompt-form>
                <textarea class="textarea" name="prompt" rows="3" placeholder="${tr('هدف یا دستور خود را به فارسی یا انگلیسی بنویسید...', 'Type a goal or command in English or Persian...')}" required>${esc(promptDraft)}</textarea>
                <div class="mgr-example-row">
                  ${examples.map((ex) => `<button type="button" class="example-chip" data-mgr-example="${esc(ex.text)}" data-mgr-ex-mode="${ex.mode}">${esc(ex.text)}</button>`).join('')}
                </div>
                <div style="display:flex;justify-content:flex-end;gap:8px;">
                  <button type="submit" class="btn-primary">${tr('تحلیل و پیشنهاد برنامه اجرایی', 'Analyze & Propose Execution Plan')}</button>
                </div>
              </form>

              ${currentPlan ? `
                <div class="mgr-plan-box">
                  <div class="mgr-plan-head">
                    <div>
                      <div class="meta-k">${tr('برنامه پیشنهادی قابل ویرایش', 'Editable Proposed Execution Plan')}</div>
                      <h3>${esc(pick(currentPlan.title, lang))}</h3>
                    </div>
                    <div class="mgr-plan-est">
                      <span class="tabular">~${currentPlan.estimatedDurationSec}s</span>
                      <span class="tabular">$${currentPlan.estimatedCostUsd.toFixed(3)} ${tr('تخمینی', 'est.')}</span>
                    </div>
                  </div>
                  <p class="muted-text" style="margin:6px 0 12px;">${esc(pick(currentPlan.analysis, lang))}</p>

                  <div class="mgr-plan-depts">
                    <span class="meta-k">${tr('دپارتمان‌ها:', 'Departments:')}</span>
                    ${(currentPlan.departments || []).map((d) => `<span class="meta-tag">${esc(pick(d, lang))}</span>`).join('')}
                  </div>

                  <div class="mgr-plan-tasks">
                    ${(currentPlan.tasks || []).map((t, idx) => `
                      <div class="mgr-plan-task-row">
                        <input type="checkbox" data-plan-toggle="${idx}" ${t.included !== false ? 'checked' : ''} />
                        <span class="tabular meta-k">#${idx + 1}</span>
                        <input class="input input-sm" data-plan-title="${idx}" value="${esc(pick(t.title, lang))}" />
                        ${currentPlan.mode !== 'build' ? `
                          <select class="select select-sm" data-plan-agent="${idx}" style="max-width:170px;">
                            ${ws.agents.filter((a) => !a.archived).map((a) => `<option value="${esc(a.id)}" ${t.agentId === a.id ? 'selected' : ''}>${esc(pick(a.name, lang))}</option>`).join('')}
                          </select>
                        ` : ''}
                        <span class="meta-k tabular">${t.dependsOnIndex != null ? `${tr('وابسته به', 'after')} #${t.dependsOnIndex + 1}` : tr('شروع موازی', 'parallel')}</span>
                      </div>
                    `).join('')}
                  </div>

                  <div class="mgr-plan-actions">
                    <button type="button" class="btn-ghost btn-sm" data-mgr-act="add-plan-task">+ ${tr('افزودن گام', 'Add Step')}</button>
                    <div style="display:flex;gap:8px;">
                      <button type="button" class="btn-secondary btn-sm" data-mgr-act="discard-plan">${tr('لغو', 'Discard')}</button>
                      <button type="button" class="btn-primary btn-sm" data-mgr-act="confirm-plan">${tr('تأیید و شروع اجرای شبیه‌سازی‌شده', 'Confirm & Launch Execution')}</button>
                    </div>
                  </div>
                </div>
              ` : ''}
            </div>

            <aside class="surface-card mgr-feed-card">
              <div class="card-title-row"><strong>${tr('فعالیت‌های اخیر شرکت', 'Recent Company Activity')}</strong></div>
              <div class="activity-list">
                ${(ws.activityEvents || []).slice(0, 10).map((ev) => `
                  <div class="activity-row">
                    <div>
                      <strong>${esc(pick(ev.actor, lang))}</strong>
                      <span>${esc(pick(ev.message, lang))}</span>
                    </div>
                    <small class="meta-k tabular">${new Date(ev.at).toLocaleTimeString(lang === 'fa' ? 'fa-IR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</small>
                  </div>
                `).join('')}
              </div>
            </aside>
          </div>
        </div>
      `;
    }

    container.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-mgr-nav]')?.dataset.mgrNav;
      if (nav) { onNavigate?.(nav); return; }
      const mode = e.target.closest('[data-mgr-mode]')?.dataset.mgrMode;
      if (mode) { selectedMode = mode; render(); return; }
      const exBtn = e.target.closest('[data-mgr-example]');
      if (exBtn) {
        promptDraft = exBtn.dataset.mgrExample;
        selectedMode = exBtn.dataset.mgrExMode || selectedMode;
        currentPlan = M.createExecutionPlan(promptDraft, store.getActiveWorkspace(), { mode: selectedMode });
        render();
        return;
      }
      const act = e.target.closest('[data-mgr-act]')?.dataset.mgrAct;
      if (act === 'discard-plan') { currentPlan = null; render(); }
      else if (act === 'add-plan-task' && currentPlan) {
        const ws = store.getActiveWorkspace();
        currentPlan.tasks.push({ id: uid('ptask'), title: L('گام بررسی کیفیت اضافی', 'Additional quality review step'), agentId: ws.agents[0]?.id || null, roomId: ws.rooms[0]?.id || null, dependsOnIndex: currentPlan.tasks.length - 1, estimatedSec: 3, included: true });
        render();
      } else if (act === 'confirm-plan' && currentPlan) {
        const res = M.confirmAndLaunchPlan(currentPlan, store, exec);
        currentPlan = null;
        promptDraft = '';
        render();
        onToast?.(tr('برنامه تأیید شد و اجرای چندایجنتی آغاز گردید', 'Plan confirmed — multi-agent execution launched'));
        if (res?.execution) onNavigate?.('canvas');
      }
    });

    container.addEventListener('change', (e) => {
      if (!currentPlan) return;
      if (e.target.matches('[data-plan-toggle]')) currentPlan.tasks[Number(e.target.dataset.planToggle)].included = e.target.checked;
      else if (e.target.matches('[data-plan-title]')) {
        const v = e.target.value;
        currentPlan.tasks[Number(e.target.dataset.planTitle)].title = L(v, v);
      } else if (e.target.matches('[data-plan-agent]')) {
        const idx = Number(e.target.dataset.planAgent);
        const ag = store.getActiveWorkspace().agents.find((a) => a.id === e.target.value);
        currentPlan.tasks[idx].agentId = ag?.id || null;
        currentPlan.tasks[idx].roomId = ag?.roomId || null;
      }
    });

    container.addEventListener('submit', (e) => {
      if (!e.target.matches('[data-mgr-prompt-form]')) return;
      e.preventDefault();
      promptDraft = String(new FormData(e.target).get('prompt') || '').trim();
      if (!promptDraft) return;
      currentPlan = M.createExecutionPlan(promptDraft, store.getActiveWorkspace(), { mode: selectedMode });
      render();
    });

    return { render };
  }

  function createTasksUI({ container, store, getLang, onToast, onNavigate }) {
    const D = root.NovaData;
    const { L, pick } = D;

    let viewMode = 'kanban';
    let scopeFilter = 'all'; // all | mine | agent | room
    let roomFilter = 'all';
    let search = '';
    let selectedTaskId = null;
    let showCreate = false;
    let draggedTaskId = null;

    const isEn = () => getLang() === 'en';
    const tr = (fa, en) => (isEn() ? en : fa);

    function isBlocked(task, ws) {
      return (task.dependencies || []).some((depId) => {
        const dep = ws.tasks.find((t) => t.id === depId);
        return dep && dep.status !== 'completed';
      });
    }

    function isOverdue(task) {
      if (task.status === 'completed' || !task.dueDate) return false;
      return task.dueDate < new Date().toISOString().slice(0, 10);
    }

    function renderDetailDrawer(task, ws) {
      if (!task) return '';
      const lang = getLang();
      const ag = ws.agents.find((a) => a.id === task.assignedAgentId);
      const rm = ws.rooms.find((r) => r.id === task.roomId);
      return `
        <div class="task-drawer-wrap">
          <div class="drawer-backdrop" data-task-close></div>
          <div class="agent-drawer-panel" role="dialog">
            <div class="drawer-head">
              <div>
                <div class="meta-k">${esc(task.id)} · ${esc(task.priority.toUpperCase())}</div>
                <h2 style="margin:2px 0 0;font-size:16px;">${esc(pick(task.title, lang))}</h2>
              </div>
              <button type="button" class="icon-btn" data-task-close>×</button>
            </div>
            <div class="drawer-body">
              <div class="ag-tab-stack">
                <div class="dialog-two-col">
                  <div class="field">
                    <label>${tr('وضعیت', 'Status')}</label>
                    <select class="select" data-task-edit="status">
                      ${D.TASK_COLUMNS.map((c) => `<option value="${c.id}" ${task.status === c.id ? 'selected' : ''}>${esc(isEn() ? c.en : c.fa)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="field">
                    <label>${tr('اولویت', 'Priority')}</label>
                    <select class="select" data-task-edit="priority">
                      ${['urgent', 'high', 'medium', 'low'].map((p) => `<option value="${p}" ${task.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <div class="dialog-two-col">
                  <div class="field">
                    <label>${tr('کارمند مسئول', 'Assigned Agent')}</label>
                    <select class="select" data-task-edit="assignedAgentId">
                      <option value="">—</option>
                      ${ws.agents.filter((a) => !a.archived).map((a) => `<option value="${esc(a.id)}" ${task.assignedAgentId === a.id ? 'selected' : ''}>${esc(pick(a.name, lang))}</option>`).join('')}
                    </select>
                  </div>
                  <div class="field">
                    <label>${tr('سررسید', 'Due Date')}</label>
                    <input class="input tabular" type="date" data-task-edit="dueDate" value="${esc(task.dueDate || '')}" />
                  </div>
                </div>
                <div class="ag-block">
                  <div class="meta-k">${tr('شرح تسک', 'Description')}</div>
                  <p>${esc(pick(task.description, lang) || '—')}</p>
                </div>
                ${task.output ? `<div class="ag-block"><div class="meta-k">${tr('خروجی ثبت‌شده', 'Output')}</div><p>${esc(pick(task.output, lang))}</p></div>` : ''}
                ${task.dependencies?.length ? `
                  <div class="ag-block">
                    <div class="meta-k">${tr('وابستگی‌ها', 'Dependencies')}</div>
                    <div>${task.dependencies.map((d) => {
                      const dep = ws.tasks.find((x) => x.id === d);
                      return `<span class="meta-tag">${esc(dep ? pick(dep.title, lang) : d)} (${dep?.status || '?'})</span>`;
                    }).join(' ')}</div>
                  </div>
                ` : ''}
                <div class="ag-block">
                  <div class="meta-k">${tr('لینک‌های مرتبط', 'Related Links')}</div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
                    ${rm ? `<span class="meta-tag">${esc(pick(rm.title, lang))}</span>` : ''}
                    ${ag ? `<span class="meta-tag">${esc(pick(ag.name, lang))}</span>` : ''}
                    ${task.workflowId ? `<button type="button" class="btn-secondary btn-xs" data-task-goto="canvas">${tr('باز کردن ورک‌فلو', 'Open Workflow')}</button>` : ''}
                    ${task.executionId ? `<button type="button" class="btn-secondary btn-xs" data-task-goto="executions">${tr('باز کردن اجرا', 'Open Execution')}</button>` : ''}
                  </div>
                </div>
                <div class="ag-block">
                  <div class="meta-k">${tr('دیدگاه‌ها', 'Comments')} (${(task.comments || []).length})</div>
                  ${(task.comments || []).map((c) => `<div class="ag-log-row"><strong>${esc(pick(c.author, lang))}:</strong> <span>${esc(pick(c.text, lang))}</span></div>`).join('')}
                  <form class="inline-add-row" data-task-comment-form style="margin-top:8px;">
                    <input class="input input-sm" name="comment" placeholder="${tr('ثبت دیدگاه جدید...', 'Add comment...')}" required />
                    <button type="submit" class="btn-secondary btn-sm">${tr('ثبت', 'Post')}</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function render() {
      const ws = store.getActiveWorkspace();
      if (!ws) return;
      const lang = getLang();
      let list = ws.tasks || [];
      if (scopeFilter === 'mine') list = list.filter((t) => t.status === 'needs_approval' || t.priority === 'urgent');
      else if (scopeFilter === 'agent') list = list.filter((t) => Boolean(t.assignedAgentId));
      else if (scopeFilter === 'room' && roomFilter !== 'all') list = list.filter((t) => t.roomId === roomFilter);
      if (roomFilter !== 'all') list = list.filter((t) => t.roomId === roomFilter);
      if (search.trim()) {
        const q = search.toLowerCase();
        list = list.filter((t) => pick(t.title, lang).toLowerCase().includes(q));
      }

      const selectedTask = selectedTaskId ? ws.tasks.find((t) => t.id === selectedTaskId) : null;

      container.innerHTML = `
        <div class="page-wrap">
          <div class="page-header-row">
            <div>
              <h1 class="page-h1">${tr('تسک‌ها و تخته کانبان', 'Tasks & Kanban')}</h1>
              <p class="page-sub">${tr('مدیریت ۷ ستون اجرایی همگام با کارمندان هوش مصنوعی و ورک‌فلوها', '7-column execution board synchronized live with AI employees and workflow runs')}</p>
            </div>
            <div class="header-btn-group">
              <button type="button" class="btn-secondary btn-sm" data-tk-act="toggle-view">${viewMode === 'kanban' ? tr('نمای لیست', 'List View') : tr('نمای کانبان', 'Kanban View')}</button>
              <button type="button" class="btn-primary btn-sm" data-tk-act="toggle-create">+ ${tr('تسک جدید', 'New Task')}</button>
            </div>
          </div>

          ${showCreate ? `
            <form class="surface-card create-inline-card" data-tk-create-form>
              <div class="card-title-row"><strong>${tr('ایجاد تسک جدید', 'Create New Task')}</strong><button type="button" class="icon-btn" data-tk-act="toggle-create">×</button></div>
              <div class="form-grid-3">
                <div class="field"><label>${tr('عنوان تسک', 'Task Title')}</label><input class="input" name="title" placeholder="${tr('مثلاً: بررسی پیام صفحه پرداخت', 'e.g., Audit checkout confirmation copy')}" required /></div>
                <div class="field"><label>${tr('کارمند مسئول', 'Assign Agent')}</label>
                  <select class="select" name="assignedAgentId">
                    ${ws.agents.filter((a) => !a.archived).map((a) => `<option value="${esc(a.id)}">${esc(pick(a.name, lang))}</option>`).join('')}
                  </select>
                </div>
                <div class="field"><label>${tr('اولویت', 'Priority')}</label>
                  <select class="select" name="priority"><option value="high">High</option><option value="urgent">Urgent</option><option value="medium" selected>Medium</option><option value="low">Low</option></select>
                </div>
                <div class="field"><label>${tr('ستون اولیه', 'Initial Status')}</label>
                  <select class="select" name="status">
                    ${D.TASK_COLUMNS.map((c) => `<option value="${c.id}" ${c.id === 'ready' ? 'selected' : ''}>${esc(isEn() ? c.en : c.fa)}</option>`).join('')}
                  </select>
                </div>
                <div class="field"><label>${tr('شرح کوتاه', 'Description')}</label><input class="input" name="description" placeholder="${tr('جزئیات خروجی مورد انتظار...', 'Expected deliverable details...')}" /></div>
                <div class="field" style="display:flex;align-items:flex-end;"><button type="submit" class="btn-primary" style="width:100%;">${tr('ثبت تسک', 'Create Task')}</button></div>
              </div>
            </form>
          ` : ''}

          <div class="filter-bar">
            <div class="seg-group">
              ${[['all', 'همه تسک‌ها', 'All Tasks'], ['mine', 'نیازمند توجه من', 'My Focus'], ['agent', 'تسک ایجنت‌ها', 'Agent Tasks']].map(([id, fa, en]) => `
                <button type="button" class="seg-btn ${scopeFilter === id ? 'is-active' : ''}" data-tk-scope="${id}">${esc(isEn() ? en : fa)}</button>
              `).join('')}
            </div>
            <input class="input input-sm" type="search" data-tk-search value="${esc(search)}" placeholder="${tr('جست‌وجوی تسک...', 'Search tasks...')}" style="max-width:220px;" />
            <select class="select select-sm" data-tk-room>
              <option value="all">${tr('همه اتاق‌ها', 'All Rooms')}</option>
              ${ws.rooms.map((r) => `<option value="${esc(r.id)}" ${roomFilter === r.id ? 'selected' : ''}>${esc(pick(r.title, lang))}</option>`).join('')}
            </select>
          </div>

          ${viewMode === 'kanban' ? `
            <div class="kanban-board">
              ${D.TASK_COLUMNS.map((col) => {
                const colTasks = list.filter((t) => t.status === col.id);
                return `
                  <div class="kanban-col" data-kanban-col="${col.id}">
                    <div class="kanban-col-head">
                      <span class="wfd-type-dot" style="background:${col.color}"></span>
                      <strong>${esc(isEn() ? col.en : col.fa)}</strong>
                      <span class="meta-k tabular">${colTasks.length}</span>
                    </div>
                    <div class="kanban-col-body">
                      ${colTasks.map((t) => {
                        const ag = ws.agents.find((a) => a.id === t.assignedAgentId);
                        const blocked = isBlocked(t, ws);
                        const overdue = isOverdue(t);
                        return `
                          <article class="kanban-card" draggable="true" data-task-id="${esc(t.id)}">
                            <div class="kanban-card-title">${esc(pick(t.title, lang))}</div>
                            <div class="kanban-card-meta">
                              <span class="prio-${t.priority}">${t.priority}</span>
                              ${blocked ? `<span style="color:#f59e0b">${tr('مسدود', 'Blocked')}</span>` : ''}
                              ${overdue ? `<span style="color:var(--danger)">${tr('معوق', 'Overdue')}</span>` : ''}
                            </div>
                            <div class="kanban-card-foot">
                              <span>${esc(ag ? pick(ag.name, lang) : '—')}</span>
                              <span class="tabular">${esc(t.dueDate || '')}</span>
                            </div>
                          </article>
                        `;
                      }).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="surface-card table-wrap">
              <table class="data-table">
                <thead><tr><th>${tr('عنوان', 'Title')}</th><th>${tr('وضعیت', 'Status')}</th><th>${tr('اولویت', 'Priority')}</th><th>${tr('مسئول', 'Assignee')}</th><th>${tr('سررسید', 'Due')}</th></tr></thead>
                <tbody>
                  ${list.map((t) => {
                    const ag = ws.agents.find((a) => a.id === t.assignedAgentId);
                    const col = D.TASK_COLUMNS.find((c) => c.id === t.status);
                    return `
                      <tr class="clickable-row" data-task-id="${esc(t.id)}">
                        <td><strong>${esc(pick(t.title, lang))}</strong></td>
                        <td style="color:${col?.color || 'inherit'}">${esc(col ? (isEn() ? col.en : col.fa) : t.status)}</td>
                        <td class="prio-${t.priority}">${esc(t.priority)}</td>
                        <td>${esc(ag ? pick(ag.name, lang) : '—')}</td>
                        <td class="tabular">${esc(t.dueDate || '')}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}

          ${renderDetailDrawer(selectedTask, ws)}
        </div>
      `;
    }

    container.addEventListener('click', (e) => {
      const act = e.target.closest('[data-tk-act]')?.dataset.tkAct;
      if (act === 'toggle-view') { viewMode = viewMode === 'kanban' ? 'list' : 'kanban'; render(); return; }
      if (act === 'toggle-create') { showCreate = !showCreate; render(); return; }
      const scope = e.target.closest('[data-tk-scope]')?.dataset.tkScope;
      if (scope) { scopeFilter = scope; render(); return; }
      if (e.target.closest('[data-task-close]')) { selectedTaskId = null; render(); return; }
      const goto = e.target.closest('[data-task-goto]')?.dataset.taskGoto;
      if (goto) { selectedTaskId = null; onNavigate?.(goto); return; }
      const card = e.target.closest('[data-task-id]');
      if (card) { selectedTaskId = card.dataset.taskId; render(); }
    });

    container.addEventListener('input', (e) => {
      if (e.target.matches('[data-tk-search]')) {
        search = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const inp = container.querySelector('[data-tk-search]');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      }
    });

    container.addEventListener('change', (e) => {
      if (e.target.matches('[data-tk-room]')) { roomFilter = e.target.value; render(); return; }
      if (e.target.matches('[data-task-edit]') && selectedTaskId) {
        store.updateTask(selectedTaskId, { [e.target.dataset.taskEdit]: e.target.value || null });
        render();
      }
    });

    container.addEventListener('submit', (e) => {
      e.preventDefault();
      if (e.target.matches('[data-tk-create-form]')) {
        const fd = new FormData(e.target);
        store.createTask({
          title: fd.get('title'),
          description: fd.get('description'),
          assignedAgentId: fd.get('assignedAgentId'),
          priority: fd.get('priority'),
          status: fd.get('status'),
        });
        showCreate = false;
        render();
        onToast?.(tr('تسک جدید ایجاد شد', 'New task created'));
      } else if (e.target.matches('[data-task-comment-form]') && selectedTaskId) {
        const txt = String(new FormData(e.target).get('comment') || '').trim();
        const ws = store.getActiveWorkspace();
        const t = ws.tasks.find((x) => x.id === selectedTaskId);
        if (t && txt) {
          t.comments.push({ author: L('شما', 'You'), text: L(txt, txt), at: new Date().toISOString() });
          store.commit('task:comment', { taskId: selectedTaskId });
          render();
        }
      }
    });

    container.addEventListener('dragstart', (e) => {
      const card = e.target.closest('.kanban-card');
      if (card) draggedTaskId = card.dataset.taskId;
    });
    container.addEventListener('dragover', (e) => {
      if (e.target.closest('.kanban-col')) e.preventDefault();
    });
    container.addEventListener('drop', (e) => {
      const col = e.target.closest('.kanban-col');
      if (!col || !draggedTaskId) return;
      e.preventDefault();
      store.updateTask(draggedTaskId, { status: col.dataset.kanbanCol });
      draggedTaskId = null;
      render();
      onToast?.(tr('وضعیت تسک و ایجنت همگام شد', 'Task & agent status synced'));
    });

    return { render };
  }

  root.NovaTasksManagerUI = { createManagerUI, createTasksUI };
})(typeof globalThis !== 'undefined' ? globalThis : this);

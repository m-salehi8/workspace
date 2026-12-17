// Final-Product SaaS Platform Controller for استودیو نوا.
// Integrates Overview Dashboard, 3D Multi-Room Architectural Studio, 2D Node Canvas,
// Agent Room Chat, Runs/Approvals Inbox, Knowledge Base & Tool Catalog, Command Palette, and Settings.

(function () {
  const engine = window.NovaWorkflowEngine;
  const store = window.NovaPlatformStore;
  if (!engine || !store) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Crisp inline SVG character portrait matching each sculpted 3D Tool-Bot's visor, eyes, cheeks & accessory.
  function renderBotAvatar(accessory = 'glasses', themeHex = '#0f766e', size = 36) {
    const acc = accessory || 'glasses';
    let gear = '';
    if (acc === 'glasses') {
      gear = `<circle cx="15" cy="21" r="4" fill="rgba(125,211,252,0.22)" stroke="#e3b45e" stroke-width="1.6"/>
              <circle cx="25" cy="21" r="4" fill="rgba(125,211,252,0.22)" stroke="#e3b45e" stroke-width="1.6"/>
              <line x1="19" y1="21" x2="21" y2="21" stroke="#e3b45e" stroke-width="1.6"/>
              <line x1="16" y1="10" x2="14" y2="5.5" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round"/>
              <line x1="24" y1="10" x2="26" y2="5.5" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round"/>
              <circle cx="14" cy="5" r="1.7" fill="${themeHex}"/><circle cx="26" cy="5" r="1.7" fill="${themeHex}"/>`;
    } else if (acc === 'beret') {
      gear = `<ellipse cx="20.5" cy="9.5" rx="11.5" ry="4.4" transform="rotate(-7 20.5 9.5)" fill="${themeHex}"/>
              <rect x="11" y="11" width="18" height="2.4" rx="1.2" fill="#334155"/>
              <circle cx="21" cy="5.2" r="1.8" fill="#e3b45e"/>`;
    } else if (acc === 'headphones') {
      gear = `<path d="M7.5 21 C7.5 10 32.5 10 32.5 21" fill="none" stroke="${themeHex}" stroke-width="2.6" stroke-linecap="round"/>
              <rect x="5" y="17.5" width="4" height="8" rx="2" fill="#334155"/>
              <rect x="31" y="17.5" width="4" height="8" rx="2" fill="#334155"/>
              <path d="M32 24.5 Q29 29 24.5 28.5" fill="none" stroke="#475569" stroke-width="1.4" stroke-linecap="round"/>
              <circle cx="24" cy="28.5" r="1.4" fill="${themeHex}"/>`;
    } else if (acc === 'hexhud') {
      gear = `<polygon points="25,17 28.5,19 28.5,23 25,25 21.5,23 21.5,19" fill="rgba(125,211,252,0.2)" stroke="${themeHex}" stroke-width="1.5"/>
              <rect x="15" y="5.5" width="3" height="6" rx="1.2" fill="${themeHex}"/>
              <rect x="22" y="5.5" width="3" height="6" rx="1.2" fill="${themeHex}"/>`;
    } else if (acc === 'radar') {
      gear = `<line x1="20" y1="11" x2="20" y2="7" stroke="#94a3b8" stroke-width="1.6"/>
              <ellipse cx="20" cy="6.2" rx="5.6" ry="3.2" fill="#ffffff" stroke="${themeHex}" stroke-width="1.4"/>
              <circle cx="20" cy="6.2" r="1.6" fill="${themeHex}"/>`;
    } else if (acc === 'sprout') {
      gear = `<path d="M12 12.5 Q20 7.5 28 12.5" fill="none" stroke="#e3b45e" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M20 10.5 Q16 5 13.5 6.8 Q15.5 10.5 20 10.5 Z" fill="#10b981"/>
              <path d="M20 10.5 Q24 5 26.5 6.8 Q24.5 10.5 20 10.5 Z" fill="${themeHex}"/>`;
    } else if (acc === 'stylus') {
      gear = `<line x1="25.5" y1="12.5" x2="32.5" y2="4.5" stroke="#e3b45e" stroke-width="2.6" stroke-linecap="round"/>
              <circle cx="32.8" cy="4.2" r="1.7" fill="${themeHex}"/>`;
    } else {
      gear = `<path d="M20 3.2 L21.4 6.6 L24.8 8 L21.4 9.4 L20 12.8 L18.6 9.4 L15.2 8 L18.6 6.6 Z" fill="#e3b45e"/>
              <circle cx="20" cy="8" r="1.5" fill="${themeHex}"/>`;
    }

    return `<span class="bot-avatar" style="width:${size}px;height:${size}px;" aria-hidden="true">
      <svg viewBox="0 0 40 40" width="${size}" height="${size}" fill="none">
        <rect x="8.5" y="11" width="23" height="19.5" rx="7.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.4"/>
        <rect x="16" y="10.8" width="8" height="2.4" rx="1.2" fill="${themeHex}"/>
        <circle cx="7.4" cy="21" r="2.2" fill="${themeHex}"/>
        <circle cx="32.6" cy="21" r="2.2" fill="${themeHex}"/>
        <rect x="11.2" y="14.6" width="17.6" height="12.4" rx="4.6" fill="#0f172a"/>
        <ellipse cx="15.8" cy="20.4" rx="1.9" ry="2.6" fill="${themeHex}"/>
        <ellipse cx="24.2" cy="20.4" rx="1.9" ry="2.6" fill="${themeHex}"/>
        <circle cx="15.2" cy="19.3" r="0.7" fill="#ffffff"/>
        <circle cx="23.6" cy="19.3" r="0.7" fill="#ffffff"/>
        <ellipse cx="13.2" cy="23.8" rx="1.3" ry="0.75" fill="#fca5a5" opacity="0.85"/>
        <ellipse cx="26.8" cy="23.8" rx="1.3" ry="0.75" fill="#fca5a5" opacity="0.85"/>
        <path d="M18.2 23.6 Q20 25.4 21.8 23.6" stroke="${themeHex}" stroke-width="1.25" stroke-linecap="round" fill="none"/>
        <path d="M13 31.2 C13 29 27 29 27 31.2 L28.5 36.5 L11.5 36.5 Z" fill="${themeHex}" opacity="0.92"/>
        <rect x="17" y="31.5" width="6" height="5" rx="1.4" fill="#ffffff" opacity="0.88"/>
        ${gear}
      </svg>
    </span>`;
  }

  function renderSwatches(swatches) {
    if (!Array.isArray(swatches) || !swatches.length) return '';
    return `<div class="swatch-row">${swatches
      .map((s) => {
        const col = typeof s === 'string' ? s : s?.color || '#0f766e';
        const title = typeof s === 'string' ? s : `${s?.label || ''} (${col})`.trim();
        return `<span class="swatch-chip" style="background:${esc(col)}" title="${esc(title)}"></span>`;
      })
      .join('')}</div>`;
  }

  const SECTION_LABELS = {
    overview: 'نمای کلی',
    studio3d: 'استودیو سه‌بعدی',
    canvas: 'بوم ورک‌فلو',
    chat: 'گفت‌وگو با اتاق‌ها',
    runs: 'کارتابل و تاریخچه',
    library: 'پایگاه دانش و ابزارها',
  };

  const RUN_STATUS_LABELS = {
    pending_review: 'در انتظار تأیید',
    approved: 'تأیید شده',
    needs_revision: 'نیازمند اصلاح',
    running: 'در حال اجرا',
  };

  const TOOL_STATUS_LABELS = {
    idle: 'آماده',
    running: 'در حال اجرا',
    done: 'تکمیل شد',
    disabled: 'خاموش',
  };

  let wfState = engine.loadState();
  let platformState = store.loadPlatformState();

  let activeNav = platformState.activeNav || 'overview';
  let selectedRoomId = null;
  let inspectorTab = 'tools';
  let showRunDrawer = false;
  let connectMode = false;
  let connectSourceId = null;

  let activeChatRoomId = null;
  let activeRunId = platformState.runs[0]?.id || null;
  let runsFilter = 'all';
  let runsSearch = '';
  let libraryTab = 'docs'; // 'docs' | 'tools'
  let toolCatalogCategory = 'همه';
  let selectedDocId = platformState.knowledgeDocs[0]?.id || null;
  let toolTestOutputs = new Map();

  let runState = {
    running: false,
    runToken: 0,
    completedWaves: 0,
    totalWaves: 0,
    roomStatus: new Map(),
    botStatus: new Map(),
    outputs: new Map(),
  };

  let campus = null;
  const labelsLayer = $('labels-layer');
  const roomLabelEls = new Map();
  const botLabelEls = new Map();

  function getActiveWorkflow() {
    return wfState.workflows.find((w) => w.id === wfState.activeWorkflowId) || wfState.workflows[0];
  }

  function saveWfState(nextWf, { keepCamera = true } = {}) {
    wfState = {
      ...wfState,
      workflows: wfState.workflows.map((w) => (w.id === nextWf.id ? nextWf : w)),
    };
    engine.saveState(wfState);
    if (selectedRoomId && !nextWf.rooms.some((r) => r.id === selectedRoomId)) {
      selectedRoomId = null;
    }
    if (campus) {
      campus.setWorkflow(nextWf, { keepCamera });
      if (selectedRoomId) campus.setSelectedRoom(selectedRoomId);
    }
    rebuildStudioLabels();
    renderAll();
  }

  function commitPlatformState(next) {
    platformState = next;
    store.savePlatformState(platformState);
    renderAll();
  }

  let toastTimer = 0;
  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.dataset.open = 'true';
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.dataset.open = 'false';
    }, 2600);
  }

  function ensureCampusMounted() {
    if (campus) return campus;
    const container = $('campus-viewport');
    if (!container || typeof window.createWorkflowCampus !== 'function') return null;
    campus = window.createWorkflowCampus({
      container,
      engine,
      onSelectRoom: (roomId) => handleRoomClick(roomId),
      onSelectBot: (roomId, toolId) => runSingleToolBot(roomId, toolId),
      onHoverChange: handleStudioHoverChange,
      onProjectLabels: handleProjectedLabels,
    });
    campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
    rebuildStudioLabels();
    return campus;
  }

  function handleStudioHoverChange(roomId, toolId) {
    const hoverKey = roomId && toolId ? `${roomId}:${toolId}` : null;
    botLabelEls.forEach((entry, key) => {
      entry.btn.dataset.hovered = String(key === hoverKey);
    });
    document.querySelectorAll('#inspector-body .tool-row[data-tool-id]').forEach((row) => {
      row.dataset.hovered = String(Boolean(toolId && row.dataset.toolId === toolId));
    });
  }

  // ===== Navigation & Breadcrumbs =====
  function setNav(nextNav) {
    if (!SECTION_LABELS[nextNav]) return;
    activeNav = nextNav;
    platformState = { ...platformState, activeNav };
    store.savePlatformState(platformState);
    document.body.dataset.mobileNav = 'false';

    document.querySelectorAll('.nav-item[data-nav]').forEach((btn) => {
      btn.setAttribute('aria-current', btn.dataset.nav === activeNav ? 'page' : 'false');
    });
    document.querySelectorAll('.view-panel').forEach((panel) => {
      panel.dataset.active = String(panel.id === `view-${activeNav}`);
    });

    if (activeNav === 'studio3d') {
      const c = ensureCampusMounted();
      renderStudioUI();
      window.requestAnimationFrame(() => {
        c?.resize();
        if (selectedRoomId) c?.focusRoom(selectedRoomId, 6.2);
        else c?.focusOverview(true);
      });
    } else if (activeNav === 'canvas') {
      renderCanvas();
      window.requestAnimationFrame(() => drawGraphEdges());
    } else if (activeNav === 'chat') {
      const wf = getActiveWorkflow();
      if (!activeChatRoomId || !wf.rooms.some((r) => r.id === activeChatRoomId)) {
        activeChatRoomId = wf.rooms[0]?.id || null;
      }
      renderChat();
    } else if (activeNav === 'runs') {
      renderRuns();
    } else if (activeNav === 'library') {
      renderLibrary();
    } else {
      renderOverview();
    }

    renderBreadcrumbs();
  }

  function renderBreadcrumbs() {
    const wf = getActiveWorkflow();
    $('bc-org').textContent = platformState.settings.orgName || 'تیم محصول نوا';
    $('bc-section').textContent = SECTION_LABELS[activeNav] || 'نمای کلی';
    const showSub = activeNav === 'studio3d' || activeNav === 'canvas';
    $('bc-sub-sep').hidden = !showSub;
    $('bc-sub').hidden = !showSub;
    if (showSub) $('bc-sub').textContent = wf.name;
  }

  // ===== Sidebar Chrome =====
  function renderSidebar() {
    const ws =
      store.WORKSPACES.find((w) => w.id === platformState.activeWorkspaceId) || store.WORKSPACES[0];
    $('sidebar-ws-name').textContent = platformState.settings.orgName || ws.name;
    $('sidebar-ws-plan').textContent = ws.plan;

    const uName = platformState.settings.userName || ws.ownerName;
    const uRole = platformState.settings.userRole || ws.ownerRole;
    $('sidebar-user-name').textContent = uName;
    $('sidebar-user-role').textContent = uRole;
    const parts = uName.trim().split(/\s+/);
    $('sidebar-user-avatar').textContent =
      parts.length >= 2 ? parts[0][0] + parts[1][0] : uName.slice(0, 2);

    const pendingCount = platformState.runs.filter((r) => r.status === 'pending_review').length;
    const countEl = $('nav-pending-count');
    countEl.textContent = engine.faNum(pendingCount);
    countEl.hidden = pendingCount === 0;

    // Workspace Switcher Menu
    const wsMenu = $('workspace-menu');
    wsMenu.innerHTML = store.WORKSPACES.map(
      (item) => `
      <button type="button" class="workspace-option" data-ws-id="${esc(item.id)}" data-active="${item.id === platformState.activeWorkspaceId}">
        <span>${esc(item.name)}</span>
        <span class="tabular" style="color:var(--ink-muted);font-size:11.5px;">${engine.faNum(item.membersCount)} عضو</span>
      </button>
    `,
    ).join('');
    wsMenu.querySelectorAll('[data-ws-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = store.WORKSPACES.find((w) => w.id === btn.dataset.wsId);
        if (!chosen) return;
        wsMenu.hidden = true;
        $('btn-workspace-switcher').setAttribute('aria-expanded', 'false');
        commitPlatformState({
          ...platformState,
          activeWorkspaceId: chosen.id,
          settings: {
            ...platformState.settings,
            orgName: chosen.name,
            userName: chosen.ownerName,
            userRole: chosen.ownerRole,
          },
        });
        showToast(`فضای کاری «${chosen.name}» فعال شد`);
      });
    });

    // Sidebar Workflows List
    const wfList = $('sidebar-workflows-list');
    wfList.innerHTML = wfState.workflows
      .map(
        (wf) => `
      <button type="button" class="sidebar-wf-item" data-wf-id="${esc(wf.id)}" data-active="${wf.id === wfState.activeWorkflowId}">
        <span style="overflow:hidden;text-overflow:ellipsis;">${esc(wf.name)}</span>
        <span class="tabular" style="color:var(--ink-muted);font-size:11.5px;">${engine.faNum(wf.rooms.length)} اتاق</span>
      </button>
    `,
      )
      .join('');
    wfList.querySelectorAll('[data-wf-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchWorkflow(btn.dataset.wfId);
        if (activeNav !== 'studio3d' && activeNav !== 'canvas') {
          setNav('studio3d');
        }
      });
    });
  }

  function switchWorkflow(wfId) {
    if (wfState.activeWorkflowId === wfId) return;
    stopWorkflowRun();
    wfState = { ...wfState, activeWorkflowId: wfId };
    engine.saveState(wfState);
    selectedRoomId = null;
    connectSourceId = null;
    showRunDrawer = false;
    activeChatRoomId = getActiveWorkflow().rooms[0]?.id || null;
    if (campus) {
      campus.setSelectedRoom(null);
      campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
      rebuildStudioLabels();
    }
    renderAll();
  }

  // ===== 1. Overview Dashboard =====
  function renderOverview() {
    const wf = getActiveWorkflow();
    const metrics = store.computeDashboardMetrics(wfState, platformState);

    const quickWfSelect = $('quick-wf-select');
    quickWfSelect.innerHTML = wfState.workflows
      .map((item) => `<option value="${esc(item.id)}" ${item.id === wf.id ? 'selected' : ''}>${esc(item.name)}</option>`)
      .join('');
    if (!$('quick-brief-input').value.trim()) {
      $('quick-brief-input').value = wf.brief || '';
    }

    $('overview-kpis').innerHTML = `
      <div class="kpi-cell">
        <span class="kpi-label">ورک‌فلوهای فعال</span>
        <span class="kpi-value tabular">${engine.faNum(metrics.workflowsCount)}</span>
        <span class="kpi-sub">${engine.faNum(wf.rooms.length)} اتاق در ورک‌فلو جاری</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">بات‌های ابزار آماده</span>
        <span class="kpi-value tabular">${engine.faNum(metrics.activeToolsCount)}</span>
        <span class="kpi-sub">متصل به اتاق‌های تخصصی</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">در انتظار تأیید انسانی</span>
        <span class="kpi-value tabular">${engine.faNum(metrics.pendingReviewsCount)}</span>
        <span class="kpi-sub">آماده بازبینی و انتشار</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">اجراهای ثبت‌شده</span>
        <span class="kpi-value tabular">${engine.faNum(metrics.totalRunsCount)}</span>
        <span class="kpi-sub">${engine.faNum(metrics.docsCount)} سند در پایگاه دانش</span>
      </div>
    `;

    // Approvals Queue
    const pendingRuns = platformState.runs.filter((r) => r.status === 'pending_review').slice(0, 3);
    const approvalsEl = $('overview-approvals');
    if (!pendingRuns.length) {
      approvalsEl.innerHTML = `
        <div class="empty-state">
          <div>همهٔ خروجی‌های کارتابل بررسی و تأیید شده‌اند.</div>
          <button type="button" id="btn-empty-run" class="btn-secondary btn-sm">اجرای ورک‌فلو جدید</button>
        </div>
      `;
      $('btn-empty-run')?.addEventListener('click', () => startWorkflowRun());
    } else {
      approvalsEl.innerHTML = pendingRuns
        .map((run) => {
          const lastRoom = run.roomOutputs[run.roomOutputs.length - 1];
          const snippet = lastRoom?.items?.[0]?.text || 'خروجی آماده بررسی است.';
          return `
            <div class="approval-row">
              <div class="approval-top">
                <div>
                  <h3 class="approval-title">${esc(run.brief)}</h3>
                  <div class="meta-inline">
                    <span>${esc(run.workflowName)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${esc(lastRoom?.roomTitle || 'خروجی نهایی')}</span>
                    <span aria-hidden="true">·</span>
                    <span class="tabular">${esc(run.startedAt)}</span>
                  </div>
                </div>
                <span class="status-text" data-status="${esc(run.status)}">${RUN_STATUS_LABELS[run.status]}</span>
              </div>
              <p class="approval-snippet">${esc(snippet)}</p>
              <div class="approval-actions">
                <button type="button" class="btn-primary btn-sm" data-approve-run="${esc(run.id)}">تأیید و نهایی‌سازی</button>
                <button type="button" class="btn-secondary btn-sm" data-inspect-run="${esc(run.id)}">بازبینی کامل</button>
                <button type="button" class="btn-ghost btn-sm" data-revise-run="${esc(run.id)}">نیازمند اصلاح</button>
              </div>
            </div>
          `;
        })
        .join('');

      approvalsEl.querySelectorAll('[data-approve-run]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = store.updateRunStatus(platformState, btn.dataset.approveRun, 'approved', 'تأیید سریع از نمای کلی');
          if (res.ok) {
            commitPlatformState(res.state);
            showToast('خروجی با موفقیت تأیید و نهایی شد');
          }
        });
      });
      approvalsEl.querySelectorAll('[data-revise-run]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = store.updateRunStatus(platformState, btn.dataset.reviseRun, 'needs_revision', 'ارسال به اتاق برای اصلاح مجدد');
          if (res.ok) {
            commitPlatformState(res.state);
            showToast('وضعیت به «نیازمند اصلاح» تغییر کرد');
          }
        });
      });
      approvalsEl.querySelectorAll('[data-inspect-run]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeRunId = btn.dataset.inspectRun;
          setNav('runs');
        });
      });
    }

    // Recent Runs Table
    const tbody = $('overview-runs-tbody');
    tbody.innerHTML = platformState.runs
      .slice(0, 6)
      .map(
        (run) => `
      <tr data-open-run="${esc(run.id)}">
        <td class="td-strong">${esc(run.brief)}</td>
        <td>${esc(run.workflowName)}</td>
        <td><span class="status-text" data-status="${esc(run.status)}">${RUN_STATUS_LABELS[run.status] || run.status}</span></td>
        <td class="tabular">${esc(run.startedAt)}</td>
      </tr>
    `,
      )
      .join('');
    tbody.querySelectorAll('[data-open-run]').forEach((tr) => {
      tr.addEventListener('click', () => {
        activeRunId = tr.dataset.openRun;
        setNav('runs');
      });
    });

    // Active Rooms Roster
    const roomsEl = $('overview-rooms');
    roomsEl.innerHTML = wf.rooms
      .map((room) => {
        const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
        const enabledTools = room.tools.filter((t) => t.enabled).length;
        return `
          <div class="room-roster-row">
            <div class="room-identity">
              <span class="room-color-mark" style="background:${pal.hex}"></span>
              <div style="min-width:0;">
                <div class="room-roster-title">${esc(room.title)}</div>
                <div class="meta-inline">
                  <span>${engine.faNum(enabledTools)} بات فعال</span>
                  <span aria-hidden="true">·</span>
                  <span>${esc(room.role)}</span>
                </div>
              </div>
            </div>
            <div class="room-roster-actions">
              <button type="button" class="btn-secondary btn-sm" data-open-room-3d="${esc(room.id)}">اتاق سه‌بعدی</button>
              <button type="button" class="btn-ghost btn-sm" data-open-room-chat="${esc(room.id)}">گفت‌وگو</button>
            </div>
          </div>
        `;
      })
      .join('');
    roomsEl.querySelectorAll('[data-open-room-3d]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRoomId = btn.dataset.openRoom3d;
        showRunDrawer = false;
        setNav('studio3d');
        renderStudioUI();
      });
    });
    roomsEl.querySelectorAll('[data-open-room-chat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeChatRoomId = btn.dataset.openRoomChat;
        setNav('chat');
      });
    });

    // Recent Knowledge Docs
    const docsEl = $('overview-docs');
    docsEl.innerHTML = platformState.knowledgeDocs
      .slice(0, 4)
      .map(
        (doc) => `
      <div class="room-roster-row">
        <div style="min-width:0;">
          <div class="room-roster-title">${esc(doc.title)}</div>
          <div class="meta-inline">
            <span>${esc(doc.type)}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular">${engine.faNum(doc.rooms.length)} اتاق متصل</span>
          </div>
        </div>
        <button type="button" class="btn-ghost btn-sm" data-open-doc="${esc(doc.id)}">مشاهده</button>
      </div>
    `,
      )
      .join('');
    docsEl.querySelectorAll('[data-open-doc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDocId = btn.dataset.openDoc;
        libraryTab = 'docs';
        setNav('library');
      });
    });
  }

  // ===== 2. 3D Multi-Room Studio =====
  function rebuildStudioLabels() {
    if (!labelsLayer) return;
    labelsLayer.innerHTML = '';
    roomLabelEls.clear();
    botLabelEls.clear();
    const wf = getActiveWorkflow();

    wf.rooms.forEach((room) => {
      const palette = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
      const anchor = document.createElement('div');
      anchor.className = 'room-anchor';
      anchor.dataset.roomId = room.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'room-tag';
      btn.setAttribute('aria-label', `انتخاب ${room.title}`);
      btn.innerHTML = `
        <span class="room-swatch" style="background:${palette.hex}"></span>
        <span class="room-tag-text">
          <span class="room-tag-title">${esc(room.title)}</span>
          <span class="room-tag-meta"></span>
        </span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleRoomClick(room.id);
      });
      anchor.appendChild(btn);
      labelsLayer.appendChild(anchor);
      roomLabelEls.set(room.id, { anchor, btn, meta: btn.querySelector('.room-tag-meta') });

      room.tools.forEach((tool) => {
        const bAnchor = document.createElement('div');
        bAnchor.className = 'bot-anchor';
        bAnchor.hidden = true;
        const bBtn = document.createElement('button');
        bBtn.type = 'button';
        bBtn.className = 'bot-tag';
        bBtn.textContent = tool.name;
        bBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          runSingleToolBot(room.id, tool.id);
        });
        bAnchor.appendChild(bBtn);
        labelsLayer.appendChild(bAnchor);
        botLabelEls.set(`${room.id}:${tool.id}`, { anchor: bAnchor, btn: bBtn });
      });
    });
    refreshStudioLabelStates();
  }

  function refreshStudioLabelStates() {
    const wf = getActiveWorkflow();
    wf.rooms.forEach((room) => {
      const entry = roomLabelEls.get(room.id);
      if (!entry) return;
      const st = runState.roomStatus.get(room.id) || 'idle';
      const activeTools = room.tools.filter((t) => t.enabled).length;
      entry.btn.dataset.connectSource = String(connectMode && connectSourceId === room.id);
      entry.meta.textContent = `${engine.faNum(activeTools)} بات · ${TOOL_STATUS_LABELS[st] || 'آماده'}`;

      room.tools.forEach((tool) => {
        const key = `${room.id}:${tool.id}`;
        const bEntry = botLabelEls.get(key);
        if (!bEntry) return;
        const bst = !tool.enabled ? 'disabled' : runState.botStatus.get(key) || 'idle';
        bEntry.btn.dataset.status = bst;
        bEntry.btn.textContent = bst === 'running' ? `${tool.name} · در حال اجرا` : tool.name;
      });
    });
  }

  function handleProjectedLabels(roomProjections, botProjections) {
    if (activeNav !== 'studio3d') return;
    const visibleRooms = new Set();
    for (const p of roomProjections) {
      if (p.roomId === selectedRoomId) continue;
      const entry = roomLabelEls.get(p.roomId);
      if (!entry) continue;
      visibleRooms.add(p.roomId);
      entry.anchor.hidden = false;
      entry.anchor.style.left = `${p.x.toFixed(1)}px`;
      entry.anchor.style.top = `${p.y.toFixed(1)}px`;
    }
    roomLabelEls.forEach((entry, id) => {
      if (!visibleRooms.has(id)) entry.anchor.hidden = true;
    });

    const visibleBots = new Set();
    for (const p of botProjections) {
      const key = `${p.roomId}:${p.toolId}`;
      const entry = botLabelEls.get(key);
      if (!entry) continue;
      visibleBots.add(key);
      entry.anchor.hidden = false;
      entry.anchor.style.left = `${p.x.toFixed(1)}px`;
      entry.anchor.style.top = `${p.y.toFixed(1)}px`;
    }
    botLabelEls.forEach((entry, key) => {
      if (!visibleBots.has(key)) entry.anchor.hidden = true;
    });
  }

  function handleRoomClick(roomId) {
    if (connectMode) {
      const wf = getActiveWorkflow();
      if (!connectSourceId) {
        connectSourceId = roomId;
        campus?.setConnectSource(roomId);
        renderStudioUI();
        if (activeNav === 'canvas') renderCanvas();
        return;
      }
      if (connectSourceId === roomId) {
        connectSourceId = null;
        campus?.setConnectSource(null);
        renderStudioUI();
        if (activeNav === 'canvas') renderCanvas();
        return;
      }
      const exists = wf.edges.some((e) => e.from === connectSourceId && e.to === roomId);
      const res = exists
        ? engine.removeEdge(wf, connectSourceId, roomId)
        : engine.addEdge(wf, connectSourceId, roomId);
      connectSourceId = null;
      campus?.setConnectSource(null);
      if (res.ok) {
        saveWfState(res.workflow, { keepCamera: true });
        showToast(exists ? 'اتصال بین دو اتاق قطع شد' : 'مسیر ورک‌فلو بین دو اتاق متصل شد');
      } else {
        showToast(res.error);
      }
      return;
    }

    selectedRoomId = roomId;
    showRunDrawer = false;
    campus?.setSelectedRoom(roomId);
    renderStudioUI();
  }

  function toggleConnectMode(force) {
    connectMode = typeof force === 'boolean' ? force : !connectMode;
    connectSourceId = null;
    campus?.setConnectSource(null);
    $('btn-connect-mode').setAttribute('aria-pressed', String(connectMode));
    $('btn-canvas-connect').setAttribute('aria-pressed', String(connectMode));
    if (connectMode) {
      selectedRoomId = null;
      showRunDrawer = false;
      campus?.setSelectedRoom(null);
    }
    renderStudioUI();
    if (activeNav === 'canvas') renderCanvas();
  }

  function renderStudioUI() {
    const wf = getActiveWorkflow();

    // Toolbar controls
    const wfSel = $('studio-wf-select');
    wfSel.innerHTML = wfState.workflows
      .map((item) => `<option value="${esc(item.id)}" ${item.id === wf.id ? 'selected' : ''}>${esc(item.name)}</option>`)
      .join('');
    if (document.activeElement !== $('studio-brief-input')) {
      $('studio-brief-input').value = wf.brief || '';
    }

    // Studio Context Banner
    const banner = $('studio-context-banner');
    if (connectMode) {
      const srcRoom = connectSourceId ? wf.rooms.find((r) => r.id === connectSourceId) : null;
      banner.hidden = false;
      banner.innerHTML = `
        <span>${srcRoom ? `مبدأ: «${esc(srcRoom.title)}» — حالا روی اتاق مقصد کلیک کنید` : 'حالت اتصال: ابتدا اتاق مبدأ و سپس اتاق مقصد را انتخاب کنید'}</span>
        <button type="button" id="btn-banner-exit-connect">اتمام</button>
      `;
      $('btn-banner-exit-connect')?.addEventListener('click', () => toggleConnectMode(false));
    } else if (selectedRoomId) {
      const room = wf.rooms.find((r) => r.id === selectedRoomId);
      banner.hidden = !room;
      if (room) {
        banner.innerHTML = `
          <span>${esc(room.title)} · روی هر بات کلیک کنید تا اجرا شود</span>
          <button type="button" id="btn-banner-overview">بازگشت به کل فضا</button>
        `;
        $('btn-banner-overview')?.addEventListener('click', () => {
          selectedRoomId = null;
          campus?.setSelectedRoom(null);
          renderStudioUI();
        });
      }
    } else {
      banner.hidden = true;
    }

    // Bottom Stage Stepper inside Studio Canvas
    const { waves } = engine.validateWorkflowGraph(wf);
    const bar = $('studio-stage-bar');
    bar.innerHTML = waves
      .map((wave, idx) => {
        const items = wave
          .map((rid) => {
            const room = wf.rooms.find((r) => r.id === rid);
            if (!room) return '';
            const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
            return `<button type="button" class="stage-step-btn" data-step-room="${esc(rid)}" data-active="${selectedRoomId === rid}">
              <span class="room-color-mark" style="background:${pal.hex};width:8px;height:8px;"></span>
              <span>${esc(room.title.replace(/^اتاق\s+/, ''))}</span>
            </button>`;
          })
          .join('');
        return `${idx > 0 ? '<span class="stage-arrow" aria-hidden="true">←</span>' : ''}${items}`;
      })
      .join('');
    bar.querySelectorAll('[data-step-room]').forEach((btn) => {
      btn.addEventListener('click', () => handleRoomClick(btn.dataset.stepRoom));
    });

    // Docked Room Inspector Drawer
    const inspector = $('room-inspector');
    const runDrawer = $('run-panel');
    const activeRoom = selectedRoomId ? wf.rooms.find((r) => r.id === selectedRoomId) : null;

    if (activeRoom && !showRunDrawer) {
      inspector.hidden = false;
      runDrawer.hidden = true;
      $('inspector-title').textContent = activeRoom.title;
      const enabledCount = activeRoom.tools.filter((t) => t.enabled).length;
      $('inspector-meta').textContent = `${activeRoom.role} · ${engine.faNum(enabledCount)} بات فعال`;

      inspector.querySelectorAll('[data-tab]').forEach((tBtn) => {
        tBtn.setAttribute('aria-pressed', String(tBtn.dataset.tab === inspectorTab));
      });

      const body = $('inspector-body');
      const roomPalette = engine.THEME_PALETTES[activeRoom.theme] || engine.THEME_PALETTES.teal;
      if (inspectorTab === 'tools') {
        body.innerHTML =
          activeRoom.tools
            .map((tool) => {
              const key = `${activeRoom.id}:${tool.id}`;
              const st = !tool.enabled ? 'disabled' : runState.botStatus.get(key) || 'idle';
              const out = runState.outputs.get(key);
              return `
                <div class="tool-row" data-tool-id="${esc(tool.id)}">
                  <div class="tool-row-top">
                    <div class="tool-identity">
                      ${renderBotAvatar(tool.accessory, roomPalette.hex, 36)}
                      <div style="min-width:0;">
                        <div class="tool-name">${esc(tool.name)}</div>
                        <div class="tool-desc">${esc(tool.desc)}</div>
                      </div>
                    </div>
                    <button type="button" class="switch" role="switch" aria-checked="${tool.enabled}" data-toggle-tool="${esc(tool.id)}" aria-label="فعال‌سازی ${esc(tool.name)}"></button>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <span class="status-text" data-status="${esc(st)}">${TOOL_STATUS_LABELS[st] || 'آماده'}</span>
                    <div style="display:flex;gap:6px;">
                      <button type="button" class="btn-secondary btn-sm" data-run-tool="${esc(tool.id)}" ${!tool.enabled ? 'disabled' : ''}>اجرای بات</button>
                      <button type="button" class="btn-ghost btn-sm" data-del-tool="${esc(tool.id)}">حذف</button>
                    </div>
                  </div>
                  ${
                    out
                      ? `<div class="tool-output-box"><div class="pre-text">${esc(out.text)}</div>${renderSwatches(out.swatches)}</div>`
                      : ''
                  }
                </div>
              `;
            })
            .join('') +
          `<button type="button" id="btn-room-add-from-lib" class="btn-secondary btn-sm" style="margin-top:6px;">+ افزودن بات ابزار از کتابخانه</button>`;

        body.querySelectorAll('.tool-row[data-tool-id]').forEach((row) => {
          row.addEventListener('mouseenter', () => campus?.setHoveredBot(activeRoom.id, row.dataset.toolId));
          row.addEventListener('mouseleave', () => campus?.setHoveredBot(null, null));
        });
        body.querySelectorAll('[data-toggle-tool]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const res = engine.toggleToolBotEnabled(wf, activeRoom.id, btn.dataset.toggleTool);
            if (res.ok) saveWfState(res.workflow, { keepCamera: true });
          });
        });
        body.querySelectorAll('[data-run-tool]').forEach((btn) => {
          btn.addEventListener('click', () => runSingleToolBot(activeRoom.id, btn.dataset.runTool));
        });
        body.querySelectorAll('[data-del-tool]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const res = engine.removeToolBotFromRoom(wf, activeRoom.id, btn.dataset.delTool);
            if (res.ok) {
              saveWfState(res.workflow, { keepCamera: true });
              showToast('بات ابزار حذف شد');
            } else {
              showToast(res.error);
            }
          });
        });
        $('btn-room-add-from-lib')?.addEventListener('click', () => {
          libraryTab = 'tools';
          setNav('library');
        });
      } else if (inspectorTab === 'connections') {
        const incoming = wf.edges.filter((e) => e.to === activeRoom.id);
        const outgoing = wf.edges.filter((e) => e.from === activeRoom.id);
        const targetOptions = wf.rooms
          .filter((r) => r.id !== activeRoom.id && !outgoing.some((e) => e.to === r.id))
          .map((r) => `<option value="${esc(r.id)}">${esc(r.title)}</option>`)
          .join('');
        body.innerHTML = `
          <div class="field">
            <label>ورودی‌ها (${engine.faNum(incoming.length)})</label>
            ${
              incoming.length
                ? incoming
                    .map((e) => {
                      const src = wf.rooms.find((r) => r.id === e.from);
                      return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
                        <span>از ${esc(src?.title || e.from)}</span>
                        <button type="button" class="btn-ghost btn-sm" data-rm-edge="${esc(e.from)}|${esc(e.to)}">قطع</button>
                      </div>`;
                    })
                    .join('')
                : '<div style="font-size:12.5px;color:var(--ink-muted);">نقطه شروع ورک‌فلو (ورودی مستقیم از موضوع پروژه)</div>'
            }
          </div>
          <div class="field" style="margin-top:8px;">
            <label>خروجی‌ها (${engine.faNum(outgoing.length)})</label>
            ${
              outgoing.length
                ? outgoing
                    .map((e) => {
                      const dst = wf.rooms.find((r) => r.id === e.to);
                      return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
                        <span>به ${esc(dst?.title || e.to)}</span>
                        <button type="button" class="btn-ghost btn-sm" data-rm-edge="${esc(e.from)}|${esc(e.to)}">قطع</button>
                      </div>`;
                    })
                    .join('')
                : '<div style="font-size:12.5px;color:var(--ink-muted);">مرحله پایانی (تحویل خروجی به کارتابل تأیید)</div>'
            }
          </div>
          ${
            targetOptions
              ? `<div style="display:flex;gap:8px;margin-top:10px;">
                  <select id="sel-add-edge" class="select" style="height:32px;padding:0 8px;">${targetOptions}</select>
                  <button type="button" id="btn-do-add-edge" class="btn-primary btn-sm">اتصال</button>
                </div>`
              : ''
          }
          <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
            <button type="button" id="btn-delete-room" class="btn-ghost btn-sm" style="color:var(--danger);">حذف این اتاق از ورک‌فلو</button>
          </div>
        `;
        body.querySelectorAll('[data-rm-edge]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const [from, to] = btn.dataset.rmEdge.split('|');
            const res = engine.removeEdge(wf, from, to);
            if (res.ok) saveWfState(res.workflow, { keepCamera: true });
          });
        });
        $('btn-do-add-edge')?.addEventListener('click', () => {
          const toId = $('sel-add-edge')?.value;
          const res = engine.addEdge(wf, activeRoom.id, toId);
          if (res.ok) {
            saveWfState(res.workflow, { keepCamera: true });
            showToast('اتصال جدید برقرار شد');
          } else {
            showToast(res.error);
          }
        });
        $('btn-delete-room')?.addEventListener('click', () => {
          const res = engine.removeRoomFromWorkflow(wf, activeRoom.id);
          if (res.ok) {
            selectedRoomId = null;
            saveWfState(res.workflow, { keepCamera: false });
            showToast('اتاق کار حذف شد');
          } else {
            showToast(res.error);
          }
        });
      } else {
        const roomOutputs = activeRoom.tools
          .map((t) => ({ tool: t, out: runState.outputs.get(`${activeRoom.id}:${t.id}`) }))
          .filter((x) => x.out);
        body.innerHTML = roomOutputs.length
          ? roomOutputs
              .map(
                ({ tool, out }) => `
            <div class="tool-row">
              <div class="tool-name">${esc(tool.name)}</div>
              <div class="tool-output-box"><div class="pre-text">${esc(out.text)}</div>${renderSwatches(out.swatches)}</div>
            </div>
          `,
              )
              .join('')
          : '<div class="empty-state">هنوز خروجی برای این اتاق ثبت نشده است. روی «اجرای بات» یا «اجرای ورک‌فلو» بزنید.</div>';
      }
    } else if (showRunDrawer) {
      inspector.hidden = true;
      runDrawer.hidden = false;
      renderLiveRunDrawer();
    } else {
      inspector.hidden = true;
      runDrawer.hidden = true;
    }

    refreshStudioLabelStates();
  }

  function renderLiveRunDrawer() {
    const wf = getActiveWorkflow();
    const pct = runState.totalWaves ? Math.round((runState.completedWaves / runState.totalWaves) * 100) : 0;
    $('run-progress-fill').style.width = `${pct}%`;
    $('run-panel-title').textContent = runState.running ? 'اجرای زنده ورک‌فلو' : 'نتیجه اجرای ورک‌فلو';
    $('run-panel-meta').textContent = `${wf.brief} · ${engine.faNum(runState.completedWaves)} از ${engine.faNum(runState.totalWaves)} مرحله`;

    const body = $('run-panel-body');
    body.innerHTML = wf.rooms
      .map((room) => {
        const st = runState.roomStatus.get(room.id) || 'idle';
        const items = room.tools
          .map((t) => ({ tool: t, out: runState.outputs.get(`${room.id}:${t.id}`) }))
          .filter((x) => x.out);
        return `
          <div class="tool-row">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:13.5px;">${esc(room.title)}</strong>
              <span class="status-text" data-status="${esc(st)}">${TOOL_STATUS_LABELS[st] || 'آماده'}</span>
            </div>
            ${items
              .map(
                ({ tool, out }) => `
              <div class="tool-output-box"><div style="font-weight:600;color:var(--ink);">${esc(tool.name)}</div><div class="pre-text">${esc(out.text)}</div></div>
            `,
              )
              .join('')}
          </div>
        `;
      })
      .join('');
  }

  // ===== 3. 2D Workflow Canvas =====
  function renderCanvas() {
    const wf = getActiveWorkflow();
    const { waves } = engine.validateWorkflowGraph(wf);
    $('canvas-title').textContent = wf.name;
    $('canvas-subtitle').innerHTML = `<span>${engine.faNum(wf.rooms.length)} اتاق</span><span aria-hidden="true">·</span><span>${engine.faNum(wf.edges.length)} اتصال</span><span aria-hidden="true">·</span><span>${engine.faNum(waves.length)} موج اجرایی</span>`;

    const board = $('graph-board');
    board.querySelectorAll('.graph-wave').forEach((el) => el.remove());

    waves.forEach((waveIds, wIdx) => {
      const col = document.createElement('div');
      col.className = 'graph-wave';
      col.innerHTML = `<div class="graph-wave-label">مرحله ${engine.faNum(wIdx + 1)}</div>`;

      waveIds.forEach((rid) => {
        const room = wf.rooms.find((r) => r.id === rid);
        if (!room) return;
        const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
        const st = runState.roomStatus.get(room.id) || 'idle';
        const card = document.createElement('div');
        card.className = 'graph-node';
        card.dataset.nodeId = room.id;
        card.dataset.selected = String(selectedRoomId === room.id);
        card.dataset.connectSource = String(connectMode && connectSourceId === room.id);
        card.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              <span class="room-color-mark" style="background:${pal.hex}"></span>
              <strong style="font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(room.title)}</strong>
            </div>
            <span class="status-text" data-status="${esc(st)}">${TOOL_STATUS_LABELS[st] || 'آماده'}</span>
          </div>
          <div style="font-size:12px;color:var(--ink-muted);">${esc(room.role)}</div>
          <div class="graph-node-tools">
            ${room.tools
              .map((t) => `<div style="display:flex;justify-content:space-between;"><span>${esc(t.name)}</span><span style="color:var(--ink-muted);">${t.enabled ? 'فعال' : 'خاموش'}</span></div>`)
              .join('')}
          </div>
        `;
        card.addEventListener('click', () => {
          if (connectMode) {
            handleRoomClick(room.id);
          } else {
            selectedRoomId = room.id;
            setNav('studio3d');
            renderStudioUI();
          }
        });
        col.appendChild(card);
      });
      board.appendChild(col);
    });

    drawGraphEdges();
  }

  function drawGraphEdges() {
    const svg = $('graph-svg');
    const board = $('graph-board');
    if (!svg || !board) return;
    const wf = getActiveWorkflow();
    const bRect = board.getBoundingClientRect();
    svg.innerHTML = '';

    wf.edges.forEach((edge) => {
      const fromEl = board.querySelector(`[data-node-id="${edge.from}"]`);
      const toEl = board.querySelector(`[data-node-id="${edge.to}"]`);
      if (!fromEl || !toEl) return;
      const fr = fromEl.getBoundingClientRect();
      const tr = toEl.getBoundingClientRect();
      // RTL: flow moves right-to-left (from left edge of source to right edge of target)
      const x1 = fr.left - bRect.left;
      const y1 = fr.top - bRect.top + fr.height / 2;
      const x2 = tr.right - bRect.left;
      const y2 = tr.top - bRect.top + tr.height / 2;
      const dx = Math.max(48, Math.abs(x1 - x2) * 0.45);
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${x1} ${y1} C ${x1 - dx} ${y1}, ${x2 + dx} ${y2}, ${x2} ${y2}`);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', '#0f766e');
      path.setAttribute('stroke-width', '2');
      path.setAttribute('stroke-opacity', '0.65');
      svg.appendChild(path);
    });
  }

  // ===== 4. Agent Room Chat =====
  function renderChat() {
    const wf = getActiveWorkflow();
    if (!activeChatRoomId || !wf.rooms.some((r) => r.id === activeChatRoomId)) {
      activeChatRoomId = wf.rooms[0]?.id || null;
    }
    const activeRoom = wf.rooms.find((r) => r.id === activeChatRoomId);

    const listEl = $('chat-rooms-list');
    listEl.innerHTML = wf.rooms
      .map((room) => {
        const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
        const thread = platformState.chats[room.id] || [];
        const lastMsg = thread[thread.length - 1];
        const leadAcc = room.tools[0]?.accessory || 'glasses';
        return `
          <button type="button" class="chat-room-btn" data-chat-room="${esc(room.id)}" data-active="${room.id === activeChatRoomId}">
            <div style="display:flex;align-items:center;gap:9px;">
              ${renderBotAvatar(leadAcc, pal.hex, 32)}
              <div style="min-width:0;flex:1;">
                <strong style="font-size:13px;display:block;">${esc(room.title)}</strong>
                <div style="font-size:11.5px;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  ${esc(lastMsg ? lastMsg.text.slice(0, 44) : room.role)}
                </div>
              </div>
            </div>
          </button>
        `;
      })
      .join('');
    listEl.querySelectorAll('[data-chat-room]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeChatRoomId = btn.dataset.chatRoom;
        renderChat();
      });
    });

    if (!activeRoom) return;
    $('chat-active-title').textContent = activeRoom.title;
    $('chat-active-role').innerHTML = `<span>${esc(activeRoom.role)}</span><span aria-hidden="true">·</span><span>${engine.faNum(activeRoom.tools.filter((t) => t.enabled).length)} بات ابزار فعال</span>`;

    // Tool & Doc selectors
    const toolSel = $('chat-tool-select');
    const prevTool = toolSel.value;
    toolSel.innerHTML =
      `<option value="auto">انتخاب خودکار بات ابزار</option>` +
      activeRoom.tools
        .filter((t) => t.enabled)
        .map((t) => `<option value="${esc(t.id)}">بات: ${esc(t.name)}</option>`)
        .join('');
    if (prevTool && activeRoom.tools.some((t) => t.id === prevTool)) toolSel.value = prevTool;

    const docSel = $('chat-doc-select');
    const prevDoc = docSel.value;
    docSel.innerHTML =
      `<option value="">بدون سند پیوست</option>` +
      platformState.knowledgeDocs
        .map((d) => `<option value="${esc(d.id)}">سند: ${esc(d.title)}</option>`)
        .join('');
    if (prevDoc && platformState.knowledgeDocs.some((d) => d.id === prevDoc)) docSel.value = prevDoc;

    // Messages
    const msgs = platformState.chats[activeRoom.id] || [];
    const msgsEl = $('chat-messages');
    if (!msgs.length) {
      msgsEl.innerHTML = `<div class="empty-state">گفت‌وگو با «${esc(activeRoom.title)}» را آغاز کنید. می‌توانید یک بات ابزار مشخص و یک سند از پایگاه دانش پیوست کنید.</div>`;
    } else {
      msgsEl.innerHTML = msgs
        .map((m) => {
          const doc = m.attachedDocId
            ? platformState.knowledgeDocs.find((d) => d.id === m.attachedDocId)
            : null;
          return `
            <div class="chat-msg" data-role="${esc(m.role)}">
              <div class="meta-inline">
                <strong style="color:var(--ink);">${esc(m.author)}</strong>
                ${m.toolName ? `<span aria-hidden="true">·</span><span>ابزار: ${esc(m.toolName)}</span>` : ''}
                ${doc ? `<span aria-hidden="true">·</span><span>سند پیوست: ${esc(doc.title)}</span>` : ''}
                <span aria-hidden="true">·</span>
                <span class="tabular">${esc(m.time)}</span>
              </div>
              <div class="chat-msg-bubble">${esc(m.text)}${renderSwatches(m.swatches)}</div>
              ${
                m.role === 'assistant'
                  ? `<div class="chat-msg-actions">
                      <button type="button" data-save-msg-doc="${esc(m.id)}">ذخیره در پایگاه دانش</button>
                      <span aria-hidden="true">·</span>
                      <button type="button" data-copy-msg="${esc(m.id)}">کپی پاسخ</button>
                    </div>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

      msgsEl.querySelectorAll('[data-save-msg-doc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const msg = msgs.find((x) => x.id === btn.dataset.saveMsgDoc);
          if (!msg) return;
          const res = store.addKnowledgeDoc(platformState, {
            title: `خروجی ${activeRoom.title}.md`,
            type: 'یادداشت پروژه',
            content: msg.text,
            rooms: [activeRoom.id],
          });
          if (res.ok) {
            commitPlatformState(res.state);
            showToast('پاسخ در پایگاه دانش ذخیره شد');
          }
        });
      });

      msgsEl.querySelectorAll('[data-copy-msg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const msg = msgs.find((x) => x.id === btn.dataset.copyMsg);
          if (msg) copyText(msg.text, 'پاسخ کپی شد');
        });
      });
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }
  }

  // ===== 5. Runs & Approvals View =====
  function renderRuns() {
    const query = runsSearch.trim().toLowerCase();
    const filtered = platformState.runs.filter((run) => {
      if (runsFilter !== 'all' && run.status !== runsFilter) return false;
      if (!query) return true;
      return (
        run.brief.toLowerCase().includes(query) ||
        run.workflowName.toLowerCase().includes(query) ||
        run.triggeredBy.toLowerCase().includes(query)
      );
    });

    if (!activeRunId || !filtered.some((r) => r.id === activeRunId)) {
      activeRunId = filtered[0]?.id || null;
    }

    const listEl = $('runs-list');
    if (!filtered.length) {
      listEl.innerHTML = '<div class="empty-state">هیچ اجرایی با این فیلتر پیدا نشد.</div>';
    } else {
      listEl.innerHTML = filtered
        .map(
          (run) => `
        <button type="button" class="run-list-item" data-select-run="${esc(run.id)}" data-active="${run.id === activeRunId}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <strong style="font-size:13.5px;color:var(--ink);">${esc(run.brief)}</strong>
            <span class="status-text" data-status="${esc(run.status)}">${RUN_STATUS_LABELS[run.status] || run.status}</span>
          </div>
          <div class="meta-inline">
            <span>${esc(run.workflowName)}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular">${esc(run.startedAt)}</span>
            <span aria-hidden="true">·</span>
            <span>${esc(run.triggeredBy)}</span>
          </div>
        </button>
      `,
        )
        .join('');
      listEl.querySelectorAll('[data-select-run]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeRunId = btn.dataset.selectRun;
          renderRuns();
        });
      });
    }

    const detailEl = $('run-detail');
    const activeRun = platformState.runs.find((r) => r.id === activeRunId);
    if (!activeRun) {
      detailEl.innerHTML = '<div class="empty-state">یک اجرا را از فهرست انتخاب کنید تا جزئیات خروجی اتاق‌ها نمایش داده شود.</div>';
      return;
    }

    detailEl.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title" style="font-size:19px;">${esc(activeRun.brief)}</h1>
          <div class="meta-inline" style="margin-top:4px;">
            <span class="status-text" data-status="${esc(activeRun.status)}">${RUN_STATUS_LABELS[activeRun.status]}</span>
            <span aria-hidden="true">·</span>
            <span>${esc(activeRun.workflowName)}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular">${esc(activeRun.startedAt)} (${esc(activeRun.duration)})</span>
            <span aria-hidden="true">·</span>
            <span>توسط ${esc(activeRun.triggeredBy)}</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btn-run-copy-md" class="btn-secondary btn-sm">کپی گزارش</button>
          <button type="button" id="btn-run-download-md" class="btn-secondary btn-sm">دانلود فایل Markdown</button>
        </div>
      </div>

      <div class="review-box">
        <div style="font-size:13.5px;font-weight:700;">وضعیت تأیید و بازبینی انسانی</div>
        <textarea id="run-review-note" class="textarea" style="min-height:68px;" placeholder="یادداشت بازبینی یا دستورالعمل اصلاح برای تیم...">${esc(activeRun.reviewNote || '')}</textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btn-detail-approve" class="btn-primary btn-sm">تأیید و نهایی‌سازی</button>
          <button type="button" id="btn-detail-revise" class="btn-secondary btn-sm">ارسال برای اصلاح</button>
        </div>
      </div>

      ${activeRun.roomOutputs
        .map((ro) => {
          const pal = engine.THEME_PALETTES[ro.theme] || engine.THEME_PALETTES.teal;
          return `
            <div class="deliverable-section">
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="room-color-mark" style="background:${pal.hex}"></span>
                <h2 class="section-title">${esc(ro.roomTitle)}</h2>
              </div>
              ${ro.items
                .map(
                  (item) => `
                <div class="tool-output-box"><div style="font-weight:700;color:var(--ink);">${esc(item.toolName)}</div><div class="pre-text">${esc(item.text)}</div>${renderSwatches(item.swatches)}</div>
              `,
                )
                .join('')}
            </div>
          `;
        })
        .join('')}
    `;

    $('btn-detail-approve')?.addEventListener('click', () => {
      const note = $('run-review-note')?.value || '';
      const res = store.updateRunStatus(platformState, activeRun.id, 'approved', note);
      if (res.ok) {
        commitPlatformState(res.state);
        showToast('خروجی با موفقیت تأیید شد');
      }
    });
    $('btn-detail-revise')?.addEventListener('click', () => {
      const note = $('run-review-note')?.value || '';
      const res = store.updateRunStatus(platformState, activeRun.id, 'needs_revision', note);
      if (res.ok) {
        commitPlatformState(res.state);
        showToast('یادداشت اصلاح ثبت شد');
      }
    });
    $('btn-run-copy-md')?.addEventListener('click', () => {
      copyText(store.formatRunMarkdown(activeRun), 'گزارش کامل کپی شد');
    });
    $('btn-run-download-md')?.addEventListener('click', () => {
      const md = store.formatRunMarkdown(activeRun);
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeRun.id}.md`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('فایل Markdown دانلود شد');
    });
  }

  // ===== 6. Knowledge Base & Tool-Bot Catalog =====
  function renderLibrary() {
    document.querySelectorAll('[data-lib-tab]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.libTab === libraryTab));
    });
    const host = $('library-content');
    const wf = getActiveWorkflow();

    if (libraryTab === 'docs') {
      if (!selectedDocId || !platformState.knowledgeDocs.some((d) => d.id === selectedDocId)) {
        selectedDocId = platformState.knowledgeDocs[0]?.id || null;
      }
      const activeDoc = platformState.knowledgeDocs.find((d) => d.id === selectedDocId);

      host.innerHTML = `
        <div class="overview-grid">
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>عنوان سند</th>
                  <th>نوع</th>
                  <th>اتاق‌های متصل</th>
                  <th>به‌روزرسانی</th>
                </tr>
              </thead>
              <tbody>
                ${platformState.knowledgeDocs
                  .map(
                    (doc) => `
                  <tr data-pick-doc="${esc(doc.id)}" style="${doc.id === selectedDocId ? 'background:var(--accent-soft);' : ''}">
                    <td class="td-strong">${esc(doc.title)}</td>
                    <td>${esc(doc.type)}</td>
                    <td class="tabular">${engine.faNum(doc.rooms.length)} اتاق</td>
                    <td class="tabular">${esc(doc.updatedAt)}</td>
                  </tr>
                `,
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <div class="list-surface" style="padding:18px;display:flex;flex-direction:column;gap:12px;">
            ${
              activeDoc
                ? `
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                <div>
                  <h2 class="section-title">${esc(activeDoc.title)}</h2>
                  <div class="meta-inline" style="margin-top:3px;">
                    <span>${esc(activeDoc.type)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${esc(activeDoc.size)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${esc(activeDoc.author)}</span>
                  </div>
                </div>
                <button type="button" id="btn-del-active-doc" class="btn-ghost btn-sm" style="color:var(--danger);">حذف</button>
              </div>
              <div class="tool-output-box" style="max-height:220px;overflow-y:auto;"><div class="pre-text">${esc(activeDoc.content)}</div></div>
              <div class="field">
                <label>دسترسی اتاق‌های کار به این سند</label>
                <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
                  ${wf.rooms
                    .map((room) => {
                      const has = activeDoc.rooms.includes(room.id);
                      return `<div style="display:flex;align-items:center;justify-content:space-between;">
                        <span style="font-size:13px;">${esc(room.title)}</span>
                        <button type="button" class="switch" role="switch" aria-checked="${has}" data-toggle-doc-room="${esc(room.id)}" aria-label="دسترسی ${esc(room.title)}"></button>
                      </div>`;
                    })
                    .join('')}
                </div>
              </div>
            `
                : '<div class="empty-state">سندی انتخاب نشده است.</div>'
            }
          </div>
        </div>
      `;

      host.querySelectorAll('[data-pick-doc]').forEach((tr) => {
        tr.addEventListener('click', () => {
          selectedDocId = tr.dataset.pickDoc;
          renderLibrary();
        });
      });
      host.querySelectorAll('[data-toggle-doc-room]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!activeDoc) return;
          commitPlatformState(store.toggleDocRoomAccess(platformState, activeDoc.id, btn.dataset.toggleDocRoom));
        });
      });
      $('btn-del-active-doc')?.addEventListener('click', () => {
        if (!activeDoc) return;
        commitPlatformState(store.deleteKnowledgeDoc(platformState, activeDoc.id));
        showToast('سند از پایگاه دانش حذف شد');
      });
    } else {
      const categories = ['همه', ...new Set(store.TOOL_CATALOG.map((t) => t.category))];
      const visibleTools =
        toolCatalogCategory === 'همه'
          ? store.TOOL_CATALOG
          : store.TOOL_CATALOG.filter((t) => t.category === toolCatalogCategory);

      host.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;flex-wrap:wrap;">
          <div class="segmented" role="group" aria-label="دسته‌بندی بات‌های ابزار">
            ${categories
              .map(
                (cat) =>
                  `<button type="button" data-tool-cat="${esc(cat)}" aria-pressed="${cat === toolCatalogCategory}">${esc(cat)}</button>`,
              )
              .join('')}
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <label for="catalog-target-room" style="font-size:12.5px;color:var(--ink-muted);">نصب در اتاق:</label>
            <select id="catalog-target-room" class="select" style="width:auto;height:32px;padding:0 10px;">
              ${wf.rooms.map((r) => `<option value="${esc(r.id)}" ${r.id === selectedRoomId ? 'selected' : ''}>${esc(r.title)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="catalog-grid">
          ${visibleTools
            .map((tool) => {
              const testRes = toolTestOutputs.get(tool.id);
              const catPalette = {
                پژوهش: '#0284c7',
                تحلیل: '#6366f1',
                طراحی: '#ea580c',
                نگارش: '#0f766e',
                برنامه‌ریزی: '#7c3aed',
                'کنترل کیفیت': '#059669',
              };
              const accentHex = catPalette[tool.category] || '#0f766e';
              return `
                <div class="catalog-card">
                  <div class="tool-identity">
                    ${renderBotAvatar(tool.accessory, accentHex, 42)}
                    <div style="min-width:0;">
                      <div class="meta-inline"><span>${esc(tool.category)}</span></div>
                      <div class="tool-name" style="font-size:14.5px;margin-top:1px;">${esc(tool.name)}</div>
                    </div>
                  </div>
                  <div class="tool-desc">${esc(tool.desc)}</div>
                  ${
                    testRes
                      ? `<div class="tool-output-box"><div class="pre-text">${esc(testRes.text)}</div>${renderSwatches(testRes.swatches)}</div>`
                      : ''
                  }
                  <div class="catalog-card-foot">
                    <button type="button" class="btn-primary btn-sm" style="flex:1;" data-install-tool="${esc(tool.id)}">افزودن به اتاق</button>
                    <button type="button" class="btn-secondary btn-sm" data-test-tool="${esc(tool.id)}">تست سریع</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;

      host.querySelectorAll('[data-tool-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          toolCatalogCategory = btn.dataset.toolCat;
          renderLibrary();
        });
      });
      host.querySelectorAll('[data-test-tool]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const t = store.TOOL_CATALOG.find((x) => x.id === btn.dataset.testTool);
          if (!t) return;
          const out = engine.executeTool(t, wf.brief || 'اپلیکیشن هوشمند سفر نوا', '');
          toolTestOutputs.set(t.id, out);
          renderLibrary();
        });
      });
      host.querySelectorAll('[data-install-tool]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const t = store.TOOL_CATALOG.find((x) => x.id === btn.dataset.installTool);
          const roomId = $('catalog-target-room')?.value || wf.rooms[0]?.id;
          if (!t || !roomId) return;
          const res = engine.addToolBotToRoom(wf, roomId, {
            name: t.name,
            desc: t.desc,
            kind: t.kind,
            accessory: t.accessory,
          });
          if (res.ok) {
            saveWfState(res.workflow, { keepCamera: true });
            const rTitle = wf.rooms.find((r) => r.id === roomId)?.title || 'اتاق';
            showToast(`بات «${t.name}» به «${rTitle}» اضافه شد`);
          } else {
            showToast(res.error);
          }
        });
      });
    }
  }

  // ===== Live Workflow & Single-Bot Execution =====
  function sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async function runSingleToolBot(roomId, toolId) {
    const wf = getActiveWorkflow();
    const room = wf.rooms.find((r) => r.id === roomId);
    const tool = room?.tools.find((t) => t.id === toolId);
    if (!room || !tool || !tool.enabled) return;

    const key = `${roomId}:${toolId}`;
    runState.botStatus.set(key, 'running');
    campus?.setBotStatus(roomId, toolId, 'running');
    renderStudioUI();

    await sleep(platformState.settings.simulationSpeed === 'fast' ? 240 : 520);

    const out = engine.executeTool(tool, wf.brief || 'پروژه استودیو نوا', '');
    runState.outputs.set(key, out);
    runState.botStatus.set(key, 'done');
    campus?.setBotStatus(roomId, toolId, 'done');
    renderStudioUI();
    showToast(`خروجی «${tool.name}» آماده شد`);
  }

  function stopWorkflowRun() {
    runState.running = false;
    runState.runToken += 1;
    $('btn-run-workflow').dataset.running = 'false';
    $('btn-run-label').textContent = 'اجرای ورک‌فلو';
  }

  async function startWorkflowRun({ briefOverride } = {}) {
    if (runState.running) {
      stopWorkflowRun();
      showToast('اجرای ورک‌فلو متوقف شد');
      return;
    }

    let wf = getActiveWorkflow();
    if (briefOverride && briefOverride.trim()) {
      wf = { ...wf, brief: briefOverride.trim() };
      saveWfState(wf, { keepCamera: true });
    }

    const { valid, error, waves } = engine.validateWorkflowGraph(wf);
    if (!valid) {
      showToast(error);
      return;
    }

    const token = runState.runToken + 1;
    runState = {
      running: true,
      runToken: token,
      completedWaves: 0,
      totalWaves: waves.length,
      roomStatus: new Map(),
      botStatus: new Map(),
      outputs: new Map(),
    };

    $('btn-run-workflow').dataset.running = 'true';
    $('btn-run-label').textContent = 'توقف اجرا';

    // Switch to 3D Studio so user watches live multi-room execution with corridor packets!
    selectedRoomId = null;
    showRunDrawer = true;
    if (activeNav !== 'studio3d' && activeNav !== 'canvas') {
      setNav('studio3d');
    } else if (activeNav === 'studio3d') {
      campus?.setSelectedRoom(null);
      campus?.focusOverview(false, 4.8);
    }

    wf.rooms.forEach((r) => {
      runState.roomStatus.set(r.id, 'idle');
      campus?.setRoomStatus(r.id, 'idle');
      r.tools.forEach((t) => {
        const st = t.enabled ? 'idle' : 'disabled';
        runState.botStatus.set(`${r.id}:${t.id}`, st);
        campus?.setBotStatus(r.id, t.id, st);
      });
    });
    renderStudioUI();

    const stepMs = platformState.settings.simulationSpeed === 'fast' ? 220 : 520;
    const waveGapMs = platformState.settings.simulationSpeed === 'fast' ? 260 : 620;
    const tStart = Date.now();
    const collectedRoomOutputs = [];

    for (let wIdx = 0; wIdx < waves.length; wIdx++) {
      if (runState.runToken !== token) return;
      const waveIds = waves[wIdx];

      await Promise.all(
        waveIds.map(async (rid) => {
          const room = wf.rooms.find((r) => r.id === rid);
          if (!room) return;
          runState.roomStatus.set(rid, 'running');
          campus?.setRoomStatus(rid, 'running');
          renderStudioUI();
          if (activeNav === 'canvas') renderCanvas();

          const activeTools = room.tools.filter((t) => t.enabled);
          const roomItems = [];
          for (const tool of activeTools) {
            if (runState.runToken !== token) return;
            const key = `${rid}:${tool.id}`;
            runState.botStatus.set(key, 'running');
            campus?.setBotStatus(rid, tool.id, 'running');
            renderStudioUI();
            await sleep(stepMs);
            if (runState.runToken !== token) return;

            const upstreamText = collectedRoomOutputs
              .flatMap((ro) => ro.items.map((it) => it.text))
              .join('\n');
            const out = engine.executeTool(tool, wf.brief || 'پروژه نوا', upstreamText);
            runState.outputs.set(key, out);
            runState.botStatus.set(key, 'done');
            campus?.setBotStatus(rid, tool.id, 'done');
            roomItems.push({ toolId: tool.id, toolName: tool.name, text: out.text, swatches: out.swatches });
            renderStudioUI();
          }

          runState.roomStatus.set(rid, 'done');
          campus?.setRoomStatus(rid, 'done');
          collectedRoomOutputs.push({
            roomId: room.id,
            roomTitle: room.title,
            theme: room.theme,
            status: 'done',
            items: roomItems,
          });
        }),
      );

      if (runState.runToken !== token) return;
      runState.completedWaves = wIdx + 1;
      waveIds.forEach((rid) => {
        wf.edges.filter((e) => e.from === rid).forEach((e) => campus?.launchPacket(e.from, e.to));
      });
      renderStudioUI();
      if (activeNav === 'canvas') renderCanvas();
      await sleep(waveGapMs);
    }

    if (runState.runToken !== token) return;
    runState.running = false;
    $('btn-run-workflow').dataset.running = 'false';
    $('btn-run-label').textContent = 'اجرای ورک‌فلو';

    const elapsedSec = Math.max(1, Math.round((Date.now() - tStart) / 1000));
    const nextPlatform = store.recordCompletedRun(platformState, {
      workflowId: wf.id,
      workflowName: wf.name,
      brief: wf.brief || 'اجرای ورک‌فلو',
      duration: `${engine.faNum(elapsedSec)} ثانیه`,
      wavesCount: waves.length,
      roomOutputs: collectedRoomOutputs,
    });
    activeRunId = nextPlatform.runs[0]?.id || activeRunId;
    commitPlatformState(nextPlatform);
    renderStudioUI();
    showToast(
      platformState.settings.requireApprovalGate
        ? 'اجرا تکمیل شد و برای تأیید به کارتابل ارسال شد'
        : 'ورک‌فلو با موفقیت اجرا و ثبت شد',
    );
  }

  // ===== Dialogs: Add Room, Add Doc, Command Palette, Settings =====
  function openAddRoomDialog() {
    const wf = getActiveWorkflow();
    const dlg = $('add-room-dialog');
    $('add-room-error').textContent = '';

    $('new-room-from').innerHTML =
      `<option value="">بدون اتصال اولیه (اتاق شروع)</option>` +
      wf.rooms.map((r) => `<option value="${esc(r.id)}">از ${esc(r.title)}</option>`).join('');
    if (wf.rooms.length) $('new-room-from').value = wf.rooms[wf.rooms.length - 1].id;

    $('room-templates').innerHTML = engine.ROOM_TEMPLATES.map(
      (tpl) => `
      <button type="button" class="btn-secondary btn-sm" style="height:auto;padding:9px 10px;flex-direction:column;align-items:flex-start;text-align:right;" data-tpl-id="${esc(tpl.templateId)}">
        <span>${esc(tpl.title)}</span>
        <span style="font-size:11px;font-weight:400;color:var(--ink-muted);">${engine.faNum(tpl.tools.length)} بات ابزار</span>
      </button>
    `,
    ).join('');

    $('room-templates').querySelectorAll('[data-tpl-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = engine.ROOM_TEMPLATES.find((t) => t.templateId === btn.dataset.tplId);
        if (!tpl) return;
        const fromId = $('new-room-from').value || null;
        const res = engine.addRoomToWorkflow(wf, {
          title: tpl.title,
          role: tpl.role,
          theme: tpl.theme,
          tools: tpl.tools,
          connectFromId: fromId,
        });
        if (!res.ok) {
          $('add-room-error').textContent = res.error;
          return;
        }
        dlg.close();
        selectedRoomId = res.roomId;
        saveWfState(res.workflow, { keepCamera: false });
        showToast(`اتاق «${tpl.title}» ساخته شد`);
      });
    });

    $('new-room-theme').innerHTML = Object.values(engine.THEME_PALETTES)
      .map((p) => `<option value="${esc(p.id)}">${esc(p.label)}</option>`)
      .join('');

    dlg.showModal();
  }

  function openPaletteDialog() {
    const dlg = $('palette-dialog');
    $('palette-input').value = '';
    renderPaletteItems('');
    dlg.showModal();
    $('palette-input').focus();
  }

  function renderPaletteItems(q) {
    const wf = getActiveWorkflow();
    const query = q.trim().toLowerCase();
    const items = [
      ...Object.entries(SECTION_LABELS).map(([key, label]) => ({
        title: label,
        meta: 'بخش پلتفرم',
        action: () => setNav(key),
      })),
      ...wf.rooms.map((r) => ({
        title: r.title,
        meta: 'اتاق کار سه‌بعدی',
        action: () => {
          selectedRoomId = r.id;
          showRunDrawer = false;
          setNav('studio3d');
          renderStudioUI();
        },
      })),
      ...wfState.workflows.map((w) => ({
        title: w.name,
        meta: 'ورک‌فلو',
        action: () => {
          switchWorkflow(w.id);
          setNav('studio3d');
        },
      })),
      ...platformState.knowledgeDocs.map((d) => ({
        title: d.title,
        meta: 'سند پایگاه دانش',
        action: () => {
          selectedDocId = d.id;
          libraryTab = 'docs';
          setNav('library');
        },
      })),
    ].filter((it) => !query || it.title.toLowerCase().includes(query) || it.meta.includes(query));

    const list = $('palette-list');
    list.innerHTML = items.length
      ? items
          .map(
            (it, idx) => `
        <button type="button" class="palette-item" data-pal-idx="${idx}">
          <span>${esc(it.title)}</span>
          <span style="font-size:11.5px;color:var(--ink-muted);">${esc(it.meta)}</span>
        </button>
      `,
          )
          .join('')
      : '<div class="empty-state">موردی یافت نشد.</div>';
    list.querySelectorAll('[data-pal-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('palette-dialog').close();
        items[Number(btn.dataset.palIdx)]?.action();
      });
    });
  }

  function openSettingsDialog() {
    const s = platformState.settings;
    $('set-org-name').value = s.orgName;
    $('set-user-name').value = s.userName;
    $('set-user-role').value = s.userRole;
    $('set-sim-speed').value = s.simulationSpeed;
    $('set-approval-gate').setAttribute('aria-checked', String(Boolean(s.requireApprovalGate)));
    $('settings-dialog').showModal();
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => showToast(successMsg),
      );
    } else {
      showToast(successMsg);
    }
  }

  function renderAll() {
    renderSidebar();
    renderBreadcrumbs();
    if (activeNav === 'overview') renderOverview();
    if (activeNav === 'studio3d') renderStudioUI();
    if (activeNav === 'canvas') renderCanvas();
    if (activeNav === 'chat') renderChat();
    if (activeNav === 'runs') renderRuns();
    if (activeNav === 'library') renderLibrary();
  }

  // ===== Event Wiring =====
  document.querySelectorAll('.nav-item[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => setNav(btn.dataset.nav));
  });
  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => setNav(btn.dataset.jump));
  });

  $('btn-mobile-nav').addEventListener('click', () => {
    const open = document.body.dataset.mobileNav === 'true';
    document.body.dataset.mobileNav = String(!open);
  });
  $('sidebar-backdrop').addEventListener('click', () => {
    document.body.dataset.mobileNav = 'false';
  });

  $('btn-workspace-switcher').addEventListener('click', () => {
    const menu = $('workspace-menu');
    const nextHidden = !menu.hidden;
    menu.hidden = nextHidden;
    $('btn-workspace-switcher').setAttribute('aria-expanded', String(!nextHidden));
  });

  $('btn-run-workflow').addEventListener('click', () => startWorkflowRun());
  $('btn-overview-studio').addEventListener('click', () => setNav('studio3d'));
  $('btn-overview-add-room').addEventListener('click', () => openAddRoomDialog());

  $('quick-launch-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const chosenWfId = $('quick-wf-select').value;
    if (chosenWfId && chosenWfId !== wfState.activeWorkflowId) switchWorkflow(chosenWfId);
    startWorkflowRun({ briefOverride: $('quick-brief-input').value });
  });

  // Studio controls
  $('studio-wf-select').addEventListener('change', (e) => switchWorkflow(e.target.value));
  $('studio-brief-input').addEventListener('change', (e) => {
    const wf = getActiveWorkflow();
    saveWfState({ ...wf, brief: e.target.value.trim() || wf.brief }, { keepCamera: true });
  });
  $('btn-connect-mode').addEventListener('click', () => toggleConnectMode());
  $('btn-canvas-connect').addEventListener('click', () => toggleConnectMode());
  $('btn-open-add-room').addEventListener('click', () => openAddRoomDialog());
  $('btn-canvas-add-room').addEventListener('click', () => openAddRoomDialog());
  $('btn-canvas-to-3d').addEventListener('click', () => setNav('studio3d'));
  $('btn-fit-camera').addEventListener('click', () => {
    selectedRoomId = null;
    campus?.setSelectedRoom(null);
    campus?.focusOverview(false);
    renderStudioUI();
  });
  $('btn-zoom-in').addEventListener('click', () => campus?.zoomBy(1.22));
  $('btn-zoom-out').addEventListener('click', () => campus?.zoomBy(0.82));

  $('btn-close-inspector').addEventListener('click', () => {
    selectedRoomId = null;
    campus?.setSelectedRoom(null);
    renderStudioUI();
  });
  $('btn-back-overview').addEventListener('click', () => {
    selectedRoomId = null;
    campus?.setSelectedRoom(null);
    campus?.focusOverview(false);
    renderStudioUI();
  });
  $('btn-inspector-chat').addEventListener('click', () => {
    if (selectedRoomId) activeChatRoomId = selectedRoomId;
    setNav('chat');
  });
  $('room-inspector').querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      inspectorTab = btn.dataset.tab;
      renderStudioUI();
    });
  });

  $('btn-close-run').addEventListener('click', () => {
    showRunDrawer = false;
    renderStudioUI();
  });
  $('btn-open-run-archive').addEventListener('click', () => setNav('runs'));
  $('btn-copy-all').addEventListener('click', () => {
    const latest = platformState.runs[0];
    if (latest) copyText(store.formatRunMarkdown(latest), 'خروجی کامل کپی شد');
  });

  // Chat controls
  $('btn-chat-open-3d').addEventListener('click', () => {
    selectedRoomId = activeChatRoomId;
    showRunDrawer = false;
    setNav('studio3d');
    renderStudioUI();
  });
  $('chat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('chat-input').value.trim();
    if (!text || !activeChatRoomId) return;
    const wf = getActiveWorkflow();
    const room = wf.rooms.find((r) => r.id === activeChatRoomId);
    if (!room) return;

    const docId = $('chat-doc-select').value || null;
    const toolChoice = $('chat-tool-select').value;
    $('chat-input').value = '';

    commitPlatformState(
      store.appendChatMessage(platformState, room.id, {
        role: 'user',
        author: platformState.settings.userName || 'مهدی رضایی',
        text,
        attachedDocId: docId,
      }),
    );

    const enabledTools = room.tools.filter((t) => t.enabled);
    const chosenTool =
      enabledTools.find((t) => t.id === toolChoice) ||
      enabledTools[Math.floor(Math.random() * Math.max(1, enabledTools.length))] ||
      room.tools[0];
    const attachedDoc = docId ? platformState.knowledgeDocs.find((d) => d.id === docId) : null;

    await sleep(platformState.settings.simulationSpeed === 'fast' ? 180 : 420);

    const briefForTool = attachedDoc ? `${text} (با استناد به ${attachedDoc.title})` : text;
    const out = engine.executeTool(chosenTool, briefForTool, attachedDoc ? attachedDoc.content : '');
    const replyText = attachedDoc
      ? `بر اساس سند «${attachedDoc.title}»:\n${out.text}`
      : out.text;

    commitPlatformState(
      store.appendChatMessage(platformState, room.id, {
        role: 'assistant',
        author: room.title,
        toolName: chosenTool?.name,
        text: replyText,
        swatches: out.swatches,
      }),
    );
  });

  // Runs filters
  $('runs-search').addEventListener('input', (e) => {
    runsSearch = e.target.value;
    renderRuns();
  });
  document.querySelectorAll('[data-run-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      runsFilter = btn.dataset.runFilter;
      document.querySelectorAll('[data-run-filter]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      renderRuns();
    });
  });

  // Library tabs & Add Doc
  document.querySelectorAll('[data-lib-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      libraryTab = btn.dataset.libTab;
      renderLibrary();
    });
  });
  $('btn-open-add-doc').addEventListener('click', () => {
    $('add-doc-form').reset();
    $('add-doc-dialog').showModal();
  });
  $('btn-close-add-doc').addEventListener('click', () => $('add-doc-dialog').close());
  $('btn-cancel-add-doc').addEventListener('click', () => $('add-doc-dialog').close());
  $('add-doc-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const wf = getActiveWorkflow();
    const res = store.addKnowledgeDoc(platformState, {
      title: $('doc-title-input').value,
      type: $('doc-type-input').value,
      content: $('doc-content-input').value,
      rooms: wf.rooms.slice(0, 2).map((r) => r.id),
    });
    if (res.ok) {
      selectedDocId = res.doc.id;
      libraryTab = 'docs';
      $('add-doc-dialog').close();
      commitPlatformState(res.state);
      showToast('سند جدید به پایگاه دانش اضافه شد');
    } else {
      showToast(res.error);
    }
  });

  // Add Room Dialog handlers
  $('btn-close-add-room').addEventListener('click', () => $('add-room-dialog').close());
  $('btn-cancel-add-room').addEventListener('click', () => $('add-room-dialog').close());
  $('add-room-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const wf = getActiveWorkflow();
    const title = $('new-room-title').value.trim();
    const role = $('new-room-role').value.trim() || 'ایجنت تخصصی ورک‌فلو';
    const theme = $('new-room-theme').value || 'teal';
    const fromId = $('new-room-from').value || null;
    if (!title) {
      $('add-room-error').textContent = 'نام اتاق کار را وارد کنید.';
      return;
    }
    const res = engine.addRoomToWorkflow(wf, { title, role, theme, connectFromId: fromId });
    if (!res.ok) {
      $('add-room-error').textContent = res.error;
      return;
    }
    $('add-room-form').reset();
    $('add-room-dialog').close();
    selectedRoomId = res.roomId;
    saveWfState(res.workflow, { keepCamera: false });
    showToast(`اتاق «${title}» ساخته شد`);
  });

  // Command Palette
  $('btn-open-palette').addEventListener('click', () => openPaletteDialog());
  $('btn-open-palette-side').addEventListener('click', () => openPaletteDialog());
  $('palette-input').addEventListener('input', (e) => renderPaletteItems(e.target.value));
  $('palette-dialog').addEventListener('click', (e) => {
    if (e.target === $('palette-dialog')) $('palette-dialog').close();
  });

  // Settings
  $('btn-open-settings').addEventListener('click', () => openSettingsDialog());
  $('btn-close-settings').addEventListener('click', () => $('settings-dialog').close());
  $('btn-cancel-settings').addEventListener('click', () => $('settings-dialog').close());
  $('set-approval-gate').addEventListener('click', (e) => {
    const cur = e.currentTarget.getAttribute('aria-checked') === 'true';
    e.currentTarget.setAttribute('aria-checked', String(!cur));
  });
  $('settings-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nextSettings = {
      ...platformState.settings,
      orgName: $('set-org-name').value.trim() || platformState.settings.orgName,
      userName: $('set-user-name').value.trim() || platformState.settings.userName,
      userRole: $('set-user-role').value.trim() || platformState.settings.userRole,
      simulationSpeed: $('set-sim-speed').value,
      requireApprovalGate: $('set-approval-gate').getAttribute('aria-checked') === 'true',
    };
    $('settings-dialog').close();
    commitPlatformState({ ...platformState, settings: nextSettings });
    showToast('تنظیمات فضای کاری ذخیره شد');
  });
  $('btn-reset-demo').addEventListener('click', () => {
    const defaults = engine.createDefaultWorkflows();
    wfState = { workflows: defaults, activeWorkflowId: defaults[0].id };
    engine.saveState(wfState);
    platformState = store.createDefaultPlatformState();
    store.savePlatformState(platformState);
    selectedRoomId = null;
    showRunDrawer = false;
    activeRunId = platformState.runs[0]?.id || null;
    if (campus) {
      campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
      rebuildStudioLabels();
    }
    $('settings-dialog').close();
    setNav('overview');
    showToast('داده‌های نمونه به حالت اولیه بازنشانی شد');
  });

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openPaletteDialog();
    } else if (e.key === 'Escape') {
      if (connectMode) {
        toggleConnectMode(false);
      } else if (activeNav === 'studio3d' && selectedRoomId) {
        selectedRoomId = null;
        campus?.setSelectedRoom(null);
        renderStudioUI();
      }
    }
  });
  window.addEventListener('resize', () => {
    if (activeNav === 'canvas') drawGraphEdges();
  });

  // Boot into initial view cleanly
  renderSidebar();
  setNav(activeNav);
})();

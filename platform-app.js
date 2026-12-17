// Platform Controller for Nova Studio (استودیو نوا).
// Fully bilingual (FA RTL / EN LTR), architectural clean-slate workflow builder,
// 3D Multi-Room Studio, and conversational "Tell Me to Build" ("بهم بگو تا بسازم") AI Architect.

(function () {
  const engine = window.NovaWorkflowEngine;
  const store = window.NovaPlatformStore;
  const i18n = window.NovaI18n;
  const architectEngine = window.NovaArchitectEngine;
  const presets = window.NovaStudioPresets;
  if (!engine || !store || !i18n || !architectEngine) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const t = (key, vars) => i18n.t(key, vars);
  const fmtNum = (n) => i18n.formatNum(n);

  const ALL_CAT = '__all__';

  const SECTION_I18N_KEYS = {
    architect: 'navArchitect',
    canvas: 'navCanvas',
    studio3d: 'navStudio3d',
    overview: 'navOverview',
    chat: 'navChat',
    runs: 'navRuns',
    library: 'navLibrary',
  };

  const DOC_TYPE_I18N_KEYS = {
    strategy: 'docTypeStrategy',
    research: 'docTypeResearch',
    brand: 'docTypeBrand',
    metrics: 'docTypeMetrics',
    note: 'docTypeNote',
  };

  function getSectionLabel(navKey) {
    return t(SECTION_I18N_KEYS[navKey] || 'navCanvas');
  }

  function getRunStatusLabel(status) {
    return t(`status_${status}`) || status;
  }

  function getToolStatusLabel(status) {
    return t(`toolStatus_${status}`) || t('toolStatus_idle');
  }

  function getIntentLabel(intent) {
    const map = {
      bot: 'archIntentBot',
      room: 'archIntentRoom',
      workflow: 'archIntentWorkflow',
      workspace: 'archIntentWorkspace',
      clarify: 'archIntentClarify',
    };
    return t(map[intent] || 'archIntentClarify');
  }

  // Crisp inline SVG character portrait matching each sculpted 3D Tool-Bot's visor, eyes, cheeks & accessory.
  function renderBotAvatar(accessory = 'glasses', themeHex = '#0d9488', size = 36) {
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
        const col = typeof s === 'string' ? s : s?.color || '#0d9488';
        const title = typeof s === 'string' ? s : `${s?.label || ''} (${col})`.trim();
        return `<span class="swatch-chip" style="background:${esc(col)}" title="${esc(title)}"></span>`;
      })
      .join('')}</div>`;
  }

  // Initialize language before reading/rendering state
  i18n.loadLang();
  i18n.applyDocumentLanguage(document, i18n.getLang());

  let wfState = engine.loadState();
  let platformState = store.loadPlatformState();

  let activeNav =
    platformState.activeNav && SECTION_I18N_KEYS[platformState.activeNav] ? platformState.activeNav : 'canvas';
  let onboardingArchitectOpen = false;
  let selectedRoomId = null;
  let inspectorTab = 'tools';
  let showRunDrawer = false;
  let connectMode = false;
  let connectSourceId = null;
  let studioAtmosphere = 'nocturne';
  let studioCamPreset = 'overview';
  let studioAutoOrbit = false;
  let studioSoundOn = false;
  let studioZenMode = false;
  let canvasZoom = 1;

  let activeChatRoomId = null;
  let activeRunId = null;
  let runsFilter = 'all';
  let runsSearch = '';
  let libraryTab = 'docs';
  let toolCatalogCategory = ALL_CAT;
  let selectedDocId = null;
  let toolTestOutputs = new Map();

  let botDraftAcc = 'glasses';
  let botDraftKind = 'custom';

  let architectState = {
    messages: [],
    loading: false,
    error: '',
    lastPrompt: '',
    appliedProposals: new Map(),
  };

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
  const emptySlotLabelEls = new Map();

  function isOnboarding() {
    return !platformState.workspaces || platformState.workspaces.length === 0;
  }

  function getActiveWorkspace() {
    return (
      platformState.workspaces.find((w) => w.id === platformState.activeWorkspaceId) ||
      platformState.workspaces[0] ||
      null
    );
  }

  function getWorkspaceWorkflows() {
    const ws = getActiveWorkspace();
    if (!ws) return [];
    return wfState.workflows.filter((w) => w.workspaceId === ws.id);
  }

  function getActiveWorkflow() {
    const wsWorkflows = getWorkspaceWorkflows();
    return wsWorkflows.find((w) => w.id === wfState.activeWorkflowId) || wsWorkflows[0] || null;
  }

  function getWorkspaceRunsList() {
    return store.getWorkspaceRuns(platformState);
  }

  function getWorkspaceDocsList() {
    return store.getWorkspaceDocs(platformState);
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
    }, 2800);
  }

  function syncLanguageControls() {
    const lang = i18n.getLang();
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.langBtn === lang));
    });
    const setLangEl = $('set-lang');
    if (setLangEl) setLangEl.value = lang;
    const runLabelEl = $('btn-run-label');
    if (runLabelEl) {
      runLabelEl.textContent = runState.running ? t('stopRun') : t('runWorkflow');
    }
    syncStudioDockUI();
  }

  function switchLanguage(nextLang, { silent = false } = {}) {
    const prevLang = i18n.getLang();
    const resolved = i18n.setLang(nextLang);
    i18n.applyDocumentLanguage(document, resolved);
    toolCatalogCategory = ALL_CAT;
    syncLanguageControls();
    rebuildStudioLabels();
    renderAll();
    if (activeNav === 'canvas') {
      window.requestAnimationFrame(() => drawGraphEdges());
    }
    if (!silent && prevLang !== resolved) {
      showToast(t('toastLangSwitched'));
    }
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
      onSelectEmptySlot: (slotIdx) => {
        if (!getActiveWorkflow()) {
          openAddWorkflowDialog();
          return;
        }
        openAddRoomDialog(slotIdx);
      },
      onHoverChange: handleStudioHoverChange,
      onProjectLabels: handleProjectedLabels,
    });
    campus.setAtmosphere?.(studioAtmosphere);
    campus.setAutoOrbit?.(studioAutoOrbit);
    campus.setSoundEnabled?.(studioSoundOn);
    campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
    rebuildStudioLabels();
    syncStudioDockUI();
    return campus;
  }

  function syncStudioDockUI() {
    document.querySelectorAll('[data-atmosphere-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.atmosphereBtn === studioAtmosphere));
    });
    document.querySelectorAll('[data-cam-preset]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.camPreset === studioCamPreset));
    });
    const orbitBtn = $('btn-studio-orbit');
    if (orbitBtn) orbitBtn.setAttribute('aria-pressed', String(studioAutoOrbit));
    const soundBtn = $('btn-studio-sound');
    if (soundBtn) {
      soundBtn.setAttribute('aria-pressed', String(studioSoundOn));
      soundBtn.textContent = studioSoundOn ? t('studioSoundOn') : t('studioSoundOff');
    }
    const zenWrap = $('studio-dock-wrap');
    const canvasWrap = $('studio-canvas-wrap');
    const zenBtn = $('btn-studio-zen');
    const zenLbl = $('studio-zen-label');
    if (zenWrap) zenWrap.dataset.zen = String(studioZenMode);
    if (canvasWrap) canvasWrap.dataset.zen = String(studioZenMode);
    if (zenBtn) {
      zenBtn.hidden = !studioZenMode;
      zenBtn.setAttribute('aria-pressed', String(studioZenMode));
    }
    if (zenLbl) zenLbl.textContent = t('studioZenShow');
  }

  function cycleRoomTheme(roomId) {
    const wf = getActiveWorkflow();
    const room = wf?.rooms.find((r) => r.id === roomId);
    if (!wf || !room) return;
    const nextTheme = presets ? presets.getNextThemeKey(room.theme) : 'teal';
    const nextWf = {
      ...wf,
      rooms: wf.rooms.map((r) => (r.id === roomId ? { ...r, theme: nextTheme } : r)),
    };
    saveWfState(nextWf, { keepCamera: true });
    showToast(t('toastThemeChanged', { name: room.title }));
  }

  async function runSingleRoomQuick(roomId) {
    const wf = getActiveWorkflow();
    const room = wf?.rooms.find((r) => r.id === roomId);
    if (!wf || !room) return;
    const activeTools = room.tools.filter((x) => x.enabled);
    if (!activeTools.length) {
      showToast(t('toastAddToolFirst'));
      return;
    }
    runState.roomStatus.set(roomId, 'running');
    campus?.setRoomStatus(roomId, 'running');
    if (activeNav === 'canvas') renderCanvas();
    renderStudioUI();

    const stepMs = platformState.settings.simulationSpeed === 'fast' ? 180 : 360;
    const lang = i18n.getLang();
    for (const tool of activeTools) {
      const key = `${roomId}:${tool.id}`;
      runState.botStatus.set(key, 'running');
      campus?.setBotStatus(roomId, tool.id, 'running');
      await sleep(stepMs);
      const out = engine.executeTool(tool, wf.brief || wf.name || t('brandName'), '', lang);
      runState.outputs.set(key, out);
      runState.botStatus.set(key, 'done');
      campus?.setBotStatus(roomId, tool.id, 'done');
    }
    runState.roomStatus.set(roomId, 'done');
    campus?.setRoomStatus(roomId, 'done');
    if (activeNav === 'canvas') renderCanvas();
    renderStudioUI();
    showToast(t('toastRoomQuickDone', { name: room.title }));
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
    if (isOnboarding()) {
      document.body.dataset.mobileNav = 'false';
      if (nextNav === 'architect') {
        onboardingArchitectOpen = true;
        document.querySelectorAll('.nav-item[data-nav]').forEach((btn) => {
          btn.setAttribute('aria-current', btn.dataset.nav === 'architect' ? 'page' : 'false');
        });
        document.querySelectorAll('.view-panel').forEach((panel) => {
          panel.dataset.active = String(panel.id === 'view-architect');
        });
        renderArchitect();
        renderSidebar();
        renderBreadcrumbs();
        return;
      }
      onboardingArchitectOpen = false;
      document.querySelectorAll('.nav-item[data-nav]').forEach((btn) => {
        btn.setAttribute('aria-current', 'false');
      });
      document.querySelectorAll('.view-panel').forEach((panel) => {
        panel.dataset.active = String(panel.id === 'view-onboarding');
      });
      renderSidebar();
      renderBreadcrumbs();
      return;
    }

    onboardingArchitectOpen = false;
    if (!SECTION_I18N_KEYS[nextNav]) nextNav = 'canvas';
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

    if (activeNav === 'architect') {
      renderArchitect();
    } else if (activeNav === 'studio3d') {
      const c = ensureCampusMounted();
      campus?.setWorkflow(getActiveWorkflow(), { keepCamera: true });
      rebuildStudioLabels();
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
      if (!activeChatRoomId || !wf?.rooms.some((r) => r.id === activeChatRoomId)) {
        activeChatRoomId = wf?.rooms[0]?.id || null;
      }
      renderChat();
    } else if (activeNav === 'runs') {
      renderRuns();
    } else if (activeNav === 'library') {
      renderLibrary();
    } else {
      renderOverview();
    }

    renderSidebar();
    renderBreadcrumbs();
  }

  function renderBreadcrumbs() {
    const ws = getActiveWorkspace();
    const wf = getActiveWorkflow();
    const runBtn = $('btn-run-workflow');
    if (runBtn) runBtn.hidden = !ws;
    if (!ws) {
      $('bc-org').textContent = t('brandName');
      $('bc-section').textContent = onboardingArchitectOpen ? t('navArchitect') : t('newWorkspaceStart');
      $('bc-sub-sep').hidden = true;
      $('bc-sub').hidden = true;
      return;
    }
    $('bc-org').textContent = platformState.settings.orgName || ws.name;
    $('bc-section').textContent = getSectionLabel(activeNav);
    const showSub = (activeNav === 'studio3d' || activeNav === 'canvas') && Boolean(wf);
    $('bc-sub-sep').hidden = !showSub;
    $('bc-sub').hidden = !showSub;
    if (showSub && wf) $('bc-sub').textContent = wf.name;
  }

  // ===== Sidebar Chrome =====
  function renderSidebar() {
    const ws = getActiveWorkspace();
    const wsList = platformState.workspaces || [];
    const runs = getWorkspaceRunsList();

    if (ws) {
      const uName = platformState.settings.userName || ws.ownerName || t('workspaceCreator');
      const uRole = platformState.settings.userRole || ws.ownerRole || t('workflowDesigner');
      $('sidebar-ws-name').textContent = platformState.settings.orgName || ws.name;
      $('sidebar-ws-plan').textContent = ws.plan || t('customWorkspace');
      $('sidebar-user-name').textContent = uName;
      $('sidebar-user-role').textContent = uRole;
      const parts = uName.trim().split(/\s+/);
      $('sidebar-user-avatar').textContent =
        parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : uName.slice(0, 2).toUpperCase();
    } else {
      $('sidebar-ws-name').textContent = t('noWorkspace');
      $('sidebar-ws-plan').textContent = t('readyFromScratch');
      $('sidebar-user-name').textContent = t('newUser');
      $('sidebar-user-role').textContent = t('workflowDesigner');
      $('sidebar-user-avatar').textContent = i18n.getLang() === 'en' ? 'NS' : 'نو';
    }

    const pendingCount = runs.filter((r) => r.status === 'pending_review').length;
    const countEl = $('nav-pending-count');
    countEl.textContent = fmtNum(pendingCount);
    countEl.hidden = pendingCount === 0;

    // Workspace Switcher Menu
    const wsMenu = $('workspace-menu');
    wsMenu.innerHTML =
      wsList
        .map(
          (item) => `
      <button type="button" class="workspace-option" data-ws-id="${esc(item.id)}" data-active="${item.id === platformState.activeWorkspaceId}">
        <span>${esc(item.name)}</span>
        <span class="tabular" style="color:var(--ink-muted);font-size:11.5px;">${esc(t('memberCount', { n: fmtNum(item.membersCount || 1) }))}</span>
      </button>
    `,
        )
        .join('') +
      `<button type="button" id="btn-menu-new-workspace" class="workspace-option" style="color:var(--accent-ink);font-weight:600;border-top:1px solid var(--border);margin-top:4px;padding-top:8px;">
        <span>${esc(t('newWorkspaceBtn'))}</span>
      </button>`;

    wsMenu.querySelectorAll('[data-ws-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = store.switchWorkspace(platformState, btn.dataset.wsId);
        if (!res.ok) return;
        wsMenu.hidden = true;
        $('btn-workspace-switcher').setAttribute('aria-expanded', 'false');
        stopWorkflowRun();
        selectedRoomId = null;
        connectSourceId = null;
        showRunDrawer = false;
        platformState = res.state;
        store.savePlatformState(platformState);
        const wsWfs = getWorkspaceWorkflows();
        wfState = { ...wfState, activeWorkflowId: wsWfs[0]?.id || null };
        engine.saveState(wfState);
        activeRunId = getWorkspaceRunsList()[0]?.id || null;
        selectedDocId = getWorkspaceDocsList()[0]?.id || null;
        activeChatRoomId = getActiveWorkflow()?.rooms[0]?.id || null;
        if (campus) {
          campus.setSelectedRoom(null);
          campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
          rebuildStudioLabels();
        }
        renderAll();
        showToast(t('toastWsSwitched', { name: res.workspace.name }));
      });
    });

    $('btn-menu-new-workspace')?.addEventListener('click', () => {
      wsMenu.hidden = true;
      $('btn-workspace-switcher').setAttribute('aria-expanded', 'false');
      openAddWorkspaceDialog();
    });

    // Sidebar Workflows List (scoped to active workspace)
    const wfList = $('sidebar-workflows-list');
    const wsWorkflows = getWorkspaceWorkflows();
    const activeWf = getActiveWorkflow();
    $('btn-sidebar-new-wf').hidden = !ws;
    if (!ws) {
      wfList.innerHTML = `<div style="padding:6px 10px;font-size:12px;color:var(--ink-muted);">${esc(t('noWorkspaceYetHint'))}</div>`;
    } else if (!wsWorkflows.length) {
      wfList.innerHTML = `<div style="padding:6px 10px;font-size:12px;color:var(--ink-muted);">${esc(t('noWorkflowYetHint'))}</div>`;
    } else {
      wfList.innerHTML = wsWorkflows
        .map(
          (wf) => `
        <button type="button" class="sidebar-wf-item" data-wf-id="${esc(wf.id)}" data-active="${wf.id === activeWf?.id}">
          <span style="overflow:hidden;text-overflow:ellipsis;">${esc(wf.name)}</span>
          <span class="tabular" style="color:var(--ink-muted);font-size:11.5px;">${esc(t('roomCount', { n: fmtNum(wf.rooms.length) }))}</span>
        </button>
      `,
        )
        .join('');
      wfList.querySelectorAll('[data-wf-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          switchWorkflow(btn.dataset.wfId);
          if (activeNav !== 'studio3d' && activeNav !== 'canvas') {
            setNav('canvas');
          }
        });
      });
    }
  }

  function switchWorkflow(wfId) {
    if (wfState.activeWorkflowId === wfId) return;
    stopWorkflowRun();
    wfState = { ...wfState, activeWorkflowId: wfId };
    engine.saveState(wfState);
    selectedRoomId = null;
    connectSourceId = null;
    showRunDrawer = false;
    activeChatRoomId = getActiveWorkflow()?.rooms[0]?.id || null;
    if (campus) {
      campus.setSelectedRoom(null);
      campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
      rebuildStudioLabels();
    }
    renderAll();
  }

  // ===== 0.5. Tell Me to Build ("بهم بگو تا بسازم") AI Architect =====
  function getArchitectStarters() {
    return [t('archStarter1'), t('archStarter2'), t('archStarter3'), t('archStarter4')];
  }

  function getProposalAccentHex(proposal) {
    if (proposal.kind === 'room' && proposal.room?.theme) {
      return (engine.THEME_PALETTES[proposal.room.theme] || engine.THEME_PALETTES.teal).hex;
    }
    if (proposal.kind === 'workflow' && proposal.workflow?.rooms?.[0]?.theme) {
      return (engine.THEME_PALETTES[proposal.workflow.rooms[0].theme] || engine.THEME_PALETTES.teal).hex;
    }
    if (proposal.kind === 'workspace' && proposal.workspace?.rooms?.[0]?.theme) {
      return (engine.THEME_PALETTES[proposal.workspace.rooms[0].theme] || engine.THEME_PALETTES.teal).hex;
    }
    return '#14b8a6';
  }

  function renderProposalCard(proposal, msgId) {
    const propKey = `${msgId}:${proposal.id}`;
    const appliedInfo = architectState.appliedProposals.get(propKey);
    const accentHex = getProposalAccentHex(proposal);
    const wf = getActiveWorkflow();
    const rooms = wf?.rooms || [];

    let previewHtml = '';
    let targetControlHtml = '';
    let applyBtnLabel = t('archApplyRoom');
    let applyDisabled = false;

    if (proposal.kind === 'bot' && proposal.bot) {
      applyBtnLabel = t('archApplyBot');
      previewHtml = `
        <div class="proposal-preview-list">
          <div class="proposal-preview-item">
            ${renderBotAvatar(proposal.bot.accessory, accentHex, 34)}
            <div style="min-width:0;">
              <strong>${esc(proposal.bot.name)}</strong>
              <div style="font-size:12px;color:var(--ink-muted);">${esc(proposal.bot.desc || i18n.getAccessoryLabel(proposal.bot.accessory))}</div>
            </div>
          </div>
        </div>
      `;
      const openRooms = rooms.filter((r) => r.tools.length < 4);
      if (openRooms.length) {
        const defaultRoomId =
          openRooms.find((r) => r.id === proposal.targetRoomId)?.id || openRooms[0].id;
        targetControlHtml = `
          <div class="proposal-target-row">
            <label for="prop-target-${esc(propKey)}">${esc(t('archTargetRoomLabel'))}</label>
            <select id="prop-target-${esc(propKey)}" class="select" data-prop-target="${esc(propKey)}" ${appliedInfo ? 'disabled' : ''}>
              ${rooms
                .map(
                  (r) =>
                    `<option value="${esc(r.id)}" ${r.id === defaultRoomId ? 'selected' : ''} ${r.tools.length >= 4 ? 'disabled' : ''}>${esc(r.title)} (${esc(t('outOfFour', { n: fmtNum(r.tools.length) }))})</option>`,
                )
                .join('')}
            </select>
          </div>
        `;
      } else {
        applyDisabled = true;
        targetControlHtml = `<div style="font-size:12px;color:var(--warn);padding-top:4px;">${esc(t('archNoRoomsForBot'))}</div>`;
      }
    } else if (proposal.kind === 'room' && proposal.room) {
      applyBtnLabel = t('archApplyRoom');
      const bots = proposal.room.tools || [];
      previewHtml = `
        <div class="proposal-preview-list">
          ${
            bots.length
              ? bots
                  .map(
                    (b) => `
                <div class="proposal-preview-item">
                  ${renderBotAvatar(b.accessory, accentHex, 28)}
                  <div style="min-width:0;">
                    <strong>${esc(b.name)}</strong>
                    ${b.desc ? `<span style="color:var(--ink-muted);"> · ${esc(b.desc)}</span>` : ''}
                  </div>
                </div>
              `,
                  )
                  .join('')
              : `<div style="font-size:12px;color:var(--ink-muted);">${esc(proposal.room.role)}</div>`
          }
        </div>
      `;
      if (rooms.length) {
        const defaultFrom =
          rooms.find((r) => r.id === proposal.connectFromRoomId)?.id || '';
        targetControlHtml = `
          <div class="proposal-target-row">
            <label for="prop-from-${esc(propKey)}">${esc(t('archConnectFromLabel'))}</label>
            <select id="prop-from-${esc(propKey)}" class="select" data-prop-from="${esc(propKey)}" ${appliedInfo ? 'disabled' : ''}>
              <option value="">${esc(t('archNoUpstream'))}</option>
              ${rooms
                .map(
                  (r) =>
                    `<option value="${esc(r.id)}" ${r.id === defaultFrom ? 'selected' : ''}>${esc(t('fromRoom', { title: r.title }))}</option>`,
                )
                .join('')}
            </select>
          </div>
        `;
      }
    } else if (proposal.kind === 'workflow' && proposal.workflow) {
      applyBtnLabel = t('archApplyWorkflow');
      const specRooms = proposal.workflow.rooms || [];
      const arrowGlyph = i18n.getDir() === 'rtl' ? '←' : '→';
      previewHtml = `
        <div class="proposal-blueprint" aria-label="${esc(t('archBlueprintLabel'))}">
          ${specRooms
            .map((r, idx) => {
              const pal = engine.THEME_PALETTES[r.theme] || engine.THEME_PALETTES.teal;
              return `${idx > 0 ? `<span class="proposal-bp-arrow" aria-hidden="true">${arrowGlyph}</span>` : ''}
                <div class="proposal-bp-node">
                  <span class="proposal-bp-bar" style="background:${pal.hex}"></span>
                  <span class="proposal-bp-title">${esc(r.title)}</span>
                  <span class="proposal-bp-meta">${esc(t('botCount', { n: fmtNum((r.tools || []).length) }))}</span>
                </div>`;
            })
            .join('')}
        </div>
      `;
    } else if (proposal.kind === 'workspace' && proposal.workspace) {
      applyBtnLabel = t('archApplyWorkspace');
      const specRooms = proposal.workspace.rooms || [];
      const arrowGlyph = i18n.getDir() === 'rtl' ? '←' : '→';
      previewHtml = `
        <div class="meta-inline" style="margin-bottom:4px;"><span>${esc(proposal.workspace.workflowName)}</span></div>
        <div class="proposal-blueprint" aria-label="${esc(t('archBlueprintLabel'))}">
          ${specRooms
            .map((r, idx) => {
              const pal = engine.THEME_PALETTES[r.theme] || engine.THEME_PALETTES.teal;
              return `${idx > 0 ? `<span class="proposal-bp-arrow" aria-hidden="true">${arrowGlyph}</span>` : ''}
                <div class="proposal-bp-node">
                  <span class="proposal-bp-bar" style="background:${pal.hex}"></span>
                  <span class="proposal-bp-title">${esc(r.title)}</span>
                  <span class="proposal-bp-meta">${esc(t('botCount', { n: fmtNum((r.tools || []).length) }))}</span>
                </div>`;
            })
            .join('')}
        </div>
      `;
    }

    const totalRoomsCount =
      proposal.kind === 'workflow'
        ? (proposal.workflow?.rooms || []).length
        : proposal.kind === 'workspace'
          ? (proposal.workspace?.rooms || []).length
          : 0;
    const totalBotsCount =
      proposal.kind === 'workflow'
        ? (proposal.workflow?.rooms || []).reduce((s, r) => s + (r.tools || []).length, 0)
        : proposal.kind === 'workspace'
          ? (proposal.workspace?.rooms || []).reduce((s, r) => s + (r.tools || []).length, 0)
          : proposal.kind === 'room'
            ? (proposal.room?.tools || []).length
            : 1;

    const metaRight =
      proposal.kind === 'workflow' || proposal.kind === 'workspace'
        ? t('archRoomsPreview', { n: fmtNum(totalRoomsCount), b: fmtNum(totalBotsCount) })
        : proposal.kind === 'room'
          ? t('botCount', { n: fmtNum(totalBotsCount) })
          : i18n.getAccessoryLabel(proposal.bot?.accessory || 'glasses');

    return `
      <article class="proposal-card" data-applied="${Boolean(appliedInfo)}" data-proposal-key="${esc(propKey)}">
        <div class="proposal-accent" style="background:${accentHex}"></div>
        <div class="proposal-body">
          <div class="proposal-meta-row">
            <span class="proposal-kind">${esc(getIntentLabel(proposal.kind))}</span>
            <span class="tabular">${esc(metaRight)}</span>
          </div>
          <h3 class="proposal-title">${esc(proposal.title)}</h3>
          ${proposal.rationale ? `<p class="proposal-rationale">${esc(proposal.rationale)}</p>` : ''}
          ${previewHtml}
          ${targetControlHtml}
        </div>
        <div class="proposal-foot">
          ${
            appliedInfo
              ? `
                <span class="status-text" data-status="approved">${esc(t('archApplied'))}</span>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn-secondary btn-sm" data-arch-jump-canvas="${esc(appliedInfo.roomId || '')}">${esc(t('archOpenCanvas'))}</button>
                  <button type="button" class="btn-ghost btn-sm" data-arch-jump-3d="${esc(appliedInfo.roomId || '')}">${esc(t('archOpen3d'))}</button>
                </div>
              `
              : `
                <button type="button" class="btn-primary btn-sm" style="flex:1;" data-apply-proposal="${esc(propKey)}" ${applyDisabled ? 'disabled' : ''}>${esc(applyBtnLabel)}</button>
              `
          }
        </div>
      </article>
    `;
  }

  function renderArchitect() {
    const ws = getActiveWorkspace();
    const wf = getActiveWorkflow();
    const starters = getArchitectStarters();

    // Context pill in composer
    const pill = $('architect-context-pill');
    if (pill) {
      pill.innerHTML = ws
        ? `<span>${esc(platformState.settings.orgName || ws.name)}</span>${wf ? `<span aria-hidden="true">·</span><span>${esc(wf.name)}</span><span aria-hidden="true">·</span><span>${esc(t('roomCount', { n: fmtNum(wf.rooms.length) }))}</span>` : ''}`
        : `<span>${esc(t('noWorkspace'))}</span>`;
    }

    // Side Workspace Summary
    const summaryEl = $('architect-ws-summary');
    if (summaryEl) {
      if (!ws) {
        summaryEl.innerHTML = `<div style="color:var(--ink-muted);line-height:1.55;">${esc(t('archNoWsHint'))}</div>`;
      } else {
        const rooms = wf?.rooms || [];
        summaryEl.innerHTML = `
          <div>
            <strong style="color:var(--ink);font-size:13.5px;">${esc(platformState.settings.orgName || ws.name)}</strong>
            <div style="color:var(--ink-muted);font-size:12px;margin-top:2px;">${esc(wf ? wf.name : t('noWorkflowYetHint'))}</div>
          </div>
          ${
            rooms.length
              ? rooms
                  .map((r) => {
                    const pal = engine.THEME_PALETTES[r.theme] || engine.THEME_PALETTES.teal;
                    return `
                      <div class="architect-ws-room-line">
                        <span style="display:flex;align-items:center;gap:7px;min-width:0;">
                          <span class="room-color-mark" style="background:${pal.hex};width:8px;height:8px;"></span>
                          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(r.title)}</span>
                        </span>
                        <span class="tabular" style="color:var(--ink-muted);font-size:11.5px;flex-shrink:0;">${esc(t('botCount', { n: fmtNum(r.tools.length) }))}</span>
                      </div>
                    `;
                  })
                  .join('')
              : `<div style="color:var(--ink-muted);font-size:12px;padding-top:4px;border-top:1px solid var(--border);">${esc(t('ovNoRoomsYet'))}</div>`
          }
        `;
      }
    }

    // Side Starters
    const startersEl = $('architect-starters');
    if (startersEl) {
      startersEl.innerHTML = starters
        .map(
          (prompt) =>
            `<button type="button" class="starter-btn" data-arch-starter="${esc(prompt)}">${esc(prompt)}</button>`,
        )
        .join('');
      startersEl.querySelectorAll('[data-arch-starter]').forEach((btn) => {
        btn.addEventListener('click', () => sendArchitectPrompt(btn.dataset.archStarter));
      });
    }

    // Error Bar
    const errBar = $('architect-error');
    const errText = $('architect-error-text');
    if (errBar && errText) {
      errBar.hidden = !architectState.error;
      errText.textContent = architectState.error || '';
    }

    // Disable send while loading
    const sendBtn = $('btn-architect-send');
    if (sendBtn) sendBtn.disabled = architectState.loading;

    // Conversation Stream
    const stream = $('architect-messages');
    if (!stream) return;

    if (!architectState.messages.length && !architectState.loading) {
      stream.innerHTML = `
        <div class="architect-empty">
          <h2>${esc(t('archEmptyTitle'))}</h2>
          <p>${esc(t('archEmptyDesc'))}</p>
          <div class="architect-empty-starters">
            ${starters
              .map(
                (prompt) =>
                  `<button type="button" class="starter-btn" data-arch-empty-starter="${esc(prompt)}">${esc(prompt)}</button>`,
              )
              .join('')}
          </div>
        </div>
      `;
      stream.querySelectorAll('[data-arch-empty-starter]').forEach((btn) => {
        btn.addEventListener('click', () => sendArchitectPrompt(btn.dataset.archEmptyStarter));
      });
      return;
    }

    const turnsHtml = architectState.messages
      .map((msg) => {
        if (msg.role === 'user') {
          return `
            <div class="arch-turn" data-role="user">
              <div class="meta-inline">
                <strong style="color:var(--ink);">${esc(platformState.settings.userName || t('newUser'))}</strong>
                <span aria-hidden="true">·</span>
                <span class="tabular">${esc(msg.time)}</span>
              </div>
              <div class="arch-bubble">${esc(msg.text)}</div>
            </div>
          `;
        }

        const analysis = msg.analysis || {};
        const proposals = Array.isArray(msg.proposals) ? msg.proposals : [];
        const followUps = Array.isArray(analysis.suggestedFollowUps) ? analysis.suggestedFollowUps : [];

        return `
          <div class="arch-turn" data-role="assistant">
            <div class="arch-analysis-line">
              <strong style="color:var(--ink);">${esc(t('navArchitect'))}</strong>
              <span aria-hidden="true">·</span>
              <span class="arch-intent-label">${esc(getIntentLabel(analysis.detectedIntent))}</span>
              ${analysis.summary ? `<span aria-hidden="true">·</span><span>${esc(analysis.summary)}</span>` : ''}
            </div>
            <div class="arch-bubble">${esc(msg.text)}</div>
            ${
              proposals.length
                ? `<div class="proposals-stack">${proposals.map((p) => renderProposalCard(p, msg.id)).join('')}</div>`
                : ''
            }
            ${
              followUps.length
                ? `
                  <div class="arch-followups">
                    <span style="font-size:11.5px;color:var(--ink-muted);">${esc(t('archFollowUpLabel'))}</span>
                    ${followUps
                      .map(
                        (q) =>
                          `<button type="button" class="arch-followup-btn" data-arch-followup="${esc(q)}">${esc(q)}</button>`,
                      )
                      .join('')}
                  </div>
                `
                : ''
            }
          </div>
        `;
      })
      .join('');

    const thinkingHtml = architectState.loading
      ? `
        <div class="arch-thinking" role="status">
          <span class="arch-spinner" aria-hidden="true"></span>
          <span>${esc(t('archThinking'))}</span>
        </div>
      `
      : '';

    stream.innerHTML = turnsHtml + thinkingHtml;

    // Bind proposal apply buttons
    stream.querySelectorAll('[data-apply-proposal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const propKey = btn.dataset.applyProposal;
        const [msgId, ...rest] = propKey.split(':');
        const propId = rest.join(':');
        const msg = architectState.messages.find((m) => m.id === msgId);
        const proposal = msg?.proposals?.find((p) => p.id === propId);
        if (!proposal) return;

        const targetSel = stream.querySelector(`[data-prop-target="${CSS.escape(propKey)}"]`);
        const fromSel = stream.querySelector(`[data-prop-from="${CSS.escape(propKey)}"]`);

        const res = architectEngine.applyProposal({
          proposal,
          wfState,
          platformState,
          targetRoomIdOverride: targetSel ? targetSel.value : '',
          connectFromRoomIdOverride: fromSel ? fromSel.value : '',
          lang: i18n.getLang(),
          engine,
          store,
        });

        if (!res.ok) {
          showToast(res.error);
          return;
        }

        wfState = res.wfState;
        platformState = res.platformState;
        engine.saveState(wfState);
        store.savePlatformState(platformState);

        if (res.createdRoomId) selectedRoomId = res.createdRoomId;
        activeChatRoomId = getActiveWorkflow()?.rooms[0]?.id || null;
        if (campus) {
          campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
          rebuildStudioLabels();
        }

        architectState.appliedProposals.set(propKey, {
          roomId: res.createdRoomId || null,
          workflowId: res.createdWorkflowId || null,
          workspaceId: res.createdWorkspaceId || null,
        });

        if (proposal.kind === 'bot') {
          showToast(t('archBotAppliedToast', { name: res.appliedName, room: res.targetRoomTitle || '' }));
        } else if (proposal.kind === 'room') {
          showToast(t('archRoomAppliedToast', { name: res.appliedName }));
        } else if (proposal.kind === 'workflow') {
          showToast(t('archWfAppliedToast', { name: res.appliedName }));
        } else {
          showToast(t('archWsAppliedToast', { name: res.appliedName }));
        }

        renderSidebar();
        renderBreadcrumbs();
        renderArchitect();
      });
    });

    // Bind jump buttons on applied cards
    stream.querySelectorAll('[data-arch-jump-canvas]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.archJumpCanvas) selectedRoomId = btn.dataset.archJumpCanvas;
        setNav('canvas');
      });
    });
    stream.querySelectorAll('[data-arch-jump-3d]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.archJump3d) selectedRoomId = btn.dataset.archJump3d;
        showRunDrawer = false;
        setNav('studio3d');
      });
    });

    // Bind follow-up suggestion buttons
    stream.querySelectorAll('[data-arch-followup]').forEach((btn) => {
      btn.addEventListener('click', () => sendArchitectPrompt(btn.dataset.archFollowup));
    });

    stream.scrollTop = stream.scrollHeight;
  }

  async function sendArchitectPrompt(rawText, { isRetry = false } = {}) {
    const text = String(rawText ?? '').trim();
    if (!text || architectState.loading) return;

    architectState.error = '';
    architectState.lastPrompt = text;
    if (!isRetry) {
      architectState.messages.push({
        id: `u-${Date.now().toString(36)}`,
        role: 'user',
        text,
        time: t('now'),
      });
    }
    architectState.loading = true;
    const input = $('architect-input');
    if (input && !isRetry) input.value = '';
    renderArchitect();

    try {
      const payloadMessages = architectState.messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const context = architectEngine.buildWorkspaceContext(wfState, platformState);

      const res = await fetch('/api/architect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          lang: i18n.getLang(),
          context,
        }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.ok) {
        if (body.code === 'MISSING_API_KEY') {
          architectState.error = t('archErrMissingKey');
        } else {
          architectState.error = body.error || t('archErrNetwork');
        }
        architectState.loading = false;
        renderArchitect();
        return;
      }

      const normalized = architectEngine.normalizeArchitectResponse(body.data || body);
      architectState.messages.push({
        id: `a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        role: 'assistant',
        text: normalized.reply,
        analysis: normalized.analysis,
        proposals: normalized.proposals,
        time: t('now'),
      });
    } catch {
      architectState.error = t('archErrNetwork');
    } finally {
      architectState.loading = false;
      renderArchitect();
    }
  }

  // ===== 1. Overview Dashboard =====
  function renderOverview() {
    const ws = getActiveWorkspace();
    const wsWorkflows = getWorkspaceWorkflows();
    const wf = getActiveWorkflow();
    const runs = getWorkspaceRunsList();
    const docs = getWorkspaceDocsList();
    const metrics = store.computeDashboardMetrics(wfState, platformState);

    const quickWfSelect = $('quick-wf-select');
    quickWfSelect.innerHTML = wsWorkflows.length
      ? wsWorkflows
          .map((item) => `<option value="${esc(item.id)}" ${item.id === wf?.id ? 'selected' : ''}>${esc(item.name)}</option>`)
          .join('')
      : `<option value="">${esc(t('ovNoWorkflowOpt'))}</option>`;

    if (!$('quick-brief-input').value.trim() && wf?.brief) {
      $('quick-brief-input').value = wf.brief;
    }

    $('overview-subtitle').textContent = ws
      ? t('ovSubWithWs', { ws: platformState.settings.orgName || ws.name })
      : t('ovSubDefault');

    const ratioMetrics = presets
      ? presets.computeWorkspaceMetrics({ workflows: wsWorkflows, activeWorkflow: wf, runs, docs })
      : { capacityRatioPct: 0, enabledRatioPct: 0, approvalRatioPct: 0 };

    $('overview-kpis').innerHTML = `
      <div class="kpi-cell">
        <span class="kpi-label">${esc(t('ovKpiWf'))}</span>
        <span class="kpi-value tabular">${fmtNum(metrics.workflowsCount)}</span>
        <span class="kpi-sub">${wf ? esc(t('ovKpiCapacity', { pct: fmtNum(ratioMetrics.capacityRatioPct) })) : esc(t('ovKpiWfReady'))}</span>
        <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${ratioMetrics.capacityRatioPct}%;background:#38bdf8;"></div></div>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">${esc(t('ovKpiTools'))}</span>
        <span class="kpi-value tabular">${fmtNum(metrics.activeToolsCount)}</span>
        <span class="kpi-sub">${esc(t('ovKpiEnabledRatio', { pct: fmtNum(ratioMetrics.enabledRatioPct) }))}</span>
        <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${ratioMetrics.enabledRatioPct}%;background:#14b8a6;"></div></div>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">${esc(t('ovKpiPending'))}</span>
        <span class="kpi-value tabular">${fmtNum(metrics.pendingReviewsCount)}</span>
        <span class="kpi-sub">${esc(t('ovKpiPendingSub'))}</span>
        <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${runs.length ? Math.round((metrics.pendingReviewsCount / runs.length) * 100) : 0}%;background:#f59e0b;"></div></div>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">${esc(t('ovKpiRuns'))}</span>
        <span class="kpi-value tabular">${fmtNum(metrics.totalRunsCount)}</span>
        <span class="kpi-sub">${esc(t('ovKpiApprovalRate', { pct: fmtNum(ratioMetrics.approvalRatioPct) }))} · ${esc(t('ovKpiRunsSub', { n: fmtNum(metrics.docsCount) }))}</span>
        <div class="kpi-bar-track"><div class="kpi-bar-fill" style="width:${ratioMetrics.approvalRatioPct}%;background:#10b981;"></div></div>
      </div>
    `;

    // Interactive Live Visual Workflow Blueprint Strip
    const pipeEl = $('overview-pipeline-strip');
    if (pipeEl) {
      if (!wf || !wf.rooms.length) {
        pipeEl.hidden = true;
        pipeEl.innerHTML = '';
      } else {
        const { waves } = engine.validateWorkflowGraph(wf);
        const arrowGlyph = i18n.getDir() === 'rtl' ? '←' : '→';
        pipeEl.hidden = false;
        pipeEl.innerHTML = `
          <div class="section-head">
            <div>
              <h2 class="section-title">${esc(t('ovBlueprintTitle'))} · ${esc(wf.name)}</h2>
              <div class="meta-inline" style="margin-top:2px;"><span>${esc(t('ovBlueprintSub'))}</span></div>
            </div>
            <button type="button" id="btn-ov-pipe-canvas" class="btn-ghost btn-sm">${esc(t('navCanvas'))}</button>
          </div>
          <div class="pipeline-strip">
            ${waves
              .map((waveIds, wIdx) => {
                const cards = waveIds
                  .map((rid) => {
                    const room = wf.rooms.find((r) => r.id === rid);
                    if (!room) return '';
                    const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
                    const activeTools = room.tools.filter((x) => x.enabled);
                    const avatars = activeTools
                      .slice(0, 3)
                      .map((tool) => renderBotAvatar(tool.accessory, pal.hex, 26))
                      .join('');
                    const st = runState.roomStatus.get(room.id) || 'idle';
                    return `
                      <button type="button" class="pipeline-card" data-pipe-room="${esc(room.id)}">
                        <span class="pipeline-card-accent" style="background:${pal.hex}"></span>
                        <div class="pipeline-card-body">
                          <div class="pipeline-card-title">${esc(room.title)}</div>
                          <div class="pipeline-card-avatars">
                            ${avatars || `<span style="font-size:11px;color:var(--ink-muted);">${esc(t('noToolsYet'))}</span>`}
                          </div>
                          <div class="meta-inline" style="justify-content:space-between;">
                            <span>${esc(t('botCount', { n: fmtNum(activeTools.length) }))}</span>
                            <span class="status-text" data-status="${esc(st)}" style="font-size:11px;">${esc(getToolStatusLabel(st))}</span>
                          </div>
                        </div>
                      </button>
                    `;
                  })
                  .join('');
                return `${wIdx > 0 ? `<div class="pipeline-connector" aria-hidden="true">${arrowGlyph}</div>` : ''}
                  <div class="pipeline-wave">
                    <div class="pipeline-wave-title">${esc(t('stageLabel', { n: fmtNum(wIdx + 1) }))}</div>
                    ${cards}
                  </div>`;
              })
              .join('')}
          </div>
        `;
        $('btn-ov-pipe-canvas')?.addEventListener('click', () => setNav('canvas'));
        pipeEl.querySelectorAll('[data-pipe-room]').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedRoomId = btn.dataset.pipeRoom;
            showRunDrawer = false;
            setNav('studio3d');
            renderStudioUI();
          });
        });
      }
    }

    // Approvals Queue
    const pendingRuns = runs.filter((r) => r.status === 'pending_review').slice(0, 3);
    const approvalsEl = $('overview-approvals');
    if (!pendingRuns.length) {
      approvalsEl.innerHTML = `
        <div class="empty-state">
          <div>${esc(runs.length ? t('ovAllApproved') : t('ovNoRunsYet'))}</div>
          <button type="button" id="btn-empty-run" class="btn-secondary btn-sm">${esc(wf && wf.rooms.length ? t('runWorkflow') : t('ovOpenCanvasBtn'))}</button>
        </div>
      `;
      $('btn-empty-run')?.addEventListener('click', () => {
        if (wf && wf.rooms.length) startWorkflowRun();
        else setNav('canvas');
      });
    } else {
      approvalsEl.innerHTML = pendingRuns
        .map((run) => {
          const lastRoom = run.roomOutputs[run.roomOutputs.length - 1];
          const snippet = lastRoom?.items?.[0]?.text || '';
          return `
            <div class="approval-row">
              <div class="approval-top">
                <div>
                  <h3 class="approval-title">${esc(run.brief)}</h3>
                  <div class="meta-inline">
                    <span>${esc(run.workflowName)}</span>
                    <span aria-hidden="true">·</span>
                    <span>${esc(lastRoom?.roomTitle || '')}</span>
                    <span aria-hidden="true">·</span>
                    <span class="tabular">${esc(run.startedAt)}</span>
                  </div>
                </div>
                <span class="status-text" data-status="${esc(run.status)}">${esc(getRunStatusLabel(run.status))}</span>
              </div>
              <p class="approval-snippet">${esc(snippet)}</p>
              <div class="approval-actions">
                <button type="button" class="btn-primary btn-sm" data-approve-run="${esc(run.id)}">${esc(t('ovApproveBtn'))}</button>
                <button type="button" class="btn-secondary btn-sm" data-inspect-run="${esc(run.id)}">${esc(t('ovInspectBtn'))}</button>
                <button type="button" class="btn-ghost btn-sm" data-revise-run="${esc(run.id)}">${esc(t('ovReviseBtn'))}</button>
              </div>
            </div>
          `;
        })
        .join('');

      approvalsEl.querySelectorAll('[data-approve-run]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = store.updateRunStatus(platformState, btn.dataset.approveRun, 'approved', t('ovApproveBtn'));
          if (res.ok) {
            commitPlatformState(res.state);
            showToast(t('toastApproved'));
          }
        });
      });
      approvalsEl.querySelectorAll('[data-revise-run]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = store.updateRunStatus(platformState, btn.dataset.reviseRun, 'needs_revision', t('ovReviseBtn'));
          if (res.ok) {
            commitPlatformState(res.state);
            showToast(t('toastRevision'));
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
    if (!runs.length) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--ink-muted);padding:18px;">${esc(t('ovNoRunsYet'))}</td></tr>`;
    } else {
      tbody.innerHTML = runs
        .slice(0, 6)
        .map(
          (run) => `
        <tr data-open-run="${esc(run.id)}">
          <td class="td-strong">${esc(run.brief)}</td>
          <td>${esc(run.workflowName)}</td>
          <td><span class="status-text" data-status="${esc(run.status)}">${esc(getRunStatusLabel(run.status))}</span></td>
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
    }

    // Active Rooms Roster
    const roomsEl = $('overview-rooms');
    if (!wf || !wf.rooms.length) {
      roomsEl.innerHTML = `
        <div class="empty-state">
          <div>${esc(t('ovNoRoomsYet'))}</div>
          <button type="button" id="btn-ov-build-room" class="btn-secondary btn-sm">${esc(t('ovCreateFirstRoom'))}</button>
        </div>
      `;
      $('btn-ov-build-room')?.addEventListener('click', () => {
        if (!wf) openAddWorkflowDialog();
        else openAddRoomDialog();
      });
    } else {
      roomsEl.innerHTML = wf.rooms
        .map((room) => {
          const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
          const enabledTools = room.tools.filter((x) => x.enabled).length;
          return `
            <div class="room-roster-row">
              <div class="room-identity">
                <span class="room-color-mark" style="background:${pal.hex}"></span>
                <div style="min-width:0;">
                  <div class="room-roster-title">${esc(room.title)}</div>
                  <div class="meta-inline">
                    <span>${esc(t('activeToolsCount', { n: fmtNum(enabledTools) }))}</span>
                    <span aria-hidden="true">·</span>
                    <span>${esc(room.role)}</span>
                  </div>
                </div>
              </div>
              <div class="room-roster-actions">
                <button type="button" class="btn-secondary btn-sm" data-open-room-3d="${esc(room.id)}">${esc(t('ovRoom3dBtn'))}</button>
                <button type="button" class="btn-ghost btn-sm" data-open-room-chat="${esc(room.id)}">${esc(t('ovChatBtn'))}</button>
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
    }

    // Recent Knowledge Docs
    const docsEl = $('overview-docs');
    if (!docs.length) {
      docsEl.innerHTML = `
        <div class="empty-state">
          <div>${esc(t('ovNoDocsYet'))}</div>
          <button type="button" id="btn-ov-add-doc" class="btn-secondary btn-sm">${esc(t('ovAddDocBtn'))}</button>
        </div>
      `;
      $('btn-ov-add-doc')?.addEventListener('click', () => {
        $('add-doc-form').reset();
        $('add-doc-dialog').showModal();
      });
    } else {
      docsEl.innerHTML = docs
        .slice(0, 4)
        .map(
          (doc) => `
        <div class="room-roster-row">
          <div style="min-width:0;">
            <div class="room-roster-title">${esc(doc.title)}</div>
            <div class="meta-inline">
              <span>${esc(doc.type)}</span>
              <span aria-hidden="true">·</span>
              <span class="tabular">${esc(t('connectedRoomsCount', { n: fmtNum(doc.rooms.length) }))}</span>
            </div>
          </div>
          <button type="button" class="btn-ghost btn-sm" data-open-doc="${esc(doc.id)}">${esc(t('ovViewBtn'))}</button>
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
  }

  // ===== 2. 3D Multi-Room Studio =====
  function rebuildStudioLabels() {
    if (!labelsLayer) return;
    labelsLayer.innerHTML = '';
    roomLabelEls.clear();
    botLabelEls.clear();
    emptySlotLabelEls.clear();

    const wf = getActiveWorkflow();
    const rooms = wf?.rooms || [];
    const usedSlots = new Set(rooms.map((r) => r.slot));

    rooms.forEach((room) => {
      const palette = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
      const anchor = document.createElement('div');
      anchor.className = 'room-anchor';
      anchor.dataset.roomId = room.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'room-tag';
      btn.setAttribute('aria-label', room.title);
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

    for (let slot = 0; slot < engine.CAMPUS_SLOTS.length; slot++) {
      if (usedSlots.has(slot)) continue;
      const sAnchor = document.createElement('div');
      sAnchor.className = 'empty-slot-anchor';
      sAnchor.hidden = true;
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.className = 'empty-slot-tag';
      sBtn.dataset.emptySlot = String(slot);
      sBtn.textContent = t('studioEmptySlotTag', { n: fmtNum(slot + 1) });
      sBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!getActiveWorkflow()) openAddWorkflowDialog();
        else openAddRoomDialog(slot);
      });
      sAnchor.appendChild(sBtn);
      labelsLayer.appendChild(sAnchor);
      emptySlotLabelEls.set(slot, { anchor: sAnchor, btn: sBtn });
    }

    refreshStudioLabelStates();
  }

  function refreshStudioLabelStates() {
    const wf = getActiveWorkflow();
    if (!wf) return;
    wf.rooms.forEach((room) => {
      const entry = roomLabelEls.get(room.id);
      if (!entry) return;
      const st = runState.roomStatus.get(room.id) || 'idle';
      const activeTools = room.tools.filter((x) => x.enabled).length;
      entry.btn.dataset.connectSource = String(connectMode && connectSourceId === room.id);
      entry.meta.textContent = `${t('botCount', { n: fmtNum(activeTools) })} · ${getToolStatusLabel(st)}`;

      room.tools.forEach((tool) => {
        const key = `${room.id}:${tool.id}`;
        const bEntry = botLabelEls.get(key);
        if (!bEntry) return;
        const bst = !tool.enabled ? 'disabled' : runState.botStatus.get(key) || 'idle';
        bEntry.btn.dataset.status = bst;
        bEntry.btn.textContent = bst === 'running' ? `${tool.name} · ${getToolStatusLabel('running')}` : tool.name;
      });
    });
  }

  function handleProjectedLabels(roomProjections, botProjections, emptySlotProjections = []) {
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

    const visibleSlots = new Set();
    for (const p of emptySlotProjections) {
      const entry = emptySlotLabelEls.get(p.slot);
      if (!entry) continue;
      visibleSlots.add(p.slot);
      entry.anchor.hidden = false;
      entry.anchor.style.left = `${p.x.toFixed(1)}px`;
      entry.anchor.style.top = `${p.y.toFixed(1)}px`;
    }
    emptySlotLabelEls.forEach((entry, slot) => {
      if (!visibleSlots.has(slot)) entry.anchor.hidden = true;
    });
  }

  function handleRoomClick(roomId) {
    const wf = getActiveWorkflow();
    if (!wf) return;

    if (connectMode) {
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
        showToast(exists ? t('toastEdgeCut') : t('toastEdgeAdded'));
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
    $('btn-connect-mode')?.setAttribute('aria-pressed', String(connectMode));
    $('btn-canvas-connect')?.setAttribute('aria-pressed', String(connectMode));
    if (connectMode) {
      selectedRoomId = null;
      showRunDrawer = false;
      campus?.setSelectedRoom(null);
    }
    renderStudioUI();
    if (activeNav === 'canvas') renderCanvas();
  }

  function renderStudioUI() {
    const wsWorkflows = getWorkspaceWorkflows();
    const wf = getActiveWorkflow();

    const wfSel = $('studio-wf-select');
    wfSel.innerHTML = wsWorkflows.length
      ? wsWorkflows
          .map((item) => `<option value="${esc(item.id)}" ${item.id === wf?.id ? 'selected' : ''}>${esc(item.name)}</option>`)
          .join('')
      : `<option value="">${esc(t('studioNoWfOpt'))}</option>`;
    if (document.activeElement !== $('studio-brief-input')) {
      $('studio-brief-input').value = wf?.brief || '';
    }

    // Studio Context Banner
    const banner = $('studio-context-banner');
    if (!wf) {
      banner.hidden = false;
      banner.innerHTML = `
        <span>${esc(t('studioBannerNoWf'))}</span>
        <button type="button" id="btn-banner-new-wf">${esc(t('newWorkflowBtn'))}</button>
      `;
      $('btn-banner-new-wf')?.addEventListener('click', () => openAddWorkflowDialog());
    } else if (connectMode) {
      const srcRoom = connectSourceId ? wf.rooms.find((r) => r.id === connectSourceId) : null;
      banner.hidden = false;
      banner.innerHTML = `
        <span>${esc(srcRoom ? t('studioBannerConnectFrom', { title: srcRoom.title }) : t('studioBannerConnectPick'))}</span>
        <button type="button" id="btn-banner-exit-connect">${esc(t('studioBannerDone'))}</button>
      `;
      $('btn-banner-exit-connect')?.addEventListener('click', () => toggleConnectMode(false));
    } else if (selectedRoomId) {
      const room = wf.rooms.find((r) => r.id === selectedRoomId);
      banner.hidden = !room;
      if (room) {
        banner.innerHTML = `
          <span>${esc(t('studioBannerRoomHint', { title: room.title }))}</span>
          <button type="button" id="btn-banner-overview">${esc(t('studioBannerBackAll'))}</button>
        `;
        $('btn-banner-overview')?.addEventListener('click', () => {
          selectedRoomId = null;
          campus?.setSelectedRoom(null);
          renderStudioUI();
        });
      }
    } else if (wf.rooms.length === 0) {
      banner.hidden = false;
      banner.innerHTML = `
        <span>${esc(t('studioBannerEmpty'))}</span>
        <button type="button" id="btn-banner-add-room">${esc(t('studioBannerAddRoom'))}</button>
      `;
      $('btn-banner-add-room')?.addEventListener('click', () => openAddRoomDialog());
    } else {
      banner.hidden = true;
    }

    // Bottom Stage Stepper inside Studio Canvas
    const bar = $('studio-stage-bar');
    if (!wf || !wf.rooms.length) {
      bar.hidden = true;
      bar.innerHTML = '';
    } else {
      bar.hidden = false;
      const { waves } = engine.validateWorkflowGraph(wf);
      const arrowGlyph = i18n.getDir() === 'rtl' ? '←' : '→';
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
          return `${idx > 0 ? `<span class="stage-arrow" aria-hidden="true">${arrowGlyph}</span>` : ''}${items}`;
        })
        .join('');
      bar.querySelectorAll('[data-step-room]').forEach((btn) => {
        btn.addEventListener('click', () => handleRoomClick(btn.dataset.stepRoom));
      });
    }

    // Docked Room Inspector Drawer
    const inspector = $('room-inspector');
    const runDrawer = $('run-panel');
    const activeRoom = wf && selectedRoomId ? wf.rooms.find((r) => r.id === selectedRoomId) : null;

    if (activeRoom && !showRunDrawer) {
      inspector.hidden = false;
      runDrawer.hidden = true;
      $('inspector-title').textContent = activeRoom.title;
      const enabledCount = activeRoom.tools.filter((x) => x.enabled).length;
      $('inspector-meta').textContent = `${activeRoom.role} · ${t('activeToolsCount', { n: fmtNum(enabledCount) })}`;

      inspector.querySelectorAll('[data-tab]').forEach((tBtn) => {
        tBtn.setAttribute('aria-pressed', String(tBtn.dataset.tab === inspectorTab));
      });

      const body = $('inspector-body');
      const roomPalette = engine.THEME_PALETTES[activeRoom.theme] || engine.THEME_PALETTES.teal;
      if (inspectorTab === 'tools') {
        const rowsHtml = activeRoom.tools.length
          ? activeRoom.tools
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
                      <button type="button" class="switch" role="switch" aria-checked="${tool.enabled}" data-toggle-tool="${esc(tool.id)}" aria-label="${esc(tool.name)}"></button>
                    </div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                      <span class="status-text" data-status="${esc(st)}">${esc(getToolStatusLabel(st))}</span>
                      <div style="display:flex;gap:6px;">
                        <button type="button" class="btn-secondary btn-sm" data-run-tool="${esc(tool.id)}" ${!tool.enabled ? 'disabled' : ''}>${esc(t('inspectorRunTool'))}</button>
                        <button type="button" class="btn-ghost btn-sm" data-del-tool="${esc(tool.id)}">${esc(t('inspectorDelete'))}</button>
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
              .join('')
          : `<div class="empty-state" style="padding:18px 10px;">${esc(t('inspectorNoTools'))}</div>`;

        body.innerHTML =
          rowsHtml +
          `<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
            <button type="button" id="btn-room-create-bot" class="btn-primary btn-sm" style="flex:1;" ${activeRoom.tools.length >= 4 ? 'disabled' : ''}>${esc(t('inspectorAddBotBtn'))}</button>
            <button type="button" id="btn-room-add-from-lib" class="btn-secondary btn-sm">${esc(t('inspectorCatalogBtn'))}</button>
            <button type="button" id="btn-room-cycle-theme" class="btn-ghost btn-sm" title="${esc(t('studioThemeBtn'))}">
              <span class="room-color-mark" style="background:${roomPalette.hex};display:inline-block;"></span>
              <span>${esc(t('studioThemeBtn'))}</span>
            </button>
          </div>`;

        $('btn-room-cycle-theme')?.addEventListener('click', () => cycleRoomTheme(activeRoom.id));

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
              showToast(t('toastToolDeleted'));
            } else {
              showToast(res.error);
            }
          });
        });
        $('btn-room-create-bot')?.addEventListener('click', () => openAddBotDialog(activeRoom.id));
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
            <label>${esc(t('inspectorInputs', { n: fmtNum(incoming.length) }))}</label>
            ${
              incoming.length
                ? incoming
                    .map((e) => {
                      const src = wf.rooms.find((r) => r.id === e.from);
                      return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
                        <span>${esc(t('fromRoom', { title: src?.title || e.from }))}</span>
                        <button type="button" class="btn-ghost btn-sm" data-rm-edge="${esc(e.from)}|${esc(e.to)}">${esc(t('inspectorDisconnect'))}</button>
                      </div>`;
                    })
                    .join('')
                : `<div style="font-size:12.5px;color:var(--ink-muted);">${esc(t('inspectorStartNode'))}</div>`
            }
          </div>
          <div class="field" style="margin-top:8px;">
            <label>${esc(t('inspectorOutputs', { n: fmtNum(outgoing.length) }))}</label>
            ${
              outgoing.length
                ? outgoing
                    .map((e) => {
                      const dst = wf.rooms.find((r) => r.id === e.to);
                      return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
                        <span>${esc(t('toRoom', { title: dst?.title || e.to }))}</span>
                        <button type="button" class="btn-ghost btn-sm" data-rm-edge="${esc(e.from)}|${esc(e.to)}">${esc(t('inspectorDisconnect'))}</button>
                      </div>`;
                    })
                    .join('')
                : `<div style="font-size:12.5px;color:var(--ink-muted);">${esc(t('inspectorEndNode'))}</div>`
            }
          </div>
          ${
            targetOptions
              ? `<div style="display:flex;gap:8px;margin-top:10px;">
                  <select id="sel-add-edge" class="select" style="height:32px;padding:0 8px;">${targetOptions}</select>
                  <button type="button" id="btn-do-add-edge" class="btn-primary btn-sm">${esc(t('inspectorConnectBtn'))}</button>
                </div>`
              : ''
          }
          <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
            <button type="button" id="btn-delete-room" class="btn-ghost btn-sm" style="color:var(--danger);">${esc(t('inspectorDeleteRoom'))}</button>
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
            showToast(t('toastEdgeAdded'));
          } else {
            showToast(res.error);
          }
        });
        $('btn-delete-room')?.addEventListener('click', () => {
          const res = engine.removeRoomFromWorkflow(wf, activeRoom.id);
          if (res.ok) {
            selectedRoomId = null;
            saveWfState(res.workflow, { keepCamera: false });
            showToast(t('toastRoomDeleted'));
          } else {
            showToast(res.error);
          }
        });
      } else {
        const roomOutputs = activeRoom.tools
          .map((tool) => ({ tool, out: runState.outputs.get(`${activeRoom.id}:${tool.id}`) }))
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
          : `<div class="empty-state">${esc(t('inspectorNoOutputs'))}</div>`;
      }
    } else if (showRunDrawer && wf) {
      inspector.hidden = true;
      runDrawer.hidden = false;
      renderLiveRunDrawer();
    } else {
      inspector.hidden = true;
      runDrawer.hidden = true;
    }

    refreshStudioLabelStates();
    syncStudioDockUI();
  }

  function renderLiveRunDrawer() {
    const wf = getActiveWorkflow();
    if (!wf) return;
    const pct = runState.totalWaves ? Math.round((runState.completedWaves / runState.totalWaves) * 100) : 0;
    $('run-progress-fill').style.width = `${pct}%`;
    $('run-panel-title').textContent = runState.running ? t('runPanelLive') : t('runPanelResult');
    $('run-panel-meta').textContent = `${wf.brief || wf.name} · ${t('waveProgress', { done: fmtNum(runState.completedWaves), total: fmtNum(runState.totalWaves) })}`;

    const body = $('run-panel-body');
    body.innerHTML = wf.rooms
      .map((room) => {
        const st = runState.roomStatus.get(room.id) || 'idle';
        const items = room.tools
          .map((tool) => ({ tool, out: runState.outputs.get(`${room.id}:${tool.id}`) }))
          .filter((x) => x.out);
        return `
          <div class="tool-row">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:13.5px;">${esc(room.title)}</strong>
              <span class="status-text" data-status="${esc(st)}">${esc(getToolStatusLabel(st))}</span>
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

  // ===== 3. 2D Graphical Workflow Builder =====
  function renderCanvas() {
    const wsWorkflows = getWorkspaceWorkflows();
    const wf = getActiveWorkflow();

    const wfSel = $('canvas-wf-select');
    if (wfSel) {
      wfSel.innerHTML = wsWorkflows.length
        ? wsWorkflows
            .map((item) => `<option value="${esc(item.id)}" ${item.id === wf?.id ? 'selected' : ''}>${esc(item.name)}</option>`)
            .join('')
        : `<option value="">${esc(t('studioNoWfOpt'))}</option>`;
    }

    const banner = $('canvas-connect-banner');
    if (connectMode && wf && wf.rooms.length >= 2) {
      const srcRoom = connectSourceId ? wf.rooms.find((r) => r.id === connectSourceId) : null;
      banner.hidden = false;
      banner.innerHTML = `
        <span>${esc(srcRoom ? t('canvasBannerFrom', { title: srcRoom.title }) : t('canvasBannerPick'))}</span>
        <button type="button" id="btn-canvas-exit-connect" class="btn-secondary btn-sm">${esc(t('studioBannerDone'))}</button>
      `;
      $('btn-canvas-exit-connect')?.addEventListener('click', () => toggleConnectMode(false));
    } else {
      banner.hidden = true;
    }

    const board = $('graph-board');
    board.querySelectorAll('.graph-wave, .canvas-empty-card').forEach((el) => el.remove());

    if (!wf) {
      $('canvas-subtitle').innerHTML = '';
      $('graph-svg').innerHTML = '';
      const emptyEl = document.createElement('div');
      emptyEl.className = 'canvas-empty-card';
      emptyEl.innerHTML = `
        <h2>${esc(t('canvasEmptyNoWfTitle'))}</h2>
        <p>${esc(t('canvasEmptyNoWfDesc'))}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
          <button type="button" id="btn-canvas-empty-new-wf" class="btn-primary">${esc(t('canvasEmptyNoWfBtn'))}</button>
          <button type="button" id="btn-canvas-empty-arch" class="btn-secondary">${esc(t('navArchitect'))}</button>
        </div>
      `;
      board.appendChild(emptyEl);
      $('btn-canvas-empty-new-wf')?.addEventListener('click', () => openAddWorkflowDialog());
      $('btn-canvas-empty-arch')?.addEventListener('click', () => setNav('architect'));
      return;
    }

    if (!wf.rooms.length) {
      $('canvas-subtitle').innerHTML = `<span>${esc(t('roomCount', { n: fmtNum(0) }))}</span><span aria-hidden="true">·</span><span>${esc(t('emptyCanvasTag'))}</span>`;
      $('graph-svg').innerHTML = '';
      const emptyEl = document.createElement('div');
      emptyEl.className = 'canvas-empty-card';
      emptyEl.innerHTML = `
        <svg viewBox="0 0 220 64" width="220" height="64" fill="none" aria-hidden="true">
          <rect x="6" y="8" width="60" height="48" rx="8" fill="#151b24" stroke="#475569" stroke-dasharray="4 3"/>
          <path d="M66 32 H96" stroke="#334155" stroke-width="2" stroke-dasharray="4 3"/>
          <rect x="96" y="8" width="60" height="48" rx="8" fill="rgba(13,148,136,0.16)" stroke="#2dd4bf"/>
          <line x1="126" y1="24" x2="126" y2="40" stroke="#2dd4bf" stroke-width="2" stroke-linecap="round"/>
          <line x1="118" y1="32" x2="134" y2="32" stroke="#2dd4bf" stroke-width="2" stroke-linecap="round"/>
          <path d="M156 32 H186" stroke="#334155" stroke-width="2" stroke-dasharray="4 3"/>
          <circle cx="198" cy="32" r="12" fill="#151b24" stroke="#334155" stroke-dasharray="4 3"/>
        </svg>
        <h2>${esc(t('canvasEmptyNoRoomsTitle', { name: wf.name }))}</h2>
        <p>${esc(t('canvasEmptyNoRoomsDesc'))}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
          <button type="button" id="btn-canvas-empty-add-room" class="btn-primary">${esc(t('ovCreateFirstRoom'))}</button>
          <button type="button" id="btn-canvas-empty-arch" class="btn-secondary">${esc(t('navArchitect'))}</button>
          <button type="button" id="btn-canvas-empty-3d" class="btn-ghost">${esc(t('canvasEmpty3dBtn'))}</button>
        </div>
      `;
      board.appendChild(emptyEl);
      $('btn-canvas-empty-add-room')?.addEventListener('click', () => openAddRoomDialog());
      $('btn-canvas-empty-arch')?.addEventListener('click', () => setNav('architect'));
      $('btn-canvas-empty-3d')?.addEventListener('click', () => setNav('studio3d'));
      return;
    }

    const { waves } = engine.validateWorkflowGraph(wf);
    const totalBots = wf.rooms.reduce((acc, r) => acc + r.tools.length, 0);
    $('canvas-subtitle').innerHTML = `<span>${esc(t('roomCount', { n: fmtNum(wf.rooms.length) }))}</span><span aria-hidden="true">·</span><span>${esc(t('connectedToolsCount', { n: fmtNum(totalBots) }))}</span><span aria-hidden="true">·</span><span>${esc(t('edgesCount', { n: fmtNum(wf.edges.length) }))}</span>`;

    waves.forEach((waveIds, wIdx) => {
      const col = document.createElement('div');
      col.className = 'graph-wave';
      col.innerHTML = `<div class="graph-wave-label">${esc(t('stageLabel', { n: fmtNum(wIdx + 1) }))}</div>`;

      waveIds.forEach((rid) => {
        const room = wf.rooms.find((r) => r.id === rid);
        if (!room) return;
        const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
        const st = runState.roomStatus.get(room.id) || 'idle';
        const isSource = connectSourceId === room.id;

        const card = document.createElement('div');
        card.className = 'graph-node';
        card.dataset.nodeId = room.id;
        card.dataset.selected = String(selectedRoomId === room.id);
        card.dataset.connectSource = String(isSource);

        const botsHtml = room.tools.length
          ? room.tools
              .map(
                (tool) => `
              <div class="graph-bot-item">
                <div class="graph-bot-info">
                  ${renderBotAvatar(tool.accessory, pal.hex, 26)}
                  <span class="graph-bot-name" title="${esc(tool.desc)}">${esc(tool.name)}</span>
                </div>
                <div class="graph-bot-actions">
                  <button type="button" class="switch" role="switch" aria-checked="${tool.enabled}" data-canvas-toggle-bot="${esc(room.id)}|${esc(tool.id)}" aria-label="${esc(tool.name)}"></button>
                  <button type="button" class="mini-icon-btn danger" data-canvas-del-bot="${esc(room.id)}|${esc(tool.id)}" title="${esc(t('inspectorDelete'))}" aria-label="${esc(t('inspectorDelete'))}">×</button>
                </div>
              </div>
            `,
              )
              .join('')
          : `<div style="font-size:12px;color:var(--ink-muted);padding:2px 0;">${esc(t('noToolsYet'))}</div>`;

        card.innerHTML = `
          <button type="button" class="graph-port" data-port-in="${esc(room.id)}" title="${esc(t('canvasPortInTitle'))}" aria-label="${esc(t('canvasPortInTitle'))}"></button>
          <button type="button" class="graph-port" data-port-out="${esc(room.id)}" data-active="${isSource}" title="${esc(t('canvasPortOutTitle'))}" aria-label="${esc(t('canvasPortOutTitle'))}"></button>
          <div class="graph-node-accent" style="background:${pal.hex}"></div>
          <div class="graph-node-inner">
            <div class="graph-node-head">
              <div style="min-width:0;">
                <h3 class="graph-node-title" data-canvas-open-3d="${esc(room.id)}">${esc(room.title)}</h3>
                <div class="graph-node-role">${esc(room.role)}</div>
              </div>
              <div class="graph-node-tools">
                <button type="button" class="graph-theme-btn" data-canvas-cycle-theme="${esc(room.id)}" title="${esc(t('canvasCycleTheme'))}" aria-label="${esc(t('canvasCycleTheme'))}">
                  <span class="graph-theme-swatch" style="background:${pal.hex}"></span>
                </button>
                <button type="button" class="mini-icon-btn" data-canvas-quick-run="${esc(room.id)}" title="${esc(t('canvasQuickRunRoom'))}" aria-label="${esc(t('canvasQuickRunRoom'))}">▶</button>
                <button type="button" class="mini-icon-btn danger" data-canvas-del-room="${esc(room.id)}" title="${esc(t('inspectorDelete'))}" aria-label="${esc(t('inspectorDelete'))}">×</button>
              </div>
            </div>
            <div class="graph-node-bots">
              ${botsHtml}
              ${
                room.tools.length < 4
                  ? `<button type="button" class="graph-add-bot-btn" data-canvas-add-bot="${esc(room.id)}">${esc(t('canvasAddBotBtn'))}</button>`
                  : `<div style="font-size:11.5px;color:var(--ink-muted);text-align:center;">${esc(t('capacityFull'))}</div>`
              }
            </div>
            <div class="graph-node-foot">
              <span class="status-text" data-status="${esc(st)}">${esc(getToolStatusLabel(st))}</span>
              <button type="button" class="btn-ghost btn-sm" data-canvas-open-3d="${esc(room.id)}" style="min-height:26px;padding:0 8px;font-size:12px;">${esc(t('canvasTo3dBtn'))}</button>
            </div>
          </div>
        `;

        // Port & card interactions
        card.querySelector('[data-port-out]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          if (connectSourceId === room.id) {
            connectMode = false;
            connectSourceId = null;
          } else {
            connectMode = true;
            connectSourceId = room.id;
            showToast(t('toastPickTargetPort'));
          }
          $('btn-canvas-connect')?.setAttribute('aria-pressed', String(connectMode));
          renderCanvas();
        });

        card.querySelector('[data-port-in]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!connectSourceId) {
            showToast(t('toastPickSourcePortFirst'));
            return;
          }
          if (connectSourceId === room.id) {
            connectMode = false;
            connectSourceId = null;
            renderCanvas();
            return;
          }
          const exists = wf.edges.some((edge) => edge.from === connectSourceId && edge.to === room.id);
          const res = exists
            ? engine.removeEdge(wf, connectSourceId, room.id)
            : engine.addEdge(wf, connectSourceId, room.id);
          connectMode = false;
          connectSourceId = null;
          $('btn-canvas-connect')?.setAttribute('aria-pressed', 'false');
          if (res.ok) {
            saveWfState(res.workflow, { keepCamera: true });
            showToast(exists ? t('toastEdgeCut') : t('toastEdgeAdded'));
          } else {
            showToast(res.error);
            renderCanvas();
          }
        });

        card.querySelectorAll('[data-canvas-open-3d]').forEach((el) => {
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            selectedRoomId = room.id;
            showRunDrawer = false;
            setNav('studio3d');
            renderStudioUI();
          });
        });

        card.querySelector('[data-canvas-cycle-theme]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          cycleRoomTheme(room.id);
        });

        card.querySelector('[data-canvas-quick-run]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          runSingleRoomQuick(room.id);
        });

        card.querySelector('[data-canvas-del-room]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          const res = engine.removeRoomFromWorkflow(wf, room.id);
          if (res.ok) {
            saveWfState(res.workflow, { keepCamera: false });
            showToast(t('toastRoomDeletedNamed', { name: room.title }));
          }
        });

        card.querySelector('[data-canvas-add-bot]')?.addEventListener('click', (e) => {
          e.stopPropagation();
          openAddBotDialog(room.id);
        });

        card.querySelectorAll('[data-canvas-toggle-bot]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const [rId, tId] = btn.dataset.canvasToggleBot.split('|');
            const res = engine.toggleToolBotEnabled(wf, rId, tId);
            if (res.ok) saveWfState(res.workflow, { keepCamera: true });
          });
        });

        card.querySelectorAll('[data-canvas-del-bot]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const [rId, tId] = btn.dataset.canvasDelBot.split('|');
            const res = engine.removeToolBotFromRoom(wf, rId, tId);
            if (res.ok) {
              saveWfState(res.workflow, { keepCamera: true });
              showToast(t('toastToolDeleted'));
            }
          });
        });

        card.addEventListener('click', () => {
          if (connectMode) {
            handleRoomClick(room.id);
          } else {
            selectedRoomId = room.id;
            renderCanvas();
          }
        });

        col.appendChild(card);
      });
      board.appendChild(col);
    });

    applyCanvasZoom();
    drawGraphEdges();
  }

  function applyCanvasZoom() {
    const board = $('graph-board');
    if (board) {
      board.style.transform = canvasZoom === 1 ? '' : `scale(${canvasZoom})`;
    }
    const resetBtn = $('btn-canvas-zoom-reset');
    if (resetBtn) {
      resetBtn.textContent = `${fmtNum(Math.round(canvasZoom * 100))}%`;
    }
  }

  function drawGraphEdges() {
    const svg = $('graph-svg');
    const board = $('graph-board');
    if (!svg || !board) return;
    const wf = getActiveWorkflow();
    svg.innerHTML = '';
    if (!wf || !wf.edges.length) return;

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const markerEntries = Object.values(engine.THEME_PALETTES)
      .map(
        (pal) => `
      <marker id="edge-arrow-${pal.id}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
        <path d="M0,1 L7,4 L0,7 Z" fill="${pal.hex}" opacity="0.95"></path>
      </marker>`,
      )
      .join('');
    defs.innerHTML = markerEntries;
    svg.appendChild(defs);

    const bRect = board.getBoundingClientRect();
    const scale = canvasZoom || 1;
    wf.edges.forEach((edge) => {
      const fromNode = board.querySelector(`[data-node-id="${edge.from}"]`);
      const toNode = board.querySelector(`[data-node-id="${edge.to}"]`);
      if (!fromNode || !toNode) return;
      const fromRoom = wf.rooms.find((r) => r.id === edge.from);
      const pal = engine.THEME_PALETTES[fromRoom?.theme] || engine.THEME_PALETTES.teal;
      const outPort = fromNode.querySelector('[data-port-out]') || fromNode;
      const inPort = toNode.querySelector('[data-port-in]') || toNode;
      const fr = outPort.getBoundingClientRect();
      const tr = inPort.getBoundingClientRect();
      const x1 = (fr.left - bRect.left + fr.width / 2) / scale;
      const y1 = (fr.top - bRect.top + fr.height / 2) / scale;
      const x2 = (tr.left - bRect.left + tr.width / 2) / scale;
      const y2 = (tr.top - bRect.top + tr.height / 2) / scale;
      const dx = Math.max(48, Math.abs(x1 - x2) * 0.48);
      const dirSign = x2 >= x1 ? 1 : -1;
      const d = `M ${x1} ${y1} C ${x1 + dirSign * dx} ${y1}, ${x2 - dirSign * dx} ${y2}, ${x2} ${y2}`;

      // Base structural bezier wire
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', pal.hex);
      path.setAttribute('stroke-width', '2.2');
      path.setAttribute('stroke-opacity', '0.42');
      path.setAttribute('marker-end', `url(#edge-arrow-${pal.id})`);
      svg.appendChild(path);

      // Animated directional signal stream
      const flow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      flow.setAttribute('d', d);
      flow.setAttribute('fill', 'none');
      flow.setAttribute('stroke', pal.hex);
      flow.setAttribute('stroke-width', '2.4');
      flow.setAttribute('stroke-opacity', '0.92');
      flow.classList.add('graph-edge-flow');
      flow.dataset.running = String(runState.running || runState.roomStatus.get(edge.from) === 'running');
      svg.appendChild(flow);

      const hit = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      hit.setAttribute('d', d);
      hit.setAttribute('fill', 'none');
      hit.setAttribute('stroke', pal.hex);
      hit.setAttribute('stroke-width', '14');
      hit.setAttribute('stroke-opacity', '0');
      hit.classList.add('graph-edge-hit');
      const titleEl = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      titleEl.textContent = t('canvasEdgeCutTitle');
      hit.appendChild(titleEl);
      hit.addEventListener('click', (e) => {
        e.stopPropagation();
        const res = engine.removeEdge(wf, edge.from, edge.to);
        if (res.ok) {
          saveWfState(res.workflow, { keepCamera: true });
          showToast(t('toastEdgeCut'));
        }
      });
      svg.appendChild(hit);
    });
  }

  // ===== 4. Agent Room Chat =====
  function renderChat() {
    const wf = getActiveWorkflow();
    const listEl = $('chat-rooms-list');
    const msgsEl = $('chat-messages');

    if (!wf || !wf.rooms.length) {
      listEl.innerHTML = `<div style="padding:14px;font-size:12.5px;color:var(--ink-muted);">${esc(t('chatNoRooms'))}</div>`;
      $('chat-active-title').textContent = t('chatNoSelection');
      $('chat-active-role').textContent = t('chatNoSelectionSub');
      $('chat-tool-select').innerHTML = '';
      $('chat-doc-select').innerHTML = '';
      const crewEl = $('chat-crew-bar');
      if (crewEl) crewEl.hidden = true;
      const promptsEl = $('chat-quick-prompts');
      if (promptsEl) promptsEl.hidden = true;
      msgsEl.innerHTML = `<div class="empty-state">${esc(t('chatEmptyState'))}<button type="button" id="btn-chat-go-canvas" class="btn-primary btn-sm">${esc(t('chatGoCanvas'))}</button></div>`;
      $('btn-chat-go-canvas')?.addEventListener('click', () => setNav('canvas'));
      return;
    }

    if (!activeChatRoomId || !wf.rooms.some((r) => r.id === activeChatRoomId)) {
      activeChatRoomId = wf.rooms[0]?.id || null;
    }
    const activeRoom = wf.rooms.find((r) => r.id === activeChatRoomId);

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
    $('chat-active-role').innerHTML = `<span>${esc(activeRoom.role)}</span><span aria-hidden="true">·</span><span>${esc(t('activeToolsCount', { n: fmtNum(activeRoom.tools.filter((x) => x.enabled).length) }))}</span>`;

    const toolSel = $('chat-tool-select');
    const prevTool = toolSel.value;
    const enabledTools = activeRoom.tools.filter((x) => x.enabled);
    toolSel.innerHTML =
      `<option value="auto">${esc(t('chatAutoTool'))}</option>` +
      enabledTools
        .map((tool) => `<option value="${esc(tool.id)}">${esc(t('chatToolPrefix', { name: tool.name }))}</option>`)
        .join('');
    if (prevTool && enabledTools.some((x) => x.id === prevTool)) toolSel.value = prevTool;

    // Interactive Bot Crew Bar
    const crewEl = $('chat-crew-bar');
    if (crewEl) {
      const pal = engine.THEME_PALETTES[activeRoom.theme] || engine.THEME_PALETTES.teal;
      crewEl.hidden = !enabledTools.length;
      if (enabledTools.length) {
        const activeVal = toolSel.value || 'auto';
        crewEl.innerHTML = `
          <span class="chat-crew-label">${esc(t('chatCrewLabel'))}</span>
          <button type="button" class="crew-chip" data-crew-tool="auto" aria-pressed="${activeVal === 'auto'}">${esc(t('chatCrewAll'))}</button>
          ${enabledTools
            .map(
              (tool) => `
            <button type="button" class="crew-chip" data-crew-tool="${esc(tool.id)}" aria-pressed="${activeVal === tool.id}">
              ${renderBotAvatar(tool.accessory, pal.hex, 22)}
              <span>${esc(tool.name)}</span>
            </button>
          `,
            )
            .join('')}
        `;
        crewEl.querySelectorAll('[data-crew-tool]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const chosen = btn.dataset.crewTool;
            toolSel.value = toolSel.value === chosen && chosen !== 'auto' ? 'auto' : chosen;
            crewEl.querySelectorAll('[data-crew-tool]').forEach((b) => {
              b.setAttribute('aria-pressed', String(b.dataset.crewTool === toolSel.value));
            });
          });
        });
      }
    }

    // Contextual Theme-Tailored Quick Prompts
    const promptsEl = $('chat-quick-prompts');
    if (promptsEl && presets) {
      const quickList = presets.getQuickChatPrompts(activeRoom, i18n.getLang());
      promptsEl.hidden = !quickList.length;
      promptsEl.innerHTML = quickList
        .map((prompt) => `<button type="button" class="quick-prompt-btn" data-quick-prompt="${esc(prompt)}">${esc(prompt)}</button>`)
        .join('');
      promptsEl.querySelectorAll('[data-quick-prompt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const input = $('chat-input');
          if (!input) return;
          input.value = btn.dataset.quickPrompt;
          $('chat-form')?.requestSubmit();
        });
      });
    }

    const docs = getWorkspaceDocsList();
    const docSel = $('chat-doc-select');
    const prevDoc = docSel.value;
    docSel.innerHTML =
      `<option value="">${esc(t('chatNoDoc'))}</option>` +
      docs.map((d) => `<option value="${esc(d.id)}">${esc(t('chatDocPrefix', { title: d.title }))}</option>`).join('');
    if (prevDoc && docs.some((d) => d.id === prevDoc)) docSel.value = prevDoc;

    const msgs = platformState.chats[activeRoom.id] || [];
    if (!msgs.length) {
      msgsEl.innerHTML = `<div class="empty-state">${esc(t('chatStartPrompt', { title: activeRoom.title }))}</div>`;
    } else {
      msgsEl.innerHTML = msgs
        .map((m) => {
          const doc = m.attachedDocId ? docs.find((d) => d.id === m.attachedDocId) : null;
          return `
            <div class="chat-msg" data-role="${esc(m.role)}">
              <div class="meta-inline">
                <strong style="color:var(--ink);">${esc(m.author)}</strong>
                ${m.toolName ? `<span aria-hidden="true">·</span><span>${esc(t('chatToolPrefix', { name: m.toolName }))}</span>` : ''}
                ${doc ? `<span aria-hidden="true">·</span><span>${esc(t('chatAttachedDoc', { title: doc.title }))}</span>` : ''}
                <span aria-hidden="true">·</span>
                <span class="tabular">${esc(m.time)}</span>
              </div>
              <div class="chat-msg-bubble">${esc(m.text)}${renderSwatches(m.swatches)}</div>
              ${
                m.role === 'assistant'
                  ? `<div class="chat-msg-actions">
                      <button type="button" data-save-msg-doc="${esc(m.id)}">${esc(t('chatSaveDoc'))}</button>
                      <span aria-hidden="true">·</span>
                      <button type="button" data-copy-msg="${esc(m.id)}">${esc(t('chatCopyReply'))}</button>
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
            title: t('chatSavedDocTitle', { title: activeRoom.title }),
            type: t('docTypeNote'),
            content: msg.text,
            rooms: [activeRoom.id],
          });
          if (res.ok) {
            commitPlatformState(res.state);
            showToast(t('toastMsgSavedDoc'));
          }
        });
      });

      msgsEl.querySelectorAll('[data-copy-msg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const msg = msgs.find((x) => x.id === btn.dataset.copyMsg);
          if (msg) copyText(msg.text, t('toastCopied'));
        });
      });
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }
  }

  // ===== 5. Runs & Approvals View =====
  function renderRuns() {
    const runs = getWorkspaceRunsList();
    const query = runsSearch.trim().toLowerCase();
    const filtered = runs.filter((run) => {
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
      listEl.innerHTML = `<div class="empty-state">${esc(t('runsEmptyList'))}</div>`;
    } else {
      listEl.innerHTML = filtered
        .map(
          (run) => `
        <button type="button" class="run-list-item" data-select-run="${esc(run.id)}" data-active="${run.id === activeRunId}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <strong style="font-size:13.5px;color:var(--ink);">${esc(run.brief)}</strong>
            <span class="status-text" data-status="${esc(run.status)}">${esc(getRunStatusLabel(run.status))}</span>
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
    const activeRun = runs.find((r) => r.id === activeRunId);
    if (!activeRun) {
      detailEl.innerHTML = `<div class="empty-state">${esc(t('runsEmptyDetail'))}</div>`;
      return;
    }

    detailEl.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-title" style="font-size:19px;">${esc(activeRun.brief)}</h1>
          <div class="meta-inline" style="margin-top:4px;">
            <span class="status-text" data-status="${esc(activeRun.status)}">${esc(getRunStatusLabel(activeRun.status))}</span>
            <span aria-hidden="true">·</span>
            <span>${esc(activeRun.workflowName)}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular">${esc(activeRun.startedAt)} (${esc(activeRun.duration)})</span>
            <span aria-hidden="true">·</span>
            <span>${esc(t('byUser', { name: activeRun.triggeredBy }))}</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btn-run-copy-md" class="btn-secondary btn-sm">${esc(t('runsCopyReport'))}</button>
          <button type="button" id="btn-run-download-md" class="btn-secondary btn-sm">${esc(t('runsDownloadMd'))}</button>
        </div>
      </div>

      <div class="review-box">
        <div style="font-size:13.5px;font-weight:700;">${esc(t('runsReviewBoxTitle'))}</div>
        <textarea id="run-review-note" class="textarea" style="min-height:68px;" placeholder="${esc(t('runsReviewPlaceholder'))}">${esc(activeRun.reviewNote || '')}</textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="btn-detail-approve" class="btn-primary btn-sm">${esc(t('ovApproveBtn'))}</button>
          <button type="button" id="btn-detail-revise" class="btn-secondary btn-sm">${esc(t('runsSendRevision'))}</button>
        </div>
      </div>

      ${
        activeRun.roomOutputs.length
          ? `
        <div class="run-timeline" aria-label="${esc(t('runsTimelineTitle'))}">
          ${activeRun.roomOutputs
            .map((ro, idx) => {
              const pal = engine.THEME_PALETTES[ro.theme] || engine.THEME_PALETTES.teal;
              const arrowGlyph = i18n.getDir() === 'rtl' ? '←' : '→';
              return `${idx > 0 ? `<span class="stage-arrow" aria-hidden="true">${arrowGlyph}</span>` : ''}
                <button type="button" class="run-timeline-step" data-scroll-deliverable="${idx}">
                  <span class="room-color-mark" style="background:${pal.hex};width:8px;height:8px;"></span>
                  <span>${esc(ro.roomTitle)}</span>
                  <span class="tabular" style="color:var(--ink-muted);font-weight:500;">(${fmtNum(ro.items.length)})</span>
                </button>`;
            })
            .join('')}
        </div>
      `
          : ''
      }

      ${activeRun.roomOutputs
        .map((ro, idx) => {
          const pal = engine.THEME_PALETTES[ro.theme] || engine.THEME_PALETTES.teal;
          return `
            <div class="deliverable-section" data-deliverable-idx="${idx}">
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

    detailEl.querySelectorAll('[data-scroll-deliverable]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = detailEl.querySelector(`[data-deliverable-idx="${btn.dataset.scrollDeliverable}"]`);
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    $('btn-detail-approve')?.addEventListener('click', () => {
      const note = $('run-review-note')?.value || '';
      const res = store.updateRunStatus(platformState, activeRun.id, 'approved', note);
      if (res.ok) {
        commitPlatformState(res.state);
        showToast(t('toastApproved'));
      }
    });
    $('btn-detail-revise')?.addEventListener('click', () => {
      const note = $('run-review-note')?.value || '';
      const res = store.updateRunStatus(platformState, activeRun.id, 'needs_revision', note);
      if (res.ok) {
        commitPlatformState(res.state);
        showToast(t('toastRevision'));
      }
    });
    $('btn-run-copy-md')?.addEventListener('click', () => {
      copyText(store.formatRunMarkdown(activeRun), t('toastReportCopied'));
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
      showToast(t('toastMdDownloaded'));
    });
  }

  // ===== 6. Knowledge Base & Tool-Bot Catalog =====
  function renderLibrary() {
    document.querySelectorAll('[data-lib-tab]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.libTab === libraryTab));
    });
    const host = $('library-content');
    const wf = getActiveWorkflow();
    const rooms = wf?.rooms || [];
    const docs = getWorkspaceDocsList();

    if (libraryTab === 'docs') {
      if (!selectedDocId || !docs.some((d) => d.id === selectedDocId)) {
        selectedDocId = docs[0]?.id || null;
      }
      const activeDoc = docs.find((d) => d.id === selectedDocId);

      host.innerHTML = `
        <div class="overview-grid">
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${esc(t('thDocTitle'))}</th>
                  <th>${esc(t('thDocType'))}</th>
                  <th>${esc(t('thDocRooms'))}</th>
                  <th>${esc(t('thDocUpdated'))}</th>
                </tr>
              </thead>
              <tbody>
                ${
                  docs.length
                    ? docs
                        .map(
                          (doc) => `
                  <tr data-pick-doc="${esc(doc.id)}" style="${doc.id === selectedDocId ? 'background:var(--accent-soft);' : ''}">
                    <td class="td-strong">${esc(doc.title)}</td>
                    <td>${esc(doc.type)}</td>
                    <td class="tabular">${esc(t('roomCount', { n: fmtNum(doc.rooms.length) }))}</td>
                    <td class="tabular">${esc(doc.updatedAt)}</td>
                  </tr>
                `,
                        )
                        .join('')
                    : `<tr><td colspan="4" style="text-align:center;color:var(--ink-muted);padding:20px;">${esc(t('libNoDocsRow'))}</td></tr>`
                }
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
                <button type="button" id="btn-del-active-doc" class="btn-ghost btn-sm" style="color:var(--danger);">${esc(t('inspectorDelete'))}</button>
              </div>
              <div class="tool-output-box" style="max-height:220px;overflow-y:auto;"><div class="pre-text">${esc(activeDoc.content)}</div></div>
              <div class="field">
                <label>${esc(t('libDocAccessLabel'))}</label>
                <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
                  ${
                    rooms.length
                      ? rooms
                          .map((room) => {
                            const has = activeDoc.rooms.includes(room.id);
                            return `<div style="display:flex;align-items:center;justify-content:space-between;">
                              <span style="font-size:13px;">${esc(room.title)}</span>
                              <button type="button" class="switch" role="switch" aria-checked="${has}" data-toggle-doc-room="${esc(room.id)}" aria-label="${esc(room.title)}"></button>
                            </div>`;
                          })
                          .join('')
                      : `<div style="font-size:12px;color:var(--ink-muted);">${esc(t('libNoRoomsAccess'))}</div>`
                  }
                </div>
              </div>
            `
                : `<div class="empty-state">${esc(t('libNoDocsDetail'))}</div>`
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
        showToast(t('toastDocDeleted'));
      });
    } else {
      const lang = i18n.getLang();
      const localizedCatalog = store.TOOL_CATALOG.map((item) => i18n.localizeToolCatalogItem(item, lang));
      const categories = [ALL_CAT, ...new Set(localizedCatalog.map((item) => item.category))];
      const visibleTools =
        toolCatalogCategory === ALL_CAT
          ? localizedCatalog
          : localizedCatalog.filter((item) => item.category === toolCatalogCategory);

      host.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;flex-wrap:wrap;">
          <div class="segmented" role="group" aria-label="Tool categories">
            ${categories
              .map(
                (cat) =>
                  `<button type="button" data-tool-cat="${esc(cat)}" aria-pressed="${cat === toolCatalogCategory}">${esc(cat === ALL_CAT ? t('catAll') : cat)}</button>`,
              )
              .join('')}
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <label for="catalog-target-room" style="font-size:12.5px;color:var(--ink-muted);">${esc(t('libInstallInRoom'))}</label>
            <select id="catalog-target-room" class="select" style="width:auto;height:32px;padding:0 10px;">
              ${
                rooms.length
                  ? rooms.map((r) => `<option value="${esc(r.id)}" ${r.id === selectedRoomId ? 'selected' : ''}>${esc(r.title)}</option>`).join('')
                  : `<option value="">${esc(t('libCreateRoomFirstOpt'))}</option>`
              }
            </select>
            <button type="button" id="btn-lib-create-bot" class="btn-secondary btn-sm">${esc(t('libAddCustomBot'))}</button>
          </div>
        </div>
        <div class="catalog-grid">
          ${visibleTools
            .map((tool) => {
              const testRes = toolTestOutputs.get(tool.id);
              const catPalette = {
                پژوهش: '#38bdf8',
                Research: '#38bdf8',
                تحلیل: '#818cf8',
                Analytics: '#818cf8',
                طراحی: '#fb923c',
                Design: '#fb923c',
                نگارش: '#2dd4bf',
                Writing: '#2dd4bf',
                برنامه‌ریزی: '#a78bfa',
                Planning: '#a78bfa',
                'کنترل کیفیت': '#34d399',
                Quality: '#34d399',
              };
              const accentHex = catPalette[tool.category] || '#2dd4bf';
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
                    <button type="button" class="btn-primary btn-sm" style="flex:1;" data-install-tool="${esc(tool.id)}" ${rooms.length ? '' : 'disabled'}>${esc(t('libInstallBtn'))}</button>
                    <button type="button" class="btn-secondary btn-sm" data-test-tool="${esc(tool.id)}">${esc(t('libQuickTestBtn'))}</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;

      $('btn-lib-create-bot')?.addEventListener('click', () => {
        if (!wf || !rooms.length) {
          showToast(t('toastCreateRoomFirst'));
          return;
        }
        openAddBotDialog($('catalog-target-room')?.value || rooms[0].id);
      });

      host.querySelectorAll('[data-tool-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          toolCatalogCategory = btn.dataset.toolCat;
          renderLibrary();
        });
      });
      host.querySelectorAll('[data-test-tool]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = localizedCatalog.find((x) => x.id === btn.dataset.testTool);
          if (!item) return;
          const out = engine.executeTool(item, wf?.brief || t('brandName'), '', lang);
          toolTestOutputs.set(item.id, out);
          renderLibrary();
        });
      });
      host.querySelectorAll('[data-install-tool]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!wf || !wf.rooms.length) {
            showToast(t('toastCreateRoomFirst'));
            return;
          }
          const item = localizedCatalog.find((x) => x.id === btn.dataset.installTool);
          const roomId = $('catalog-target-room')?.value || wf.rooms[0]?.id;
          if (!item || !roomId) return;
          const res = engine.addToolBotToRoom(wf, roomId, {
            name: item.name,
            desc: item.desc,
            kind: item.kind,
            accessory: item.accessory,
          });
          if (res.ok) {
            saveWfState(res.workflow, { keepCamera: true });
            const rTitle = wf.rooms.find((r) => r.id === roomId)?.title || '';
            showToast(t('toastToolInstalled', { tool: item.name, room: rTitle }));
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
    const room = wf?.rooms.find((r) => r.id === roomId);
    const tool = room?.tools.find((x) => x.id === toolId);
    if (!room || !tool || !tool.enabled) return;

    const key = `${roomId}:${toolId}`;
    runState.botStatus.set(key, 'running');
    campus?.setBotStatus(roomId, toolId, 'running');
    renderStudioUI();

    await sleep(platformState.settings.simulationSpeed === 'fast' ? 240 : 520);

    const out = engine.executeTool(tool, wf.brief || wf.name || t('brandName'), '', i18n.getLang());
    runState.outputs.set(key, out);
    runState.botStatus.set(key, 'done');
    campus?.setBotStatus(roomId, toolId, 'done');
    renderStudioUI();
    showToast(t('toastBotReady', { name: tool.name }));
  }

  function stopWorkflowRun() {
    runState.running = false;
    runState.runToken += 1;
    $('btn-run-workflow').dataset.running = 'false';
    $('btn-run-label').textContent = t('runWorkflow');
  }

  async function startWorkflowRun({ briefOverride } = {}) {
    if (isOnboarding()) {
      showToast(t('toastBuildWsFirst'));
      return;
    }

    if (runState.running) {
      stopWorkflowRun();
      showToast(t('toastRunStopped'));
      return;
    }

    let wf = getActiveWorkflow();
    if (!wf) {
      openAddWorkflowDialog();
      showToast(t('toastCreateWfFirst'));
      return;
    }
    if (!wf.rooms.length) {
      openAddRoomDialog();
      showToast(t('toastCreateRoomFirst'));
      return;
    }
    const totalEnabled = wf.rooms.reduce((sum, r) => sum + r.tools.filter((x) => x.enabled).length, 0);
    if (totalEnabled === 0) {
      openAddBotDialog(wf.rooms[0].id);
      showToast(t('toastAddToolFirst'));
      return;
    }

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
    $('btn-run-label').textContent = t('stopRun');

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
      r.tools.forEach((tool) => {
        const st = tool.enabled ? 'idle' : 'disabled';
        runState.botStatus.set(`${r.id}:${tool.id}`, st);
        campus?.setBotStatus(r.id, tool.id, st);
      });
    });
    renderStudioUI();

    const stepMs = platformState.settings.simulationSpeed === 'fast' ? 220 : 520;
    const waveGapMs = platformState.settings.simulationSpeed === 'fast' ? 260 : 620;
    const tStart = Date.now();
    const collectedRoomOutputs = [];
    const lang = i18n.getLang();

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

          const activeTools = room.tools.filter((x) => x.enabled);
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
            const out = engine.executeTool(tool, wf.brief || wf.name || t('brandName'), upstreamText, lang);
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
    $('btn-run-label').textContent = t('runWorkflow');

    const elapsedSec = Math.max(1, Math.round((Date.now() - tStart) / 1000));
    const nextPlatform = store.recordCompletedRun(platformState, {
      workflowId: wf.id,
      workflowName: wf.name,
      brief: wf.brief || wf.name || t('runWorkflow'),
      duration: t('secondsDuration', { n: fmtNum(elapsedSec) }),
      wavesCount: waves.length,
      roomOutputs: collectedRoomOutputs,
    });
    activeRunId = nextPlatform.runs[0]?.id || activeRunId;
    commitPlatformState(nextPlatform);
    renderStudioUI();
    showToast(platformState.settings.requireApprovalGate ? t('toastRunDoneApproval') : t('toastRunDone'));
  }

  // ===== Dialogs: Add Room, Graphical Bot Creator, Workspace, Workflow, Doc, Palette, Settings =====
  function openAddRoomDialog(preferredSlot = null) {
    const wf = getActiveWorkflow();
    if (!wf) {
      openAddWorkflowDialog();
      return;
    }
    const lang = i18n.getLang();
    const dlg = $('add-room-dialog');
    $('add-room-error').textContent = '';
    $('new-room-title').value = '';
    $('new-room-role').value = '';
    $('new-room-empty-bots').checked = true;

    $('new-room-from').innerHTML =
      `<option value="">${esc(t('archNoUpstream'))}</option>` +
      wf.rooms.map((r) => `<option value="${esc(r.id)}">${esc(t('fromRoom', { title: r.title }))}</option>`).join('');
    if (wf.rooms.length) $('new-room-from').value = wf.rooms[wf.rooms.length - 1].id;

    const usedSlots = new Set(wf.rooms.map((r) => r.slot));
    const freeSlots = i18n
      .getBayLabels(lang)
      .map((label, idx) => ({ label, idx }))
      .filter((s) => !usedSlots.has(s.idx));
    const slotSel = $('new-room-slot');
    slotSel.innerHTML =
      `<option value="">${esc(t('dlgRoomSlotAuto'))}</option>` +
      freeSlots.map((s) => `<option value="${s.idx}">${esc(s.label)}</option>`).join('');
    if (Number.isInteger(preferredSlot) && !usedSlots.has(preferredSlot)) {
      slotSel.value = String(preferredSlot);
    }

    const palettes = Object.values(engine.THEME_PALETTES);
    const currentTheme = palettes.find((p) => p.id === $('new-room-theme').value)?.id || palettes[0].id;
    $('new-room-theme').value = currentTheme;
    const picker = $('new-room-theme-picker');
    picker.innerHTML = palettes
      .map(
        (p) => `
      <button type="button" class="theme-swatch-btn" data-room-theme="${esc(p.id)}" aria-pressed="${p.id === currentTheme}">
        <span class="theme-swatch-dot" style="background:${p.hex}"></span>
        <span>${esc(i18n.getThemeLabel(p.id, lang))}</span>
      </button>
    `,
      )
      .join('');
    picker.querySelectorAll('[data-room-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.roomTheme;
        $('new-room-theme').value = chosen;
        picker.querySelectorAll('[data-room-theme]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.roomTheme === chosen));
        });
      });
    });

    const localizedTemplates = engine.ROOM_TEMPLATES.map((tpl) => i18n.localizeRoomTemplate(tpl, lang));
    $('room-templates').innerHTML = localizedTemplates
      .map(
        (tpl) => `
      <button type="button" class="btn-secondary btn-sm" style="height:auto;padding:9px 10px;flex-direction:column;align-items:flex-start;text-align:start;" data-tpl-id="${esc(tpl.templateId)}">
        <span>${esc(tpl.title)}</span>
        <span style="font-size:11px;font-weight:400;color:var(--ink-muted);">${esc(t('connectedToolsCount', { n: fmtNum(tpl.tools.length) }))}</span>
      </button>
    `,
      )
      .join('');

    $('room-templates').querySelectorAll('[data-tpl-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = localizedTemplates.find((x) => x.templateId === btn.dataset.tplId);
        if (!tpl) return;
        const fromId = $('new-room-from').value || null;
        const rawSlot = $('new-room-slot').value;
        const slotVal = rawSlot !== '' ? Number(rawSlot) : undefined;
        const res = engine.addRoomToWorkflow(wf, {
          title: tpl.title,
          role: tpl.role,
          theme: tpl.theme,
          tools: tpl.tools,
          slot: slotVal,
          connectFromId: fromId,
        });
        if (!res.ok) {
          $('add-room-error').textContent = res.error;
          return;
        }
        dlg.close();
        selectedRoomId = res.roomId;
        saveWfState(res.workflow, { keepCamera: false });
        showToast(t('toastRoomCreated', { name: tpl.title }));
      });
    });

    dlg.showModal();
    $('new-room-title').focus();
  }

  function updateBotCreatorPreview() {
    const wf = getActiveWorkflow();
    const roomId = $('bot-target-room')?.value;
    const room = wf?.rooms.find((r) => r.id === roomId) || wf?.rooms[0];
    const pal = engine.THEME_PALETTES[room?.theme] || engine.THEME_PALETTES.teal;
    $('bot-preview-avatar').innerHTML = renderBotAvatar(botDraftAcc, pal.hex, 58);
    $('bot-preview-name').textContent = $('bot-name-input').value.trim() || t('dlgBotDefaultName');
    $('bot-preview-desc').textContent = $('bot-desc-input').value.trim() || t('dlgBotDefaultDesc');
  }

  function openAddBotDialog(preferredRoomId = null) {
    const wf = getActiveWorkflow();
    if (!wf || !wf.rooms.length) {
      openAddRoomDialog();
      showToast(t('toastCreateRoomFirst'));
      return;
    }

    const lang = i18n.getLang();
    const dlg = $('add-bot-dialog');
    $('add-bot-error').textContent = '';
    $('bot-name-input').value = '';
    $('bot-desc-input').value = '';

    const roomSel = $('bot-target-room');
    roomSel.innerHTML = wf.rooms
      .map(
        (r) =>
          `<option value="${esc(r.id)}" ${r.tools.length >= 4 ? 'disabled' : ''}>${esc(r.title)} (${esc(t('outOfFour', { n: fmtNum(r.tools.length) }))})</option>`,
      )
      .join('');
    const validTarget =
      wf.rooms.find((r) => r.id === preferredRoomId && r.tools.length < 4) ||
      wf.rooms.find((r) => r.tools.length < 4);
    if (!validTarget) {
      showToast(t('toastRoomsFull'));
      return;
    }
    roomSel.value = validTarget.id;

    botDraftAcc = engine.BOT_ACCESSORIES[validTarget.tools.length % engine.BOT_ACCESSORIES.length];
    botDraftKind = 'custom';

    const renderAccGrid = () => {
      const room = wf.rooms.find((r) => r.id === roomSel.value) || validTarget;
      const pal = engine.THEME_PALETTES[room.theme] || engine.THEME_PALETTES.teal;
      const accGrid = $('bot-accessory-picker');
      accGrid.innerHTML = engine.BOT_ACCESSORIES.map(
        (acc) => `
        <button type="button" class="acc-option-btn" data-acc="${esc(acc)}" aria-pressed="${acc === botDraftAcc}">
          ${renderBotAvatar(acc, pal.hex, 34)}
          <span>${esc(i18n.getAccessoryLabel(acc, lang))}</span>
        </button>
      `,
      ).join('');
      accGrid.querySelectorAll('[data-acc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          botDraftAcc = btn.dataset.acc;
          accGrid.querySelectorAll('[data-acc]').forEach((b) => {
            b.setAttribute('aria-pressed', String(b.dataset.acc === botDraftAcc));
          });
          updateBotCreatorPreview();
        });
      });
    };

    const kindGrid = $('bot-kind-picker');
    kindGrid.innerHTML = i18n
      .getBotKindOptions(lang)
      .map(
        (k) => `<button type="button" class="kind-option-btn" data-kind="${esc(k.id)}" aria-pressed="${k.id === botDraftKind}">${esc(k.label)}</button>`,
      )
      .join('');
    kindGrid.querySelectorAll('[data-kind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        botDraftKind = btn.dataset.kind;
        kindGrid.querySelectorAll('[data-kind]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.kind === botDraftKind));
        });
      });
    });

    roomSel.onchange = () => {
      renderAccGrid();
      updateBotCreatorPreview();
    };

    renderAccGrid();
    updateBotCreatorPreview();
    dlg.showModal();
    $('bot-name-input').focus();
  }

  function openAddWorkspaceDialog() {
    $('add-workspace-form').reset();
    $('add-ws-error').textContent = '';
    $('add-workspace-dialog').showModal();
    $('ws-name-input').focus();
  }

  function openAddWorkflowDialog() {
    if (isOnboarding()) return;
    $('add-workflow-form').reset();
    $('add-wf-error').textContent = '';
    $('add-workflow-dialog').showModal();
    $('wf-name-input').focus();
  }

  function loadSampleProject({ silent = false } = {}) {
    const lang = i18n.getLang();
    const samplePlatform = store.createDefaultPlatformState(lang);
    const sampleWsId = samplePlatform.workspaces[0].id;
    const defaults = engine.createDefaultWorkflows(lang).map((w) => ({ ...w, workspaceId: sampleWsId }));
    wfState = { workflows: defaults, activeWorkflowId: defaults[0].id };
    engine.saveState(wfState);

    samplePlatform.runs = samplePlatform.runs.map((r) => ({ ...r, workspaceId: sampleWsId }));
    samplePlatform.knowledgeDocs = samplePlatform.knowledgeDocs.map((d) => ({ ...d, workspaceId: sampleWsId }));
    samplePlatform.activeNav = 'canvas';
    platformState = samplePlatform;
    store.savePlatformState(platformState);

    selectedRoomId = null;
    showRunDrawer = false;
    activeRunId = platformState.runs[0]?.id || null;
    selectedDocId = platformState.knowledgeDocs[0]?.id || null;
    activeChatRoomId = defaults[0].rooms[0]?.id || null;
    if (campus) {
      campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
      rebuildStudioLabels();
    }
    setNav('canvas');
    if (!silent) showToast(t('toastSampleLoaded'));
  }

  function resetAllToEmpty() {
    stopWorkflowRun();
    wfState = engine.createEmptyState();
    engine.saveState(wfState);
    platformState = store.createEmptyPlatformState();
    store.savePlatformState(platformState);
    selectedRoomId = null;
    showRunDrawer = false;
    connectMode = false;
    connectSourceId = null;
    activeRunId = null;
    selectedDocId = null;
    activeChatRoomId = null;
    onboardingArchitectOpen = false;
    if (campus) {
      campus.setSelectedRoom(null);
      campus.setWorkflow(null, { keepCamera: false });
      rebuildStudioLabels();
    }
    setNav('canvas');
    showToast(t('toastClearedAll'));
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
    const wsWorkflows = getWorkspaceWorkflows();
    const docs = getWorkspaceDocsList();
    const query = q.trim().toLowerCase();
    const items = [
      ...Object.keys(SECTION_I18N_KEYS).map((key) => ({
        title: getSectionLabel(key),
        meta: t('palSectionMeta'),
        action: () => setNav(key),
      })),
      ...(wf?.rooms || []).map((r) => ({
        title: r.title,
        meta: t('palRoomMeta'),
        action: () => {
          selectedRoomId = r.id;
          showRunDrawer = false;
          setNav('studio3d');
          renderStudioUI();
        },
      })),
      ...wsWorkflows.map((w) => ({
        title: w.name,
        meta: t('palWfMeta'),
        action: () => {
          switchWorkflow(w.id);
          setNav('canvas');
        },
      })),
      ...docs.map((d) => ({
        title: d.title,
        meta: t('palDocMeta'),
        action: () => {
          selectedDocId = d.id;
          libraryTab = 'docs';
          setNav('library');
        },
      })),
    ].filter((it) => !query || it.title.toLowerCase().includes(query) || it.meta.toLowerCase().includes(query));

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
      : `<div class="empty-state">${esc(t('palEmpty'))}</div>`;
    list.querySelectorAll('[data-pal-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('palette-dialog').close();
        items[Number(btn.dataset.palIdx)]?.action();
      });
    });
  }

  function openSettingsDialog() {
    const s = platformState.settings;
    $('set-org-name').value = s.orgName || '';
    $('set-user-name').value = s.userName || '';
    $('set-user-role').value = s.userRole || '';
    $('set-lang').value = i18n.getLang();
    $('set-sim-speed').value = s.simulationSpeed || 'normal';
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
    syncLanguageControls();
    renderSidebar();
    renderBreadcrumbs();
    if (isOnboarding()) {
      document.querySelectorAll('.view-panel').forEach((panel) => {
        const targetId = onboardingArchitectOpen ? 'view-architect' : 'view-onboarding';
        panel.dataset.active = String(panel.id === targetId);
      });
      if (onboardingArchitectOpen) renderArchitect();
      return;
    }
    if (activeNav === 'architect') renderArchitect();
    if (activeNav === 'overview') renderOverview();
    if (activeNav === 'studio3d') renderStudioUI();
    if (activeNav === 'canvas') renderCanvas();
    if (activeNav === 'chat') renderChat();
    if (activeNav === 'runs') renderRuns();
    if (activeNav === 'library') renderLibrary();
  }

  // ===== Event Wiring =====
  // Language Switcher
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => switchLanguage(btn.dataset.langBtn));
  });

  // Onboarding Form & Architect CTAs
  $('onboarding-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const wsName = $('onboard-ws-name').value.trim();
    const wfName = $('onboard-wf-name').value.trim();
    const userName = $('onboard-user-name').value.trim();
    if (!wsName || !wfName) {
      $('onboarding-error').textContent = t('onboardErrRequired');
      return;
    }
    const wsRes = store.createWorkspace(platformState, {
      name: wsName,
      ownerName: userName || t('workspaceCreator'),
      ownerRole: t('workflowDesigner'),
    });
    if (!wsRes.ok) {
      $('onboarding-error').textContent = wsRes.error;
      return;
    }
    const wfRes = engine.createWorkflow(wfState, {
      name: wfName,
      workspaceId: wsRes.workspace.id,
    });
    if (!wfRes.ok) {
      $('onboarding-error').textContent = wfRes.error;
      return;
    }
    wfState = wfRes.state;
    engine.saveState(wfState);
    platformState = { ...wsRes.state, activeNav: 'canvas' };
    store.savePlatformState(platformState);
    $('onboarding-form').reset();
    $('onboarding-error').textContent = '';
    setNav('canvas');
    showToast(t('toastWsCreatedOnboard', { name: wsName }));
  });

  $('btn-onboard-load-sample')?.addEventListener('click', () => loadSampleProject());
  $('btn-onboard-architect')?.addEventListener('click', () => {
    setNav('architect');
    $('architect-input')?.focus();
  });
  $('btn-overview-architect')?.addEventListener('click', () => {
    setNav('architect');
    $('architect-input')?.focus();
  });
  $('btn-canvas-architect')?.addEventListener('click', () => {
    setNav('architect');
    $('architect-input')?.focus();
  });
  $('btn-studio-architect')?.addEventListener('click', () => {
    setNav('architect');
    $('architect-input')?.focus();
  });

  // Architect ("Tell Me to Build") Form & Controls
  $('architect-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    sendArchitectPrompt($('architect-input')?.value || '');
  });
  $('architect-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendArchitectPrompt($('architect-input')?.value || '');
    }
  });
  $('btn-architect-reset')?.addEventListener('click', () => {
    architectState = {
      messages: [],
      loading: false,
      error: '',
      lastPrompt: '',
      appliedProposals: new Map(),
    };
    renderArchitect();
    $('architect-input')?.focus();
  });
  $('btn-architect-retry')?.addEventListener('click', () => {
    if (architectState.lastPrompt) {
      sendArchitectPrompt(architectState.lastPrompt, { isRetry: true });
    }
  });

  // Navigation
  document.querySelectorAll('.nav-item[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.nav === 'architect') {
        setNav('architect');
        return;
      }
      if (isOnboarding()) {
        if (onboardingArchitectOpen) {
          setNav('onboarding');
        } else {
          showToast(t('toastBuildWsFirst'));
          $('onboard-ws-name')?.focus();
        }
        return;
      }
      setNav(btn.dataset.nav);
    });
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

  $('btn-sidebar-new-wf')?.addEventListener('click', () => openAddWorkflowDialog());
  $('btn-new-workflow')?.addEventListener('click', () => openAddWorkflowDialog());

  $('btn-run-workflow').addEventListener('click', () => startWorkflowRun());
  $('btn-overview-studio').addEventListener('click', () => setNav('studio3d'));
  $('btn-overview-add-room').addEventListener('click', () => openAddRoomDialog());

  $('quick-launch-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const chosenWfId = $('quick-wf-select').value;
    if (chosenWfId && chosenWfId !== wfState.activeWorkflowId) switchWorkflow(chosenWfId);
    startWorkflowRun({ briefOverride: $('quick-brief-input').value });
  });

  // Studio & Canvas controls
  $('studio-wf-select').addEventListener('change', (e) => {
    if (e.target.value) switchWorkflow(e.target.value);
  });
  $('canvas-wf-select')?.addEventListener('change', (e) => {
    if (e.target.value) switchWorkflow(e.target.value);
  });
  $('studio-brief-input').addEventListener('change', (e) => {
    const wf = getActiveWorkflow();
    if (!wf) return;
    saveWfState({ ...wf, brief: e.target.value.trim() || wf.brief }, { keepCamera: true });
  });
  $('btn-connect-mode').addEventListener('click', () => toggleConnectMode());
  $('btn-canvas-connect').addEventListener('click', () => toggleConnectMode());
  $('btn-open-add-room').addEventListener('click', () => openAddRoomDialog());
  $('btn-canvas-add-room').addEventListener('click', () => openAddRoomDialog());
  $('btn-canvas-to-3d').addEventListener('click', () => setNav('studio3d'));
  $('btn-fit-camera').addEventListener('click', () => {
    selectedRoomId = null;
    studioCamPreset = 'overview';
    campus?.setSelectedRoom(null);
    campus?.setCameraPreset?.('overview', false);
    renderStudioUI();
  });
  $('btn-zoom-in').addEventListener('click', () => campus?.zoomBy(1.22));
  $('btn-zoom-out').addEventListener('click', () => campus?.zoomBy(0.82));

  // Creative 3D Studio Bottom Dock Controls
  document.querySelectorAll('[data-atmosphere-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      studioAtmosphere = btn.dataset.atmosphereBtn;
      campus?.setAtmosphere?.(studioAtmosphere);
      syncStudioDockUI();
    });
  });
  document.querySelectorAll('[data-cam-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      studioCamPreset = btn.dataset.camPreset;
      selectedRoomId = null;
      campus?.setSelectedRoom(null);
      campus?.setCameraPreset?.(studioCamPreset, false);
      renderStudioUI();
    });
  });
  $('btn-studio-orbit')?.addEventListener('click', () => {
    studioAutoOrbit = !studioAutoOrbit;
    campus?.setAutoOrbit?.(studioAutoOrbit);
    syncStudioDockUI();
  });
  $('btn-studio-sound')?.addEventListener('click', () => {
    studioSoundOn = !studioSoundOn;
    campus?.setSoundEnabled?.(studioSoundOn);
    syncStudioDockUI();
    showToast(studioSoundOn ? t('toastSoundEnabled') : t('toastSoundMuted'));
  });
  $('btn-studio-zen')?.addEventListener('click', () => {
    studioZenMode = false;
    syncStudioDockUI();
  });
  $('btn-studio-zen-hide')?.addEventListener('click', () => {
    studioZenMode = true;
    syncStudioDockUI();
  });

  // 2D Canvas Zoom Controls
  document.querySelectorAll('[data-canvas-zoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.canvasZoom;
      if (action === 'in') canvasZoom = Math.min(1.25, +(canvasZoom + 0.1).toFixed(2));
      else if (action === 'out') canvasZoom = Math.max(0.75, +(canvasZoom - 0.1).toFixed(2));
      else canvasZoom = 1;
      applyCanvasZoom();
      window.requestAnimationFrame(() => drawGraphEdges());
    });
  });

  // Keep Chat Crew Bar synced when dropdown changes
  $('chat-tool-select')?.addEventListener('change', (e) => {
    const val = e.target.value;
    document.querySelectorAll('#chat-crew-bar [data-crew-tool]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.crewTool === val));
    });
  });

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
    const latest = getWorkspaceRunsList()[0];
    if (latest) copyText(store.formatRunMarkdown(latest), t('toastReportCopied'));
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
    const room = wf?.rooms.find((r) => r.id === activeChatRoomId);
    if (!room) return;

    const docId = $('chat-doc-select').value || null;
    const toolChoice = $('chat-tool-select').value;
    $('chat-input').value = '';

    commitPlatformState(
      store.appendChatMessage(platformState, room.id, {
        role: 'user',
        author: platformState.settings.userName || t('workspaceCreator'),
        text,
        attachedDocId: docId,
      }),
    );

    const enabledTools = room.tools.filter((x) => x.enabled);
    const chosenTool =
      enabledTools.find((x) => x.id === toolChoice) ||
      enabledTools[Math.floor(Math.random() * Math.max(1, enabledTools.length))] ||
      room.tools[0] || { id: 'custom', name: room.title, kind: 'custom' };
    const docs = getWorkspaceDocsList();
    const attachedDoc = docId ? docs.find((d) => d.id === docId) : null;

    await sleep(platformState.settings.simulationSpeed === 'fast' ? 180 : 420);

    const briefForTool = attachedDoc ? `${text} (${attachedDoc.title})` : text;
    const out = engine.executeTool(chosenTool, briefForTool, attachedDoc ? attachedDoc.content : '', i18n.getLang());
    const replyText = attachedDoc ? `${t('chatBasedOnDoc', { title: attachedDoc.title })}\n${out.text}` : out.text;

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
    if (isOnboarding()) return;
    $('add-doc-form').reset();
    $('add-doc-dialog').showModal();
  });
  $('btn-close-add-doc').addEventListener('click', () => $('add-doc-dialog').close());
  $('btn-cancel-add-doc').addEventListener('click', () => $('add-doc-dialog').close());
  $('add-doc-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const wf = getActiveWorkflow();
    const rawType = $('doc-type-input').value;
    const typeLabel = DOC_TYPE_I18N_KEYS[rawType] ? t(DOC_TYPE_I18N_KEYS[rawType]) : rawType;
    const res = store.addKnowledgeDoc(platformState, {
      title: $('doc-title-input').value,
      type: typeLabel,
      content: $('doc-content-input').value,
      rooms: (wf?.rooms || []).slice(0, 2).map((r) => r.id),
    });
    if (res.ok) {
      selectedDocId = res.doc.id;
      libraryTab = 'docs';
      $('add-doc-dialog').close();
      commitPlatformState(res.state);
      showToast(t('toastDocAdded'));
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
    if (!wf) return;
    const title = $('new-room-title').value.trim();
    const role = $('new-room-role').value.trim() || t('workflowDesigner');
    const theme = $('new-room-theme').value || 'teal';
    const fromId = $('new-room-from').value || null;
    const rawSlot = $('new-room-slot').value;
    const slotVal = rawSlot !== '' ? Number(rawSlot) : undefined;
    const startEmpty = $('new-room-empty-bots').checked;

    if (!title) {
      $('add-room-error').textContent = t('dlgRoomName');
      return;
    }
    const res = engine.addRoomToWorkflow(wf, {
      title,
      role,
      theme,
      slot: slotVal,
      tools: startEmpty ? [] : undefined,
      connectFromId: fromId,
    });
    if (!res.ok) {
      $('add-room-error').textContent = res.error;
      return;
    }
    $('add-room-form').reset();
    $('add-room-dialog').close();
    selectedRoomId = res.roomId;
    saveWfState(res.workflow, { keepCamera: false });
    showToast(t('toastRoomCreated', { name: title }));
  });

  // Add Bot Dialog handlers
  $('btn-close-add-bot')?.addEventListener('click', () => $('add-bot-dialog').close());
  $('btn-cancel-add-bot')?.addEventListener('click', () => $('add-bot-dialog').close());
  $('bot-name-input')?.addEventListener('input', updateBotCreatorPreview);
  $('bot-desc-input')?.addEventListener('input', updateBotCreatorPreview);
  $('add-bot-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const wf = getActiveWorkflow();
    if (!wf) return;
    const roomId = $('bot-target-room').value;
    const name = $('bot-name-input').value.trim();
    const desc = $('bot-desc-input').value.trim();
    if (!name) {
      $('add-bot-error').textContent = t('dlgBotName');
      return;
    }
    const res = engine.addToolBotToRoom(wf, roomId, {
      name,
      desc: desc || t('dlgBotDefaultDesc'),
      kind: botDraftKind,
      accessory: botDraftAcc,
    });
    if (!res.ok) {
      $('add-bot-error').textContent = res.error;
      return;
    }
    $('add-bot-dialog').close();
    selectedRoomId = roomId;
    saveWfState(res.workflow, { keepCamera: true });
    showToast(t('toastBotAdded', { name }));
  });

  // Add Workspace Dialog handlers
  $('btn-close-add-ws')?.addEventListener('click', () => $('add-workspace-dialog').close());
  $('btn-cancel-add-ws')?.addEventListener('click', () => $('add-workspace-dialog').close());
  $('add-workspace-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const wsName = $('ws-name-input').value.trim();
    const wfName = $('ws-wf-input').value.trim();
    const ownerName = $('ws-owner-input').value.trim();
    const ownerRole = $('ws-role-input').value.trim();
    if (!wsName) {
      $('add-ws-error').textContent = t('dlgWsName');
      return;
    }
    const wsRes = store.createWorkspace(platformState, { name: wsName, ownerName, ownerRole });
    if (!wsRes.ok) {
      $('add-ws-error').textContent = wsRes.error;
      return;
    }
    stopWorkflowRun();
    selectedRoomId = null;
    connectSourceId = null;
    showRunDrawer = false;
    platformState = { ...wsRes.state, activeNav: 'canvas' };
    store.savePlatformState(platformState);

    if (wfName) {
      const wfRes = engine.createWorkflow(wfState, { name: wfName, workspaceId: wsRes.workspace.id });
      if (wfRes.ok) {
        wfState = wfRes.state;
        engine.saveState(wfState);
      }
    } else {
      wfState = { ...wfState, activeWorkflowId: null };
      engine.saveState(wfState);
    }

    activeRunId = null;
    selectedDocId = null;
    activeChatRoomId = null;
    $('add-workspace-dialog').close();
    if (campus) {
      campus.setSelectedRoom(null);
      campus.setWorkflow(getActiveWorkflow(), { keepCamera: false });
      rebuildStudioLabels();
    }
    setNav('canvas');
    showToast(t('toastWsCreated', { name: wsName }));
  });

  // Add Workflow Dialog handlers
  $('btn-close-add-wf')?.addEventListener('click', () => $('add-workflow-dialog').close());
  $('btn-cancel-add-wf')?.addEventListener('click', () => $('add-workflow-dialog').close());
  $('add-workflow-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const ws = getActiveWorkspace();
    if (!ws) return;
    const wfName = $('wf-name-input').value.trim();
    const wfBrief = $('wf-brief-input').value.trim();
    if (!wfName) {
      $('add-wf-error').textContent = t('dlgWfName');
      return;
    }
    const res = engine.createWorkflow(wfState, {
      name: wfName,
      brief: wfBrief,
      workspaceId: ws.id,
    });
    if (!res.ok) {
      $('add-wf-error').textContent = res.error;
      return;
    }
    stopWorkflowRun();
    selectedRoomId = null;
    connectSourceId = null;
    showRunDrawer = false;
    wfState = res.state;
    engine.saveState(wfState);
    $('add-workflow-dialog').close();
    if (campus) {
      campus.setSelectedRoom(null);
      campus.setWorkflow(res.workflow, { keepCamera: false });
      rebuildStudioLabels();
    }
    renderAll();
    showToast(t('toastWfCreated', { name: wfName }));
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
    const nextOrg = $('set-org-name').value.trim();
    const nextUser = $('set-user-name').value.trim();
    const nextRole = $('set-user-role').value.trim();
    const chosenLang = $('set-lang').value;
    const nextSettings = {
      ...platformState.settings,
      orgName: nextOrg || platformState.settings.orgName,
      userName: nextUser || platformState.settings.userName,
      userRole: nextRole || platformState.settings.userRole,
      simulationSpeed: $('set-sim-speed').value,
      requireApprovalGate: $('set-approval-gate').getAttribute('aria-checked') === 'true',
    };
    const nextWorkspaces = platformState.workspaces.map((w) =>
      w.id === platformState.activeWorkspaceId
        ? {
            ...w,
            name: nextOrg || w.name,
            ownerName: nextUser || w.ownerName,
            ownerRole: nextRole || w.ownerRole,
          }
        : w,
    );
    $('settings-dialog').close();
    platformState = { ...platformState, workspaces: nextWorkspaces, settings: nextSettings };
    store.savePlatformState(platformState);
    switchLanguage(chosenLang, { silent: true });
    showToast(t('toastSettingsSaved'));
  });
  $('btn-clear-all-empty')?.addEventListener('click', () => {
    $('settings-dialog').close();
    resetAllToEmpty();
  });
  $('btn-reset-demo').addEventListener('click', () => {
    $('settings-dialog').close();
    loadSampleProject();
  });

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openPaletteDialog();
    } else if (
      e.key.toLowerCase() === 'h' &&
      activeNav === 'studio3d' &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')
    ) {
      studioZenMode = !studioZenMode;
      syncStudioDockUI();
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

  // Optional ?autostart=1 query param for instant sample launch
  syncLanguageControls();
  const params = new URLSearchParams(window.location.search);
  if (isOnboarding() && params.get('autostart') === '1') {
    loadSampleProject({ silent: true });
  } else {
    renderSidebar();
    setNav(activeNav);
  }
})();
